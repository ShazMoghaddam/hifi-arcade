// Hi-Fi Arcade: wires the Night drive dashboard together. The games arrive in later releases;
// for now every station shows its demo or title card, and the whole dash works around it.
import { createStore } from "./storage.js";
import { sound } from "./audio.js";
import { createGauge } from "./dash/gauge.js";
import { createTape } from "./dash/tape.js";
import { createTuner } from "./dash/tuner.js";
import { createScreen } from "./dash/screen.js";
import { STATIONS, dialPosition, nearest, presetStations, signal } from "./dash/stations.js";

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
const speed = createGauge($("#g-speed"), { min: 0, max: 240, step: 20, labelEvery: 2, redFrom: 200, label: "KM/H" });
const fuel = createGauge($("#g-fuel"), { min: 0, max: 4, step: 1, words: ["E", "1/2", "F"], lowIsRed: true, label: "FUEL" });
const heat = createGauge($("#g-heat"), { min: 0, max: 4, step: 1, words: ["C", "N", "H"], label: "HEAT" });
const score = createTape($("#tape-score"), { width: 6, label: "Score" });
const best = createTape($("#tape-best"), { width: 6, label: "Best" });
const odo = createTape($("#odo"), { width: 6, label: "Odometer, kilometres" });
const trip = createTape($("#trip"), { width: 4, label: "Trip, tenths of a kilometre" });
[score, best, odo, trip].forEach((t) => t.set(0));
best.set(settings.best);

const lamps = Object.fromEntries($$(".lamp").map((li) => [li.dataset.lamp, li]));
const lamp = (name, on) => lamps[name].classList.toggle("is-on", on);

// ---------- Odometer and trip: the demo drive counts real distance at the speed shown ----------
const DEMO_KMH = 100; // a major tick, so the needle settles exactly on a mark
let odometer = settings.odometer;
let tripKm = 0;
let demoScore = 0;
let sinceSave = 0;
let sinceLap = 0;

function drive(seconds) {
  const km = (DEMO_KMH / 3600) * seconds;
  odometer += km;
  tripKm += km;
  demoScore += seconds * 12;
  sinceSave += seconds;
  sinceLap += seconds;
  odo.set(odometer);
  trip.set(tripKm * 10);
  score.set(Math.floor(demoScore / 10) * 10); // scores move in tens, so the drums roll calmly
  if (sinceLap > 14) { sinceLap = 0; lamp("lap", true); setTimeout(() => lamp("lap", false), 900); }
  if (sinceSave > 5) saveOdometer();
}
function saveOdometer() { sinceSave = 0; settings = store.set({ odometer }); }
addEventListener("pagehide", saveOdometer);
odo.set(odometer);

// ---------- Screen and tuner ----------
const screen = createScreen($("#screen"), { onDrive: (px) => drive(px / 90) });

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
    const driving = engineOn && strength === 1 && station.id === "lane-runner";
    speed.set(driving ? DEMO_KMH : 0);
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
  const on = { sound: settings.sound, glow: settings.glow, lights: settings.lights === "night" };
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

// ---------- Steering and start ----------
function steer(dir) { screen.steer(dir); sound.tick(); }
$("#steer-left").addEventListener("click", () => steer(-1));
$("#steer-right").addEventListener("click", () => steer(1));
$("#start").addEventListener("click", () => {
  sound.clunk();
  announce("The first game, Lane Runner, arrives in the next update.");
  flashReadout("First game soon");
});

addEventListener("keydown", (e) => {
  if (!engineOn || glovebox.open || e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target;
  if (t.closest?.("#dial, input, textarea, select")) return;
  if (e.key === "ArrowLeft") { e.preventDefault(); steer(-1); }
  if (e.key === "ArrowRight") { e.preventDefault(); steer(1); }
});

// ---------- Glovebox ----------
const glovebox = $("#glovebox");
$("#open-glovebox").addEventListener("click", () => {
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
  if (!reduceMotion()) { speed.set(240); fuel.set(4); heat.set(4); }
  setTimeout(() => {
    Object.keys(lamps).forEach((k) => lamp(k, false));
    fuel.set(3);
    heat.set(2);
    screen.power(true);
    tuner.set(tuner.freq);
    const strength = signal(tuner.freq);
    sound.setStatic(1 - strength);
    speed.set(strength === 1 && nearest(tuner.freq).station.id === "lane-runner" ? DEMO_KMH : 0);
    // Keyboard users carry on at the tuner; mouse and touch users keep their place.
    if (byKeyboard) $("#dial").focus({ preventScroll: true });
    else $("#key").blur();
  }, reduceMotion() ? 200 : 1300);
});

// ---------- Start-up ----------
$("#key").focus({ preventScroll: true });
apply({});
tuner.set(settings.freq);
tuner.render();
