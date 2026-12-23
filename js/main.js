// Hi-Fi Arcade: wires the Night drive dashboard together. Lane Runner plays on 88.1 and drives
// every instrument; the other stations show title cards until their games arrive.
import { createStore } from "./storage.js";
import { sound } from "./audio.js";
import { createGauge } from "./dash/gauge.js";
import { createTape } from "./dash/tape.js";
import { createTuner } from "./dash/tuner.js";
import { createScreen } from "./dash/screen.js";
import { STATIONS, dialPosition, nearest, presetStations, signal } from "./dash/stations.js";
import { createInput } from "./engine/input.js";
import { createLaneRunner, MAX_LIVES, MAX_LEVEL } from "./games/lane-runner.js";
import { registerOffline, setupInstall, createWakeLock } from "./install.js";

registerOffline();

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const body = document.body;
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = createStore();
let settings = store.get();
let engineOn = false;

// The game screen draws text in VT323; make sure it has loaded before the first frame.
document.fonts?.load("16px VT323");

// ---------- Instruments ----------
// Fuel shows your lives and heat shows the level: one mark per life and per level, so the
// needles always rest on a mark.
const speed = createGauge($("#g-speed"), { min: 0, max: 240, step: 20, labelEvery: 2, redFrom: 200, label: "KM/H" });
const fuel = createGauge($("#g-fuel"), { min: 0, max: MAX_LIVES, step: 1, words: ["E", "1/2", "F"], lowIsRed: true, label: "FUEL" });
const heat = createGauge($("#g-heat"), { min: 0, max: MAX_LEVEL, step: 1, words: ["C", "N", "H"], label: "HEAT" });
const scoreTape = createTape($("#tape-score"), { width: 6, label: "Score" });
const bestTape = createTape($("#tape-best"), { width: 6, label: "Best" });
const odo = createTape($("#odo"), { width: 6, label: "Odometer, kilometres" });
const trip = createTape($("#trip"), { width: 4, label: "Trip, tenths of a kilometre" });
[scoreTape, odo, trip].forEach((t) => t.set(0));
bestTape.set(settings.best);

const lamps = Object.fromEntries($$(".lamp").map((li) => [li.dataset.lamp, li]));
const lamp = (name, on) => lamps[name].classList.toggle("is-on", on);
function flashLamp(name, ms = 900) { lamp(name, true); setTimeout(() => lamp(name, false), ms); }

// ---------- Odometer and trip: real distance driven in Lane Runner ----------
let odometer = settings.odometer;
let tripKm = 0;
let sinceSave = 0;
function addDistance(metres) {
  odometer += metres / 1000;
  tripKm += metres / 1000;
  sinceSave += metres;
  odo.set(odometer);
  trip.set(tripKm * 10);
  if (sinceSave > 500) saveOdometer();
}
function saveOdometer() { sinceSave = 0; settings = store.set({ odometer }); }
addEventListener("pagehide", saveOdometer);
odo.set(odometer);

// ---------- Lane Runner ----------
const input = createInput();
const laneRunner = createLaneRunner({
  best: settings.best,
  events: {
    start() { sound.start(); announce("Go. Steer with the arrow keys or the steering buttons."); },
    steer() { sound.tick(); },
    distance: addDistance,
    lap({ lap }) { sound.lap(); flashLamp("lap"); announce(`Lap ${lap}.`); },
    level({ level }) { sound.levelUp(); announce(`Level ${level}.`); },
    crash({ lives }) {
      sound.crash();
      if (settings.shake && !reduceMotion()) navigator.vibrate?.(90);
      if (lives > 0) announce(lives === 1 ? "Crash. Last life." : `Crash. ${lives} lives left.`);
    },
    fuel({ lives }) { sound.fuel(); announce(`Fuel. ${lives} lives.`); },
    bonus() { sound.fuel(); },
    pause() { announce("Paused."); },
    resume() { announce("Carry on."); },
    over({ score, best, newBest }) {
      saveOdometer();
      if (newBest) {
        settings = store.set({ best });
        bestTape.set(best);
        sound.chime();
        announce(`Game over. New best: ${score}.`);
      } else {
        announce(`Game over. You scored ${score}. Your best is ${best}.`);
      }
    },
  },
});

// Every frame, the dash reads the game: needles, counters, lamps and the engine note.
const startBtn = $("#start");
const wakeLock = createWakeLock();
let shownMode = "";
function updateDash() {
  const st = laneRunner.state;
  const tunedToGame = signal(tuner.freq) === 1 && nearest(tuner.freq).station.id === "lane-runner";
  const inPlay = tunedToGame && (st.mode === "playing" || st.mode === "paused");
  const kmh = tunedToGame && st.mode === "playing" ? laneRunner.kmh : 0;
  speed.set(kmh);
  sound.setEngine(kmh);
  fuel.set(inPlay || st.mode === "over" ? st.lives : MAX_LIVES);
  heat.set(inPlay ? st.level : 0);
  // While you drive the counter moves in tens, so the drums roll calmly; game over shows the exact score.
  if (st.mode === "over") scoreTape.set(st.score);
  else if (st.mode !== "ready") scoreTape.set(Math.floor(st.score / 10) * 10);
  // The blue lamp lights while you're beating your best (the saved best only updates at game over).
  lamp("best", inPlay && st.best > 0 && st.score > st.best);
  lamp("pause", inPlay && st.mode === "paused");
  lamp("fuel", inPlay && st.lives === 1);
  if (st.mode !== shownMode) {
    shownMode = st.mode;
    wakeLock.set(st.mode === "playing");
    const label = { ready: "Start", playing: "Pause", paused: "Resume", over: "Again" }[st.mode];
    startBtn.textContent = label;
  }
}

// ---------- Screen and tuner ----------
const screen = createScreen($("#screen"), {
  games: { "lane-runner": laneRunner },
  input,
  onFrame: updateDash,
  drawOptions: () => ({ shake: settings.shake, flash: settings.flash }),
});

// The dial's numbers and ticks are placed by the same function as the needle, so they line up exactly.
const scale = $("#dial-scale");
const tickRow = $("#dial-ticks");
for (let f = 88; f <= 108; f += 0.5) {
  const pos = dialPosition(f).toFixed(4);
  const tick = document.createElement("span");
  tick.className = `dial-tick${f % 4 === 0 ? " is-major" : ""}`;
  tick.style.setProperty("--pos", pos);
  tickRow.append(tick);
  if (f % 4 === 0) {
    const num = document.createElement("span");
    num.className = "dial-num";
    num.textContent = String(f);
    num.style.setProperty("--pos", pos);
    scale.append(num);
  }
}

const names = $("#dial-names");
STATIONS.filter((s) => !s.hidden).forEach((s, i, all) => {
  const span = document.createElement("span");
  span.className = `dial-name${i === 0 ? " is-first" : ""}${i === all.length - 1 ? " is-last" : ""}`;
  span.textContent = s.name;
  span.style.setProperty("--pos", dialPosition(s.freq).toFixed(4));
  names.append(span);
});

let saveFreqTimer = 0;
let lastStation = null;
const tuner = createTuner({
  dial: $("#dial"),
  needle: $("#needle"),
  presets: $$(".preset"),
  onDetent: () => sound.tick(),
  onPreset: () => sound.clunk(),
  onChange(freq, strength, station) {
    screen.tune(freq);
    sound.setStatic(engineOn ? 1 - strength : 0);
    $("#readout-freq").textContent = `FM ${freq.toFixed(1)}`;
    $("#readout-name").textContent = strength === 1 ? station.name : "Static";
    if (strength === 1 && station !== lastStation) {
      announce(station.hidden ? `You found ${station.name}.` : `Tuned to ${station.name}, ${freq.toFixed(1)}.`);
      if (station.hidden && engineOn) sound.chime();
    }
    lastStation = strength === 1 ? station : null;
    clearTimeout(saveFreqTimer);
    saveFreqTimer = setTimeout(() => { settings = store.set({ freq }); }, 400);
  },
});

// The Tune knob seeks to the next station on a preset, turning a notch each time.
let seekTurn = 0;
$("#seek").addEventListener("click", () => {
  const list = presetStations();
  const now = tuner.freq;
  const next = list.find((s) => s.freq > now + 0.05) ?? list[0];
  seekTurn += 40;
  $("#seek .knob-cap").style.setProperty("--turn", `${seekTurn}deg`);
  sound.detent();
  tuner.glideTo(next.freq);
});

// ---------- Settings: rocker switches, the volume knob and the glovebox all stay in step ----------
function apply(patch) {
  settings = store.set(patch);
  body.dataset.glow = settings.glow ? "on" : "off";
  body.dataset.lights = settings.lights;
  sound.setEnabled(settings.sound);
  const on = { sound: settings.sound, glow: settings.glow, lights: settings.lights === "night", shake: settings.shake, flash: settings.flash };
  for (const btn of $$(".rocker")) btn.setAttribute("aria-pressed", String(on[btn.dataset.setting]));
  for (const box of $$(".glovebox input[type=checkbox]")) box.checked = on[box.dataset.setting];
  $("#volume").setAttribute("aria-pressed", String(settings.sound));
  $("#volume").setAttribute("aria-label", settings.sound ? "Volume: sound on. Turn to mute." : "Volume: muted. Turn to switch sound on.");
  $('meta[name="theme-color"]').setAttribute("content", settings.lights === "day" ? "#9C8466" : "#17110C");
}

function toggle(key) {
  const patch = key === "lights" ? { lights: settings.lights === "night" ? "day" : "night" } : { [key]: !settings[key] };
  sound.tick();
  apply(patch);
  announce({
    sound: settings.sound ? "Sound on." : "Sound off.",
    glow: settings.glow ? "Screen glow on." : "Screen glow off.",
    lights: settings.lights === "night" ? "Night lights on." : "Day look.",
    shake: settings.shake ? "Screen shake on." : "Screen shake off.",
    flash: settings.flash ? "Flashing on." : "Flashing off.",
  }[key]);
}

$$(".rocker").forEach((btn) => btn.addEventListener("click", () => toggle(btn.dataset.setting)));
$("#volume").addEventListener("click", () => toggle("sound"));
$$(".glovebox input[type=checkbox]").forEach((box) => box.addEventListener("change", () => toggle(box.dataset.setting)));

$("#look").addEventListener("click", (e) => {
  const knob = e.currentTarget;
  knob.classList.remove("is-wiggle");
  void knob.offsetWidth;
  knob.classList.add("is-wiggle");
  sound.detent();
  announce("The TV and Pocket looks are coming soon.");
  flashReadout("TV and Pocket soon");
});

// ---------- Controls: buttons, keys, taps and gamepads all become the same actions ----------
const onGameStation = () => signal(tuner.freq) === 1 && nearest(tuner.freq).station.id === "lane-runner";

function press(action) {
  if (!engineOn) return;
  if (!onGameStation()) {
    if (action === "start") { sound.clunk(); flashReadout("Game coming soon"); announce("This game is coming soon. Lane Runner is on 88.1."); }
    return;
  }
  input.push(action);
}

$("#steer-left").addEventListener("click", () => press("left"));
$("#steer-right").addEventListener("click", () => press("right"));
startBtn.addEventListener("click", () => press("start"));

// Tap the screen: left half steers left, right half steers right, and a tap starts a new game.
$("#screen").addEventListener("pointerdown", (e) => {
  const st = laneRunner.state;
  if (st.mode !== "playing") return press("start");
  const r = e.currentTarget.getBoundingClientRect();
  press(e.clientX - r.left < r.width / 2 ? "left" : "right");
});

addEventListener("keydown", (e) => {
  if (!engineOn || glovebox.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if (e.target.closest?.("#dial, input, textarea, select")) return;
  const onButton = e.target.closest?.("button, a");
  if (e.key === "ArrowLeft") { e.preventDefault(); press("left"); }
  else if (e.key === "ArrowRight") { e.preventDefault(); press("right"); }
  else if (e.key === "Escape") press("pause");
  else if (e.key === " " && !onButton) { e.preventDefault(); press("start"); }
});

// ---------- Glovebox: opening it pauses the game ----------
const glovebox = $("#glovebox");
$("#open-glovebox").addEventListener("click", () => {
  laneRunner.pause();
  $("#gb-odo").textContent = Math.floor(odometer).toLocaleString("en-GB");
  $("#gb-trip-km").textContent = tripKm.toFixed(1);
  sound.latch();
  glovebox.showModal();
});
$("#close-glovebox").addEventListener("click", () => { sound.latch(); glovebox.close(); });
glovebox.addEventListener("click", (e) => { if (e.target === glovebox) glovebox.close(); });
$("#reset-trip").addEventListener("click", () => {
  tripKm = 0;
  trip.set(0);
  $("#gb-trip-km").textContent = "0.0";
  sound.clunk();
  announce("Trip reset.");
});

// ---------- Messages ----------
const status = $("#status");
function announce(text) { status.textContent = ""; requestAnimationFrame(() => { status.textContent = text; }); }
let flashTimer = 0;
function flashReadout(text) {
  const name = $("#readout-name");
  clearTimeout(flashTimer);
  name.textContent = text;
  flashTimer = setTimeout(() => {
    name.textContent = signal(tuner.freq) === 1 ? nearest(tuner.freq).station.name : "Static";
  }, 2200);
}

// ---------- Ignition ----------
const ignition = $("#ignition");
const main = $("#main");
const foot = $(".site-foot");
main.inert = true;
foot.inert = true;

$("#key").addEventListener("click", async (e) => {
  if (engineOn) return;
  const byKeyboard = e.detail === 0; // a click from Enter or Space has no click count
  e.currentTarget.classList.add("is-turned");
  await sound.unlock();
  sound.setEnabled(settings.sound);
  sound.ignition();
  engineOn = true;
  body.dataset.engine = "on";
  ignition.classList.add("is-gone");
  main.inert = false;
  foot.inert = false;

  // Bulb check and needle sweep, as a real car does on start-up.
  Object.keys(lamps).forEach((k) => lamp(k, true));
  if (!reduceMotion()) { speed.set(240); fuel.set(MAX_LIVES); heat.set(MAX_LEVEL); }
  setTimeout(() => {
    Object.keys(lamps).forEach((k) => lamp(k, false));
    screen.power(true);
    tuner.set(tuner.freq);
    sound.setStatic(1 - signal(tuner.freq));
    // Keyboard users carry on at the Start button; mouse and touch users keep their place.
    if (byKeyboard) startBtn.focus({ preventScroll: true });
    else $("#key").blur();
  }, reduceMotion() ? 200 : 1300);
});

// ---------- Install ----------
setupInstall({ button: $("#install"), note: $("#install-note") });

// ---------- Start-up ----------
$("#key").focus({ preventScroll: true });
apply({});
tuner.set(settings.freq);
tuner.render();
fuel.set(MAX_LIVES, { instant: true });
