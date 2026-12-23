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
  freq: 88.1,
  odometer: 0,
  best: 0,
});

const LIGHTS = new Set(["night", "day"]);
const LOOKS = new Set(["dash"]);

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
  if (Number.isFinite(raw.best) && raw.best >= 0) out.best = Math.floor(raw.best);
  return out;
}

export function createStore(backend = globalThis.localStorage) {
  let state;
  try {
    state = clean(JSON.parse(backend?.getItem(KEY) ?? "null"));
  } catch {
    state = { ...DEFAULTS };
  }
  return {
    get: () => ({ ...state }),
    set(patch) {
      state = clean({ ...state, ...patch });
      try {
        backend?.setItem(KEY, JSON.stringify(state));
      } catch {
        // Storage full or blocked: keep going with what's in memory.
      }
      return { ...state };
    },
  };
}
