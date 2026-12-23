// The Night drive car dash. The radio picks the game, and the instruments read it: the
// speedometer shows the speed (the road, the ball or the lander), fuel shows lives, balls or
// landers left, heat shows the level, and the drum counters show the score.
import { createGauge } from "../dash/gauge.js";
import { createTape } from "../dash/tape.js";
import { createTuner } from "../dash/tuner.js";
import { addStitching } from "../dash/stitch.js";
import { STATIONS, dialPosition, nearest, presetStations, signal } from "../dash/stations.js";

// Every game has three lives and six levels, so the fuel and heat gauges suit them all.
const LIVES = 3;
const LEVELS = 6;

export function createDashLook(ctx) {
  const { $, $$, sound, screen, announce, toggle, settings: initial } = ctx;
  const root = $("#dash");
  addStitching($(".binnacle", root));

  // ---------- Instruments ----------
  // One mark per life and per level, so the needles always rest on a mark.
  const speed = createGauge($("#g-speed"), { min: 0, max: 240, step: 20, labelEvery: 2, redFrom: 200, label: "KM/H" });
  const fuel = createGauge($("#g-fuel"), { min: 0, max: LIVES, step: 1, words: ["E", "1/2", "F"], lowIsRed: true, label: "FUEL" });
  const heat = createGauge($("#g-heat"), { min: 0, max: LEVELS, step: 1, words: ["C", "N", "H"], label: "HEAT" });
  const scoreTape = createTape($("#tape-score"), { width: 6, label: "Score" });
  const bestTape = createTape($("#tape-best"), { width: 6, label: "Best" });
  const odo = createTape($("#odo"), { width: 6, label: "Odometer, kilometres" });
  const trip = createTape($("#trip"), { width: 4, label: "Trip, tenths of a kilometre" });
  [scoreTape, odo, trip].forEach((t) => t.set(0));

  const lamps = Object.fromEntries($$(".lamp").map((li) => [li.dataset.lamp, li]));
  const lamp = (name, on) => lamps[name].classList.toggle("is-on", on);
  function flashLamp(name, ms = 900) { lamp(name, true); setTimeout(() => lamp(name, false), ms); }

  // ---------- Odometer and trip: real distance driven in Lane Runner ----------
  let odometer = initial.odometer;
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
  function saveOdometer() { sinceSave = 0; ctx.save({ odometer }); }
  addEventListener("pagehide", saveOdometer);
  odo.set(odometer);

  // ---------- The radio ----------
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
    span.className = "dial-name";
    span.textContent = s.name;
    span.style.setProperty("--pos", dialPosition(s.freq).toFixed(4));
    names.append(span);
  });

  const self = {};
  const showing = () => ctx.isShowing(self);

  /** Tell the shared screen what the radio is picking up. */
  function tuneScreen(freq) {
    const s = signal(freq);
    screen.tune(s > 0 ? nearest(freq).station.id : null, s);
    sound.setStatic(screen.on ? 1 - s : 0);
  }

  let saveFreqTimer = 0;
  let lastStation = null;
  const tuner = createTuner({
    dial: $("#dial"),
    needle: $("#needle"),
    presets: $$(".preset"),
    onDetent: () => sound.tick(),
    onPreset: () => sound.clunk(),
    onChange(freq, strength, station) {
      if (showing()) {
        tuneScreen(freq);
        if (strength === 1 && station !== lastStation) {
          announce(station.hidden ? `You found ${station.name}.` : `Tuned to ${station.name}, ${freq.toFixed(1)}.`);
          if (station.hidden && screen.on) sound.chime();
        }
      }
      $("#readout-freq").textContent = `FM ${freq.toFixed(1)}`;
      $("#readout-name").textContent = strength === 1 ? station.name : "Static";
      lastStation = strength === 1 ? station : null;
      clearTimeout(saveFreqTimer);
      saveFreqTimer = setTimeout(() => ctx.save({ freq }), 400);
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

  // Rocker switches and the volume knob
  $$(".rocker").forEach((btn) => btn.addEventListener("click", () => toggle(btn.dataset.setting)));
  $("#volume").addEventListener("click", () => toggle("sound"));

  // Reset the trip, from the glovebox
  $("#reset-trip").addEventListener("click", () => {
    tripKm = 0;
    trip.set(0);
    $("#gb-trip-km").textContent = "0.0";
    sound.clunk();
    announce("Trip reset.");
  });

  // The Look knob clicks round Dash, TV and Pocket, a stop per click. Once you stop turning it,
  // the look changes to the stop it's pointing at (turn it back to Dash to stay put).
  const LOOKS = ["dash", "tv", "pocket"];
  const LOOK_NAMES = { dash: "Dash", tv: "TV", pocket: "Pocket" };
  const lookKnob = $("#look");
  const lookStops = $$(".look-stops li");
  let lookStep = 0;
  let lookTimer = 0;
  function showLookStep() {
    lookKnob.style.setProperty("--look-turn", `${[-40, 0, 40][lookStep]}deg`);
    lookStops.forEach((li, i) => li.classList.toggle("is-on", i === lookStep));
    $(".visually-hidden", lookKnob).textContent = `Look: ${LOOK_NAMES[LOOKS[lookStep]]}. Press to turn to the next look.`;
  }
  lookKnob.addEventListener("click", () => {
    sound.detent();
    lookStep = (lookStep + 1) % LOOKS.length;
    showLookStep();
    announce(`Look: ${LOOK_NAMES[LOOKS[lookStep]]}.`);
    clearTimeout(lookTimer);
    lookTimer = setTimeout(() => {
      const target = LOOKS[lookStep];
      lookStep = 0;
      if (target !== "dash") ctx.switchLook(target);
      showLookStep();
    }, 900);
  });

  let flashTimer = 0;
  function flashReadout(text) {
    const name = $("#readout-name");
    clearTimeout(flashTimer);
    name.textContent = text;
    flashTimer = setTimeout(() => {
      name.textContent = signal(tuner.freq) === 1 ? nearest(tuner.freq).station.name : "Static";
    }, 2200);
  }

  // ---------- Every frame, the instruments read the game on screen ----------
  const startBtn = $("#start");
  let shownLabel = "";
  function frame(id, game) {
    const st = game?.state;
    const inPlay = Boolean(st) && (st.mode === "playing" || st.mode === "paused");
    const kmh = game && st.mode === "playing" ? game.kmh : 0;
    speed.set(kmh);
    sound.setEngine(kmh);
    fuel.set(st && (inPlay || st.mode === "over") ? st.lives : LIVES);
    heat.set(inPlay ? Math.min(LEVELS, st.level) : 0);
    if (st) {
      // While you play the counter moves in tens, so the drums roll calmly; game over shows the exact score.
      if (st.mode === "over") scoreTape.set(st.score);
      else if (st.mode !== "ready") scoreTape.set(Math.floor(st.score / 10) * 10);
      else scoreTape.set(0);
      bestTape.set(st.best);
    }
    // The blue lamp lights while you're beating your best (the saved best only updates at game over).
    lamp("best", inPlay && st.best > 0 && st.score > st.best);
    lamp("pause", inPlay && st.mode === "paused");
    lamp("fuel", inPlay && st.lives === 1);
    const label = ctx.startLabel(id);
    if (label !== shownLabel) { shownLabel = label; startBtn.textContent = label; }
  }

  return Object.assign(self, {
    root,
    power: $("#ignition"),
    screenHost: $("#dash-bezel"),
    themeColour: () => (ctx.settings.lights === "day" ? "#9C8466" : "#17110C"),

    init() {
      tuner.set(ctx.settings.freq);
      tuner.render();
      fuel.set(LIVES, { instant: true });
      bestTape.set(ctx.settings.best["lane-runner"] ?? 0);
      if (showing()) tuneScreen(tuner.freq);
    },

    /** The key is turned: bulb check and needle sweep, as a real car does on start-up. */
    powerOn({ byKeyboard }) {
      sound.ignition();
      Object.keys(lamps).forEach((k) => lamp(k, true));
      if (!ctx.reduceMotion()) { speed.set(240); fuel.set(LIVES); heat.set(LEVELS); }
      setTimeout(() => {
        Object.keys(lamps).forEach((k) => lamp(k, false));
        screen.power(true);
        self.enter();
        // Keyboard users carry on at the Start button; mouse and touch users keep their place.
        if (byKeyboard) startBtn.focus({ preventScroll: true });
        else $("#key").blur();
      }, ctx.reduceMotion() ? 200 : 1300);
    },

    /** Tune the radio to a station another look was showing. */
    follow(id) {
      const station = STATIONS.find((s) => s.id === id);
      if (station) tuner.set(station.freq);
    },

    enter() {
      sound.setIdle(true);
      tuneScreen(tuner.freq);
    },
    leave() {
      saveOdometer();
      sound.setIdle(false);
      sound.setEngine(0);
      sound.setStatic(0);
      speed.set(0);
    },

    beforePanel() {
      $("#gb-odo").textContent = Math.floor(odometer).toLocaleString("en-GB");
      $("#gb-trip-km").textContent = tripKm.toFixed(1);
    },

    notOnAir() {
      sound.clunk();
      flashReadout("No game here");
      announce("No game on this station. The games are on 88.1, 94.6, 101.3 and 107.9.");
    },

    on(name, detail) {
      if (name === "distance") addDistance(detail);
      else if (name === "lap") flashLamp("lap");
      else if (name === "over") saveOdometer();
    },

    frame,
  });
}
