// Sunset stripe: a cream pocket handheld from about 1979, with three sunset stripes and a
// reflective LCD. Slide the power switch to ON; the GAME button steps through the games, with an
// LCD marker moving along the list printed under the screen. On desktops and tablets it lies
// landscape; on phones it stands upright.
import { createLcdDigits } from "../pocket/lcd-digits.js";
import { GAME_IDS } from "../storage.js";

export function createPocketLook(ctx) {
  const { $, $$, sound, screen, announce, nameOf, toggle } = ctx;
  const root = $("#pocket");
  const self = {};
  const showing = () => ctx.isShowing(self);

  const score = createLcdDigits($("#pocket-score"), { width: 6, label: "Score" });
  const best = createLcdDigits($("#pocket-best"), { width: 6, label: "Best" });

  let index = Math.max(0, GAME_IDS.indexOf(ctx.settings.pocketGame));
  const current = () => GAME_IDS[index];

  function render() {
    const id = current();
    $$(".pocket-game", root).forEach((li, i) => {
      li.classList.toggle("is-on", i === index);
      if (i === index) li.setAttribute("aria-current", "true");
      else li.removeAttribute("aria-current");
    });
    $("#pocket-readout-no").textContent = `Game ${index + 1}`;
    $("#pocket-readout-name").textContent = nameOf(id);
    $("#pocket-game").setAttribute("aria-label", `Game: ${nameOf(id)}. Press for the next game.`);
  }

  function tuneScreen() {
    screen.tune(current(), 1);
    sound.setStatic(0);
  }

  function select(i, { quiet = false } = {}) {
    index = (i + GAME_IDS.length) % GAME_IDS.length;
    render();
    ctx.save({ pocketGame: current() });
    if (showing()) {
      tuneScreen();
      if (!quiet) {
        if (screen.on) sound.beep();
        announce(`Game ${index + 1}, ${nameOf(current())}.`);
      }
    }
  }

  // The Glow slide: the glass sheen and the film grain, the same setting as in the Battery hatch.
  $(".pocket-slide", root).addEventListener("click", () => toggle("glow"));

  // The GAME button steps through the games.
  $("#pocket-game").addEventListener("click", () => { if (screen.on) sound.dome(); select(index + 1); });

  // Rubber-dome clicks on the handheld's buttons
  $$(".pocket-device [data-action], .pocket-device [data-hold]").forEach((btn) => {
    btn.addEventListener("pointerdown", () => { if (screen.on) sound.dome(); });
  });

  let shownBest = -1;
  function frame(id, game) {
    const st = game?.state;
    if (!st) return;
    // In tens while you play, so the digits settle; the exact score at game over.
    if (st.mode === "over") score.set(st.score);
    else if (st.mode !== "ready") score.set(Math.floor(st.score / 10) * 10);
    else score.set(0);
    if (st.best !== shownBest) { shownBest = st.best; best.set(st.best); }
  }

  return Object.assign(self, {
    root,
    power: $("#pocket-power"),
    screenHost: $("#pocket-lcd"),
    themeColour: () => "#3B2414",

    init() {
      render();
      best.set(ctx.settings.best[current()] ?? 0);
      if (showing()) tuneScreen();
    },

    /** The power slide: a click and a jingle, then the LCD fades in. */
    powerOn({ byKeyboard }) {
      sound.pocketOn();
      screen.power(true);
      self.enter();
      if (byKeyboard) $(".pocket-a", root).focus({ preventScroll: true });
    },

    /** Show the game another look was playing. */
    follow(id) {
      const i = GAME_IDS.indexOf(id);
      if (i >= 0) { index = i; render(); ctx.save({ pocketGame: id }); }
    },

    enter() {
      sound.setIdle(false);
      const lcd = $("#pocket-lcd");
      lcd.classList.remove("is-waking");
      void lcd.offsetWidth;
      if (!ctx.reduceMotion()) lcd.classList.add("is-waking");
      shownBest = -1;
      tuneScreen();
    },
    leave() { sound.setThrust(false); },

    notOnAir() {
      sound.beep();
      announce(`${nameOf(current())} has no game to start. Press GAME for another game.`);
    },

    on() {},
    frame,
  });
}
