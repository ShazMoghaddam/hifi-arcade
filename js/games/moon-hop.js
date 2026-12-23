// Moon Hop: land the lander gently on a flat pad before the fuel runs out. Hold the thruster to
// go up, and drift left and right. Smaller pads score more, fuel carries over from landing to
// landing, and each landing brings new ground. The rules (update) are kept apart from the
// picture (draw), so the rules can be tested in Node.
import { W, H, COLOURS, text, blink, segments } from "../engine/draw.js";

export const MAX_LIVES = 3;
export const MAX_LEVEL = 6;
export const MAX_FUEL = 100;

// Physics, in screen pixels and seconds. Gravity grows a little with each landing.
export const gravityFor = (level) => 16 + 2 * (Math.min(level, MAX_LEVEL) - 1);
export const THRUST = 42;        // upward push while the thruster fires
export const DRIFT = 28;         // sideways push while left or right is held
export const FUEL_BURN = 9;      // fuel per second for the main thruster
export const DRIFT_BURN = 3;     // fuel per second for the side thrusters
export const SAFE_FALL = 24;     // land slower than this, downwards, or you crash
export const SAFE_SLIDE = 16;    // and slower than this sideways
export const SOFT_FALL = 10;     // a landing this gentle earns a bonus
export const REFUEL = 25;        // fuel back after each landing

export const LANDER = Object.freeze({ w: 12, h: 10, legs: 6 }); // legs reach 6 px below the body
const TOP = 26;                   // the ground never rises above the score strip

// Pads: the wider the pad, the lower the multiplier.
export const PADS = Object.freeze([{ w: 44, x: 1 }, { w: 30, x: 2 }, { w: 22, x: 3 }]);
const STEP_X = 16;

/** New ground: rough hills with three flat pads, never touching. `rng` returns 0 to 1. */
export function makeGround(rng) {
  const points = [];
  for (let x = 0; x <= W; x += STEP_X) points.push({ x, y: 120 + rng() * 64 });
  // Place the pads left to right in a random order, each in its own third of the screen.
  const order = [0, 1, 2].sort(() => rng() - 0.5);
  const pads = order.map((kind, third) => {
    const { w, x: mult } = PADS[kind];
    const left = Math.round(third * (W / 3) + 8 + rng() * (W / 3 - w - 16));
    const y = Math.round(140 + rng() * 40);
    return { x: left, w, y, mult };
  });
  // The ground under each pad is flat; the hills either side meet its edges.
  for (const p of points) {
    for (const pad of pads) if (p.x >= pad.x && p.x <= pad.x + pad.w) p.y = pad.y;
  }
  return { points, pads };
}

/** The height of the ground at x (larger y is lower down), from the hill points and the pads. */
export function groundAt(ground, x) {
  for (const pad of ground.pads) if (x >= pad.x && x <= pad.x + pad.w) return pad.y;
  const { points } = ground;
  const i = Math.max(0, Math.min(points.length - 2, Math.floor(x / STEP_X)));
  const a = points[i], b = points[i + 1];
  const t = Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x)));
  return a.y + (b.y - a.y) * t;
}

export function createMoonHop({ rng = Math.random, best = 0, events = {} } = {}) {
  const emit = (name, detail) => events[name]?.(detail);

  const s = {
    mode: "ready",       // ready, playing, paused, over
    phase: "flying",     // flying, landed (a short pause to read the score), crashed
    phaseFor: 0,
    lander: { x: W / 2, y: TOP + 10, vx: 0, vy: 0 },
    thrusting: false,
    fuel: MAX_FUEL,
    score: 0,
    lives: MAX_LIVES,
    level: 1,
    ground: makeGround(rng),
    lastLanding: null,   // { mult, points, soft }
    best,
    newBest: false,
    overFor: 0,
    clock: 0,
  };

  function spawn() {
    s.ground = makeGround(rng);
    s.lander = { x: 40 + rng() * (W - 80), y: TOP + 10, vx: (rng() - 0.5) * 30, vy: 0 };
    s.phase = "flying";
    s.phaseFor = 0;
    s.thrusting = false;
  }

  function start() {
    Object.assign(s, { score: 0, lives: MAX_LIVES, level: 1, fuel: MAX_FUEL, newBest: false, overFor: 0, lastLanding: null });
    spawn();
    s.mode = "playing";
    emit("start");
  }

  function land(pad) {
    const soft = s.lander.vy <= SOFT_FALL;
    const points = (50 + (soft ? 25 : 0)) * pad.mult;
    s.score += points;
    s.fuel = Math.min(MAX_FUEL, s.fuel + REFUEL);
    s.lastLanding = { mult: pad.mult, points, soft };
    s.lander.y = pad.y - LANDER.h - LANDER.legs;
    s.lander.vx = s.lander.vy = 0;
    s.phase = "landed";
    s.phaseFor = 0;
    s.thrusting = false;
    emit("land", { mult: pad.mult, points, soft });
  }

  function crash() {
    s.lives -= 1;
    s.phase = "crashed";
    s.phaseFor = 0;
    s.thrusting = false;
    emit("crash", { lives: s.lives });
    if (s.lives <= 0) {
      s.mode = "over";
      s.overFor = 0;
      s.newBest = s.score > s.best;
      if (s.newBest) s.best = s.score;
      emit("over", { score: s.score, best: s.best, newBest: s.newBest });
    }
  }

  /**
   * Called in fixed 60th-of-a-second steps. `actions` are fresh presses (start, fire, pause);
   * `held` is what's held down right now: thrust, left and right.
   */
  function update(dt, actions = new Set(), held = new Set()) {
    s.clock += dt;
    const go = actions.has("start") || actions.has("fire");

    if (s.mode === "ready") { if (go) start(); return; }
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
      s.thrusting = false;
      emit("pause");
      return;
    }

    // After a landing or a crash, a moment to see what happened, then new ground.
    if (s.phase !== "flying") {
      s.phaseFor += dt;
      if (s.phaseFor >= 1.4) {
        if (s.phase === "landed") {
          s.level += 1;
          emit("level", { level: s.level });
        } else {
          // A fresh lander always has enough fuel for a fair try.
          s.fuel = Math.max(s.fuel, 50);
        }
        spawn();
      }
      return;
    }

    const L = s.lander;
    const hasFuel = s.fuel > 0;
    const wasThrusting = s.thrusting;
    s.thrusting = hasFuel && held.has("thrust");
    if (s.thrusting !== wasThrusting) emit("thrust", { on: s.thrusting });

    let ax = 0;
    if (hasFuel && held.has("left")) ax -= DRIFT;
    if (hasFuel && held.has("right")) ax += DRIFT;
    L.vy += (gravityFor(s.level) - (s.thrusting ? THRUST : 0)) * dt;
    L.vx += ax * dt;
    // Burn fuel
    s.fuel = Math.max(0, s.fuel - ((s.thrusting ? FUEL_BURN : 0) + (ax ? DRIFT_BURN : 0)) * dt);
    if (hasFuel && s.fuel === 0) emit("empty");

    L.x += L.vx * dt;
    L.y += L.vy * dt;
    // The sides of the screen are walls, and the sky has a ceiling.
    if (L.x < 2) { L.x = 2; L.vx = 0; }
    if (L.x > W - LANDER.w - 2) { L.x = W - LANDER.w - 2; L.vx = 0; }
    if (L.y < TOP) { L.y = TOP; L.vy = Math.max(0, L.vy); }

    // Touchdown: check under both feet.
    const footY = L.y + LANDER.h + LANDER.legs;
    const leftFoot = L.x - 1;
    const rightFoot = L.x + LANDER.w + 1;
    const under = Math.min(groundAt(s.ground, leftFoot), groundAt(s.ground, rightFoot), groundAt(s.ground, L.x + LANDER.w / 2));
    if (footY >= under) {
      const pad = s.ground.pads.find((p) => leftFoot >= p.x && rightFoot <= p.x + p.w);
      if (pad && L.vy <= SAFE_FALL && Math.abs(L.vx) <= SAFE_SLIDE) land(pad);
      else crash();
    }
  }

  // ---------- Drawing ----------
  function drawLander(g, x, y, colour, flame, flash) {
    g.strokeStyle = colour;
    g.fillStyle = colour;
    g.lineWidth = 2;
    g.strokeRect(Math.round(x) + 1, Math.round(y) + 4, LANDER.w - 2, LANDER.h - 4);
    g.beginPath();
    g.moveTo(x + 2, y + 4); g.lineTo(x + LANDER.w / 2, y); g.lineTo(x + LANDER.w - 2, y + 4);
    g.moveTo(x + 1, y + LANDER.h); g.lineTo(x - 3, y + LANDER.h + LANDER.legs);
    g.moveTo(x + LANDER.w - 1, y + LANDER.h); g.lineTo(x + LANDER.w + 3, y + LANDER.h + LANDER.legs);
    g.stroke();
    g.fillRect(Math.round(x) - 5, Math.round(y + LANDER.h + LANDER.legs) - 1, 4, 2);
    g.fillRect(Math.round(x + LANDER.w) + 1, Math.round(y + LANDER.h + LANDER.legs) - 1, 4, 2);
    if (flame) {
      const long = flash ? 7 + Math.floor((s.clock * 30) % 2) * 3 : 8;
      g.fillStyle = COLOURS.orange;
      g.beginPath();
      g.moveTo(x + 3, y + LANDER.h); g.lineTo(x + LANDER.w / 2, y + LANDER.h + long); g.lineTo(x + LANDER.w - 3, y + LANDER.h);
      g.fill();
    }
  }

  function drawGround(g) {
    g.strokeStyle = COLOURS.amber;
    g.lineWidth = 2;
    // Every hill point plus each pad's two edges, so pads are drawn exactly flat
    const xs = [...s.ground.points.map((p) => p.x), ...s.ground.pads.flatMap((p) => [p.x, p.x + p.w])].sort((a, b) => a - b);
    g.beginPath();
    xs.forEach((x, i) => (i ? g.lineTo(x, groundAt(s.ground, x)) : g.moveTo(x, groundAt(s.ground, x))));
    g.stroke();
    for (const pad of s.ground.pads) {
      g.fillStyle = COLOURS.amberSoft;
      g.fillRect(pad.x, pad.y - 1, pad.w, 4);
      text(g, `x${pad.mult}`, pad.x + pad.w / 2, pad.y + 6, { size: 14, align: "center", colour: COLOURS.mustard });
    }
  }

  // Comfort: with flashing off in the settings, blinking text holds steady and the flame stays still.
  function draw(g, { flash = true, score = true } = {}) {
    const on = (rate) => !flash || blink(s.clock, rate);
    drawGround(g);

    if (s.mode === "ready") {
      drawLander(g, W / 2 - LANDER.w / 2, 46 + Math.sin(s.clock * 1.5) * 6, COLOURS.amberSoft, true, flash);
      g.fillStyle = "rgba(18, 10, 4, 0.82)";
      g.fillRect(64, 70, W - 128, 100);
      g.fillStyle = COLOURS.amberDim;
      g.fillRect(64, 70, W - 128, 1);
      g.fillRect(64, 169, W - 128, 1);
      text(g, "MOON HOP", W / 2, 76, { size: 30, colour: COLOURS.amberSoft, align: "center" });
      text(g, on(2) ? "PRESS START" : "", W / 2, 108, { size: 20, align: "center" });
      text(g, "BEST", W / 2, 130, { size: 14, align: "center" });
      segments(g, s.best, W / 2, 146, { w: 8, h: 14, gap: 3, thick: 2 });
      return;
    }

    const L = s.lander;
    if (s.phase === "crashed") {
      // Bits of lander, flying apart
      const t = s.phaseFor;
      g.fillStyle = COLOURS.orange;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.fillRect(L.x + LANDER.w / 2 + Math.cos(a) * t * 40, L.y + LANDER.h + Math.sin(a) * t * 30 - t * 10, 3, 3);
      }
    } else {
      drawLander(g, L.x, L.y, COLOURS.amberSoft, s.thrusting, flash);
    }

    // The strip along the top: score, fuel and landers left
    if (score) text(g, String(s.score).padStart(4, "0"), 6, 4);
    text(g, "FUEL", 62, 4, { colour: COLOURS.mustard });
    g.strokeStyle = COLOURS.amberDim;
    g.lineWidth = 1;
    g.strokeRect(96.5, 8.5, 100, 7);
    g.fillStyle = s.fuel < 20 && on(4) ? COLOURS.orange : COLOURS.amber;
    g.fillRect(98, 10, Math.round((s.fuel / MAX_FUEL) * 97), 4);
    text(g, `LEVEL ${s.level}`, 246, 4, { align: "right", colour: COLOURS.mustard });
    for (let i = 0; i < s.lives; i++) { g.fillStyle = COLOURS.amberSoft; g.fillRect(W - 10 - i * 10, 8, 6, 6); }

    if (s.phase === "landed" && s.lastLanding) {
      const { mult, points, soft } = s.lastLanding;
      text(g, soft ? "PERFECT LANDING" : "LANDED", W / 2, 50, { size: 22, colour: COLOURS.amberSoft, align: "center" });
      text(g, `x${mult}  +${points}`, W / 2, 74, { size: 18, align: "center" });
    }
    if (s.phase === "flying" && s.fuel === 0 && on(3)) text(g, "OUT OF FUEL", W / 2, 50, { size: 18, colour: COLOURS.orange, align: "center" });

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
    pause() { if (s.mode === "playing") { s.mode = "paused"; s.thrusting = false; emit("pause"); } },
    get state() { return s; },
    /** While flying, the centre button holds the thruster instead of pausing. */
    get holdsStart() { return s.mode === "playing" && s.phase === "flying"; },
    // For the car dash's speedometer: how fast the lander is moving, on a 20 km/h mark.
    get kmh() {
      if (s.mode !== "playing" || s.phase !== "flying") return 0;
      return Math.min(240, Math.round((Math.hypot(s.lander.vx, s.lander.vy) * 3) / 20) * 20);
    },
  };
}
