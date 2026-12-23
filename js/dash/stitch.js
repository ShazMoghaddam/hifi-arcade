// Saddle stitching for the leather hood. A CSS dashed border is too fine to read as thread, so
// the stitches are drawn as an SVG path that follows the hood's rounded edge: each stitch is a
// short, thick, round-ended dash, with a darker needle hole at each end. The path is redrawn
// whenever the hood changes size, so the stitches stay evenly spaced at every screen size.

const NS = "http://www.w3.org/2000/svg";

/** A rounded rectangle, inset from the element's edge, as an SVG path. */
function roundedRect(w, h, inset, r) {
  const x0 = inset, y0 = inset, x1 = w - inset, y1 = h - inset;
  const rr = Math.max(0, Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2));
  return `M${x0 + rr} ${y0} H${x1 - rr} A${rr} ${rr} 0 0 1 ${x1} ${y0 + rr} V${y1 - rr} A${rr} ${rr} 0 0 1 ${x1 - rr} ${y1} H${x0 + rr} A${rr} ${rr} 0 0 1 ${x0} ${y1 - rr} V${y0 + rr} A${rr} ${rr} 0 0 1 ${x0 + rr} ${y0} Z`;
}

export function addStitching(el) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "stitching");
  svg.setAttribute("aria-hidden", "true");
  const holes = document.createElementNS(NS, "path");
  holes.setAttribute("class", "stitching-holes");
  const thread = document.createElementNS(NS, "path");
  thread.setAttribute("class", "stitching-thread");
  svg.append(holes, thread);
  el.prepend(svg);

  function draw() {
    const { width, height } = el.getBoundingClientRect();
    if (!width || !height) return;
    const style = getComputedStyle(el);
    const inset = parseFloat(style.getPropertyValue("--stitch-inset")) || 12;
    const radius = parseFloat(style.getPropertyValue("--stitch-r")) || 24;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const d = roundedRect(width, height, inset, radius);
    holes.setAttribute("d", d);
    thread.setAttribute("d", d);
  }
  new ResizeObserver(draw).observe(el);
  draw();
}
