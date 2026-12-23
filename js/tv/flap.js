// A split-flap counter, styled after the split-flap world clock (github.com/ShazMoghaddam/
// split-flap-world-clock). Each digit flips forward through the numbers to its new value, one
// leaf at a time, the way a real flap display does. With Reduce Motion on, digits just change.

const FLIP_MS = 80; // each leaf: 40 ms for the top half to fall, 40 ms for the bottom to land

export function createFlap(host, { width = 6, label = "", onFlip } = {}) {
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  host.classList.add("flap");
  host.setAttribute("role", "img");

  const cells = Array.from({ length: width }, () => {
    const cell = document.createElement("span");
    cell.className = "flap-cell";
    cell.innerHTML =
      '<span class="flap-half flap-top"><span>0</span></span>' +
      '<span class="flap-half flap-bottom"><span>0</span></span>' +
      '<span class="flap-half flap-top flap-leaf-top"><span>0</span></span>' +
      '<span class="flap-half flap-bottom flap-leaf-bottom"><span>0</span></span>';
    host.append(cell);
    const [top, bottom, leafTop, leafBottom] = [...cell.children].map((el) => el.firstElementChild);
    return { cell, top, bottom, leafTop, leafBottom, shown: 0, target: 0, timer: 0 };
  });

  function show(c, d) {
    c.shown = d;
    c.top.textContent = c.bottom.textContent = c.leafTop.textContent = c.leafBottom.textContent = String(d);
  }

  // One leaf: the old top half falls, revealing the new top; the new bottom half drops into place.
  function flipOnce(c) {
    const from = c.shown;
    const to = (from + 1) % 10;
    c.top.textContent = String(to);
    c.leafTop.textContent = String(from);
    c.leafBottom.textContent = String(to);
    c.bottom.textContent = String(from);
    c.cell.classList.remove("is-flipping");
    void c.cell.offsetWidth;
    c.cell.classList.add("is-flipping");
    c.shown = to;
    onFlip?.();
  }

  function run(c) {
    if (c.timer) return;
    c.timer = setInterval(() => {
      if (c.shown === c.target) {
        clearInterval(c.timer);
        c.timer = 0;
        c.cell.classList.remove("is-flipping");
        show(c, c.shown);
        return;
      }
      flipOnce(c);
    }, FLIP_MS);
  }

  function set(value, { instant = false } = {}) {
    const str = String(Math.max(0, Math.floor(value))).padStart(width, "0").slice(-width);
    host.setAttribute("aria-label", `${label} ${Number(str)}`.trim());
    [...str].forEach((ch, i) => {
      const c = cells[i];
      c.target = Number(ch);
      if (instant || reduce()) {
        clearInterval(c.timer);
        c.timer = 0;
        show(c, c.target);
      } else {
        run(c);
      }
    });
  }

  set(0, { instant: true });
  return { set };
}
