// Lane Runner's rules, played out in Node with a seeded random number generator.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createLaneRunner, kmhFor, LANES, PLAYER_Y, MAX_LIVES, MAX_LEVEL, LAP_METRES } from "../js/games/lane-runner.js";
import { angleFor, ticks } from "../js/dash/dial-math.js";

// A small, repeatable random number generator (mulberry32).
function seeded(seed = 7) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STEP = 1 / 60;
const run = (game, seconds, actions = new Set()) => {
  for (let i = 0; i < seconds * 60; i++) game.update(STEP, i === 0 ? actions : new Set());
};

test("the game waits for Start, then begins with full lives at level 1", () => {
  const game = createLaneRunner({ rng: seeded() });
  run(game, 1);
  assert.equal(game.state.mode, "ready");
  game.update(STEP, new Set(["start"]));
  assert.equal(game.state.mode, "playing");
  assert.equal(game.state.lives, MAX_LIVES);
  assert.equal(game.state.level, 1);
});

test("steering moves one lane per press and stops at the edges", () => {
  const game = createLaneRunner({ rng: seeded() });
  game.start();
  game.update(STEP, new Set(["left"]));
  assert.equal(game.state.lane, 0);
  game.update(STEP, new Set(["left"]));
  assert.equal(game.state.lane, 0);
  game.update(STEP, new Set(["right"]));
  game.update(STEP, new Set(["right"]));
  game.update(STEP, new Set(["right"]));
  assert.equal(game.state.lane, 2);
});

test("speeds are whole steps of 20 km/h, so the speedometer needle rests on a mark", () => {
  const marks = ticks(0, 240, 20).map((v) => angleFor(v, 0, 240));
  for (let level = 1; level <= MAX_LEVEL; level++) {
    const kmh = kmhFor(level);
    assert.equal(kmh % 20, 0);
    assert.ok(marks.includes(angleFor(kmh, 0, 240)), `level ${level}`);
  }
});

test("a row of traffic never blocks all three lanes", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const game = createLaneRunner({ rng: seeded(seed) });
    game.start();
    game.state.invulnerable = 9999; // drive through everything, just to watch the traffic
    for (let i = 0; i < 60 * 60; i++) {
      game.update(STEP);
      const rows = new Map();
      for (const car of game.state.traffic) {
        const key = Math.round(car.y);
        rows.set(key, (rows.get(key) ?? 0) + 1);
      }
      for (const count of rows.values()) assert.ok(count < 3, `seed ${seed}: three cars in one row`);
    }
  }
});

test("after a two-car row, the next gap is always within one lane of the last", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const game = createLaneRunner({ rng: seeded(seed) });
    game.start();
    game.state.invulnerable = Infinity;
    let lastGap = null;
    let seen = 0;
    const known = new WeakSet();
    for (let i = 0; i < 60 * 120; i++) {
      game.update(STEP);
      const fresh = game.state.traffic.filter((c) => !known.has(c));
      fresh.forEach((c) => known.add(c));
      if (fresh.length === 2) {
        const gap = [0, 1, 2].find((l) => !fresh.some((c) => c.lane === l));
        if (lastGap !== null) assert.ok(Math.abs(gap - lastGap) <= 1, `seed ${seed}: gap jumped from ${lastGap} to ${gap}`);
        lastGap = gap;
        seen += 1;
      } else if (fresh.length === 1) {
        lastGap = null; // a single car leaves two gaps, so any next gap is reachable
      }
    }
    assert.ok(seen > 0, `seed ${seed}: no two-car rows to check`);
  }
});

test("a crash costs a life, and the player is safe for a moment after", () => {
  const game = createLaneRunner({ rng: seeded() });
  game.start();
  game.state.traffic.push({ lane: game.state.lane, y: PLAYER_Y, colour: "#fff" });
  game.update(STEP);
  assert.equal(game.state.lives, MAX_LIVES - 1);
  assert.ok(game.state.invulnerable > 0);
  game.state.traffic.push({ lane: game.state.lane, y: PLAYER_Y, colour: "#fff" });
  game.update(STEP);
  assert.equal(game.state.lives, MAX_LIVES - 1, "no second crash while flashing");
});

test("the last crash ends the game and saves a new best", () => {
  const events = [];
  const game = createLaneRunner({ rng: seeded(), best: 10, events: { over: (e) => events.push(e) } });
  game.start();
  run(game, 3);
  for (let i = 0; i < MAX_LIVES; i++) {
    game.state.invulnerable = 0;
    game.state.traffic.push({ lane: game.state.lane, y: PLAYER_Y, colour: "#fff" });
    game.update(STEP);
  }
  assert.equal(game.state.mode, "over");
  assert.equal(events.length, 1);
  assert.equal(events[0].newBest, true);
  assert.ok(events[0].best > 10);
});

test("a fuel can gives back a life, but never more than full", () => {
  const game = createLaneRunner({ rng: seeded() });
  game.start();
  game.state.lives = 1;
  game.state.pickups.push({ lane: game.state.lane, y: PLAYER_Y });
  game.update(STEP);
  assert.equal(game.state.lives, 2);
  game.state.lives = MAX_LIVES;
  game.state.pickups.push({ lane: game.state.lane, y: PLAYER_Y });
  game.update(STEP);
  assert.equal(game.state.lives, MAX_LIVES);
});

test("laps, levels and distance add up, and the score never goes backwards", () => {
  const laps = [];
  let metres = 0;
  const game = createLaneRunner({ rng: seeded(3), events: { lap: (e) => laps.push(e.lap), distance: (m) => { metres += m; } } });
  game.start();
  game.state.invulnerable = Infinity;
  let last = 0;
  for (let i = 0; i < 60 * 90; i++) {
    game.update(STEP);
    assert.ok(game.state.score >= last);
    last = game.state.score;
  }
  assert.ok(Math.abs(metres - game.state.distance) < 1e-6);
  assert.equal(laps.length, Math.floor(game.state.distance / LAP_METRES));
  assert.ok(game.state.level > 1 && game.state.level <= MAX_LEVEL);
});

test("Start pauses and resumes, and nothing moves while paused", () => {
  const game = createLaneRunner({ rng: seeded() });
  game.start();
  run(game, 1);
  game.update(STEP, new Set(["start"]));
  assert.equal(game.state.mode, "paused");
  const d = game.state.distance;
  run(game, 2);
  assert.equal(game.state.distance, d);
  game.update(STEP, new Set(["start"]));
  assert.equal(game.state.mode, "playing");
  game.pause();
  assert.equal(game.state.mode, "paused");
});

test("the player's car always sits in a lane", () => {
  const game = createLaneRunner({ rng: seeded() });
  game.start();
  game.update(STEP, new Set(["right"]));
  run(game, 1);
  assert.ok(Math.abs(game.state.x - LANES[2]) < 0.5);
});
