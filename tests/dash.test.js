// Checks for the dashboard's logic: the tuner, the gauge maths and the saved settings.
import { test } from "node:test";
import assert from "node:assert/strict";
import { BAND, STATIONS, CLEAR, FADE, tune, nearest, signal, dialPosition, freqAt, presetStations } from "../js/dash/stations.js";
import { angleFor, polar, ticks, counterDigits } from "../js/dash/dial-math.js";
import { createStore, clean, DEFAULTS } from "../js/storage.js";

test("tuning stays on the FM band in 0.1 MHz steps", () => {
  assert.equal(tune(87), BAND.min);
  assert.equal(tune(120), BAND.max);
  assert.equal(tune(94.64), 94.6);
  assert.equal(tune("not a number"), BAND.min);
});

test("every station sits on the band, on a 0.1 step, and the four presets are numbered 1 to 4", () => {
  for (const s of STATIONS) {
    assert.ok(s.freq >= BAND.min && s.freq <= BAND.max, s.name);
    assert.equal(tune(s.freq), s.freq, s.name);
  }
  assert.deepEqual(presetStations().map((s) => s.preset), [1, 2, 3, 4]);
  assert.ok(STATIONS.some((s) => s.hidden), "there is a hidden station to find");
});

test("signal is clear on a station, fades through the static, and is lost between stations", () => {
  assert.equal(signal(88.1), 1);
  assert.equal(signal(88.1 + CLEAR - 0.01), 1);
  const mid = signal(94.6 + (CLEAR + FADE) / 2);
  assert.ok(mid > 0 && mid < 1);
  assert.equal(signal(91.5), 0);
  assert.equal(nearest(95).station.id, "brick-burst");
});

test("the dial position and the frequency convert both ways", () => {
  assert.equal(dialPosition(88), 0);
  assert.equal(dialPosition(108), 1);
  for (const s of STATIONS) assert.equal(freqAt(dialPosition(s.freq)), s.freq);
  assert.equal(freqAt(-1), 88);
  assert.equal(freqAt(2), 108);
});

test("gauges sweep 270 degrees, and a needle on a tick value points exactly at that tick", () => {
  assert.equal(angleFor(0, 0, 240), -135);
  assert.equal(angleFor(240, 0, 240), 135);
  assert.equal(angleFor(120, 0, 240), 0);
  assert.equal(angleFor(999, 0, 240), 135);
  ticks(0, 240, 20).forEach((v, i) => assert.equal(angleFor(v, 0, 240), -135 + 22.5 * i));
  const [x, y] = polar(100, 100, 50, 90);
  assert.ok(Math.abs(x - 150) < 1e-9 && Math.abs(y - 100) < 1e-9);
});

test("tick lists have no floating-point drift", () => {
  assert.deepEqual(ticks(0, 1, 0.1).at(-1), 1);
  assert.equal(ticks(0, 240, 20).length, 13);
});

test("counters show fixed-width digits and stop at their largest value", () => {
  assert.equal(counterDigits(1250), "001250");
  assert.equal(counterDigits(12.9), "000012");
  assert.equal(counterDigits(-5), "000000");
  assert.equal(counterDigits(1e9), "999999");
  assert.equal(counterDigits(37, 4), "0037");
});

const memory = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), data };
};

test("settings save, load and survive a broken or edited save", () => {
  const backend = memory();
  const a = createStore(backend);
  assert.deepEqual(a.get(), { ...DEFAULTS });
  a.set({ sound: false, lights: "day", freq: 99.94, odometer: 12.5 });
  const b = createStore(backend);
  assert.equal(b.get().sound, false);
  assert.equal(b.get().lights, "day");
  assert.equal(b.get().freq, 99.9);
  assert.equal(b.get().odometer, 12.5);

  backend.setItem("hifi-arcade:v1", "{not json");
  assert.deepEqual(createStore(backend).get(), { ...DEFAULTS });

  assert.deepEqual(clean({ lights: "disco", look: "spaceship", freq: 200, odometer: -3, best: "lots" }), { ...DEFAULTS });
});

test("the dash keeps working when storage is blocked", () => {
  const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  const store = createStore(blocked);
  assert.equal(store.set({ sound: false }).sound, false);
});

test("each game keeps its own best, and an old single best carries over to Lane Runner", () => {
  assert.deepEqual(clean({ best: 4820 }).best, { "lane-runner": 4820 });
  assert.deepEqual(clean({ best: { "lane-runner": 10, "brick-burst": 990, pong: 5, chopper: -1 } }).best, { "lane-runner": 10, "brick-burst": 990 });
});

test("the TV look, the den lamp and the channel are saved, and odd values are ignored", () => {
  assert.equal(clean({ look: "tv" }).look, "tv");
  assert.equal(clean({ lamp: false }).lamp, false);
  assert.equal(clean({ channel: 9 }).channel, 9);
  assert.equal(clean({ channel: 14 }).channel, DEFAULTS.channel);
  assert.equal(clean({ channel: 4.5 }).channel, DEFAULTS.channel);
});

test("a first visit is told apart from a return visit, and the pocket look is saved", () => {
  const backend = memory();
  const a = createStore(backend);
  assert.equal(a.fresh, true);
  a.set({ look: "pocket" });
  assert.equal(a.fresh, false);
  const b = createStore(backend);
  assert.equal(b.fresh, false);
  assert.equal(b.get().look, "pocket");
});
