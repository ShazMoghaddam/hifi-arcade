// Drawing helpers shared by every game: the amber palette, pixel sprites, screen text and
// seven-segment digits. All drawing happens on the 320 by 200 game screen.

export const W = 320;
export const H = 200;

export const COLOURS = Object.freeze({
  glass: "#120A04",
  amber: "#FFB347",
  amberSoft: "#FFD9A0",
  amberDim: "#8A5A24",
  orange: "#FF8A3D",
  mustard: "#FFCF6B",
  road: "#1E1208",
  verge: "#4A2E12",
  segOff: "#3A2510",
});

/** Draw a sprite from [x, y, w, h] blocks on a small grid, scaled up. */
export function sprite(g, parts, x, y, colour, scale = 2) {
  g.fillStyle = colour;
  for (const [px, py, w, h] of parts) g.fillRect(Math.round(x + px * scale), Math.round(y + py * scale), w * scale, h * scale);
}

export function text(g, str, x, y, { size = 16, colour = COLOURS.amber, align = "left" } = {}) {
  g.font = `${size}px VT323, monospace`;
  g.textAlign = align;
  g.textBaseline = "top";
  g.fillStyle = colour;
  g.fillText(str, x, y);
}

/** On for half a second, off for half a second. */
export const blink = (t, rate = 2) => Math.floor(t * rate) % 2 === 0;

// Seven-segment digits, as on a 70s clock radio: segments a to g, unlit ones faintly visible.
const SEGMENTS = {
  0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg",
};

function segmentRects(x, y, w, h, t) {
  const m = h / 2;
  return {
    a: [x + t, y, w - 2 * t, t],
    g: [x + t, y + m - t / 2, w - 2 * t, t],
    d: [x + t, y + h - t, w - 2 * t, t],
    f: [x, y + t, t, m - 1.5 * t],
    b: [x + w - t, y + t, t, m - 1.5 * t],
    e: [x, y + m + t / 2, t, m - 1.5 * t],
    c: [x + w - t, y + m + t / 2, t, m - 1.5 * t],
  };
}

/** A number in amber seven-segment digits, centred on cx. */
export function segments(g, value, cx, y, { digits = 6, w = 14, h = 24, gap = 5, thick = 3, colour = COLOURS.amber } = {}) {
  const str = String(Math.max(0, Math.floor(value))).padStart(digits, "0").slice(-digits);
  const total = digits * w + (digits - 1) * gap;
  let x = Math.round(cx - total / 2);
  for (const ch of str) {
    const rects = segmentRects(x, y, w, h, thick);
    for (const [name, r] of Object.entries(rects)) {
      g.fillStyle = SEGMENTS[ch].includes(name) ? colour : COLOURS.segOff;
      g.fillRect(...r);
    }
    x += w + gap;
  }
}
