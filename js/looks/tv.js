// The Avocado den: a walnut console TV from about 1974. The channel knob picks the game, the
// cartridge in the slot shows which one is in, split-flap counters show the score and best,
// and three alloy toggles switch the sound, the picture's glow and the den lamp. On a phone the
// set becomes a portable, with a chrome carry handle.
import { createChannelKnob } from "../tv/knob.js";
import { createFlap } from "../tv/flap.js";
import { stationOn, nameOf, isGameChannel, nextGameChannel, CHANNEL_STATIONS, channelFor } from "../tv/channels.js";

export function createTvLook(ctx) {
  const { $, $$, sound, screen, announce, toggle } = ctx;
  const root = $("#tv");
  const self = {};
  const showing = () => ctx.isShowing(self);

  // Split-flap counters clatter as they turn, but never more than one click every 30 ms.
  let lastFlap = 0;
  const flapSound = () => {
    const now = performance.now();
    if (now - lastFlap > 30 && showing() && screen.on) { lastFlap = now; sound.flap(); }
  };
  const score = createFlap($("#tv-score"), { width: 6, label: "Score", onFlip: flapSound });
  const best = createFlap($("#tv-best"), { width: 6, label: "Best", onFlip: flapSound });

  // ---------- The cartridge in the slot ----------
  const cart = $("#tv-cart");
  const cartName = $("#tv-cart-name");
  const cartNo = $("#tv-cart-no");
  let shownCart = "";
  cart.addEventListener("animationend", () => cart.classList.remove("is-loading"));
  function showCartridge(id) {
    const name = id && isGameChannel(knob.channel) ? nameOf(id) : "";
    if (name === shownCart) return;
    shownCart = name;
    cart.classList.toggle("is-empty", !name);
    // A new cartridge drops into the slot with a clunk.
    cart.classList.remove("is-loading");
    void cart.offsetWidth;
    if (name) {
      cart.classList.add("is-loading");
      if (showing() && screen.on) sound.clunk();
    }
    cartName.textContent = name || "No cartridge";
    cartNo.textContent = name ? `Channel ${knob.channel}` : "";
  }

  // ---------- The channel knob ----------
  function tuneScreen() {
    const id = stationOn(knob.channel);
    screen.tune(id, id ? 1 : 0);
    sound.setStatic(screen.on && !id ? 0.7 : 0);
    showCartridge(id);
  }

  let saveTimer = 0;
  const knob = createChannelKnob($("#tv-channel"), {
    onDetent: () => { if (screen.on) sound.channel(); },
    onChange(channel) {
      const id = stationOn(channel);
      $("#tv-readout-ch").textContent = `Channel ${channel}`;
      $("#tv-readout-name").textContent = id ? nameOf(id) : "No signal";
      if (showing()) {
        tuneScreen();
        if (id) {
          const hidden = !isGameChannel(channel);
          announce(hidden ? `You found ${nameOf(id)}.` : `Channel ${channel}, ${nameOf(id)}.`);
          if (hidden && screen.on) sound.chime();
        }
      }
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => ctx.save({ channel }), 400);
    },
  });

  // ---------- Switches ----------
  $$(".tv-toggle").forEach((btn) => btn.addEventListener("click", () => toggle(btn.dataset.setting)));
  $("#tv-volume").addEventListener("click", () => toggle("sound"));

  // ---------- Every frame, the counters and the Start button follow the game ----------
  const startBtn = $("#tv-start");
  let shownLabel = "";
  function frame(id, game) {
    const st = game?.state;
    if (st) {
      // In tens while you play, so the flaps turn calmly; the exact score at game over.
      if (st.mode === "over") score.set(st.score);
      else if (st.mode !== "ready") score.set(Math.floor(st.score / 10) * 10);
      else score.set(0);
      best.set(st.best);
    }
    const label = ctx.startLabel(id);
    if (label !== shownLabel) { shownLabel = label; startBtn.textContent = label; }
  }

  return Object.assign(self, {
    root,
    power: $("#tv-power"),
    screenHost: $("#tv-crt"),
    themeColour: () => "#3D2412",

    init() {
      knob.set(ctx.settings.channel);
      const id = stationOn(knob.channel);
      $("#tv-readout-ch").textContent = `Channel ${knob.channel}`;
      $("#tv-readout-name").textContent = id ? nameOf(id) : "No signal";
      best.set(ctx.settings.best[id] ?? 0, { instant: true });
      showCartridge(id);
      if (showing()) tuneScreen();
    },

    /** Pulling the knob: a thunk, then the picture opens out from a bright line, as a tube warms up. */
    powerOn({ byKeyboard }) {
      sound.powerOn();
      screen.power(true);
      self.enter();
      if (byKeyboard) startBtn.focus({ preventScroll: true });
    },

    /** Turn to the channel of a game another look was showing. */
    follow(id) {
      if (Object.values(CHANNEL_STATIONS).includes(id)) knob.set(channelFor(id));
    },

    enter() {
      sound.setIdle(false);
      const crt = $("#tv-crt");
      crt.classList.remove("is-warming");
      void crt.offsetWidth;
      if (!ctx.reduceMotion()) crt.classList.add("is-warming");
      shownCart = "";
      tuneScreen();
    },
    leave() { sound.setStatic(0); },

    notOnAir() {
      sound.clunk();
      const id = stationOn(knob.channel);
      if (id) {
        announce(`${nameOf(id)} is coming soon. Lane Runner is on channel 2, Brick Burst on 4 and Moon Hop on 7.`);
        return;
      }
      // Static: click round to the next game, as you would on a real set.
      announce(`No signal. Turning to channel ${nextGameChannel(knob.channel)}.`);
      knob.walkTo(nextGameChannel(knob.channel));
    },

    on() {},
    frame,
  });
}
