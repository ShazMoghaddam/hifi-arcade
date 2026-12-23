// The shareable score card: a 1080 by 1350 picture of your score, drawn on the device in the
// style of the look you played in. Nothing is uploaded: the picture goes to your phone's share
// sheet, or is saved as a file on a computer.

export const CARD = Object.freeze({ w: 1080, h: 1350 });
const URL_TEXT = "shazmoghaddam.github.io/hifi-arcade";

const FONTS = [
  "104px Yellowtail", "22px Michroma", "500 120px Oswald", "600 24px Jost", "48px 'Bebas Neue'", "40px VT323", "26px 'Space Mono'",
];

/** Text with letter spacing, drawn a letter at a time so it looks the same in every browser. */
function spaced(g, str, x, y, spacing, align = "center") {
  const widths = [...str].map((ch) => g.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (str.length - 1);
  let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
  const was = g.textAlign;
  g.textAlign = "left";
  [...str].forEach((ch, i) => { g.fillText(ch, cx, y); cx += widths[i] + spacing; });
  g.textAlign = was;
  return total;
}

function roundRect(g, x, y, w, h, r) {
  const radii = Array.isArray(r) ? r : [r, r, r, r];
  g.beginPath();
  g.roundRect(x, y, w, h, radii);
}

/** Fine vertical woodgrain over a rectangle. */
function grain(g, x, y, w, h, light, mid, dark) {
  const grad = g.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, light); grad.addColorStop(0.6, mid); grad.addColorStop(1, dark);
  g.fillStyle = grad;
  g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(20, 8, 2, 0.2)";
  for (let gx = x; gx < x + w; gx += 11) g.fillRect(gx, y, 2, h);
  g.fillStyle = "rgba(255, 214, 160, 0.06)";
  for (let gx = x + 5; gx < x + w; gx += 17) g.fillRect(gx, y, 1, h);
}

function footer(g, { bg, ink, accent, font }) {
  const y = CARD.h - 150;
  bg(y);
  g.textBaseline = "middle";
  g.fillStyle = ink;
  g.font = "26px 'Space Mono', monospace";
  g.textAlign = "left";
  g.fillText(URL_TEXT, 96, y + 75);
  g.fillStyle = accent;
  g.font = font;
  spaced(g, "PLAY FREE", CARD.w - 96, y + 75, 5, "right");
}

// ---------- Night drive ----------
function drawDash(g, d) {
  g.fillStyle = "#17110C";
  g.fillRect(0, 0, CARD.w, CARD.h);
  const glow = g.createRadialGradient(540, 520, 40, 540, 520, 640);
  glow.addColorStop(0, "#2A1F17"); glow.addColorStop(1, "rgba(23, 17, 12, 0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, CARD.w, CARD.h);
  g.fillStyle = "rgba(255, 255, 255, 0.02)";
  for (let y = 0; y < CARD.h; y += 3) g.fillRect(0, y, CARD.w, 1);

  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.font = "104px Yellowtail, cursive";
  const chrome = g.createLinearGradient(0, 110, 0, 200);
  chrome.addColorStop(0, "#FFF6E6"); chrome.addColorStop(0.4, "#D9D2C6"); chrome.addColorStop(0.52, "#7C766C"); chrome.addColorStop(1, "#E8E2D8");
  g.fillStyle = chrome;
  g.fillText("Hi-Fi Arcade", 540, 190);
  g.font = "22px Michroma, sans-serif";
  g.fillStyle = "#C9B08C";
  spaced(g, `${d.place} · NIGHT DRIVE`, 540, 260, 10);

  g.font = "44px Michroma, sans-serif";
  g.fillStyle = "#FFB347";
  spaced(g, d.name.toUpperCase(), 540, 450, 12);

  // Rolling counter drums
  const cells = String(d.score).padStart(6, "0").slice(-6);
  const cw = 110, ch = 170, gap = 10, total = 6 * cw + 5 * gap, x0 = 540 - total / 2, y0 = 500;
  roundRect(g, x0 - 18, y0 - 18, total + 36, ch + 36, 10);
  g.fillStyle = "#0B0806"; g.fill();
  g.lineWidth = 3; g.strokeStyle = "#D9D4CB"; g.stroke();
  g.font = "500 124px Oswald, sans-serif";
  g.textBaseline = "middle";
  [...cells].forEach((digit, i) => {
    const x = x0 + i * (cw + gap);
    const drum = g.createLinearGradient(0, y0, 0, y0 + ch);
    drum.addColorStop(0, "#0E0B09"); drum.addColorStop(0.5, "#3A332D"); drum.addColorStop(1, "#0E0B09");
    roundRect(g, x, y0, cw, ch, 6);
    g.fillStyle = drum; g.fill();
    g.fillStyle = "#F4EFE4";
    g.fillText(digit, x + cw / 2, y0 + ch / 2 + 4);
  });

  let y = y0 + ch + 90;
  if (d.newBest) {
    g.font = "22px Michroma, sans-serif";
    const label = "NEW BEST";
    const w = g.measureText(label).width + 6 * 7 + 90;
    roundRect(g, 540 - w / 2, y - 34, w, 68, 8);
    g.fillStyle = "#070504"; g.fill();
    g.shadowColor = "#4AA3FF"; g.shadowBlur = 18;
    g.fillStyle = "#4AA3FF";
    g.beginPath(); g.arc(540 - w / 2 + 40, y, 11, 0, Math.PI * 2); g.fill();
    g.shadowBlur = 0;
    g.fillStyle = "#E9DCC0";
    spaced(g, label, 540 + 22, y + 2, 6);
  }
  y += 120;
  g.font = "20px Michroma, sans-serif";
  g.fillStyle = "#C9B08C";
  spaced(g, [...d.stats.map(([k, v]) => `${k} ${v}`), d.date].join("     "), 540, y, 5);

  footer(g, {
    bg(fy) {
      grain(g, 0, fy, CARD.w, 150, "#5C3920", "#4A2C17", "#3D2412");
      g.fillStyle = "#D9D4CB"; g.fillRect(0, fy, CARD.w, 4);
    },
    ink: "#F2E6CC", accent: "#E2CDA8", font: "18px Michroma, sans-serif",
  });
}

// ---------- Avocado den ----------
function drawTv(g, d) {
  const wall = g.createLinearGradient(0, 0, 0, CARD.h);
  wall.addColorStop(0, "#E2D2AE"); wall.addColorStop(1, "#D6C49C");
  g.fillStyle = wall;
  g.fillRect(0, 0, CARD.w, CARD.h);
  for (let y = 0; y < CARD.h; y += 104) {
    for (let x = 0; x < CARD.w + 104; x += 104) {
      g.fillStyle = "rgba(201, 97, 31, 0.10)";
      g.beginPath(); g.arc(x + 52, y + 52, 36, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(217, 164, 43, 0.14)";
      g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.fill();
    }
  }

  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillStyle = "#4A2A14";
  g.font = "104px Yellowtail, cursive";
  g.fillText("Hi-Fi Arcade", 540, 190);
  g.font = "600 24px Jost, sans-serif";
  g.fillStyle = "#5A3A1E";
  spaced(g, `${d.place} · AVOCADO DEN`, 540, 262, 10);

  // The walnut panel
  const px = 80, py = 340, pw = 920, ph = 600;
  g.save();
  g.shadowColor = "rgba(60, 30, 10, 0.45)"; g.shadowBlur = 50; g.shadowOffsetY = 30;
  roundRect(g, px, py, pw, ph, 40);
  g.fillStyle = "#4A2C17"; g.fill();
  g.restore();
  g.save();
  roundRect(g, px, py, pw, ph, 40);
  g.clip();
  grain(g, px, py, pw, ph, "#6B4426", "#4A2C17", "#3D2412");
  g.restore();

  // Cartridge slot and label
  roundRect(g, px + 48, py + 48, pw - 96, 120, 14);
  g.fillStyle = "#1E1711"; g.fill();
  roundRect(g, px + 76, py + 66, pw - 152, 102, [6, 6, 0, 0]);
  g.fillStyle = "#EFE6D2"; g.fill();
  ["#C9611F", "#D9A42B", "#6E7B33"].forEach((c, i) => { g.fillStyle = c; g.fillRect(px + 100, py + 80 + i * 10, pw - 200, 6); });
  g.fillStyle = "#2A1A0E";
  g.font = "48px 'Bebas Neue', sans-serif";
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  g.fillText(d.name, px + 100, py + 156);

  // Split-flap score
  g.textAlign = "left";
  g.fillStyle = "#EFE6D2";
  g.font = "600 24px Jost, sans-serif";
  const cells = String(d.score).padStart(6, "0").slice(-6);
  const cw = 104, ch = 150, gap = 10, total = 6 * cw + 5 * gap, x0 = 540 - total / 2, y0 = py + 270;
  spaced(g, "SCORE", x0, y0 - 40, 6, "left");
  roundRect(g, x0 - 14, y0 - 14, total + 28, ch + 28, 10);
  g.fillStyle = "#0B0C0D"; g.fill();
  g.lineWidth = 3; g.strokeStyle = "#D9D4CB"; g.stroke();
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "136px 'Bebas Neue', sans-serif";
  [...cells].forEach((digit, i) => {
    const x = x0 + i * (cw + gap);
    const top = g.createLinearGradient(0, y0, 0, y0 + ch / 2);
    top.addColorStop(0, "#2A2B2E"); top.addColorStop(1, "#1D1E1F");
    roundRect(g, x, y0, cw, ch / 2, [6, 6, 0, 0]); g.fillStyle = top; g.fill();
    const bottom = g.createLinearGradient(0, y0 + ch / 2, 0, y0 + ch);
    bottom.addColorStop(0, "#1A1B1C"); bottom.addColorStop(1, "#161718");
    roundRect(g, x, y0 + ch / 2, cw, ch / 2, [0, 0, 6, 6]); g.fillStyle = bottom; g.fill();
    g.fillStyle = "#ECE6D2";
    g.fillText(digit, x + cw / 2, y0 + ch / 2 + 6);
    g.fillStyle = "#050505";
    g.fillRect(x, y0 + ch / 2 - 1, cw, 2);
  });

  if (d.newBest) {
    g.font = "600 24px Jost, sans-serif";
    const w = 240;
    const by = y0 + ch + 56;
    roundRect(g, 540 - w / 2, by - 26, w, 52, 26);
    const gold = g.createLinearGradient(0, by - 26, 0, by + 26);
    gold.addColorStop(0, "#F2C14E"); gold.addColorStop(1, "#D9A42B");
    g.fillStyle = gold; g.fill();
    g.fillStyle = "#2A1A0E";
    spaced(g, "NEW BEST", 540, by + 2, 6);
  }

  g.textBaseline = "alphabetic";
  g.font = "600 22px Jost, sans-serif";
  g.fillStyle = "#5A3A1E";
  spaced(g, [...d.stats.map(([k, v]) => `${k} ${v}`), d.date].join("     "), 540, py + ph + 90, 5);

  footer(g, {
    bg(fy) {
      for (let x = 0; x < CARD.w; x += 18) {
        g.fillStyle = "#7A4A26"; g.fillRect(x, fy, 6, 150);
        g.fillStyle = "#8A5630"; g.fillRect(x + 6, fy, 4, 150);
        g.fillStyle = "#6B4426"; g.fillRect(x + 10, fy, 8, 150);
      }
    },
    ink: "#F5EFDF", accent: "#F5EFDF", font: "600 20px Jost, sans-serif",
  });
}

// ---------- Sunset stripe ----------
const SEGS = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };

function drawPocket(g, d) {
  const caseGrad = g.createLinearGradient(0, 0, 0, CARD.h);
  caseGrad.addColorStop(0, "#F4ECDA"); caseGrad.addColorStop(0.45, "#EFE6D2"); caseGrad.addColorStop(1, "#E4D8BC");
  g.fillStyle = caseGrad;
  g.fillRect(0, 0, CARD.w, CARD.h);

  g.textBaseline = "alphabetic";
  g.font = "104px Yellowtail, cursive";
  const brandW = g.measureText("Hi-Fi Arcade").width;
  g.font = "500 28px Oswald, sans-serif";
  const wordW = g.measureText("POCKET").width + 12 * 5;
  const bx = 540 - (brandW + 24 + wordW) / 2;
  g.textAlign = "left";
  g.fillStyle = "#8A3A10";
  g.font = "104px Yellowtail, cursive";
  g.fillText("Hi-Fi Arcade", bx, 190);
  g.fillStyle = "#5A3A1E";
  g.font = "500 28px Oswald, sans-serif";
  spaced(g, "POCKET", bx + brandW + 24, 186, 12, "left");
  g.font = "500 24px Oswald, sans-serif";
  spaced(g, `${d.place} · SUNSET STRIPE`, 540, 262, 10);

  // Bezel and glass
  const bx0 = 80, by0 = 340, bw = 920, bh = 520;
  roundRect(g, bx0, by0, bw, bh, [36, 36, 36, 96]);
  const bez = g.createLinearGradient(0, by0, 0, by0 + bh);
  bez.addColorStop(0, "#43311F"); bez.addColorStop(1, "#3A2A1E");
  g.fillStyle = bez; g.fill();
  g.font = "500 18px Oswald, sans-serif";
  g.fillStyle = "#E9DCC0";
  const tw = spaced(g, "LIQUID CRYSTAL DISPLAY", 540, by0 + 58, 6);
  g.fillStyle = "#E8762C"; g.fillRect(bx0 + 44, by0 + 50, (bw - 88 - tw) / 2 - 18, 4);
  g.fillStyle = "#E3B23C"; g.fillRect(540 + tw / 2 + 18, by0 + 50, (bw - 88 - tw) / 2 - 18, 4);

  const gx = bx0 + 44, gy = by0 + 90, gw = bw - 88, gh = bh - 134;
  const lcd = g.createLinearGradient(gx, gy, gx + gw, gy + gh);
  lcd.addColorStop(0, "#C4CCAC"); lcd.addColorStop(0.55, "#B9C2A2"); lcd.addColorStop(1, "#A7B18C");
  roundRect(g, gx, gy, gw, gh, 10);
  g.fillStyle = lcd; g.fill();

  const ink = "#1F2618";
  const inkText = (str, x, y, size, align) => {
    g.font = `${size}px VT323, monospace`;
    g.textAlign = align;
    g.fillStyle = "rgba(31, 38, 24, 0.22)";
    g.fillText(str, x + 2, y + 3);
    g.fillStyle = ink;
    g.fillText(str, x, y);
  };
  inkText(d.name.toUpperCase(), gx + 48, gy + 84, 60, "left");
  if (d.newBest) {
    g.font = "44px VT323, monospace";
    const w = g.measureText("NEW BEST").width + 28;
    g.lineWidth = 3; g.strokeStyle = ink;
    g.strokeRect(gx + gw - 48 - w, gy + 40, w, 56);
    inkText("NEW BEST", gx + gw - 48 - 14, gy + 82, 44, "right");
  }

  // Seven-segment score, unlit segments faintly showing
  const cells = String(d.score).padStart(6, "0").slice(-6);
  const dw = 92, dh = 168, t = 16, m = dh / 2, dgap = 30;
  const total = 6 * dw + 5 * dgap;
  let x = 540 - total / 2;
  const y = gy + 128;
  for (const ch of cells) {
    const R = { a: [t, 0, dw - 2 * t, t], g: [t, m - t / 2, dw - 2 * t, t], d: [t, dh - t, dw - 2 * t, t], f: [0, t, t, m - 1.5 * t], b: [dw - t, t, t, m - 1.5 * t], e: [0, m + t / 2, t, m - 1.5 * t], c: [dw - t, m + t / 2, t, m - 1.5 * t] };
    for (const [k, [sx, sy, sw, sh]] of Object.entries(R)) {
      const lit = SEGS[ch].includes(k);
      if (lit) { g.fillStyle = "rgba(31, 38, 24, 0.22)"; roundRect(g, x + sx + 3, y + sy + 4, sw, sh, 3); g.fill(); }
      g.fillStyle = lit ? ink : "rgba(31, 38, 24, 0.08)";
      roundRect(g, x + sx, y + sy, sw, sh, 3); g.fill();
    }
    x += dw + dgap;
  }
  const [first, second] = d.stats;
  if (first) inkText(`${first[0]} ${first[1]}`, gx + 48, gy + gh - 40, 40, "left");
  if (second) inkText(`${second[0]} ${second[1]}`, gx + gw - 48, gy + gh - 40, 40, "right");
  // The glass catches the light
  const glare = g.createRadialGradient(gx + gw * 0.3, gy + gh * 0.2, 10, gx + gw * 0.3, gy + gh * 0.2, gw * 0.7);
  glare.addColorStop(0, "rgba(255, 255, 255, 0.22)"); glare.addColorStop(1, "rgba(255, 255, 255, 0)");
  roundRect(g, gx, gy, gw, gh, 10); g.fillStyle = glare; g.fill();

  g.textAlign = "center";
  g.fillStyle = "#5A3A1E";
  g.font = "500 22px Oswald, sans-serif";
  spaced(g, d.date, 540, by0 + bh + 90, 5);

  ["#E8762C", "#E3B23C", "#8A5A34"].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, CARD.h - 150 - 100 + i * 26, CARD.w, 18); });
  footer(g, {
    bg(fy) { g.fillStyle = "#3A2A1E"; g.fillRect(0, fy, CARD.w, 150); },
    ink: "#E9DCC0", accent: "#F2C14E", font: "500 20px Oswald, sans-serif",
  });
}

const DRAW = { dash: drawDash, tv: drawTv, pocket: drawPocket };

/**
 * Draw a card. `d` is { look, name, place, score, newBest, stats: [[label, value], ...], date }.
 * Returns the canvas.
 */
export async function drawCard(d, canvas = document.createElement("canvas")) {
  await Promise.all(FONTS.map((f) => document.fonts?.load(f).catch(() => null)));
  canvas.width = CARD.w;
  canvas.height = CARD.h;
  const g = canvas.getContext("2d");
  (DRAW[d.look] ?? drawDash)(g, d);
  return canvas;
}

/** The date as the cards print it: 23 DEC 2026. */
export const cardDate = (when = new Date()) =>
  when.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).toUpperCase().replace(/\./g, "");

/**
 * Share a card through the device's share sheet where it can take a picture; otherwise save it
 * as a file. Resolves to "shared", "saved" or "cancelled".
 */
export async function shareCard(canvas, { filename, title, text }) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  const file = new File([blob], filename, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title, text });
      return "shared";
    } catch (e) {
      if (e?.name === "AbortError") return "cancelled";
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return "saved";
}
