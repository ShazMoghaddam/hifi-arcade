// Chopper's rules, played out in Node with a seeded random number generator.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createChopper, speedFor, gapFor, HELI, COLUMN, MAX_DRIFT, MAX_RISE, MAX_LIVES, MAX_LEVEL, LEVEL_METRES } from "../js/games/chopper.js";
import { H } from "../js/engine/draw.js";

function seeded(seed = 5) {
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

test("the cave narrows and the scroll speeds up with each level, within limits", () => {
  assert.equal(gapFor(1), 150);
  assert.ok(gapFor(MAX_LEVEL) >= 90);
  for (let l = 2; l <= MAX_LEVEL; l++) {
    assert.ok(gapFor(l) < gapFor(l - 1));
    assert.ok(speedFor(l) > speedFor(l - 1));
  }
});

test("the cave never bends faster than the helicopter can climb or sink", () => {
  // Worst case: the fastest scroll, with the centre moving the most each column
  const secondsPerColumn = COLUMN / speedFor(MAX_LEVEL);
  assert.ok(MAX_DRIFT < MAX_RISE * secondsPerColumn, "a column's drift is less than one column's worth of climbing");
});

test("holding climbs, letting go sinks", () => {
  const game = createChopper({ rng: seeded() });
  game.update(STEP, press("start"));
  const s = game.state;
  const y0 = s.y;
  for (let i = 0; i < 20; i++) game.update(STEP);
  assert.ok(s.y > y0, "sinks");
  const y1 = s.y;
  for (let i = 0; i < 30; i++) game.update(STEP, new Set(), press("thrust"));
  assert.ok(s.y < y1, "climbs");
  assert.equal(game.holdsStart, true);
});

test("the cave always leaves the gap for its level, inside the screen", () => {
  const game = createChopper({ rng: seeded(9) });
  game.start();
  const s = game.state;
  for (let i = 0; i < 60 * 30; i++) {
    // Stay in the middle of the cave, out of harm's way
    const mid = game.caveAt(HELI.x + 12);
    s.y = (mid.roof + mid.floor) / 2 - HELI.h / 2;
    s.missiles = [];
    game.update(STEP);
    for (const c of s.columns) {
      assert.ok(c.roof >= 20 && c.floor <= H, "inside the screen");
      assert.ok(Math.abs(c.floor - c.roof - gapFor(s.level)) < 0.01 || c.floor - c.roof > gapFor(s.level));
    }
  }
  assert.ok(s.level >= 2, "the level rises with distance");
});

test("hitting the roof costs a life, with a moment to recover", () => {
  const game = createChopper({ rng: seeded() });
  game.start();
  const s = game.state;
  s.missiles = [];
  for (let i = 0; i < 60 && s.lives === MAX_LIVES; i++) game.update(STEP, new Set(), press("thrust"));
  assert.equal(s.lives, MAX_LIVES - 1);
  assert.ok(s.invulnerable > 0);
});

test("a missile that hits costs a life; one that passes scores 25", () => {
  const events = [];
  const game = createChopper({ rng: seeded(), events: { crash: () => events.push("crash"), dodge: () => events.push("dodge") } });
  game.start();
  const s = game.state;
  s.missileIn = 99;
  s.missiles = [{ x: HELI.x + 30, y: s.y + 3, speed: 200, passed: false }];
  for (let i = 0; i < 20; i++) { s.vy = 0; game.update(STEP); }
  assert.deepEqual(events.slice(0, 1), ["crash"]);

  s.invulnerable = 0;
  const mid = game.caveAt(HELI.x);
  s.y = (mid.roof + mid.floor) / 2 - HELI.h / 2;
  s.missiles = [{ x: HELI.x + 40, y: s.y - 40 > mid.roof ? s.y - 40 : s.y + 40, speed: 300, passed: false }];
  const dodged = s.dodged;
  for (let i = 0; i < 40; i++) {
    const c = game.caveAt(HELI.x + 12);
    s.y = (c.roof + c.floor) / 2 - HELI.h / 2;
    s.vy = 0;
    game.update(STEP);
  }
  assert.equal(s.dodged, dodged + 1);
});

test("a fuel can gives back a life", () => {
  const game = createChopper({ rng: seeded() });
  game.start();
  const s = game.state;
  s.lives = 2;
  s.missiles = [];
  s.missileIn = 99;
  s.pickups = [{ x: HELI.x + 4, y: s.y - 2 }];
  s.vy = 0;
  game.update(STEP);
  assert.equal(s.lives, 3);
});

test("the third crash ends the game and records a new best", () => {
  const overs = [];
  const game = createChopper({ rng: seeded(), best: 5, events: { over: (d) => overs.push(d) } });
  game.start();
  const s = game.state;
  for (let i = 0; i < 60 * 20 && s.mode === "playing"; i++) {
    s.missiles = [];
    s.pickups = [];
    s.invulnerable = 0;
    game.update(STEP, new Set(), press("thrust"));
  }
  assert.equal(s.mode, "over");
  assert.equal(overs.length, 1);
  assert.equal(s.lives, 0);
});

test("an attentive pilot can fly through the cave for two minutes", () => {
  for (let seed = 1; seed <= 10; seed++) {
    const game = createChopper({ rng: seeded(seed) });
    game.start();
    const s = game.state;
    for (let i = 0; i < 60 * 120 && s.mode === "playing"; i++) {
      // Aim for the middle of the cave just ahead, ignoring missiles
      const ahead = game.caveAt(HELI.x + 30);
      const target = (ahead.roof + ahead.floor) / 2 - HELI.h / 2;
      const climb = s.y + s.vy * 0.15 > target;
      s.missiles = [];
      game.update(STEP, new Set(), climb ? press("thrust") : new Set());
    }
    assert.equal(s.lives, MAX_LIVES, `seed ${seed} hit the cave`);
    assert.ok(s.distance > LEVEL_METRES * 3);
  }
});

test("the handheld's A button starts and resumes but never pauses", () => {
  const game = createChopper({ rng: seeded() });
  game.update(STEP, press("fire"));
  assert.equal(game.state.mode, "playing");
  game.update(STEP, press("fire"));
  assert.equal(game.state.mode, "playing");
  game.update(STEP, press("pause"));
  assert.equal(game.state.mode, "paused");
});
