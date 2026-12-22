// Shared maths for round gauges. Gauges sweep 270 degrees, from -135 (bottom left)
// through 0 (straight up) to +135 (bottom right), like the instruments they copy.

export const SWEEP = 270;
export const START = -135;

/** Needle angle in degrees for a value, clamped to the gauge's range. */
export function angleFor(value, min, max) {
  const v = Math.min(max, Math.max(min, value));
  return START + (SWEEP * (v - min)) / (max - min);
}

/** A point on a circle, with 0 degrees pointing straight up and angles running clockwise. */
export function polar(cx, cy, r, deg) {
  const t = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(t), cy - r * Math.cos(t)];
}

/** Every tick value from min to max, `step` apart, without floating-point drift. */
export function ticks(min, max, step) {
  const n = Math.round((max - min) / step);
  return Array.from({ length: n + 1 }, (_, i) => Math.round((min + i * step) * 1000) / 1000);
}

/** A number as fixed-width counter digits, capped at the largest value that fits. */
export function counterDigits(n, width = 6) {
  const cap = 10 ** width - 1;
  const v = Math.min(cap, Math.max(0, Math.floor(Number(n) || 0)));
  return String(v).padStart(width, "0");
}
