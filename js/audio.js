// Every sound is made in code with the Web Audio API: no audio files to download.
// Browsers only allow sound after the player does something, so the audio starts when the
// key is turned or the TV is switched on.

let ctx = null;
let master = null;
let noiseBuffer = null;
let staticNode = null;
let staticGain = null;
let idleGain = null;
let idleOsc = null;
let enabled = true;
let speakerHp = null;
let speakerPeak = null;
let thrustGain = null;
let rotorGain = null;
let rotorRate = null;
let piezo = false;

function noise(seconds = 2) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function envelope(gain, t, peak, attack, release) {
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
}

function burst({ freq = 1000, q = 1, peak = 0.2, attack = 0.002, release = 0.05, type = "bandpass" }) {
  if (!ctx || !enabled) return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  envelope(g, t, peak, attack, release);
  src.connect(filter).connect(g).connect(master);
  src.start(t, Math.random());
  src.stop(t + attack + release + 0.05);
}

function tone({ freq, type = "sine", peak = 0.15, attack = 0.005, release = 0.4, at = 0, glideTo = null }) {
  if (!ctx || !enabled) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t + attack + release);
  const g = ctx.createGain();
  envelope(g, t, peak, attack, release);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + attack + release + 0.05);
}

export const sound = {
  /** Call from a click or key press. Safe to call more than once. */
  unlock() {
    if (ctx) return ctx.resume();
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return Promise.resolve();
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = enabled ? 0.9 : 0;
    // The speaker: full range for the car and the TV; thin and buzzy, like a piezo, for the handheld.
    speakerHp = ctx.createBiquadFilter();
    speakerHp.type = "highpass";
    speakerHp.frequency.value = piezo ? 750 : 20;
    speakerPeak = ctx.createBiquadFilter();
    speakerPeak.type = "peaking";
    speakerPeak.frequency.value = 2600;
    speakerPeak.Q.value = 1.2;
    speakerPeak.gain.value = piezo ? 7 : 0;
    master.connect(speakerHp).connect(speakerPeak).connect(ctx.destination);
    noiseBuffer = noise();

    // Radio static: looped noise through a band-pass, faded in and out by the tuner.
    staticNode = ctx.createBufferSource();
    staticNode.buffer = noiseBuffer;
    staticNode.loop = true;
    const hiss = ctx.createBiquadFilter();
    hiss.type = "bandpass";
    hiss.frequency.value = 3200;
    hiss.Q.value = 0.6;
    staticGain = ctx.createGain();
    staticGain.gain.value = 0;
    staticNode.connect(hiss).connect(staticGain).connect(master);
    staticNode.start();

    // Engine idle: a low, quiet rumble with a slow throb.
    const idle = ctx.createOscillator();
    idleOsc = idle;
    idle.type = "sawtooth";
    idle.frequency.value = 42;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 140;
    idleGain = ctx.createGain();
    idleGain.gain.value = 0;
    const throb = ctx.createOscillator();
    throb.frequency.value = 7;
    const depth = ctx.createGain();
    depth.gain.value = 0.004;
    throb.connect(depth).connect(idleGain.gain);
    idle.connect(lp).connect(idleGain).connect(master);
    idle.start();
    throb.start();

    // Moon Hop's thruster: a buzzy hiss, faded in while it fires.
    const jet = ctx.createBufferSource();
    jet.buffer = noiseBuffer;
    jet.loop = true;
    const jetFilter = ctx.createBiquadFilter();
    jetFilter.type = "bandpass";
    jetFilter.frequency.value = 900;
    jetFilter.Q.value = 0.7;
    thrustGain = ctx.createGain();
    thrustGain.gain.value = 0;
    jet.connect(jetFilter).connect(thrustGain).connect(master);
    jet.start();

    // Chopper's rotor: low noise chopped by a fast wobble, the "whup-whup" of the blades.
    const blades = ctx.createBufferSource();
    blades.buffer = noiseBuffer;
    blades.loop = true;
    const bladeFilter = ctx.createBiquadFilter();
    bladeFilter.type = "lowpass";
    bladeFilter.frequency.value = 420;
    const chop = ctx.createGain();
    chop.gain.value = 0.5;
    const wobble = ctx.createOscillator();
    wobble.type = "square";
    wobble.frequency.value = 11;
    rotorRate = wobble.frequency;
    const chopDepth = ctx.createGain();
    chopDepth.gain.value = 0.5;
    wobble.connect(chopDepth).connect(chop.gain);
    rotorGain = ctx.createGain();
    rotorGain.gain.value = 0;
    blades.connect(bladeFilter).connect(chop).connect(rotorGain).connect(master);
    blades.start();
    wobble.start();
    return ctx.resume();
  },

  setEnabled(on) {
    enabled = on;
    if (master) master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.03);
  },

  /** Starter motor whirr, then the engine catches and settles to a quiet idle. */
  ignition() {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 6; i++) tone({ freq: 70 + i * 4, type: "sawtooth", peak: 0.05, attack: 0.02, release: 0.1, at: i * 0.13 });
    burst({ freq: 180, q: 0.8, peak: 0.18, attack: 0.01, release: 0.5, type: "lowpass" });
    tone({ freq: 55, type: "sawtooth", peak: 0.09, attack: 0.05, release: 0.9, at: 0.8, glideTo: 42 });
    idleGain.gain.setTargetAtTime(0.012, t + 1.1, 0.4);
  },

  /** Static level from 0 (none) to 1 (between stations). */
  setStatic(level) {
    if (!staticGain) return;
    staticGain.gain.setTargetAtTime(Math.max(0, Math.min(1, level)) * 0.06, ctx.currentTime, 0.05);
  },

  /** "piezo" for the handheld's tiny speaker, "full" for the car and the TV. */
  setSpeaker(kind) {
    piezo = kind === "piezo";
    if (!speakerHp) return;
    speakerHp.frequency.setTargetAtTime(piezo ? 750 : 20, ctx.currentTime, 0.05);
    speakerPeak.gain.setTargetAtTime(piezo ? 7 : 0, ctx.currentTime, 0.05);
  },

  /** The car's engine: running in the dash look, silent in the others. */
  setIdle(on) {
    if (!idleGain) return;
    idleGain.gain.setTargetAtTime(on ? 0.012 : 0, ctx.currentTime, 0.2);
  },

  /** The engine note follows the speedometer: a low idle at 0, a busier hum at speed. */
  setEngine(kmh) {
    if (!ctx || !idleOsc) return;
    idleOsc.frequency.setTargetAtTime(42 + kmh * 0.32, ctx.currentTime, 0.25);
    idleGain.gain.setTargetAtTime(kmh > 0 ? 0.02 : 0.012, ctx.currentTime, 0.3);
  },

  crash() {
    burst({ freq: 420, q: 0.5, peak: 0.5, attack: 0.003, release: 0.45, type: "lowpass" });
    burst({ freq: 2600, q: 1.5, peak: 0.12, attack: 0.002, release: 0.25 });
    tone({ freq: 120, type: "square", peak: 0.08, release: 0.3, glideTo: 50 });
  },
  fuel() { tone({ freq: 523, type: "square", peak: 0.06, release: 0.08 }); tone({ freq: 784, type: "square", peak: 0.06, release: 0.14, at: 0.09 }); },
  lap() { tone({ freq: 880, type: "square", peak: 0.05, release: 0.06 }); tone({ freq: 880, type: "square", peak: 0.05, release: 0.06, at: 0.12 }); },
  levelUp() { tone({ freq: 330, type: "sawtooth", peak: 0.05, release: 0.3, glideTo: 660 }); },
  start() { burst({ freq: 260, q: 0.7, peak: 0.3, release: 0.08, type: "lowpass" }); tone({ freq: 60, type: "sawtooth", peak: 0.08, release: 0.5, glideTo: 110 }); },

  clunk() { burst({ freq: 260, q: 0.7, peak: 0.35, attack: 0.002, release: 0.09, type: "lowpass" }); tone({ freq: 95, peak: 0.12, release: 0.08 }); },
  tick() { burst({ freq: 4200, q: 3, peak: 0.12, release: 0.015 }); },
  detent() { burst({ freq: 2400, q: 2, peak: 0.16, release: 0.025 }); },
  latch() { burst({ freq: 900, q: 1, peak: 0.25, release: 0.06 }); tone({ freq: 140, peak: 0.08, release: 0.12, at: 0.04 }); },
  // ---------- The TV ----------
  /** Switching on a valve set: a deep thunk, then the faint high whine of the tube warming up. */
  powerOn() {
    burst({ freq: 140, q: 0.7, peak: 0.4, attack: 0.002, release: 0.16, type: "lowpass" });
    tone({ freq: 70, peak: 0.14, release: 0.25 });
    tone({ freq: 7800, peak: 0.012, attack: 0.3, release: 1.6, at: 0.1, glideTo: 7400 });
  },
  /** The channel knob's heavy detent, one per channel. */
  channel() { burst({ freq: 1500, q: 1.4, peak: 0.28, release: 0.035 }); burst({ freq: 300, q: 0.8, peak: 0.18, release: 0.05, type: "lowpass" }); },
  /** One split-flap leaf falling. */
  flap() { burst({ freq: 3400, q: 2.2, peak: 0.07, attack: 0.001, release: 0.018 }); },

  // ---------- Brick Burst: square waves, like the 70s originals ----------
  paddle() { tone({ freq: 220, type: "square", peak: 0.05, attack: 0.002, release: 0.06 }); },
  wall() { tone({ freq: 165, type: "square", peak: 0.035, attack: 0.002, release: 0.04 }); },
  /** Higher rows pop at higher notes. */
  brick(row = 5) { tone({ freq: 330 + (5 - row) * 70, type: "square", peak: 0.05, attack: 0.002, release: 0.07 }); },
  launch() { tone({ freq: 440, type: "square", peak: 0.045, release: 0.05 }); tone({ freq: 660, type: "square", peak: 0.045, release: 0.08, at: 0.06 }); },
  lost() { tone({ freq: 392, type: "square", peak: 0.06, release: 0.5, glideTo: 98 }); },

  // ---------- Moon Hop ----------
  setThrust(on) {
    if (!thrustGain) return;
    thrustGain.gain.setTargetAtTime(on ? 0.09 : 0, ctx.currentTime, on ? 0.03 : 0.08);
  },
  /** Beep-beep for a landing; a rising run for a perfect one. */
  land(soft = false) {
    tone({ freq: 880, type: "square", peak: 0.05, release: 0.06 });
    tone({ freq: 880, type: "square", peak: 0.05, release: 0.06, at: 0.12 });
    if (soft) [988, 1175, 1319, 1568].forEach((f, i) => tone({ freq: f, type: "square", peak: 0.045, release: 0.06, at: 0.3 + i * 0.07 }));
  },
  empty() { tone({ freq: 220, type: "square", peak: 0.05, release: 0.25, glideTo: 110 }); },

  // ---------- Chopper ----------
  /** The rotor: off, turning, or working harder while you climb. */
  setRotor(state) {
    if (!rotorGain) return;
    rotorGain.gain.setTargetAtTime(state === "off" ? 0 : state === "climb" ? 0.14 : 0.09, ctx.currentTime, 0.08);
    rotorRate.setTargetAtTime(state === "climb" ? 15 : 11, ctx.currentTime, 0.15);
  },
  dodge() { burst({ freq: 1800, q: 0.8, peak: 0.07, attack: 0.02, release: 0.18 }); },

  // ---------- The handheld ----------
  /** The power slide clicks, then a three-note jingle from the piezo. */
  pocketOn() {
    burst({ freq: 2200, q: 2, peak: 0.2, release: 0.03 });
    [523, 659, 784].forEach((f, i) => tone({ freq: f, type: "square", peak: 0.05, release: 0.09, at: 0.18 + i * 0.11 }));
  },
  /** A soft rubber-dome click, for the handheld's buttons. */
  dome() { burst({ freq: 1800, q: 1.2, peak: 0.1, release: 0.02 }); },
  /** The GAME button: a short beep as the marker moves. */
  beep() { tone({ freq: 1320, type: "square", peak: 0.04, release: 0.05 }); },

  chime() { tone({ freq: 659, peak: 0.12, release: 1.2 }); tone({ freq: 523, peak: 0.12, release: 1.4, at: 0.45 }); },
};
