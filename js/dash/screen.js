// The game screen: a small canvas (320 by 200) scaled up in whole pixels, so everything stays
// crisp. Until the games arrive, each station shows its own demo or title card, and the space
// between stations is static.
import { nearest, signal } from "./stations.js";

export const W = 320;
export const H = 200;

const AMBER = "#FFB347";
const AMBER_DIM = "#8A5A24";
const AMBER_SOFT = "#FFD9A0";
const ORANGE = "#FF8A3D";
const GLASS = "#120A04";

// Pixel cars, drawn from 11 by 16 grids like the design.
const CAR = [[2, 0, 7, 2], [0, 2, 11, 3], [2, 5, 7, 6], [0, 11, 11, 3], [2, 14, 7, 2]];
const PLAYER = [[3, 0, 5, 3], [0, 3, 11, 3], [2, 6, 7, 5], [0, 11, 11, 3], [3, 14, 5, 2]];

function sprite(g, parts, x, y, color, scale = 2) {
  g.fillStyle = color;
  for (const [px, py, w, h] of parts) g.fillRect(Math.round(x + px * scale), Math.round(y + py * scale), w * scale, h * scale);
}

function text(g, str, x, y, { size = 16, color = AMBER, align = "left" } = {}) {
  g.font = `${size}px VT323, monospace`;
  g.textAlign = align;
  g.textBaseline = "top";
  g.fillStyle = color;
  g.fillText(str, x, y);
}

function blink(t) { return Math.floor(t * 2) % 2 === 0; }

const LANES = [124, 156, 188];

export function createScreen(canvas, { onDrive } = {}) {
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  g.imageSmoothingEnabled = false;

  const road = { scroll: 0, lane: 1, x: LANES[1], traffic: [{ lane: 0, y: 30, c: ORANGE }, { lane: 2, y: -60, c: "#FFCF6B" }] };
  let freq = 88.1;
  let on = false;
  let raf = 0;
  let last = 0;
  let clock = 0;

  const scenes = {
    "lane-runner"(dt) {
      const speed = 90; // pixels per second down the screen
      road.scroll = (road.scroll + speed * dt) % 34;
      road.x += (LANES[road.lane] - road.x) * Math.min(1, dt * 10);
      for (const car of road.traffic) {
        car.y += speed * 0.55 * dt;
        if (car.y > H + 10) { car.y = -40 - Math.random() * 60; car.lane = Math.floor(Math.random() * 3); }
      }
      onDrive?.(speed * dt);

      g.fillStyle = "#1E1208";
      g.fillRect(104, 0, 112, H);
      g.fillStyle = AMBER;
      g.fillRect(104, 0, 3, H);
      g.fillRect(213, 0, 3, H);
      for (let y = -34 + road.scroll; y < H; y += 34) { g.fillRect(140, y, 3, 16); g.fillRect(172, y, 3, 16); }
      g.fillStyle = "#4A2E12";
      for (let y = (road.scroll * 0.5) % 16; y < H; y += 16) for (const x of [30, 46, 62, 78, 242, 258, 274, 290]) g.fillRect(x, y, 2, 2);
      for (const car of road.traffic) sprite(g, CAR, LANES[car.lane] - 11, car.y, car.c);
      sprite(g, PLAYER, road.x - 11, H - 48, AMBER_SOFT);
      text(g, "LANE RUNNER", 8, 6);
      text(g, "DEMO", W - 8, 6, { align: "right" });
      if (blink(clock)) text(g, "FIRST GAME ARRIVING SOON", W / 2, H - 16, { size: 14, color: AMBER_SOFT, align: "center" });
    },
    "brick-burst"() {
      const colors = ["#D9432F", "#E8762C", "#E3B23C", "#7E9A3E", "#2F7FB5"];
      colors.forEach((c, r) => { for (let i = 0; i < 10; i++) { g.fillStyle = c; g.fillRect(36 + i * 25, 40 + r * 10, 22, 7); } });
      const bx = 160 + Math.sin(clock * 1.7) * 90;
      g.fillStyle = AMBER_SOFT;
      g.fillRect(bx, 120 + Math.abs(Math.sin(clock * 3.1)) * -40, 5, 5);
      g.fillStyle = ORANGE;
      g.fillRect(bx - 20, H - 26, 44, 5);
      text(g, "BRICK BURST", 8, 6);
      if (blink(clock)) text(g, "COMING SOON", W / 2, 150, { size: 18, align: "center" });
    },
    "moon-hop"() {
      g.strokeStyle = "#E3B23C";
      g.lineWidth = 2;
      g.beginPath();
      [[0, 160], [40, 140], [70, 170], [110, 128], [150, 150], [190, 150], [220, 116], [250, 176], [290, 176], [320, 140]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      g.fillStyle = ORANGE;
      g.fillRect(250, 174, 40, 4);
      const ly = 60 + Math.sin(clock * 1.2) * 10;
      g.strokeStyle = AMBER_SOFT;
      g.strokeRect(262, ly, 16, 9);
      g.beginPath(); g.moveTo(262, ly + 9); g.lineTo(256, ly + 18); g.moveTo(278, ly + 9); g.lineTo(284, ly + 18); g.stroke();
      if (blink(clock * 2)) { g.fillStyle = ORANGE; g.fillRect(267, ly + 11, 6, 6); }
      text(g, "MOON HOP", 8, 6);
      if (blink(clock)) text(g, "COMING SOON", W / 2, 80, { size: 18, align: "center" });
    },
    chopper() {
      const cy = 90 + Math.sin(clock * 2) * 14;
      g.fillStyle = AMBER_SOFT;
      g.fillRect(120, cy, 40, 14);
      g.fillRect(100, cy + 4, 24, 4);
      g.fillRect(96, cy, 4, 10);
      g.fillRect(138, cy - 6, 3, 6);
      const blade = blink(clock * 8) ? 40 : 24;
      g.fillRect(140 - blade, cy - 8, blade * 2, 2);
      g.fillRect(118, cy + 18, 44, 2);
      const mx = W - ((clock * 120) % (W + 60));
      g.fillStyle = ORANGE;
      g.fillRect(mx, cy + 40, 18, 4);
      g.fillStyle = AMBER_DIM;
      g.fillRect(mx + 18, cy + 41, 10, 2);
      text(g, "CHOPPER", 8, 6);
      if (blink(clock)) text(g, "COMING SOON", W / 2, 160, { size: 18, align: "center" });
    },
    "night-owl"() {
      const lines = ["YOU FOUND", "NIGHT OWL FM", "", "HI-FI ARCADE", "MADE BY SHAZ MOGHADDAM", "LONDON, 2026", "", "THANKS FOR", "TUNING IN"];
      const y0 = H - ((clock * 18) % (H + lines.length * 18));
      lines.forEach((l, i) => text(g, l, W / 2, y0 + i * 18, { size: 18, color: i < 2 ? AMBER_SOFT : AMBER, align: "center" }));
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

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    clock += dt;
    g.fillStyle = GLASS;
    g.fillRect(0, 0, W, H);
    const s = signal(freq);
    if (s > 0) {
      g.globalAlpha = s;
      scenes[nearest(freq).station.id](dt);
      g.globalAlpha = 1;
    }
    staticNoise((1 - s) * 0.85);
    // With Reduce Motion on, draw one still frame per change instead of animating.
    raf = on && !document.hidden && !still() ? requestAnimationFrame(frame) : 0;
  }

  function still() { return matchMedia("(prefers-reduced-motion: reduce)").matches; }

  function redraw() { if (on && !raf) frame(performance.now()); }

  function start() {
    if (!raf && on && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  document.addEventListener("visibilitychange", start);

  function idle() {
    g.fillStyle = GLASS;
    g.fillRect(0, 0, W, H);
  }
  idle();

  return {
    power(value) { on = value; if (on) { start(); if (still()) redraw(); } else { cancelAnimationFrame(raf); raf = 0; idle(); } },
    tune(f) { freq = f; if (still()) redraw(); },
    steer(dir) { road.lane = Math.max(0, Math.min(2, road.lane + dir)); if (still()) { road.x = LANES[road.lane]; redraw(); } },
  };
}
