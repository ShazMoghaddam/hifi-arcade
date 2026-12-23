// The channel knob: a chunky 70s VHF selector. Tap it to click round to the next game, drag it
// round, or focus it and use the arrow keys. It is a real slider for screen readers, which read
// out the channel and what's on it.
import { FIRST, LAST, angleFor, channelAt, isGameChannel, nameOf, nextGameChannel, stationOn } from "./channels.js";

const STEP_MS = 70; // how fast the knob clicks through channels on its way to the next game

export function createChannelKnob(host, { onChange, onDetent } = {}) {
  let channel = FIRST;
  let walking = 0;
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  host.classList.add("tv-knob");
  host.setAttribute("role", "slider");
  host.tabIndex = 0;
  host.setAttribute("aria-label", "Channel");
  host.setAttribute("aria-valuemin", String(FIRST));
  host.setAttribute("aria-valuemax", String(LAST));

  const plate = document.createElement("div");
  plate.className = "tv-knob-plate";
  plate.setAttribute("aria-hidden", "true");
  for (let c = FIRST; c <= LAST; c++) {
    const n = document.createElement("span");
    n.className = `tv-knob-num${isGameChannel(c) ? " is-game" : ""}`;
    n.textContent = String(c);
    n.dataset.channel = String(c);
    n.style.setProperty("--angle", `${angleFor(c)}deg`);
    plate.append(n);
  }
  const skirt = document.createElement("div");
  skirt.className = "tv-knob-skirt";
  const cap = document.createElement("div");
  cap.className = "tv-knob-cap";
  const pointer = document.createElement("div");
  pointer.className = "tv-knob-pointer";
  skirt.append(cap, pointer);
  plate.append(skirt);
  host.append(plate);

  function render() {
    skirt.style.setProperty("--turn", `${angleFor(channel)}deg`);
    for (const n of plate.querySelectorAll(".tv-knob-num")) n.classList.toggle("is-on", Number(n.dataset.channel) === channel);
    const id = stationOn(channel);
    host.setAttribute("aria-valuenow", String(channel));
    host.setAttribute("aria-valuetext", id ? `Channel ${channel}, ${nameOf(id)}` : `Channel ${channel}, no signal`);
  }

  function set(c, { silent = false } = {}) {
    const next = Math.max(FIRST, Math.min(LAST, c));
    if (next === channel) return;
    channel = next;
    render();
    if (!silent) onDetent?.();
    onChange?.(channel);
  }

  /** Click round, one channel at a time, to the next game, as a real knob would. */
  function walkTo(target) {
    clearInterval(walking);
    if (reduce()) { set(target); return; }
    const dir = target > channel ? 1 : -1;
    walking = setInterval(() => {
      set(channel + dir);
      if (channel === target) clearInterval(walking);
    }, STEP_MS);
  }

  // Dragging turns the knob to the channel under the pointer. A tap without a drag goes to the next game.
  let drag = null;
  host.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    host.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, moved: false };
  });
  host.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    drag.moved = true;
    clearInterval(walking);
    const r = plate.getBoundingClientRect();
    const deg = (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
    if (Math.abs(deg) <= 165) set(channelAt(deg));
  });
  const end = () => {
    if (drag && !drag.moved) walkTo(nextGameChannel(channel));
    drag = null;
  };
  host.addEventListener("pointerup", end);
  host.addEventListener("pointercancel", () => { drag = null; });

  host.addEventListener("keydown", (e) => {
    const keys = {
      ArrowUp: channel + 1, ArrowRight: channel + 1, ArrowDown: channel - 1, ArrowLeft: channel - 1,
      Home: FIRST, End: LAST, PageUp: nextGameChannel(channel), Enter: nextGameChannel(channel), " ": nextGameChannel(channel),
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    e.stopPropagation();
    clearInterval(walking);
    set(keys[e.key]);
  });

  render();
  return {
    set: (c) => set(c, { silent: true }),
    walkTo,
    get channel() { return channel; },
  };
}
