// The slide-rule FM dial: drag it, scroll it, use the arrow keys, or press a preset button.
// It is a real slider for screen readers, reading out the frequency and the station.
import { BAND, dialPosition, freqAt, nearest, presetStations, signal, tune } from "./stations.js";

export function createTuner({ dial, needle, presets, onChange, onDetent, onPreset }) {
  let freq = BAND.min;
  let glide = 0;
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  function render() {
    needle.style.setProperty("--pos", dialPosition(freq).toFixed(4));
    const { station } = nearest(freq);
    const clear = signal(freq) === 1;
    dial.setAttribute("aria-valuenow", freq.toFixed(1));
    dial.setAttribute("aria-valuetext", clear ? `${freq.toFixed(1)} megahertz, ${station.name}` : `${freq.toFixed(1)} megahertz, static`);
    for (const btn of presets) {
      const on = clear && Number(btn.dataset.freq) === station.freq;
      btn.setAttribute("aria-pressed", String(on));
    }
  }

  function set(f, { silent = false } = {}) {
    const next = tune(f);
    if (next === freq) return;
    const crossedStep = Math.round(next * 10) !== Math.round(freq * 10);
    freq = next;
    render();
    if (crossedStep && !silent) onDetent?.();
    onChange?.(freq, signal(freq), nearest(freq).station);
  }

  // Slide the needle to a station, the way a mechanical preset pulls the pointer across.
  function glideTo(target) {
    cancelAnimationFrame(glide);
    if (reduce()) return set(target, { silent: true });
    const from = freq;
    const t0 = performance.now();
    const dur = 260 + Math.abs(target - from) * 22;
    const stepFrame = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - (1 - k) ** 3;
      set(from + (target - from) * e, { silent: true });
      if (k < 1) glide = requestAnimationFrame(stepFrame);
    };
    glide = requestAnimationFrame(stepFrame);
  }

  // Dragging: the pointer's position along the dial window sets the frequency.
  const fromPointer = (e) => {
    const r = dial.getBoundingClientRect();
    const inset = parseFloat(getComputedStyle(dial).getPropertyValue("--dial-inset")) || 0;
    return freqAt((e.clientX - r.left - inset) / (r.width - inset * 2));
  };
  dial.addEventListener("pointerdown", (e) => {
    cancelAnimationFrame(glide);
    dial.setPointerCapture(e.pointerId);
    dial.classList.add("is-dragging");
    set(fromPointer(e));
  });
  dial.addEventListener("pointermove", (e) => { if (dial.hasPointerCapture(e.pointerId)) set(fromPointer(e)); });
  const end = (e) => { if (dial.hasPointerCapture(e.pointerId)) dial.releasePointerCapture(e.pointerId); dial.classList.remove("is-dragging"); };
  dial.addEventListener("pointerup", end);
  dial.addEventListener("pointercancel", end);

  dial.addEventListener("wheel", (e) => {
    e.preventDefault();
    cancelAnimationFrame(glide);
    set(freq + (e.deltaY > 0 || e.deltaX > 0 ? 0.1 : -0.1));
  }, { passive: false });

  dial.addEventListener("keydown", (e) => {
    const moves = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, PageUp: 1, PageDown: -1 };
    if (e.key in moves) { e.preventDefault(); cancelAnimationFrame(glide); set(freq + moves[e.key]); }
    else if (e.key === "Home") { e.preventDefault(); set(BAND.min); }
    else if (e.key === "End") { e.preventDefault(); set(BAND.max); }
  });

  const stations = presetStations();
  presets.forEach((btn, i) => {
    btn.dataset.freq = String(stations[i].freq);
    btn.addEventListener("click", () => {
      onPreset?.(stations[i]);
      glideTo(stations[i].freq);
    });
  });

  return {
    set: (f) => set(f, { silent: true }),
    glideTo,
    get freq() { return freq; },
    render,
  };
}
