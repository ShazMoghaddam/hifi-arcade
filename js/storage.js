// Settings and the odometer, saved in the browser only. Nothing here ever leaves the device.
// Storage can be missing or full (private browsing, strict settings), so every read and write
// is guarded and the dash still works without it.

const KEY = "hifi-arcade:v1";

export const DEFAULTS = Object.freeze({
  sound: true,
  glow: true,
  shake: true,
  flash: true,
  lights: "night",
  look: "dash",
  lamp: true,
  freq: 88.1,
  channel: 2,
  pocketGame: "lane-runner",
  odometer: 0,
  best: Object.freeze({}),
});

export const GAME_IDS = Object.freeze(["lane-runner", "brick-burst", "moon-hop", "chopper"]);
export const CHANNELS = Object.freeze({ min: 2, max: 13 });

const LIGHTS = new Set(["night", "day"]);
const LOOKS = new Set(["dash", "tv", "pocket"]);

/** Keep only known keys with sensible values, so an old or edited save can't break the dash. */
export function clean(raw) {
  const out = { ...DEFAULTS };
  if (!raw || typeof raw !== "object") return out;
  if (typeof raw.sound === "boolean") out.sound = raw.sound;
  if (typeof raw.glow === "boolean") out.glow = raw.glow;
  if (typeof raw.shake === "boolean") out.shake = raw.shake;
  if (typeof raw.flash === "boolean") out.flash = raw.flash;
  if (LIGHTS.has(raw.lights)) out.lights = raw.lights;
  if (LOOKS.has(raw.look)) out.look = raw.look;
  if (Number.isFinite(raw.freq) && raw.freq >= 88 && raw.freq <= 108) out.freq = Math.round(raw.freq * 10) / 10;
  if (Number.isFinite(raw.odometer) && raw.odometer >= 0) out.odometer = raw.odometer;
  if (typeof raw.lamp === "boolean") out.lamp = raw.lamp;
  if (Number.isInteger(raw.channel) && raw.channel >= CHANNELS.min && raw.channel <= CHANNELS.max) out.channel = raw.channel;
  if (GAME_IDS.includes(raw.pocketGame)) out.pocketGame = raw.pocketGame;
  // A best score for each game. Saves from v0.2.0 and earlier kept one number, which was
  // always Lane Runner's, so it carries over there.
  const best = {};
  if (Number.isFinite(raw.best) && raw.best >= 0) best["lane-runner"] = Math.floor(raw.best);
  else if (raw.best && typeof raw.best === "object") {
    for (const id of GAME_IDS) if (Number.isFinite(raw.best[id]) && raw.best[id] >= 0) best[id] = Math.floor(raw.best[id]);
  }
  out.best = best;
  return out;
}

export function createStore(backend = globalThis.localStorage) {
  let state;
  let fresh = true; // nothing saved yet: a first visit
  try {
    const raw = backend?.getItem(KEY) ?? null;
    fresh = raw === null;
    state = clean(JSON.parse(raw ?? "null"));
  } catch {
    state = { ...DEFAULTS };
  }
  return {
    get: () => ({ ...state }),
    /** True on a first visit, before anything has been saved. */
    get fresh() { return fresh; },
    set(patch) {
      state = clean({ ...state, ...patch });
      fresh = false;
      try {
        backend?.setItem(KEY, JSON.stringify(state));
      } catch {
        // Storage full or blocked: keep going with what's in memory.
      }
      return { ...state };
    },
  };
}
