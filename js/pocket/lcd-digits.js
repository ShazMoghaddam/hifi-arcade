// Seven-segment LCD digits, for the handheld's score strip. Unlit segments stay faintly visible,
// as they do on a real liquid crystal display.

const SEGMENTS = {
  0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg",
};

export function createLcdDigits(host, { width = 6, label = "" } = {}) {
  host.classList.add("lcd-digits");
  host.setAttribute("role", "img");
  const digits = Array.from({ length: width }, () => {
    const d = document.createElement("span");
    d.className = "lcd-digit";
    d.setAttribute("aria-hidden", "true");
    const segs = {};
    for (const name of "abcdefg") {
      const seg = document.createElement("span");
      seg.className = `lcd-seg lcd-seg-${name}`;
      d.append(seg);
      segs[name] = seg;
    }
    host.append(d);
    return { segs, shown: "" };
  });

  function set(value) {
    const str = String(Math.max(0, Math.floor(value))).padStart(width, "0").slice(-width);
    host.setAttribute("aria-label", `${label} ${Number(str)}`.trim());
    [...str].forEach((ch, i) => {
      const d = digits[i];
      if (d.shown === ch) return;
      d.shown = ch;
      for (const [name, seg] of Object.entries(d.segs)) seg.classList.toggle("is-on", SEGMENTS[ch].includes(name));
    });
  }

  set(0);
  return { set };
}
