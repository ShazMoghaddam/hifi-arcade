// One set of actions for every way of playing: keyboard, the on-screen buttons, tapping the
// screen, and gamepads. Games read them once per frame with take(), so nothing is ever missed or
// doubled. There are two kinds:
//   - presses (start, fire, pause, left, right): each counts once. Lane Runner moves one lane per
//     press. "fire" is the handheld's A button: it starts, launches and resumes, but never pauses.
//   - held (left, right, thrust): true for as long as a key, button or stick is held. Brick
//     Burst's paddle slides while a direction is held; Moon Hop's thruster fires while thrust is.

export function createInput() {
  const queue = new Set();
  const holding = new Map(); // direction -> how many things are holding it (a key and a button at once)
  let pad = { left: false, right: false, start: false, pause: false, fire: false, thrust: false };

  const push = (action) => queue.add(action);

  /** A key, button or finger started (on = true) or stopped holding a direction. */
  function hold(direction, on) {
    const n = Math.max(0, (holding.get(direction) ?? 0) + (on ? 1 : -1));
    holding.set(direction, n);
  }

  // Gamepads have no events for buttons, so they are polled once per frame.
  function pollPads() {
    const pads = navigator.getGamepads?.() ?? [];
    // Standard layout: A is 0, B is 1, Start is 9, and the D-pad is 12 to 15.
    let left = false, right = false, start = false, pause = false, fire = false, thrust = false;
    for (const p of pads) {
      if (!p) continue;
      const axis = p.axes[0] ?? 0;
      left ||= p.buttons[14]?.pressed || axis < -0.5;
      right ||= p.buttons[15]?.pressed || axis > 0.5;
      fire ||= p.buttons[0]?.pressed;
      thrust ||= p.buttons[0]?.pressed || p.buttons[12]?.pressed || (p.axes[1] ?? 0) < -0.5;
      pause ||= p.buttons[1]?.pressed;
      start ||= p.buttons[9]?.pressed;
    }
    // Only a fresh press counts as a press, so holding the stick moves one lane, like a key.
    if (left && !pad.left) push("left");
    if (right && !pad.right) push("right");
    if (fire && !pad.fire) push("fire");
    if (start && !pad.start) push("start");
    if (pause && !pad.pause) push("pause");
    pad = { left, right, start, pause, fire, thrust };
  }

  return {
    push,
    hold,
    /** Every press since the last call, then cleared. */
    take() {
      pollPads();
      const actions = new Set(queue);
      queue.clear();
      return actions;
    },
    /** The directions held right now, from any source, gamepads included. */
    held() {
      const out = new Set();
      for (const [dir, n] of holding) if (n > 0) out.add(dir);
      if (pad.left) out.add("left");
      if (pad.right) out.add("right");
      if (pad.thrust) out.add("thrust");
      return out;
    },
    /** Let go of everything, for example when the window loses focus. */
    release() { holding.clear(); },
    clear() { queue.clear(); },
  };
}
