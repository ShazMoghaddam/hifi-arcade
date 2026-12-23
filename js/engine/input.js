// One set of actions for every way of playing: keyboard, the dash's buttons, tapping the screen,
// and gamepads. Games read actions once per frame with take(), so nothing is ever missed or doubled.

export function createInput() {
  const queue = new Set();
  let pad = { left: false, right: false, start: false, pause: false };

  const push = (action) => queue.add(action);

  // Gamepads have no events for buttons, so they are polled once per frame.
  function pollPads() {
    const pads = navigator.getGamepads?.() ?? [];
    let left = false, right = false, start = false, pause = false;
    for (const p of pads) {
      if (!p) continue;
      const axis = p.axes[0] ?? 0;
      left ||= p.buttons[14]?.pressed || axis < -0.5;
      right ||= p.buttons[15]?.pressed || axis > 0.5;
      start ||= p.buttons[0]?.pressed;
      pause ||= p.buttons[9]?.pressed;
    }
    // Only a fresh press counts, so holding the stick moves one lane, like a key press.
    if (left && !pad.left) push("left");
    if (right && !pad.right) push("right");
    if (start && !pad.start) push("start");
    if (pause && !pad.pause) push("pause");
    pad = { left, right, start, pause };
  }

  return {
    push,
    /** Every action since the last call, then cleared. */
    take() {
      pollPads();
      const actions = new Set(queue);
      queue.clear();
      return actions;
    },
    clear() { queue.clear(); },
  };
}
