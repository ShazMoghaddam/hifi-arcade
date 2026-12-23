// The game screen: a small canvas (320 by 200) scaled up in whole pixels, so everything stays
// crisp. It is shared by every look: the dash's radio and the TV's channel knob both tell it which
// station is on and how clear it is. Games play when the signal is clear; games still to come
// show title cards, and a weak signal is mixed with static.
import { W, H, COLOURS, text, blink } from "./draw.js";

const STEP = 1 / 60; // the game rules always move in fixed 60th-of-a-second steps

export function createScreen(canvas, { games = {}, input, onFrame, drawOptions = () => ({}) } = {}) {
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  g.imageSmoothingEnabled = false;

  let station = null; // the id of the station or channel that's on, or null for a dead channel
  let strength = 0;   // 0 is all static, 1 is a clear picture
  let on = false;
  let raf = 0;
  let last = 0;
  let clock = 0;
  let spare = 0;

  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  // With flashing switched off in the glovebox, blinking parts of the title cards hold steady.
  const pulse = (t) => drawOptions().flash === false || blink(t);

  const cards = {
    "moon-hop"() {
      g.strokeStyle = "#E3B23C";
      g.lineWidth = 2;
      g.beginPath();
      [[0, 160], [40, 140], [70, 170], [110, 128], [150, 150], [190, 150], [220, 116], [250, 176], [290, 176], [320, 140]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      g.fillStyle = COLOURS.orange;
      g.fillRect(250, 174, 40, 4);
      const ly = 60 + Math.sin(clock * 1.2) * 10;
      g.strokeStyle = COLOURS.amberSoft;
      g.strokeRect(262, ly, 16, 9);
      g.beginPath(); g.moveTo(262, ly + 9); g.lineTo(256, ly + 18); g.moveTo(278, ly + 9); g.lineTo(284, ly + 18); g.stroke();
      if (pulse(clock * 2)) { g.fillStyle = COLOURS.orange; g.fillRect(267, ly + 11, 6, 6); }
      text(g, "MOON HOP", 8, 6);
      if (pulse(clock)) text(g, "COMING SOON", W / 2, 80, { size: 18, align: "center" });
    },
    chopper() {
      const cy = 90 + Math.sin(clock * 2) * 14;
      g.fillStyle = COLOURS.amberSoft;
      g.fillRect(120, cy, 40, 14);
      g.fillRect(100, cy + 4, 24, 4);
      g.fillRect(96, cy, 4, 10);
      g.fillRect(138, cy - 6, 3, 6);
      const blade = pulse(clock * 8) ? 40 : 24;
      g.fillRect(140 - blade, cy - 8, blade * 2, 2);
      g.fillRect(118, cy + 18, 44, 2);
      const mx = W - ((clock * 120) % (W + 60));
      g.fillStyle = COLOURS.orange;
      g.fillRect(mx, cy + 40, 18, 4);
      g.fillStyle = COLOURS.amberDim;
      g.fillRect(mx + 18, cy + 41, 10, 2);
      text(g, "CHOPPER", 8, 6);
      if (pulse(clock)) text(g, "COMING SOON", W / 2, 160, { size: 18, align: "center" });
    },
    "night-owl"() {
      const lines = ["YOU FOUND", "NIGHT OWL FM", "", "HI-FI ARCADE", "MADE BY SHAZ MOGHADDAM", "LONDON, 2026", "", "THANKS FOR", "TUNING IN"];
      const y0 = H - ((clock * 18) % (H + lines.length * 18));
      lines.forEach((l, i) => text(g, l, W / 2, y0 + i * 18, { size: 18, colour: i < 2 ? COLOURS.amberSoft : COLOURS.amber, align: "center" }));
    },
  };

  function staticNoise(amount) {
    if (amount <= 0) return;
    const img = g.getImageData(0, 0, W, H);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      if (Math.random() < amount) {
        const v = Math.random() * 255;
        d[i] = v; d[i + 1] = v * 0.68; d[i + 2] = v * 0.3;
      }
    }
    g.putImageData(img, 0, 0);
  }

  const tunedGame = () => (strength === 1 ? games[station] ?? null : null);

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000 || 0);
    last = now;
    clock += dt;

    // Rules first, in fixed steps, so the game plays the same on every screen and frame rate.
    const game = tunedGame();
    const actions = input?.take() ?? new Set();
    const held = input?.held() ?? new Set();
    if (game) {
      spare += dt;
      let first = true;
      while (spare >= STEP) {
        game.update(STEP, first ? actions : new Set(), held);
        first = false;
        spare -= STEP;
      }
    } else {
      spare = 0;
    }

    g.fillStyle = COLOURS.glass;
    g.fillRect(0, 0, W, H);
    if (strength > 0 && station) {
      g.globalAlpha = strength;
      if (games[station]) games[station].draw(g, { reduceMotion: reduceMotion(), ...drawOptions() });
      else cards[station]?.();
      g.globalAlpha = 1;
    }
    staticNoise((1 - strength) * 0.85);
    onFrame?.(dt);

    // With Reduce Motion on, title cards and static hold still; a game always keeps running.
    const keepGoing = on && !document.hidden && (!reduceMotion() || Boolean(tunedGame()));
    raf = keepGoing ? requestAnimationFrame(frame) : 0;
  }

  function start() {
    if (!raf && on && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  function redraw() { if (on && !raf) frame(performance.now()); }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) Object.values(games).forEach((game) => game.pause?.());
    start();
  });

  g.fillStyle = COLOURS.glass;
  g.fillRect(0, 0, W, H);

  return {
    power(value) {
      on = value;
      if (on) { start(); redraw(); } else { cancelAnimationFrame(raf); raf = 0; }
    },
    /** Show a station (or null for a dead channel) at a signal strength from 0 to 1. */
    tune(id, level = 1) {
      // Tuning away from a game in play pauses it.
      if (station && (id !== station || level < 1)) games[station]?.pause?.();
      station = id;
      strength = id ? Math.max(0, Math.min(1, level)) : 0;
      start();
      redraw();
    },
    /** Move the screen into another look's set, keeping the game where it was. */
    moveTo(host) { if (canvas.parentElement !== host) host.prepend(canvas); redraw(); },
    get on() { return on; },
    get station() { return strength === 1 ? station : null; },
  };
}
