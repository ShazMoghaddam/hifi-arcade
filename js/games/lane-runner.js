// Lane Runner: steer between three lanes and dodge the traffic as the road gets faster.
// The rules (update) are kept apart from the picture (draw), so the rules can be tested in Node.
import { W, H, COLOURS, sprite, text, blink, segments } from "../engine/draw.js";

export const LANES = Object.freeze([124, 156, 188]);
export const CAR = Object.freeze({ w: 22, h: 32 });
export const PLAYER_Y = H - 46;
export const MAX_LIVES = 3;
export const MAX_LEVEL = 6;
export const LAP_METRES = 1000;
export const LEVEL_METRES = 800;

// Speed is fixed per level, in steps of 20 km/h, so the speedometer needle rests on a mark.
export const kmhFor = (level) => 80 + 20 * level;
const pxPerSecond = (kmh) => kmh * 1.3;

const TRAFFIC = [[2, 0, 7, 2], [0, 2, 11, 3], [2, 5, 7, 6], [0, 11, 11, 3], [2, 14, 7, 2]];
const PLAYER = [[3, 0, 5, 3], [0, 3, 11, 3], [2, 6, 7, 5], [0, 11, 11, 3], [3, 14, 5, 2]];
const FUEL_CAN = [[1, 0, 4, 1], [0, 1, 7, 8], [5, 0, 2, 1]];
const TRAFFIC_COLOURS = [COLOURS.orange, COLOURS.mustard, "#E8762C"];

const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export function createLaneRunner({ rng = Math.random, best = 0, events = {} } = {}) {
  const emit = (name, detail) => events[name]?.(detail);

  const s = {
    mode: "ready",          // ready, playing, paused, over
    lane: 1,
    x: LANES[1],
    distance: 0,            // metres
    score: 0,
    lives: MAX_LIVES,
    level: 1,
    passed: 0,
    bonus: 0,
    lastGaps: [0, 1, 2],
    traffic: [],
    pickups: [],
    spawnIn: 1,
    pickupIn: 20,
    invulnerable: 0,
    shake: 0,
    overFor: 0,
    best,
    newBest: false,
    clock: 0,
    scroll: 0,
  };

  function reset() {
    Object.assign(s, {
      lane: 1, x: LANES[1], distance: 0, score: 0, lives: MAX_LIVES, level: 1, passed: 0, bonus: 0, lastGaps: [0, 1, 2],
      traffic: [], pickups: [], spawnIn: 1, pickupIn: 18 + rng() * 10, invulnerable: 0, shake: 0, overFor: 0, newBest: false,
    });
  }

  function start() {
    reset();
    s.mode = "playing";
    emit("start");
  }

  function spawnRow() {
    // One car, or two from level 2. Never three, so there is always a way through. When two
    // cars leave one gap, it is the same lane as the last gap or right next to it, so the way
    // through can always be reached in time, however fast the road.
    const count = s.level >= 2 && rng() < 0.35 ? 2 : 1;
    let lanes;
    if (count === 2) {
      const options = [0, 1, 2].filter((l) => s.lastGaps.some((g) => Math.abs(g - l) <= 1));
      const gap = options[Math.floor(rng() * options.length)];
      lanes = [0, 1, 2].filter((l) => l !== gap);
      s.lastGaps = [gap];
    } else {
      lanes = [Math.floor(rng() * 3)];
      s.lastGaps = [0, 1, 2].filter((l) => l !== lanes[0]);
    }
    for (const lane of lanes) {
      s.traffic.push({ lane, y: -CAR.h, colour: TRAFFIC_COLOURS[Math.floor(rng() * TRAFFIC_COLOURS.length)] });
    }
    return lanes;
  }

  function crash(car) {
    s.traffic.splice(s.traffic.indexOf(car), 1);
    s.lives -= 1;
    s.invulnerable = 1.6;
    s.shake = 0.35;
    emit("crash", { lives: s.lives });
    if (s.lives <= 0) {
      s.mode = "over";
      s.overFor = 0;
      s.newBest = s.score > s.best;
      if (s.newBest) s.best = s.score;
      emit("over", { score: s.score, best: s.best, newBest: s.newBest });
    }
  }

  function update(dt, actions = new Set()) {
    s.clock += dt;

    // "fire" (the handheld's A button) starts and resumes, but never pauses.
    const go = actions.has("start") || actions.has("fire");
    if (s.mode === "ready") {
      s.scroll += pxPerSecond(70) * dt;
      if (go) start();
      return;
    }
    if (s.mode === "over") {
      s.overFor += dt;
      if (s.overFor > 0.8 && go) start();
      return;
    }
    if (s.mode === "paused" && actions.has("fire")) { s.mode = "playing"; emit("resume"); return; }
    if (actions.has("pause") || (s.mode === "playing" && actions.has("start"))) {
      s.mode = s.mode === "paused" ? "playing" : "paused";
      emit(s.mode === "paused" ? "pause" : "resume");
      return;
    }
    if (s.mode === "paused") {
      if (actions.has("start")) { s.mode = "playing"; emit("resume"); }
      return;
    }

    // Steering: one lane per press.
    if (actions.has("left") && s.lane > 0) { s.lane -= 1; emit("steer"); }
    if (actions.has("right") && s.lane < 2) { s.lane += 1; emit("steer"); }
    s.x += (LANES[s.lane] - s.x) * Math.min(1, dt * 14);

    // Distance, laps and levels.
    const kmh = kmhFor(s.level);
    const metres = (kmh / 3.6) * dt;
    const lapBefore = Math.floor(s.distance / LAP_METRES);
    s.distance += metres;
    s.scroll += pxPerSecond(kmh) * dt;
    emit("distance", metres);
    if (Math.floor(s.distance / LAP_METRES) > lapBefore) {
      s.bonus += 250;
      emit("lap", { lap: lapBefore + 2 });
    }
    const level = Math.min(MAX_LEVEL, 1 + Math.floor(s.distance / LEVEL_METRES));
    if (level !== s.level) { s.level = level; emit("level", { level, kmh: kmhFor(level) }); }

    // Traffic and fuel cans, slower than you, so they come down the screen.
    const fall = pxPerSecond(kmh) * 0.6 * dt;
    s.spawnIn -= dt;
    s.pickupIn -= dt;
    let used = [];
    if (s.spawnIn <= 0) {
      used = spawnRow();
      s.spawnIn = Math.max(0.55, 1.4 - 0.15 * (s.level - 1)) * (0.85 + rng() * 0.3);
    }
    if (s.pickupIn <= 0) {
      const free = [0, 1, 2].filter((l) => !used.includes(l));
      s.pickups.push({ lane: free[Math.floor(rng() * free.length)], y: -40 });
      s.pickupIn = 18 + rng() * 10;
    }

    s.score = Math.floor(s.distance) + s.passed * 25 + s.bonus;
    const player = { x: s.x - CAR.w / 2 + 3, y: PLAYER_Y + 3, w: CAR.w - 6, h: CAR.h - 6 };
    for (const car of [...s.traffic]) {
      car.y += fall;
      if (car.y > H) {
        s.traffic.splice(s.traffic.indexOf(car), 1);
        s.passed += 1;
        continue;
      }
      if (s.invulnerable <= 0 && overlaps(player, { x: LANES[car.lane] - CAR.w / 2, y: car.y, w: CAR.w, h: CAR.h })) {
        crash(car);
        if (s.mode === "over") return;
      }
    }
    for (const can of [...s.pickups]) {
      can.y += fall;
      if (can.y > H) { s.pickups.splice(s.pickups.indexOf(can), 1); continue; }
      if (overlaps(player, { x: LANES[can.lane] - 7, y: can.y, w: 14, h: 18 })) {
        s.pickups.splice(s.pickups.indexOf(can), 1);
        if (s.lives < MAX_LIVES) { s.lives += 1; emit("fuel", { lives: s.lives }); }
        else { s.bonus += 100; emit("bonus"); }
      }
    }

    // Score: a point a metre, 25 for every car passed, plus lap and fuel bonuses.
    s.score = Math.floor(s.distance) + s.passed * 25 + s.bonus;
    s.invulnerable = Math.max(0, s.invulnerable - dt);
    s.shake = Math.max(0, s.shake - dt);
  }

  // ---------- Drawing ----------
  function drawRoad(g) {
    g.fillStyle = COLOURS.road;
    g.fillRect(104, 0, 112, H);
    g.fillStyle = COLOURS.amber;
    g.fillRect(104, 0, 3, H);
    g.fillRect(213, 0, 3, H);
    const dash = s.scroll % 34;
    for (let y = -34 + dash; y < H; y += 34) { g.fillRect(139, y, 3, 16); g.fillRect(171, y, 3, 16); }
    g.fillStyle = COLOURS.verge;
    const verge = (s.scroll * 0.5) % 16;
    for (let y = verge - 16; y < H; y += 16) for (const x of [30, 46, 62, 78, 242, 258, 274, 290]) g.fillRect(x, y, 2, 2);
  }

  // Comfort: shake and flashing can each be switched off in the glovebox, and Reduce Motion
  // turns shaking off too. With flashing off, text holds steady and the car dims instead of blinking.
  function draw(g, { reduceMotion = false, shake = true, flash = true } = {}) {
    const on = (rate) => !flash || blink(s.clock, rate);
    g.save();
    if (s.shake > 0 && shake && !reduceMotion) g.translate(Math.round((Math.random() - 0.5) * 6), Math.round((Math.random() - 0.5) * 4));
    drawRoad(g);
    for (const car of s.traffic) sprite(g, TRAFFIC, LANES[car.lane] - CAR.w / 2, car.y, car.colour);
    for (const can of s.pickups) sprite(g, FUEL_CAN, LANES[can.lane] - 7, can.y, "#5BD36A");
    const recovering = s.invulnerable > 0;
    if (s.mode !== "ready" && !(recovering && flash && blink(s.clock, 10))) {
      sprite(g, PLAYER, s.x - CAR.w / 2, PLAYER_Y, recovering && !flash ? COLOURS.amberDim : COLOURS.amberSoft);
    }
    g.restore();

    if (s.mode === "ready") {
      sprite(g, PLAYER, LANES[1] - CAR.w / 2, PLAYER_Y, COLOURS.amberSoft);
      // A dark panel behind the title, so the lettering never fights the road
      g.fillStyle = "rgba(18, 10, 4, 0.82)";
      g.fillRect(64, 30, W - 128, 120);
      g.fillStyle = COLOURS.amberDim;
      g.fillRect(64, 30, W - 128, 1);
      g.fillRect(64, 149, W - 128, 1);
      text(g, "LANE RUNNER", W / 2, 40, { size: 30, colour: COLOURS.amberSoft, align: "center" });
      text(g, on(2) ? "PRESS START" : "", W / 2, 74, { size: 20, align: "center" });
      text(g, "BEST", W / 2, 102, { size: 14, align: "center" });
      segments(g, s.best, W / 2, 118, { w: 10, h: 18, gap: 4, thick: 2 });
      return;
    }

    text(g, `LAP ${Math.floor(s.distance / LAP_METRES) + 1}`, 8, 6);
    text(g, `LEVEL ${s.level}`, W - 8, 6, { align: "right" });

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
    start, update, draw, reset,
    pause() { if (s.mode === "playing") { s.mode = "paused"; emit("pause"); } },
    get state() { return s; },
    get kmh() { return s.mode === "playing" || s.mode === "paused" ? kmhFor(s.level) : 0; },
  };
}
