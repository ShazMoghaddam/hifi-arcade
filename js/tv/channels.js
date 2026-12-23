// The TV's channels: 2 to 13, as on a 70s VHF dial. Each game is on its own channel, the
// others are static, and the last channel hides the credits.
import { STATIONS } from "../dash/stations.js";

export const FIRST = 2;
export const LAST = 13;

export const CHANNEL_STATIONS = Object.freeze({ 2: "lane-runner", 4: "brick-burst", 7: "moon-hop", 9: "chopper", 13: "night-owl" });

/** The station on a channel, or null if there's nothing there. */
export const stationOn = (channel) => CHANNEL_STATIONS[channel] ?? null;

/** The channel a station is on. */
export const channelFor = (id) => Number(Object.keys(CHANNEL_STATIONS).find((c) => CHANNEL_STATIONS[c] === id) ?? FIRST);

export const nameOf = (id) => STATIONS.find((s) => s.id === id)?.name ?? "";

/** Games are printed bold on the dial; the credits channel is a secret, so it isn't. */
export const isGameChannel = (channel) => {
  const id = stationOn(channel);
  return Boolean(id) && !STATIONS.find((s) => s.id === id)?.hidden;
};

/** The next game channel after this one, going round, skipping static and the secret. */
export function nextGameChannel(channel) {
  for (let i = 1; i <= LAST - FIRST + 1; i++) {
    const c = FIRST + ((channel - FIRST + i) % (LAST - FIRST + 1));
    if (isGameChannel(c)) return c;
  }
  return channel;
}

/** Where a channel sits on the knob, in degrees: 2 at the lower left round to 13 at the lower right. */
export const angleFor = (channel) => -150 + ((channel - FIRST) * 300) / (LAST - FIRST);

/** The closest channel to an angle on the knob. */
export function channelAt(degrees) {
  const c = Math.round(FIRST + ((degrees + 150) * (LAST - FIRST)) / 300);
  return Math.max(FIRST, Math.min(LAST, c));
}
