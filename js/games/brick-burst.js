// Brick Burst: keep the ball in play with the paddle and clear the wall, one pattern per level.
// The classic game, with no power-ups: three balls, the ball speeds up as you go, and the
// higher rows score more. The rules (update) are kept apart from the picture (draw), so the
// rules can be tested in Node.
import { W, H, COLOURS, text, blink, segments } from "../engine/draw.js";

export const MAX_LIVES = 3;
export const MAX_LEVEL = 6;
export const COLS = 10;
export const ROWS = 6;

// The playfield sits inside walls, under a strip for the score.
export const FIELD = Object.freeze({ left: 8, right: W - 8, top: 22 });
export const BRICK = Object.freeze({ w: 28, h: 8, gap: 2, top: 34 });
const BRICK_LEFT = Math.round((W - (COLS * BRICK.w + (COLS - 1) * BRICK.gap)) / 2);

export const PADDLE = Object.freeze({ w: 42, h: 5, y: H - 18, speed: 210 });
export const BALL = 4;

// Rainbow rows, top to bottom, as on the arcade cabinets. Higher rows score more.
export const ROW_COLOURS = Object.freeze(["#D9432F", "#E8762C", "#E3B23C", "#8C9A45", "#2F7FB5", "#8A5AB0"]);
export const pointsFor = (row) => (ROWS - row) * 10;

// One wall per level: "#" is a brick, "." is a gap. After the last pattern they repeat.
export const PATTERNS = Object.freeze([
  ["##########", "##########", "##########", "##########", "##########", "##########"],
  ["#.#.#.#.#.", ".#.#.#.#.#", "#.#.#.#.#.", ".#.#.#.#.#", "#.#.#.#.#.", ".#.#.#.#.#"],
  ["....##....", "...####...", "..######..", ".########.", "##########", "##########"],
  ["##..##..##", "##..##..##", "##########", "##########", "..##..##..", "..##..##.."],
  ["##########", "#........#", "#.######.#", "#.######.#", "#........#", "##########"],
  ["#########.", ".#########", "#########.", ".#########", "#########.", ".#########"],
]);

// The ball starts each level a little faster, and gets quicker after 4 and 12 hits, as in the
// originals. Speeds are in screen pixels per second.
export const speedFor = (level, hits = 0) => {
  const base = 130 + 14 * (Math.min(level, MAX_LEVEL) - 1);
  const boost = hits >= 12 ? 1.2 : hits >= 4 ? 1.1 : 1;
  return Math.min(260, Math.round(base * boost));
};

// The steepest a ball may leave the paddle is 60 degrees from straight up, and never flatter
// than 15 degrees from the side walls' angle, so it can't get stuck going sideways.
const MAX_ANGLE = (60 * Math.PI) / 180;

export function buildWall(level) {
  const pattern = PATTERNS[(level - 1) % PATTERNS.length];
  const bricks = [];
  pattern.forEach((line, row) => {
    [...line].forEach((cell, col) => {
      if (cell === "#") {
        bricks.push({ row, col, x: BRICK_LEFT + col * (BRICK.w + BRICK.gap), y: BRICK.top + row * (BRICK.h + BRICK.gap), w: BRICK.w, h: BRICK.h });
      }
    });
  });
  return bricks;
}

export function createBrickBurst({ best = 0, events = {} } = {}) {
  const emit = (name, detail) => events[name]?.(detail);

  const s = {
    mode: "ready",       // ready, playing, paused, over
    served: false,       // false while the ball sits on the paddle, waiting for Launch
    paddle: (W - PADDLE.w) / 2,
    ball: { x: W / 2, y: PADDLE.y - BALL, vx: 0, vy: 0 },
    speed: speedFor(1),
    hits: 0,
    bricks: [],
    score: 0,
    lives: MAX_LIVES,
    level: 1,
    best,
    newBest: false,
    overFor: 0,
    serveFor: 0,
    pops: [],            // little flashes where bricks were
    clock: 0,
  };

  function serve() {
    s.served = false;
    s.serveFor = 0;
    s.hits = 0;
    s.speed = speedFor(s.level);
    s.ball = { x: s.paddle + PADDLE.w / 2 - BALL / 2, y: PADDLE.y - BALL - 1, vx: 0, vy: 0 };
  }

  function start() {
    Object.assign(s, { score: 0, lives: MAX_LIVES, level: 1, newBest: false, overFor: 0, pops: [], paddle: (W - PADDLE.w) / 2 });
    s.bricks = buildWall(1);
    serve();
    s.mode = "playing";
    emit("start");
  }

  function launch() {
    // Off at a slight angle, towards the side with more room, so the first shot isn't straight up.
    const centre = s.paddle + PADDLE.w / 2;
    const dir = centre < W / 2 ? 1 : -1;
    const angle = dir * (20 * Math.PI) / 180;
    s.ball.vx = Math.sin(angle) * s.speed;
    s.ball.vy = -Math.cos(angle) * s.speed;
    s.served = true;
    emit("launch");
  }

  function setSpeed(speed) {
    const now = Math.hypot(s.ball.vx, s.ball.vy) || 1;
    s.ball.vx *= speed / now;
    s.ball.vy *= speed / now;
    s.speed = speed;
  }

  function loseBall() {
    s.lives -= 1;
    emit("lost", { lives: s.lives });
    if (s.lives <= 0) {
      s.mode = "over";
      s.overFor = 0;
      s.newBest = s.score > s.best;
      if (s.newBest) s.best = s.score;
      emit("over", { score: s.score, best: s.best, newBest: s.newBest });
      return;
    }
    serve();
  }

  function clearLevel() {
    s.score += 100 * s.level;
    s.level += 1;
    s.bricks = buildWall(s.level);
    emit("level", { level: s.level });
    serve();
  }

  // The ball moves in small steps, so even at full speed it can never pass through a brick.
  function moveBall(dt) {
    const b = s.ball;
    const steps = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vy) * dt) / 2));
    for (let i = 0; i < steps; i++) {
      b.x += (b.vx * dt) / steps;
      b.y += (b.vy * dt) / steps;

      // Walls
      if (b.x < FIELD.left) { b.x = FIELD.left; b.vx = Math.abs(b.vx); emit("wall"); }
      if (b.x + BALL > FIELD.right) { b.x = FIELD.right - BALL; b.vx = -Math.abs(b.vx); emit("wall"); }
      if (b.y < FIELD.top) { b.y = FIELD.top; b.vy = Math.abs(b.vy); emit("wall"); }

      // Paddle: where the ball lands on it sets the angle it leaves at, so you can aim.
      if (b.vy > 0 && b.y + BALL >= PADDLE.y && b.y + BALL <= PADDLE.y + PADDLE.h + 3 && b.x + BALL > s.paddle && b.x < s.paddle + PADDLE.w) {
        const hit = (b.x + BALL / 2 - (s.paddle + PADDLE.w / 2)) / (PADDLE.w / 2 + BALL / 2);
        const angle = Math.max(-1, Math.min(1, hit)) * MAX_ANGLE;
        b.vx = Math.sin(angle) * s.speed;
        b.vy = -Math.cos(angle) * s.speed;
        b.y = PADDLE.y - BALL;
        emit("paddle");
      }

      // Bricks: one per step. The ball bounces off whichever side it went in least far.
      for (let j = 0; j < s.bricks.length; j++) {
        const k = s.bricks[j];
        if (b.x + BALL <= k.x || b.x >= k.x + k.w || b.y + BALL <= k.y || b.y >= k.y + k.h) continue;
        const overlapX = Math.min(b.x + BALL - k.x, k.x + k.w - b.x);
        const overlapY = Math.min(b.y + BALL - k.y, k.y + k.h - b.y);
        if (overlapX < overlapY) b.vx = b.x + BALL / 2 < k.x + k.w / 2 ? -Math.abs(b.vx) : Math.abs(b.vx);
        else b.vy = b.y + BALL / 2 < k.y + k.h / 2 ? -Math.abs(b.vy) : Math.abs(b.vy);
        s.bricks.splice(j, 1);
        s.score += pointsFor(k.row);
        s.hits += 1;
        s.pops.push({ x: k.x, y: k.y, w: k.w, h: k.h, row: k.row, t: 0 });
        emit("brick", { row: k.row, left: s.bricks.length });
        const faster = speedFor(s.level, s.hits);
        if (faster !== s.speed) setSpeed(faster);
        break;
      }

      if (s.bricks.length === 0) { clearLevel(); return; }
      if (b.y > H) { loseBall(); return; }
    }
  }

  /**
   * Called in fixed 60th-of-a-second steps. `actions` are fresh presses (start, pause, left,
   * right); `held` is the set of directions held down right now, which slide the paddle.
   */
  function update(dt, actions = new Set(), held = new Set()) {
    s.clock += dt;
    s.pops = s.pops.filter((p) => (p.t += dt) < 0.25);

    // "fire" (the handheld's A button) starts, launches and resumes, but never pauses.
    const go = actions.has("start") || actions.has("fire");
    if (s.mode === "ready") {
      if (go) start();
      return;
    }
    if (s.mode === "over") {
      s.overFor += dt;
      if (s.overFor > 0.8 && go) start();
      return;
    }
    if (s.mode === "paused") {
      if (go || actions.has("pause")) { s.mode = "playing"; emit("resume"); }
      return;
    }
    if (actions.has("pause") || (s.served && actions.has("start"))) {
      s.mode = "paused";
      emit("pause");
      return;
    }

    // The paddle slides while a direction is held. A quick tap still nudges it a little.
    let move = 0;
    if (held.has("left") || actions.has("left")) move -= 1;
    if (held.has("right") || actions.has("right")) move += 1;
    s.paddle = Math.max(FIELD.left, Math.min(FIELD.right - PADDLE.w, s.paddle + move * PADDLE.speed * dt));

    if (!s.served) {
      s.ball.x = s.paddle + PADDLE.w / 2 - BALL / 2;
      s.serveFor += dt;
      // Launch, or after three seconds the ball goes by itself, so no one is left waiting.
      if (go || s.serveFor >= 3) launch();
      return;
    }
    moveBall(dt);
  }

  // ---------- Drawing ----------
  // Comfort: with flashing off in the settings, blinking text holds steady and bricks don't flash.
  // With score off (the handheld shows its own), the score isn't drawn on screen.
  function draw(g, { flash = true, score = true } = {}) {
    const on = (rate) => !flash || blink(s.clock, rate);

    // Side walls and the ceiling
    g.fillStyle = COLOURS.amberDim;
    g.fillRect(FIELD.left - 3, FIELD.top - 3, 3, H);
    g.fillRect(FIELD.right, FIELD.top - 3, 3, H);
    g.fillRect(FIELD.left - 3, FIELD.top - 3, FIELD.right - FIELD.left + 6, 3);

    const wall = s.mode === "ready" ? buildWall(1) : s.bricks;
    for (const k of wall) {
      g.fillStyle = ROW_COLOURS[k.row];
      g.fillRect(k.x, k.y, k.w, k.h);
      g.fillStyle = "rgba(255, 255, 255, 0.22)";
      g.fillRect(k.x, k.y, k.w, 1);
      g.fillStyle = "rgba(0, 0, 0, 0.25)";
      g.fillRect(k.x, k.y + k.h - 1, k.w, 1);
    }
    if (flash) {
      for (const p of s.pops) {
        g.fillStyle = `rgba(255, 240, 200, ${0.7 * (1 - p.t / 0.25)})`;
        g.fillRect(p.x - 1, p.y - 1, p.w + 2, p.h + 2);
      }
    }

    if (s.mode !== "ready") {
      g.fillStyle = COLOURS.mustard;
      g.fillRect(Math.round(s.paddle), PADDLE.y, PADDLE.w, PADDLE.h);
      g.fillStyle = COLOURS.amberSoft;
      g.fillRect(Math.round(s.paddle), PADDLE.y, PADDLE.w, 1);
      if (s.mode !== "over") {
        g.fillStyle = "#FFF4DC";
        g.fillRect(Math.round(s.ball.x), Math.round(s.ball.y), BALL, BALL);
      }
      if (score) text(g, String(s.score).padStart(4, "0"), FIELD.left, 4);
      text(g, `LEVEL ${s.level}`, W / 2, 4, { align: "center", colour: COLOURS.mustard });
      // One small block per ball left, in the top-right corner
      for (let i = 0; i < s.lives; i++) { g.fillStyle = COLOURS.amberSoft; g.fillRect(FIELD.right - 8 - i * 10, 8, 6, 6); }
    }

    if (s.mode === "playing" && !s.served && on(2)) {
      text(g, "PRESS START TO LAUNCH", W / 2, 140, { size: 16, align: "center", colour: COLOURS.amberSoft });
    }

    if (s.mode === "ready") {
      g.fillStyle = "rgba(18, 10, 4, 0.82)";
      g.fillRect(64, 86, W - 128, 100);
      g.fillStyle = COLOURS.amberDim;
      g.fillRect(64, 86, W - 128, 1);
      g.fillRect(64, 185, W - 128, 1);
      text(g, "BRICK BURST", W / 2, 92, { size: 30, colour: COLOURS.amberSoft, align: "center" });
      text(g, on(2) ? "PRESS START" : "", W / 2, 124, { size: 20, align: "center" });
      text(g, "BEST", W / 2, 146, { size: 14, align: "center" });
      segments(g, s.best, W / 2, 162, { w: 8, h: 14, gap: 3, thick: 2 });
      return;
    }

    if (s.mode === "paused") {
      g.fillStyle = "rgba(18, 10, 4, 0.72)";
      g.fillRect(0, 0, W, H);
      text(g, "PAUSED", W / 2, 76, { size: 30, colour: COLOURS.amberSoft, align: "center" });
      text(g, "PRESS START TO CARRY ON", W / 2, 110, { size: 16, align: "center" });
    }

    if (s.mode === "over") {
      g.fillStyle = "rgba(18, 10, 4, 0.82)";
      g.fillRect(0, 0, W, H);
      text(g, "GAME OVER", W / 2, 34, { size: 30, colour: COLOURS.amberSoft, align: "center" });
      segments(g, s.score, W / 2, 78);
      if (s.newBest) {
        if (on(2)) text(g, "NEW BEST", W / 2, 112, { size: 20, colour: "#4AA3FF", align: "center" });
      } else {
        text(g, `BEST ${s.best}`, W / 2, 114, { size: 16, align: "center" });
      }
      if (s.overFor > 0.8) text(g, "PRESS START TO GO AGAIN", W / 2, 150, { size: 16, align: "center" });
    }
  }

  return {
    start, update, draw,
    pause() { if (s.mode === "playing") { s.mode = "paused"; emit("pause"); } },
    get state() { return s; },
    // For the car dash's speedometer: the ball's speed, on a 20 km/h mark.
    get kmh() { return s.mode === "playing" && s.served ? Math.min(240, Math.round((s.speed * 0.8) / 20) * 20) : 0; },
  };
}
