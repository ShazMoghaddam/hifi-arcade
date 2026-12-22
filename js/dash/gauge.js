// A round dash gauge drawn as SVG: chrome bezel, backlit numerals, and a needle that moves
// with a little weight. The needle and the tick marks share one angle function, so the needle
// always lands exactly on the marks.
import { angleFor, polar, ticks } from "./dial-math.js";

const NS = "http://www.w3.org/2000/svg";
let uid = 0;

function el(name, attrs = {}, parent) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.append(node);
  return node;
}

const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * @param {HTMLElement} host  where the gauge goes; it fills the host's width
 * @param {object} o  min, max, step, labelEvery, words (labels spread along the dial), redFrom, label
 */
export function createGauge(host, o) {
  const id = `g${++uid}`;
  const { min, max, step, labelEvery = 1, words = null, redFrom = null, label = "" } = o;
  const svg = el("svg", { viewBox: "0 0 200 200", class: "gauge-svg", "aria-hidden": "true" });

  const defs = el("defs", {}, svg);
  const chrome = el("linearGradient", { id: `${id}-chrome`, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  [["0", "#F4F1EA"], ["0.45", "#8E887E"], ["0.55", "#5D574F"], ["1", "#D9D4CB"]].forEach(([offset, color]) =>
    el("stop", { offset, "stop-color": color }, chrome));

  el("circle", { cx: 100, cy: 100, r: 97, fill: `url(#${id}-chrome)` }, svg);
  el("circle", { cx: 100, cy: 100, r: 90, class: "gauge-well" }, svg);
  el("circle", { cx: 100, cy: 100, r: 87, class: "gauge-face" }, svg);

  if (redFrom !== null) {
    const [x1, y1] = polar(100, 100, 81, angleFor(redFrom, min, max));
    const [x2, y2] = polar(100, 100, 81, angleFor(max, min, max));
    el("path", { d: `M${x1} ${y1}A81 81 0 0 1 ${x2} ${y2}`, class: "gauge-red" }, svg);
  }

  const values = ticks(min, max, step);
  let major = "";
  let minor = "";
  values.forEach((v, i) => {
    const a = angleFor(v, min, max);
    const [ax, ay] = polar(100, 100, 85, a);
    const [bx, by] = polar(100, 100, 72, a);
    major += `M${ax.toFixed(2)} ${ay.toFixed(2)}L${bx.toFixed(2)} ${by.toFixed(2)}`;
    if (i < values.length - 1) {
      const m = angleFor(v + step / 2, min, max);
      const [cx, cy] = polar(100, 100, 85, m);
      const [dx, dy] = polar(100, 100, 78, m);
      minor += `M${cx.toFixed(2)} ${cy.toFixed(2)}L${dx.toFixed(2)} ${dy.toFixed(2)}`;
    }
    if (!words && i % labelEvery === 0) {
      const [tx, ty] = polar(100, 100, 59, a);
      const t = el("text", { x: tx, y: ty, class: `gauge-num${redFrom !== null && v >= redFrom ? " is-red" : ""}` }, svg);
      t.textContent = String(v);
    }
  });
  el("path", { d: minor, class: "gauge-minor" }, svg);
  el("path", { d: major, class: "gauge-major" }, svg);

  if (words) {
    words.forEach((w, i) => {
      const a = angleFor(min + ((max - min) * i) / (words.length - 1), min, max);
      const [tx, ty] = polar(100, 100, 59, a);
      const t = el("text", { x: tx, y: ty, class: `gauge-num${i === 0 && o.lowIsRed ? " is-red" : ""}` }, svg);
      t.textContent = w;
    });
  }

  const name = el("text", { x: 100, y: 152, class: "gauge-label" }, svg);
  name.textContent = label;

  // The needle is drawn pointing straight up, then rotated: the same angle as the ticks.
  const needle = el("g", { class: "gauge-needle" }, svg);
  el("path", { d: "M98.6 116 L99.3 22 L100.7 22 L101.4 116 Z", class: "gauge-needle-shape" }, needle);
  el("circle", { cx: 100, cy: 100, r: 11, fill: `url(#${id}-chrome)` }, svg);
  el("circle", { cx: 100, cy: 100, r: 6, class: "gauge-hub" }, svg);

  host.append(svg);

  let shown = min;
  let target = min;
  let raf = 0;
  const draw = () => needle.setAttribute("transform", `rotate(${angleFor(shown, min, max).toFixed(3)} 100 100)`);

  function step2() {
    // Ease towards the target: quick at first, settling gently, like a damped meter.
    shown += (target - shown) * 0.12;
    if (Math.abs(target - shown) < (max - min) / 2000) shown = target;
    draw();
    raf = shown === target ? 0 : requestAnimationFrame(step2);
  }

  draw();
  return {
    set(value, { instant = false } = {}) {
      target = Math.min(max, Math.max(min, value));
      if (instant || reduceMotion()) {
        cancelAnimationFrame(raf);
        raf = 0;
        shown = target;
        draw();
      } else if (!raf) {
        raf = requestAnimationFrame(step2);
      }
    },
    get value() { return target; },
    min, max,
  };
}
