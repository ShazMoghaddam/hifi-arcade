// Moon Hop's rules, played out in Node with a seeded random number generator.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createMoonHop, makeGround, groundAt, gravityFor, PADS, LANDER, MAX_LIVES, MAX_FUEL, REFUEL, THRUST, SAFE_FALL, SOFT_FALL,
} from "../js/games/moon-hop.js";
import { W } from "../js/engine/draw.js";

function seeded(seed = 3) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const STEP = 1 / 60;
const press = (...a) => new Set(a);

test("every new ground has three pads, one of each size, inside the screen and apart", () => {
  const rng = seeded(11);
  for (let i = 0; i < 200; i++) {
    const g = makeGround(rng);
    assert.equal(g.pads.length, 3);
    assert.deepEqual(g.pads.map((p) => p.mult).sort(), [1, 2, 3]);
    const sorted = [...g.pads].sort((a, b) => a.x - b.x);
    for (const p of sorted) assert.ok(p.x >= 0 && p.x + p.w <= W);
    for (let j = 1; j < sorted.length; j++) assert.ok(sorted[j].x > sorted[j - 1].x + sorted[j - 1].w, "pads overlap");
    // The ground is exactly flat across each pad
    for (const p of g.pads) for (let x = p.x; x <= p.x + p.w; x += 2) assert.equal(groundAt(g, x), p.y);
  }
  assert.deepEqual(PADS.map((p) => p.x), [1, 2, 3]);
  assert.ok(PADS[0].w > PADS[1].w && PADS[1].w > PADS[2].w, "smaller pads score more");
});

test("the thruster beats gravity at every level, so you can always climb", () => {
  for (let level = 1; level <= 10; level++) assert.ok(THRUST > gravityFor(level));
});

test("gravity pulls the lander down, and the thruster pushes it up and burns fuel", () => {
  const game = createMoonHop({ rng: seeded() });
  game.update(STEP, press("start"));
  const s = game.state;
  const y0 = s.lander.y;
  for (let i = 0; i < 30; i++) game.update(STEP);
  assert.ok(s.lander.y > y0, "falls");
  const vy = s.lander.vy;
  for (let i = 0; i < 30; i++) game.update(STEP, new Set(), press("thrust"));
  assert.ok(s.lander.vy < vy, "slows its fall");
  assert.ok(s.fuel < MAX_FUEL);
  assert.equal(s.thrusting, true);
});

test("with no fuel left, the thruster does nothing", () => {
  const game = createMoonHop({ rng: seeded() });
  game.start();
  const s = game.state;
  s.fuel = 0;
  const vy = s.lander.vy;
  game.update(STEP, new Set(), press("thrust", "left"));
  assert.ok(s.lander.vy > vy);
  assert.equal(s.thrusting, false);
});

function dropOnto(game, pad, vy, vx = 0) {
  const s = game.state;
  Object.assign(s.lander, { x: pad.x + pad.w / 2 - LANDER.w / 2, y: pad.y - LANDER.h - LANDER.legs - 0.5, vx, vy });
  // Gravity is switched off for the drop, so the touchdown speed is exactly the one asked for
  const gravity = s.level;
  for (let i = 0; i < 120 && s.phase === "flying"; i++) {
    s.lander.vy = vy;
    game.update(STEP);
  }
  return gravity;
}

test("a gentle touchdown on a pad scores 50 times its multiplier, and refuels", () => {
  const events = [];
  const game = createMoonHop({ rng: seeded(), events: { land: (d) => events.push(d) } });
  game.start();
  const s = game.state;
  const pad = s.ground.pads.find((p) => p.mult === 2);
  s.fuel = 40;
  dropOnto(game, pad, SAFE_FALL - 4);
  assert.equal(s.phase, "landed");
  assert.equal(s.score, 50 * 2);
  assert.equal(s.fuel, 40 + REFUEL);
  assert.equal(events[0].mult, 2);
});

test("a very soft landing earns the perfect-landing bonus", () => {
  const game = createMoonHop({ rng: seeded() });
  game.start();
  const pad = game.state.ground.pads.find((p) => p.mult === 3);
  dropOnto(game, pad, SOFT_FALL - 2);
  assert.equal(game.state.score, (50 + 25) * 3);
  assert.equal(game.state.lastLanding.soft, true);
});

test("coming down too fast, or off the pad, is a crash and costs a lander", () => {
  const game = createMoonHop({ rng: seeded() });
  game.start();
  const s = game.state;
  dropOnto(game, s.ground.pads[0], SAFE_FALL + 15);
  assert.equal(s.phase, "crashed");
  assert.equal(s.lives, MAX_LIVES - 1);
  for (let i = 0; i < 90; i++) game.update(STEP);
  assert.equal(s.phase, "flying", "a new lander after a moment");
  assert.ok(s.fuel >= 50, "with enough fuel for a fair try");

  // Sliding sideways onto a pad is a crash too
  dropOnto(game, s.ground.pads[0], 5, 40);
  assert.equal(s.phase, "crashed");
});

test("after a landing comes new ground and the next level", () => {
  const game = createMoonHop({ rng: seeded() });
  game.start();
  const s = game.state;
  const before = s.ground;
  dropOnto(game, s.ground.pads[0], 5);
  for (let i = 0; i < 90; i++) game.update(STEP);
  assert.equal(s.level, 2);
  assert.notEqual(s.ground, before);
  assert.equal(s.phase, "flying");
});

test("the third crash ends the game and records a new best", () => {
  const overs = [];
  const game = createMoonHop({ rng: seeded(), best: 10, events: { over: (d) => overs.push(d) } });
  game.start();
  const s = game.state;
  s.score = 75;
  for (let i = 0; i < MAX_LIVES; i++) {
    dropOnto(game, s.ground.pads[0], 80);
    for (let j = 0; j < 90 && s.mode === "playing"; j++) game.update(STEP);
  }
  assert.equal(s.mode, "over");
  assert.equal(overs[0].newBest, true);
  assert.equal(s.best, 75);
});

test("the handheld's A button starts and resumes but never pauses; Start pauses", () => {
  const game = createMoonHop({ rng: seeded() });
  game.update(STEP, press("fire"));
  assert.equal(game.state.mode, "playing");
  game.update(STEP, press("fire"));
  assert.equal(game.state.mode, "playing");
  assert.equal(game.holdsStart, true, "the centre button holds the thruster while flying");
  game.update(STEP, press("start"));
  assert.equal(game.state.mode, "paused");
  game.update(STEP, press("fire"));
  assert.equal(game.state.mode, "playing");
});

test("a careful autopilot can land, so every ground is landable", () => {
  for (let seed = 1; seed <= 30; seed++) {
    const game = createMoonHop({ rng: seeded(seed) });
    game.start();
    const s = game.state;
    const pad = s.ground.pads.find((p) => p.mult === 1);
    const target = pad.x + pad.w / 2 - LANDER.w / 2;
    for (let i = 0; i < 60 * 40 && s.phase === "flying"; i++) {
      const L = s.lander;
      const held = new Set();
      // Steer over the pad, gently
      const dx = target - L.x;
      const wantVx = Math.max(-40, Math.min(40, dx * 0.8));
      if (L.vx < wantVx - 1) held.add("right");
      if (L.vx > wantVx + 1) held.add("left");
      // Keep high until over the pad, then come down slowly
      const over = Math.abs(dx) < 6;
      const wantVy = over ? 6 : (L.y > 60 ? -10 : 4);
      if (L.vy > wantVy) held.add("thrust");
      game.update(STEP, new Set(), held);
    }
    assert.equal(s.phase, "landed", `seed ${seed} did not land`);
  }
});
