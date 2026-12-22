// The FM band, and the games that live on it. Each game is a station; tuning near one
// fades its picture and sound in through the static.

export const BAND = Object.freeze({ min: 88, max: 108 });

export const STATIONS = Object.freeze([
  { freq: 88.1, id: "lane-runner", name: "Lane Runner", short: "Lane", preset: 1 },
  { freq: 94.6, id: "brick-burst", name: "Brick Burst", short: "Brick", preset: 2 },
  { freq: 101.3, id: "moon-hop", name: "Moon Hop", short: "Moon", preset: 3 },
  { freq: 107.9, id: "chopper", name: "Chopper", short: "Chop", preset: 4 },
  // Not on a preset button: you have to find it on the dial.
  { freq: 99.9, id: "night-owl", name: "Night Owl FM", short: "Owl", preset: null, hidden: true },
].map(Object.freeze));

// Within this distance a station comes in clear; past FADE it is lost in the static.
export const CLEAR = 0.15;
export const FADE = 0.6;

/** Keep a frequency on the band and on the 0.1 MHz steps a real dial clicks through. */
export function tune(freq) {
  const f = Math.min(BAND.max, Math.max(BAND.min, Number(freq) || BAND.min));
  return Math.round(f * 10) / 10;
}

/** The closest station to a frequency, and how far away it is in MHz. */
export function nearest(freq) {
  let best = STATIONS[0];
  for (const s of STATIONS) if (Math.abs(s.freq - freq) < Math.abs(best.freq - freq)) best = s;
  return { station: best, distance: Math.abs(best.freq - freq) };
}

/** Signal strength from 0 (all static) to 1 (clear), for the station nearest to `freq`. */
export function signal(freq) {
  const { distance } = nearest(freq);
  if (distance <= CLEAR) return 1;
  if (distance >= FADE) return 0;
  return 1 - (distance - CLEAR) / (FADE - CLEAR);
}

/** Where a frequency sits along the dial, from 0 (88 MHz) to 1 (108 MHz). */
export function dialPosition(freq) {
  return (freq - BAND.min) / (BAND.max - BAND.min);
}

/** The frequency for a position along the dial, snapped to 0.1 MHz. */
export function freqAt(position) {
  return tune(BAND.min + Math.min(1, Math.max(0, position)) * (BAND.max - BAND.min));
}

export const presetStations = () => STATIONS.filter((s) => s.preset !== null);
