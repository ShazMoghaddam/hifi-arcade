// A mechanical tape counter: each digit is a drum that rolls to its number.
import { counterDigits } from "./dial-math.js";

export function createTape(host, { width = 6, label = "" } = {}) {
  host.classList.add("tape");
  host.setAttribute("role", "img");
  const drums = [];
  for (let i = 0; i < width; i++) {
    const cell = document.createElement("span");
    cell.className = "tape-cell";
    const strip = document.createElement("span");
    strip.className = "tape-strip";
    for (let d = 0; d <= 9; d++) {
      const digit = document.createElement("span");
      digit.textContent = String(d);
      strip.append(digit);
    }
    cell.append(strip);
    host.append(cell);
    drums.push(strip);
  }

  let current = "";
  return {
    set(n) {
      const digits = counterDigits(n, width);
      if (digits === current) return;
      current = digits;
      host.setAttribute("aria-label", `${label} ${Number(digits)}`);
      [...digits].forEach((d, i) => drums[i].style.setProperty("--d", d));
    },
  };
}
