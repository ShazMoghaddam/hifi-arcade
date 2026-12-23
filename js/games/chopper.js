// Chopper: fly a helicopter through a narrowing cave and dodge the missiles. Hold to climb, let
// go to sink. Fuel cans give back a life. The rules (update) are kept apart from the picture
// (draw), so the rules can be tested in Node.
import { W, H, COLOURS, text, blink, segments } from "../engine/draw.js";

export const MAX_LIVES = 3;
export const MAX_LEVEL = 6;
export const LEVEL_METRES = 600;

export const HELI = Object.freeze({ x: 64, w: 24, h: 10 });
export const COLUMN = 8;           // the cave is built from columns this wide
const TOP = 20;                    // the cave never rises into the score strip
export const LIFT = 330;           // upward push while climbing, in px/s²
export const GRAVITY = 190;        // downward pull otherwise
export const MAX_RISE = 120;       // fastest climb and fall, in px/s
export const MAX_DRIFT = 3;        // the cave's centre moves at most this far per column

/** Scroll speed in px/s for a level. */
export const speedFor = (level) => 70 + 14 * (Math.min(level, MAX_LEVEL) - 1);
/** The gap between roof and floor narrows from 150 px to 92 px over six levels. */
export const gapFor = (level) => 150 - ((Math.min(level, MAX_LEVEL) - 1) * 58) / (MAX_LEVEL - 1);
const METRES_PER_PX = 0.5;

const BODY = [[6, 2, 12, 6], [2, 4, 4, 2], [0, 3, 2, 3], [11, 0, 2, 2], [6, 8, 14, 1]];

export function createChopper({ rng = Math.random, best = 0, events = {} } = {}) {
  const emit = (name, detail) => events[name]?.(detail);

  const s = {
    mode: "ready",
    y: 90,
    vy: 0,
    climbing: false,
    columns: [],          // { x, roof, floor }
    centre: 105,
    missiles: [],         // { x, y, speed, passed }
    pickups: [],          // { x, y }
    missileIn: 2,
    pickupIn: 14,
    distance: 0,
    dodged: 0,
    bonus: 0,
    score: 0,
    lives: MAX_LIVES,
    level: 1,
    invulnerable: 0,
    best,
    newBest: false,
    overFor: 0,
    clock: 0,
  };

  // ---------- The cave ----------
  function nextColumn(x) {
    const gap = gapFor(s.level);
    const minC = TOP + gap / 2 + 4;
    const maxC = H - gap / 2 - 4;
    s.centre += (rng() - 0.5) * 2 * MAX_DRIFT;
    s.centre = Math.max(minC, Math.min(maxC, s.centre));
    return { x, roof: s.centre - gap / 2, floor: s.centre + gap / 2 };
  }

  function buildCave() {
    s.columns = [];
    s.centre = 105;
    for (let x = 0; x <= W + COLUMN; x += COLUMN) s.columns.push(nextColumn(x));
  }

  /** The roof and floor at a screen x. Columns sit side by side, so the right one is found by counting. */
  function caveAt(x) {
    const i = Math.floor((x - s.columns[0].x) / COLUMN);
    return s.columns[Math.max(0, Math.min(s.columns.length - 1, i))];
  }

  function reset() {
    Object.assign(s, {
      y: 90, vy: 0, climbing: false, missiles: [], pickups: [], missileIn: 2, pickupIn: 14,
      distance: 0, dodged: 0, bonus: 0, score: 0, lives: MAX_LIVES, level: 1, invulnerable: 0, newBest: false, overFor: 0,
    });
    buildCave();
    s.y = s.centre - HELI.h / 2;
  }

  function start() {
    reset();
    s.mode = "playing";
    emit("start");
  }

  function crash() {
    s.lives -= 1;
    s.invulnerable = 1.6;
    s.vy = 0;
    // Back to the middle of the cave, so the next life starts fair
    const c = caveAt(HELI.x + HELI.w / 2);
    s.y = (c.roof + c.floor) / 2 - HELI.h / 2;
    emit("crash", { lives: s.lives });
    if (s.lives <= 0) {
      s.mode = "over";
      s.overFor = 0;
      s.climbing = false;
      s.newBest = s.score > s.best;
      if (s.newBest) s.best = s.score;
      emit("over", { score: s.score, best: s.best, newBest: s.newBest });
    }
  }

  const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  /**
   * Called in fixed 60th-of-a-second steps. `actions` are fresh presses (start, fire, pause);
   * `held` is what's held down right now: thrust climbs.
   */
  function update(dt, actions = new Set(), held = new Set()) {
    s.clock += dt;
    const go = actions.has("start") || actions.has("fire");

    if (s.mode === "ready") {
      if (!s.columns.length) buildCave();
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
    if (actions.has("pause") || actions.has("start")) {
      s.mode = "paused";
      s.climbing = false;
      emit("pause");
      return;
    }

    // Climb while held, sink otherwise.
    const was = s.climbing;
    s.climbing = held.has("thrust");
    if (s.climbing !== was) emit("climb", { on: s.climbing });
    s.vy += (s.climbing ? -LIFT : GRAVITY) * dt;
    s.vy = Math.max(-MAX_RISE, Math.min(MAX_RISE, s.vy));
    s.y += s.vy * dt;

    // The cave scrolls left; new columns arrive on the right.
    const speed = speedFor(s.level);
    const dx = speed * dt;
    for (const c of s.columns) c.x -= dx;
    while (s.columns.length && s.columns[0].x + COLUMN < 0) s.columns.shift();
    while (s.columns[s.columns.length - 1].x < W + COLUMN) s.columns.push(nextColumn(s.columns[s.columns.length - 1].x + COLUMN));

    s.distance += dx * METRES_PER_PX;
    const level = Math.min(MAX_LEVEL, 1 + Math.floor(s.distance / LEVEL_METRES));
    if (level !== s.level) { s.level = level; emit("level", { level }); }

    // Missiles fly in from the right, faster than the cave, somewhere inside the gap.
    s.missileIn -= dt;
    if (s.missileIn <= 0) {
      const c = s.columns[s.columns.length - 1];
      s.missiles.push({ x: W + 10, y: c.roof + 8 + rng() * (c.floor - c.roof - 20), speed: speed + 60 + rng() * 50, passed: false });
      s.missileIn = Math.max(0.8, 1.8 - 0.18 * (s.level - 1)) * (0.8 + rng() * 0.4);
    }
    s.pickupIn -= dt;
    if (s.pickupIn <= 0) {
      const c = s.columns[s.columns.length - 1];
      s.pickups.push({ x: W + 10, y: (c.roof + c.floor) / 2 - 7 });
      s.pickupIn = 14 + rng() * 8;
    }

    const heli = { x: HELI.x + 2, y: s.y + 1, w: HELI.w - 4, h: HELI.h - 2 };
    for (const m of [...s.missiles]) {
      m.x -= m.speed * dt;
      if (m.x < -24) { s.missiles.splice(s.missiles.indexOf(m), 1); continue; }
      if (!m.passed && m.x + 14 < HELI.x) { m.passed = true; s.dodged += 1; emit("dodge"); }
      if (s.invulnerable <= 0 && overlaps(heli, { x: m.x, y: m.y, w: 14, h: 4 })) {
        s.missiles.splice(s.missiles.indexOf(m), 1);
        crash();
        if (s.mode === "over") return;
      }
    }
    for (const p of [...s.pickups]) {
      p.x -= dx;
      if (p.x < -14) { s.pickups.splice(s.pickups.indexOf(p), 1); continue; }
      if (overlaps(heli, { x: p.x, y: p.y, w: 10, h: 14 })) {
        s.pickups.splice(s.pickups.indexOf(p), 1);
        if (s.lives < MAX_LIVES) { s.lives += 1; emit("fuel", { lives: s.lives }); }
        else { s.bonus += 100; emit("bonus"); }
      }
    }

    // The roof and floor, under the whole length of the helicopter
    if (s.invulnerable <= 0) {
      for (let x = heli.x; x <= heli.x + heli.w; x += 4) {
        const c = caveAt(x);
        if (heli.y < c.roof || heli.y + heli.h > c.floor) { crash(); break; }
      }
    } else {
      // While recovering, the cave walls hold you rather than hurt you.
      const c = caveAt(HELI.x + HELI.w / 2);
      s.y = Math.max(c.roof + 1, Math.min(c.floor - HELI.h - 1, s.y));
    }
    if (s.mode === "over") return;

    s.score = Math.floor(s.distance) + s.dodged * 25 + s.bonus;
    s.invulnerable = Math.max(0, s.invulnerable - dt);
  }

  // ---------- Drawing ----------
  function drawHeli(g, x, y, colour, flash) {
    g.fillStyle = colour;
    for (const [px, py, w, h] of BODY) g.fillRect(Math.round(x + px), Math.round(y + py), w, h);
    // The rotor flickers between long and short as it spins
    const long = !flash || Math.floor(s.clock * 20) % 2 === 0;
    g.fillRect(Math.round(x + 12 - (long ? 12 : 6)), Math.round(y - 1), long ? 24 : 12, 1);
  }

  function drawCave(g) {
    g.fillStyle = COLOURS.road;
    for (const c of s.columns) {
      g.fillRect(Math.floor(c.x), TOP, COLUMN + 1, Math.max(0, c.roof - TOP));
      g.fillRect(Math.floor(c.x), c.floor, COLUMN + 1, H - c.floor);
    }
    g.fillStyle = COLOURS.amber;
    for (const c of s.columns) {
      g.fillRect(Math.floor(c.x), Math.round(c.roof) - 2, COLUMN + 1, 2);
      g.fillRect(Math.floor(c.x), Math.round(c.floor), COLUMN + 1, 2);
    }
  }

  // Comfort: with flashing off, text holds steady and the helicopter dims instead of blinking.
  // With score off (the handheld shows its own), the score isn't drawn on screen.
  function draw(g, { flash = true, score = true } = {}) {
    const on = (rate) => !flash || blink(s.clock, rate);
    if (!s.columns.length) buildCave();
    drawCave(g);

    if (s.mode === "ready") {
      drawHeli(g, W / 2 - HELI.w / 2, 70 + Math.sin(s.clock * 2) * 8, COLOURS.amberSoft, flash);
      g.fillStyle = "rgba(18, 10, 4, 0.82)";
      g.fillRect(64, 92, W - 128, 96);
      g.fillStyle = COLOURS.amberDim;
      g.fillRect(64, 92, W - 128, 1);
      g.fillRect(64, 187, W - 128, 1);
      text(g, "CHOPPER", W / 2, 96, { size: 30, colour: COLOURS.amberSoft, align: "center" });
      text(g, on(2) ? "PRESS START" : "", W / 2, 126, { size: 18, align: "center" });
      text(g, "HOLD TO CLIMB", W / 2, 146, { size: 14, align: "center", colour: COLOURS.mustard });
      segments(g, s.best, W / 2, 164, { w: 7, h: 12, gap: 3, thick: 2 });
      return;
    }

    for (const m of s.missiles) {
      g.fillStyle = COLOURS.amberDim;
      g.fillRect(Math.round(m.x) + 14, Math.round(m.y) + 1, 10, 2);
      g.fillStyle = COLOURS.orange;
      g.fillRect(Math.round(m.x), Math.round(m.y), 14, 4);
      g.fillRect(Math.round(m.x) - 2, Math.round(m.y) + 1, 2, 2);
    }
    for (const p of s.pickups) {
      g.fillStyle = "#5BD36A";
      g.fillRect(Math.round(p.x), Math.round(p.y) + 2, 10, 12);
      g.fillRect(Math.round(p.x) + 2, Math.round(p.y), 4, 2);
    }
    const recovering = s.invulnerable > 0;
    if (s.mode !== "over" && !(recovering && flash && blink(s.clock, 10))) {
      drawHeli(g, HELI.x, s.y, recovering && !flash ? COLOURS.amberDim : COLOURS.amberSoft, flash);
    }

    if (score) text(g, String(s.score).padStart(5, "0"), 6, 2);
    text(g, `LEVEL ${s.level}`, W / 2, 2, { align: "center", colour: COLOURS.mustard });
    for (let i = 0; i < s.lives; i++) { g.fillStyle = COLOURS.amberSoft; g.fillRect(W - 10 - i * 10, 6, 6, 6); }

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
    start, update, draw, caveAt,
    pause() { if (s.mode === "playing") { s.mode = "paused"; s.climbing = false; emit("pause"); } },
    get state() { return s; },
    /** While flying, the centre button holds the climb, and so does a finger anywhere on the screen. */
    get holdsStart() { return s.mode === "playing"; },
    get screenClimbs() { return s.mode === "playing"; },
    get kmh() { return s.mode === "playing" ? Math.min(240, Math.round((speedFor(s.level) * 1.2) / 20) * 20) : 0; },
  };
}
