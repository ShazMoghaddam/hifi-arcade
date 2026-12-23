// Hi-Fi Arcade: the core that every look shares. It owns the games, the game screen, the
// controls, the settings and the sound, and hands the screen to whichever look is showing:
// the Night drive car dash (js/looks/dash.js) or the Avocado den TV (js/looks/tv.js).
// Switching looks keeps your game exactly where it was, paused.
import { createStore } from "./storage.js";
import { sound } from "./audio.js";
import { createScreen } from "./engine/screen.js";
import { createInput } from "./engine/input.js";
import { createLaneRunner } from "./games/lane-runner.js";
import { createBrickBurst } from "./games/brick-burst.js";
import { createDashLook } from "./looks/dash.js";
import { createTvLook } from "./looks/tv.js";
import { nameOf } from "./tv/channels.js";
import { registerOffline, setupInstall, createWakeLock } from "./install.js";

registerOffline();

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const body = document.body;
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = createStore();
let settings = store.get();
let powered = false; // the car's engine is running, or the TV is switched on

// The game screen draws text in VT323; make sure it has loaded before the first frame.
document.fonts?.load("16px VT323");

// ---------- Messages for screen readers ----------
const status = $("#status");
function announce(text) { status.textContent = ""; requestAnimationFrame(() => { status.textContent = text; }); }

// ---------- Games ----------
// Every look hears about what happens in a game through `look.on(event, detail)`, so the dash
// can flash a lamp or the TV can clatter its flaps, while the sounds and messages live here.
const input = createInput();
let look = null;
const tell = (name, detail) => look?.on?.(name, detail);

function saveBest(id, best) {
  settings = store.set({ best: { ...settings.best, [id]: best } });
}

function commonEvents(id) {
  return {
    pause() { announce("Paused."); tell("pause"); },
    resume() { announce("Carry on."); tell("resume"); },
    level({ level }) { sound.levelUp(); announce(`Level ${level}.`); tell("level", { level }); },
    over({ score, best, newBest }) {
      tell("over", { id, score, best, newBest });
      if (newBest) {
        saveBest(id, best);
        sound.chime();
        announce(`Game over. New best: ${score}.`);
      } else {
        announce(`Game over. You scored ${score}. Your best is ${best}.`);
      }
    },
  };
}

const games = {
  "lane-runner": createLaneRunner({
    best: settings.best["lane-runner"] ?? 0,
    events: {
      ...commonEvents("lane-runner"),
      start() { sound.start(); announce("Go. Steer with the arrow keys or the steering buttons."); },
      steer() { sound.tick(); },
      distance(metres) { tell("distance", metres); },
      lap({ lap }) { sound.lap(); tell("lap"); announce(`Lap ${lap}.`); },
      crash({ lives }) {
        sound.crash();
        if (settings.shake && !reduceMotion()) navigator.vibrate?.(90);
        if (lives > 0) announce(lives === 1 ? "Crash. Last life." : `Crash. ${lives} lives left.`);
      },
      fuel({ lives }) { sound.fuel(); announce(`Fuel. ${lives} lives.`); },
      bonus() { sound.fuel(); },
    },
  }),
  "brick-burst": createBrickBurst({
    best: settings.best["brick-burst"] ?? 0,
    events: {
      ...commonEvents("brick-burst"),
      start() { sound.start(); announce("Ball ready. Move the paddle with the arrow keys or buttons, and press Start to launch."); },
      launch() { sound.launch(); },
      paddle() { sound.paddle(); },
      wall() { sound.wall(); },
      brick({ row }) { sound.brick(row); },
      lost({ lives }) {
        sound.lost();
        if (settings.shake && !reduceMotion()) navigator.vibrate?.(60);
        if (lives > 0) announce(lives === 1 ? "Ball lost. Last ball." : `Ball lost. ${lives} balls left.`);
      },
    },
  }),
};

/** What the Start button says right now, for the game on screen. */
function startLabel(id) {
  const game = games[id];
  if (!game) return "Start";
  const st = game.state;
  if (st.mode === "playing") return st.served === false ? "Launch" : "Pause";
  return { ready: "Start", paused: "Resume", over: "Again" }[st.mode] ?? "Start";
}

// ---------- The game screen ----------
const wakeLock = createWakeLock();
let shownMode = "";
const screen = createScreen($("#screen"), {
  games,
  input,
  drawOptions: () => ({ shake: settings.shake, flash: settings.flash }),
  onFrame() {
    const id = screen.station;
    const game = games[id] ?? null;
    look?.frame(id, game);
    const mode = game?.state.mode ?? "none";
    if (mode !== shownMode) {
      shownMode = mode;
      wakeLock.set(mode === "playing");
    }
  },
});

// ---------- Settings: every switch, knob and checkbox in every look stays in step ----------
function apply(patch) {
  settings = store.set(patch);
  body.dataset.glow = settings.glow ? "on" : "off";
  body.dataset.lights = settings.lights;
  body.dataset.lamp = settings.lamp ? "on" : "off";
  sound.setEnabled(settings.sound);
  const on = { sound: settings.sound, glow: settings.glow, lights: settings.lights === "night", shake: settings.shake, flash: settings.flash, lamp: settings.lamp };
  for (const btn of $$("[data-setting]:not(input)")) btn.setAttribute("aria-pressed", String(on[btn.dataset.setting]));
  for (const box of $$(".glovebox input[type=checkbox]")) box.checked = on[box.dataset.setting];
  for (const radio of $$('.glovebox input[name="look"]')) radio.checked = radio.value === settings.look;
  for (const knob of $$("[data-volume]")) {
    knob.setAttribute("aria-pressed", String(settings.sound));
    knob.setAttribute("aria-label", settings.sound ? "Volume: sound on. Turn to mute." : "Volume: muted. Turn to switch sound on.");
  }
  looks[settings.look]?.themeColour && $('meta[name="theme-color"]').setAttribute("content", looks[settings.look].themeColour());
}

const SAID = {
  sound: (s) => (s.sound ? "Sound on." : "Sound off."),
  glow: (s) => (s.glow ? "Screen glow on." : "Screen glow off."),
  lights: (s) => (s.lights === "night" ? "Night lights on." : "Day look."),
  shake: (s) => (s.shake ? "Screen shake on." : "Screen shake off."),
  flash: (s) => (s.flash ? "Flashing on." : "Flashing off."),
  lamp: (s) => (s.lamp ? "Lamp on." : "Lamp off."),
};

function toggle(key) {
  const patch = key === "lights" ? { lights: settings.lights === "night" ? "day" : "night" } : { [key]: !settings[key] };
  sound.tick();
  apply(patch);
  announce(SAID[key](settings));
}

// ---------- Controls: buttons, keys, taps and gamepads all become the same actions ----------
function press(action) {
  if (!powered) return;
  if (!games[screen.station]) {
    if (action === "start") look?.notOnAir();
    return;
  }
  input.push(action);
}

// Buttons marked data-action work in every look. A press counts once; holding keeps the
// direction held, for Brick Burst's paddle.
for (const btn of $$("[data-action]")) {
  const action = btn.dataset.action;
  const holds = action === "left" || action === "right";
  btn.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    press(action);
    if (holds) {
      input.hold(action, true);
      btn.setPointerCapture?.(e.pointerId);
      const letGo = () => { input.hold(action, false); btn.removeEventListener("pointerup", letGo); btn.removeEventListener("pointercancel", letGo); };
      btn.addEventListener("pointerup", letGo);
      btn.addEventListener("pointercancel", letGo);
    }
  });
  // Enter and Space on a focused button arrive as a click with no pointer: one press.
  btn.addEventListener("click", (e) => { if (e.detail === 0) press(action); });
}

// Tap the screen: the left half moves left and the right half moves right (held for as long as
// your finger is down), and a tap on a title or game-over card starts a game.
$("#screen").addEventListener("pointerdown", (e) => {
  const game = games[screen.station];
  if (!game || game.state.mode !== "playing") return press("start");
  const r = e.currentTarget.getBoundingClientRect();
  const dir = e.clientX - r.left < r.width / 2 ? "left" : "right";
  press(dir);
  input.hold(dir, true);
  const canvas = e.currentTarget;
  canvas.setPointerCapture?.(e.pointerId);
  const letGo = () => { input.hold(dir, false); canvas.removeEventListener("pointerup", letGo); canvas.removeEventListener("pointercancel", letGo); };
  canvas.addEventListener("pointerup", letGo);
  canvas.addEventListener("pointercancel", letGo);
});

const keysDown = new Set();
addEventListener("keydown", (e) => {
  if (!powered || glovebox.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.closest?.("[role=slider], input, textarea, select")) return;
  const dir = { ArrowLeft: "left", ArrowRight: "right" }[e.key];
  if (dir) {
    e.preventDefault();
    if (!keysDown.has(e.key)) { keysDown.add(e.key); press(dir); input.hold(dir, true); }
    return;
  }
  if (e.repeat) return;
  const onButton = e.target.closest?.("button, a");
  if (e.key === "Escape") press("pause");
  else if (e.key === " " && !onButton) { e.preventDefault(); press("start"); }
});
addEventListener("keyup", (e) => {
  const dir = { ArrowLeft: "left", ArrowRight: "right" }[e.key];
  if (dir && keysDown.delete(e.key)) input.hold(dir, false);
});
// Leaving the window lets go of everything, so the paddle never slides off by itself.
addEventListener("blur", () => { keysDown.clear(); input.release(); });

// ---------- Settings panel: the glovebox in the car, the drawer under the TV ----------
const glovebox = $("#glovebox");
function pauseAll() { Object.values(games).forEach((g) => g.pause()); }
for (const opener of $$("[data-open-panel]")) {
  opener.addEventListener("click", () => {
    pauseAll();
    look.beforePanel?.();
    sound.latch();
    glovebox.showModal();
  });
}
$("#close-glovebox").addEventListener("click", () => { sound.latch(); glovebox.close(); });
glovebox.addEventListener("click", (e) => { if (e.target === glovebox) glovebox.close(); });
$$(".glovebox input[type=checkbox]").forEach((box) => box.addEventListener("change", () => toggle(box.dataset.setting)));
$$('.glovebox input[name="look"]').forEach((radio) => radio.addEventListener("change", () => {
  if (radio.checked) { glovebox.close(); switchLook(radio.value); }
}));

// ---------- Looks ----------
const ctx = {
  $, $$, sound, screen, games, announce, toggle, press, reduceMotion, startLabel, nameOf,
  get settings() { return settings; },
  save(patch) { settings = store.set(patch); },
  isShowing: (l) => l === look,
  switchLook: (name) => switchLook(name),
};
const looks = { dash: createDashLook(ctx), tv: createTvLook(ctx) };

/** Show one look: its body class, its panel wording, and the game screen moved into its set. */
function show(name) {
  look = looks[name];
  body.classList.toggle("theme-dash", name === "dash");
  body.classList.toggle("theme-tv", name === "tv");
  body.dataset.look = name;
  for (const [n, l] of Object.entries(looks)) l.root.hidden = n !== name;
  for (const [n, l] of Object.entries(looks)) l.power.hidden = n !== name || powered;
  for (const el of $$("[data-panel-for]")) el.hidden = el.dataset.panelFor !== name;
  screen.moveTo(look.screenHost);
  apply({ look: name });
}

function switchLook(name) {
  if (!looks[name] || look === looks[name]) return;
  pauseAll();
  const carry = screen.station; // the game on screen comes with you to the new look
  look.leave?.();
  show(name);
  look.follow?.(carry);
  sound.clunk();
  if (powered) look.enter();
  announce(name === "tv" ? "Woodgrain TV. Turn the channel knob to pick a game." : "Car dashboard. Tune the radio to pick a game.");
}

// ---------- Switching on: the car's key, or the TV's pull knob ----------
const main = $("#main");
const foot = $(".site-foot");
main.inert = true;
foot.inert = true;

for (const btn of $$("[data-power-on]")) {
  btn.addEventListener("click", async (e) => {
    if (powered) return;
    const byKeyboard = e.detail === 0; // a click from Enter or Space has no click count
    btn.classList.add("is-turned");
    await sound.unlock();
    sound.setEnabled(settings.sound);
    powered = true;
    body.dataset.engine = "on";
    look.power.classList.add("is-gone");
    main.inert = false;
    foot.inert = false;
    look.powerOn({ byKeyboard });
  });
}

// ---------- Install ----------
setupInstall({ button: $("#install"), note: $("#install-note") });

// ---------- Start-up ----------
// Phones open on whichever look you used last; the pocket handheld will become their first look when it arrives.
show(settings.look);
looks.dash.init();
looks.tv.init();
$("[data-power-on]", look.power).focus({ preventScroll: true });
