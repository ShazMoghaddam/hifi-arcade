// Brick Burst's rules, played out in Node.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createBrickBurst, buildWall, speedFor, pointsFor, PATTERNS, COLS, ROWS, MAX_LIVES, PADDLE, FIELD, BALL,
} from "../js/games/brick-burst.js";
import { W, H } from "../js/engine/draw.js";

const STEP = 1 / 60;
const press = (...a) => new Set(a);

test("every wall pattern is six rows of ten, and every brick fits inside the walls", () => {
  for (const p of PATTERNS) {
    assert.equal(p.length, ROWS);
    for (const line of p) { assert.equal(line.length, COLS); assert.match(line, /^[#.]+$/); }
  }
  for (let level = 1; level <= PATTERNS.length; level++) {
    const wall = buildWall(level);
    assert.ok(wall.length > 0);
    for (const k of wall) {
      assert.ok(k.x >= FIELD.left && k.x + k.w <= FIELD.right, `brick at ${k.x}`);
      assert.ok(k.y > FIELD.top && k.y + k.h < PADDLE.y - 40);
    }
  }
});

test("higher rows score more, and the ball gets faster but never too fast", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(pointsFor), [60, 50, 40, 30, 20, 10]);
  assert.ok(speedFor(2) > speedFor(1));
  assert.ok(speedFor(1, 4) > speedFor(1, 0));
  assert.ok(speedFor(1, 12) > speedFor(1, 4));
  assert.ok(speedFor(99, 99) <= 260);
});

test("Start begins a game with the ball on the paddle; a second Start launches it", () => {
  const game = createBrickBurst();
  game.update(STEP, press("start"));
  assert.equal(game.state.mode, "playing");
  assert.equal(game.state.served, false);
  assert.equal(game.state.lives, MAX_LIVES);
  game.update(STEP, press("start"));
  assert.equal(game.state.served, true);
  assert.ok(game.state.ball.vy < 0, "the ball goes up");
});

test("the ball launches by itself after three seconds", () => {
  const game = createBrickBurst();
  game.start();
  for (let i = 0; i < 3 * 60 + 2; i++) game.update(STEP);
  assert.equal(game.state.served, true);
});

test("holding a direction slides the paddle, and it stops at the walls", () => {
  const game = createBrickBurst();
  game.start();
  const x0 = game.state.paddle;
  for (let i = 0; i < 30; i++) game.update(STEP, new Set(), press("left"));
  assert.ok(game.state.paddle < x0);
  for (let i = 0; i < 300; i++) game.update(STEP, new Set(), press("left"));
  assert.equal(game.state.paddle, FIELD.left);
  for (let i = 0; i < 300; i++) game.update(STEP, new Set(), press("right"));
  assert.equal(game.state.paddle, FIELD.right - PADDLE.w);
  // The ball rides along until it's launched
  assert.equal(game.state.ball.x, game.state.paddle + PADDLE.w / 2 - BALL / 2);
});

test("hitting the paddle off-centre sends the ball off at an angle, towards that side", () => {
  const game = createBrickBurst();
  game.start();
  game.update(STEP, press("start"));
  const s = game.state;
  s.bricks = [{ row: 0, col: 0, x: 10, y: 30, w: 4, h: 4 }]; // keep the level going
  // Drop the ball onto the paddle's right-hand end
  Object.assign(s.ball, { x: s.paddle + PADDLE.w - 6, y: PADDLE.y - 12, vx: 0, vy: s.speed });
  for (let i = 0; i < 10; i++) game.update(STEP);
  assert.ok(s.ball.vy < 0, "bounced up");
  assert.ok(s.ball.vx > 0, "and off to the right");
});

test("breaking a brick scores its row's points and removes it", () => {
  const game = createBrickBurst();
  game.start();
  game.update(STEP, press("start"));
  const s = game.state;
  const target = s.bricks.find((k) => k.row === 5);
  const count = s.bricks.length;
  Object.assign(s.ball, { x: target.x + 10, y: target.y + target.h + 2, vx: 0, vy: -s.speed });
  for (let i = 0; i < 5; i++) game.update(STEP);
  assert.equal(s.bricks.length, count - 1);
  assert.equal(s.score, pointsFor(5));
  assert.ok(s.ball.vy > 0, "the ball bounced back down");
});

test("missing the ball costs a life; the last one ends the game and records a new best", () => {
  const events = [];
  const game = createBrickBurst({ best: 0, events: { lost: (d) => events.push(d.lives), over: (d) => events.push(d) } });
  game.start();
  const s = game.state;
  for (let life = 0; life < MAX_LIVES; life++) {
    game.update(STEP, press("start"));
    s.score += 10;
    Object.assign(s.ball, { x: 4 + FIELD.left, y: H - 2, vx: 0, vy: 200 });
    s.paddle = FIELD.right - PADDLE.w;
    game.update(STEP);
  }
  assert.equal(s.mode, "over");
  assert.deepEqual(events.slice(0, 3), [2, 1, 0]);
  assert.equal(events[3].newBest, true);
  assert.equal(s.best, 30);
});

test("clearing the wall moves to the next level with a bonus and a new pattern", () => {
  const game = createBrickBurst();
  game.start();
  game.update(STEP, press("start"));
  const s = game.state;
  s.bricks = [{ row: 0, col: 0, x: 100, y: 60, w: 28, h: 8 }];
  Object.assign(s.ball, { x: 110, y: 72, vx: 0, vy: -s.speed });
  for (let i = 0; i < 5; i++) game.update(STEP);
  assert.equal(s.level, 2);
  assert.equal(s.score, pointsFor(0) + 100);
  assert.equal(s.bricks.length, buildWall(2).length);
  assert.equal(s.served, false, "the ball waits on the paddle again");
});

test("a whole game played by a perfect paddle never lets the ball escape the field", () => {
  const game = createBrickBurst();
  game.start();
  const s = game.state;
  for (let i = 0; i < 60 * 300; i++) {
    // A paddle that always sits under the ball, catching it on different parts of the paddle
    const aim = Math.sin(i / 37) * 16;
    s.paddle = Math.max(FIELD.left, Math.min(FIELD.right - PADDLE.w, s.ball.x - PADDLE.w / 2 + BALL / 2 + aim));
    game.update(STEP, s.served ? new Set() : press("start"));
    if (s.mode !== "playing") break;
    assert.ok(s.ball.x >= FIELD.left - 0.01 && s.ball.x + BALL <= FIELD.right + 0.01);
    assert.ok(s.ball.y >= FIELD.top - 0.01);
  }
  assert.equal(s.lives, MAX_LIVES);
  assert.ok(s.level > 1, "cleared at least one wall in five minutes");
});

test("Start pauses a ball in play and carries on again", () => {
  const game = createBrickBurst();
  game.start();
  game.update(STEP, press("start"));
  game.update(STEP, press("start"));
  assert.equal(game.state.mode, "paused");
  game.update(STEP, press("start"));
  assert.equal(game.state.mode, "playing");
});

test("the speedometer reading rests on a 20 km/h mark", () => {
  const game = createBrickBurst();
  game.start();
  game.update(STEP, press("start"));
  assert.equal(game.kmh % 20, 0);
  assert.ok(game.kmh > 0 && game.kmh <= 240);
  assert.ok(W > 0);
});
