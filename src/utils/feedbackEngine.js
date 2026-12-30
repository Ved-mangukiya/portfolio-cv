/**
 * Every sound on the site, made with Web Audio at the moment it is heard. No audio files.
 * One limiter on the way out, one second of noise baked once, and short haptics on phones.
 * Nothing plays until the visitor has clicked or pressed a key, and the S key mutes all of it.
 */

const STORAGE_KEY = "vm-sfx";
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

let ctx = null;
let masterGain = null;
let noiseBuffer = null;
let hissBuffer = null;
let lastHoverAt = 0;
let lastPuckAt = 0;
const listeners = new Set();
let enabled = readInitialEnabled();

function readInitialEnabled() {
  if (typeof window === "undefined") return true;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "0") return false;
    if (saved === "1") return true;
  } catch {}
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ------------------------------------------------------------------ *
 * The engine. Making an AudioContext holds the whole page up, for 30 ms on a good day and for a second on a busy
 * computer. So the press that starts it gets its picture first, and its sound follows as soon as the engine runs.
 * ------------------------------------------------------------------ */

/** A sound that is later than this no longer belongs to its press. */
const TOO_LATE = 400;
let starting = false;
let waiting = null;

/** Browsers refuse sound until the first click or key, and complain about being asked. */
const mayPlay = () => enabled && navigator.userActivation?.hasBeenActive !== false;
const running = () => ctx?.state === "running";

/** The way out for every sound, or nothing while there is no engine. */
const getBus = () => (enabled && running() ? { ctx, dest: masterGain } : null);

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-14, ctx.currentTime);
  compressor.knee.setValueAtTime(18, ctx.currentTime);
  compressor.ratio.setValueAtTime(4, ctx.currentTime);
  compressor.attack.setValueAtTime(0.003, ctx.currentTime);
  compressor.release.setValueAtTime(0.16, ctx.currentTime);

  masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.85, ctx.currentTime);
  masterGain.connect(compressor);
  compressor.connect(ctx.destination);

  // One second of noise, baked once per session: warm for cloth and paper, white for the knock of hard things.
  const len = ctx.sampleRate;
  noiseBuffer = ctx.createBuffer(1, len, len);
  hissBuffer = ctx.createBuffer(1, len, len);
  const data = noiseBuffer.getChannelData(0);
  const raw = hissBuffer.getChannelData(0);
  let b0 = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    raw[i] = white;
    b0 = 0.86 * b0 + 0.14 * white;
    data[i] = b0 * 1.8;
  }
  ctx.onstatechange = playWaiting;
  playWaiting();
}

/** One frame for the answer to the press, then the engine. One that the browser left asleep gets up with the next press. */
function wake() {
  if (!mayPlay() || running()) return;
  if (ctx) {
    ctx.resume().catch(() => {});
  } else if (!starting) {
    starting = true;
    requestAnimationFrame(() => setTimeout(build));
  }
}

function playWaiting() {
  if (!waiting || !running()) return;
  const { make, since } = waiting;
  waiting = null;
  if (performance.now() - since < TOO_LATE) make();
}

/**
 * Makes a sound that answers a press. The buzz belongs to the hand and comes at once. The sound waits while the engine
 * starts, and only the newest one waits.
 *   alone   for so many ms a second request is the same event: the chain and the lamp it switches both ask for the click
 */
const sound = (make, { buzz, alone = 0 } = {}) => {
  let last = -Infinity;
  return () => {
    const now = performance.now();
    if (!mayPlay() || now - last < alone) return;
    last = now;
    if (buzz) navigator.vibrate?.(buzz);
    if (running()) return void make();
    waiting = { make, since: now };
    wake();
  };
};

/** Call once, when the page starts. The engine waits for the click and not for the pointerdown before it, or it would hold up the click. */
export function primeAudioOnGesture() {
  if (typeof window === "undefined") return () => {};
  const presses = ["click", "keydown"];
  const stop = () => presses.forEach((type) => window.removeEventListener(type, press, true));
  const press = () => (running() ? stop() : wake());
  presses.forEach((type) => window.addEventListener(type, press, true));
  return stop;
}

export function isSfxEnabled() {
  return enabled;
}

export function setSfxEnabled(next) {
  enabled = Boolean(next);
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
  } catch {}
  if (enabled) playSwitch();
  listeners.forEach((cb) => cb(enabled));
}

export function subscribeSfx(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function playTone({
  type = "sine",
  freqStart = 440,
  freqEnd = 440,
  duration = 0.06,
  gain = 0.14,
  delay = 0,
}) {
  const bus = getBus();
  if (!bus) return;
  const { ctx: c, dest } = bus;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
  }
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(gain, now + Math.min(0.005, duration * 0.2));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(amp);
  amp.connect(dest);
  osc.start(now);
  osc.stop(now + duration + 0.015);
}

function playNoiseBurst({
  freqStart = 1800,
  freqEnd = 1800,
  q = 2.5,
  duration = 0.06,
  gain = 0.12,
  delay = 0,
}) {
  const bus = getBus();
  if (!bus || !noiseBuffer) return;
  const { ctx: c, dest } = bus;
  const now = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    bp.frequency.exponentialRampToValueAtTime(Math.max(100, freqEnd), now + duration);
  }
  bp.Q.setValueAtTime(q, now);
  const amp = c.createGain();
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(gain, now + Math.min(0.01, duration * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(bp);
  bp.connect(amp);
  amp.connect(dest);
  const offset = Math.random() * Math.max(0.05, 0.9 - duration);
  src.start(now, offset, duration + 0.02);
}

export function playHover() {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastHoverAt < 45) return;
  lastHoverAt = now;
  const bus = getBus();
  if (!bus) return;
  const { ctx: c, dest } = bus;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const bp = c.createBiquadFilter();
  const amp = c.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(2400, t);
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(2400, t);
  bp.Q.setValueAtTime(5.5, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(0.08, t + 0.002);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.014);
  osc.connect(bp);
  bp.connect(amp);
  amp.connect(dest);
  osc.start(t);
  osc.stop(t + 0.018);
}

export function playPuckHover(index = 0) {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastPuckAt < 35) return;
  lastPuckAt = now;
  const freq = PENTATONIC[Math.abs(index) % PENTATONIC.length];
  playTone({ type: "sine", freqStart: freq, freqEnd: freq * 1.004, duration: 0.05, gain: 0.1 });
  playTone({ type: "triangle", freqStart: freq * 2, freqEnd: freq * 2, duration: 0.028, gain: 0.035 });
}

export function playHeatmapTone(level = 0) {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastHoverAt < 38) return;
  lastHoverAt = now;
  if (level <= 0) {
    playTone({ type: "triangle", freqStart: 330, freqEnd: 290, duration: 0.024, gain: 0.07 });
    return;
  }
  if (level === 1) {
    playTone({ type: "sine", freqStart: 523.25, freqEnd: 523.25, duration: 0.045, gain: 0.1 });
  } else if (level === 2) {
    playTone({ type: "sine", freqStart: 659.25, freqEnd: 659.25, duration: 0.055, gain: 0.12 });
  } else if (level === 3) {
    playTone({ type: "sine", freqStart: 783.99, freqEnd: 783.99, duration: 0.065, gain: 0.14 });
  } else {
    playTone({ type: "sine", freqStart: 1046.5, freqEnd: 1046.5, duration: 0.09, gain: 0.15 });
    playTone({ type: "sine", freqStart: 1567.98, freqEnd: 1567.98, duration: 0.11, gain: 0.08, delay: 0.02 });
  }
}

export const playTap = sound(() => {
  playTone({ type: "sine", freqStart: 210, freqEnd: 54, duration: 0.042, gain: 0.22 });
  playTone({ type: "triangle", freqStart: 3600, freqEnd: 1800, duration: 0.008, gain: 0.09 });
}, { buzz: 12 });

export const playSwitch = sound(() => {
  playTone({ type: "sine", freqStart: 360, freqEnd: 640, duration: 0.065, gain: 0.18 });
  playTone({ type: "triangle", freqStart: 720, freqEnd: 960, duration: 0.04, gain: 0.07, delay: 0.015 });
}, { buzz: 14 });

export const playVideoStart = sound(() => {
  playNoiseBurst({ freqStart: 2200, freqEnd: 1100, q: 2, duration: 0.032, gain: 0.18 });
  playTone({ type: "sine", freqStart: 145, freqEnd: 72, duration: 0.08, gain: 0.22 });
}, { buzz: [10, 22, 16] });

export const playModalOpen = sound(() => {
  playTone({ type: "triangle", freqStart: 261.63, freqEnd: 261.63, duration: 0.24, gain: 0.14 });
  playTone({ type: "triangle", freqStart: 392.0, freqEnd: 392.0, duration: 0.22, gain: 0.11, delay: 0.025 });
  playTone({ type: "sine", freqStart: 587.33, freqEnd: 587.33, duration: 0.24, gain: 0.09, delay: 0.05 });
}, { buzz: [12, 28, 16] });

export const playModalClose = sound(() => {
  playTone({ type: "triangle", freqStart: 340, freqEnd: 110, duration: 0.15, gain: 0.14 });
  playNoiseBurst({ freqStart: 1600, freqEnd: 600, q: 1.8, duration: 0.08, gain: 0.07 });
}, { buzz: 8 });

export const playSuccess = sound(() => {
  playTone({ type: "sine", freqStart: 1046.5, freqEnd: 1046.5, duration: 0.14, gain: 0.16 });
  playTone({ type: "sine", freqStart: 1318.51, freqEnd: 1318.51, duration: 0.15, gain: 0.16, delay: 0.055 });
  playTone({ type: "sine", freqStart: 1567.98, freqEnd: 1567.98, duration: 0.24, gain: 0.18, delay: 0.11 });
}, { buzz: [12, 30, 18] });

export const playSignature = sound(() => {
  // 8 paper-grain pen bursts matching exact VedSignature stroke timestamps
  const strokes = [
    { delay: 0.05, dur: 0.28, freq: 1850 },
    { delay: 0.62, dur: 0.18, freq: 2100 },
    { delay: 0.94, dur: 0.22, freq: 1950 },
    { delay: 1.32, dur: 0.06, freq: 2400 },
    { delay: 1.44, dur: 0.24, freq: 2050 },
    { delay: 1.86, dur: 0.06, freq: 2400 },
    { delay: 1.96, dur: 0.06, freq: 2450 },
    { delay: 2.08, dur: 0.34, freq: 1750 },
  ];
  strokes.forEach((s) => {
    playNoiseBurst({
      freqStart: s.freq,
      freqEnd: s.freq * 1.18,
      q: 2.6,
      duration: s.dur,
      gain: 0.13,
      delay: s.delay,
    });
  });
  playTone({ type: "sine", freqStart: 1174.66, freqEnd: 1318.51, duration: 0.18, gain: 0.1, delay: 2.45 });
}, { buzz: [8, 90, 10, 80, 8, 120, 14] });

export const playChapterTick = sound(() => {
  playTone({ type: "triangle", freqStart: 1480, freqEnd: 980, duration: 0.018, gain: 0.12 });
  playTone({ type: "sine", freqStart: 260, freqEnd: 140, duration: 0.025, gain: 0.12 });
}, { buzz: 8 });

export const playCarouselSnap = sound(() => {
  playTone({ type: "sine", freqStart: 920, freqEnd: 480, duration: 0.026, gain: 0.15 });
}, { buzz: 9 });

/* ------------------------------------------------------------------ *
 * Foley: the sounds of the props. Quiet on purpose, all through the same limiter, all under -18 dBFS.
 *
 * A thing that is struck does not sing one note. It knocks, and then a few partials that are out of tune with each
 * other die away at different speeds; which ones, and how fast, is what tells brass from wood. A thing that is dragged
 * is noise whose loudness never holds still. Both are a little different every time, as they would be on a desk.
 * ------------------------------------------------------------------ */

/** [ratio to the pitch, level, share of the ring] */
const BRASS = [[1, 0.42, 1], [1.53, 0.4, 0.75], [2.36, 0.34, 0.5], [3.17, 0.24, 0.34], [4.41, 0.13, 0.22]];
const WOOD = [[1, 0.9, 1], [2.24, 0.34, 0.45], [3.67, 0.14, 0.26]];
const PLASTIC = [[1, 0.6, 1], [1.71, 0.5, 0.7], [2.58, 0.32, 0.42], [3.94, 0.16, 0.24]];
const vary = (v, share = 0.03) => v * (1 - share + Math.random() * share * 2);

function strike({ at = 0, modes, pitch, ring, gain, knock = 0.8, knockAt = pitch * 1.8, knockFor = 0.004 }) {
  const bus = getBus();
  if (!bus) return;
  const { ctx: c, dest } = bus;
  const t = c.currentTime + at;
  const out = c.createGain();
  out.gain.setValueAtTime(vary(gain, 0.12), t);
  out.connect(dest);
  const base = vary(pitch);
  for (const [ratio, level, share] of modes) {
    if (base * ratio > 15000) continue; // past hearing, and past what a slow sound card can make
    const osc = c.createOscillator();
    const amp = c.createGain();
    const end = t + Math.max(0.004, ring * share);
    osc.frequency.setValueAtTime(vary(base * ratio, 0.012), t);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + 0.0007);
    amp.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(amp).connect(out);
    osc.start(t);
    osc.stop(end + 0.005);
  }
  const src = c.createBufferSource();
  const band = c.createBiquadFilter();
  const amp = c.createGain();
  src.buffer = hissBuffer;
  band.type = "bandpass";
  band.frequency.setValueAtTime(knockAt, t);
  band.Q.setValueAtTime(0.7, t);
  amp.gain.setValueAtTime(knock, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + knockFor * 4);
  src.connect(band).connect(amp).connect(out);
  src.start(t, Math.random() * 0.8, knockFor * 4 + 0.01);
}

/**
 * Something is dragged. `swell` is a list of loudness values spread over the duration, `flutter` how much the
 * loudness trembles on top of it and how many times a second.
 */
function drag({ at = 0, duration, type = "bandpass", from, to = from, q = 0.8, gain, swell, flutter = [0.5, 14], dry = false }) {
  const bus = getBus();
  if (!bus) return;
  const { ctx: c, dest } = bus;
  const t = c.currentTime + at;
  const src = c.createBufferSource();
  const filter = c.createBiquadFilter();
  const amp = c.createGain();
  src.buffer = dry ? hissBuffer : noiseBuffer;
  src.loop = true;
  filter.type = type;
  filter.Q.setValueAtTime(q, t);
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + duration);
  const [amount, rate] = flutter;
  const steps = Math.max(8, Math.ceil(duration * rate * 4));
  const beats = Array.from({ length: Math.ceil(duration * rate) + 2 }, Math.random);
  const curve = Float32Array.from({ length: steps }, (_, i) => {
    const x = i / (steps - 1);
    const s = x * (swell.length - 1);
    const k = Math.min(swell.length - 2, Math.floor(s));
    const slow = swell[k] + (swell[k + 1] - swell[k]) * (s - k);
    const b = x * (beats.length - 1.001);
    const j = Math.floor(b);
    const tremble = beats[j] + (beats[j + 1] - beats[j]) * (b - j);
    return gain * slow * (1 - amount * tremble);
  });
  amp.gain.setValueCurveAtTime(curve, t, duration);
  src.connect(filter).connect(amp).connect(dest);
  src.start(t, Math.random() * 0.9);
  src.stop(t + duration + 0.01);
}

/** A second of heavy cloth: the weight of it, the pile rubbing, the runners on the brass rail, the hem coming to rest. */
export const playCurtainPart = sound(() => {
  drag({ duration: 1.05, type: "lowpass", from: 260, to: 420, q: 0.4, gain: 0.19, swell: [0, 0.75, 1, 0.8, 0.5, 0.26, 0], flutter: [0.55, 9] });
  drag({ duration: 0.95, from: 700, to: 1150, q: 0.5, gain: 0.058, swell: [0, 1, 0.85, 0.6, 0.35, 0.12, 0], flutter: [0.8, 21], at: 0.03 });
  drag({ duration: 0.7, type: "highpass", from: 2600, to: 3400, q: 0.3, gain: 0.0055, swell: [0, 1, 0.7, 0.4, 0.1, 0], flutter: [0.9, 34], at: 0.05, dry: true });
  let at = 0.06;
  for (let i = 0; i < 9; i += 1) {
    strike({ at, modes: BRASS, pitch: vary(2900, 0.2), ring: 0.03, gain: 0.011 * (1 - i * 0.07), knock: 0.7, knockFor: 0.002 });
    at += vary(0.045 + i * 0.009, 0.4);
  }
  strike({ at: 0.86, modes: WOOD, pitch: 82, ring: 0.12, gain: 0.04, knock: 0.25, knockAt: 220, knockFor: 0.02 });
}, { alone: 900 });

/** The pull chain: the switch gives, then latches, and the beads of the chain settle. */
export const playLampClick = sound(() => {
  strike({ modes: BRASS, pitch: 2350, ring: 0.032, gain: 0.05, knock: 1.1, knockAt: 4200, knockFor: 0.0016 });
  strike({ at: 0.004, modes: WOOD, pitch: 410, ring: 0.02, gain: 0.024, knock: 0 });
  strike({ at: 0.062, modes: BRASS, pitch: 1720, ring: 0.046, gain: 0.062, knock: 1.2, knockAt: 3100, knockFor: 0.0022 });
  strike({ at: 0.064, modes: WOOD, pitch: 290, ring: 0.03, gain: 0.038, knock: 0 });
  [0.13, 0.176, 0.245].forEach((at, i) => strike({ at: vary(at, 0.08), modes: BRASS, pitch: 4600 + i * 420, ring: 0.014, gain: 0.011 - i * 0.003, knock: 0.6, knockFor: 0.001 }));
}, { buzz: 10, alone: 120 });

/** A dry sheet of heavy paper: the corner lifts, the sheet slides, the edge drops. */
export const playPaperSlide = sound(() => {
  drag({ duration: 0.23, from: 1900, to: 3900, q: 0.7, gain: 0.05, swell: [0, 0.55, 1, 0.75, 0.3, 0], flutter: [0.7, 85], dry: true });
  drag({ duration: 0.2, from: 620, to: 900, q: 0.8, gain: 0.05, swell: [0, 1, 0.7, 0.2, 0], flutter: [0.6, 40], at: 0.01 });
  strike({ at: 0.205, modes: WOOD, pitch: 340, ring: 0.014, gain: 0.012, knock: 1.2, knockAt: 1700, knockFor: 0.004 });
});

/** A slide projector: the solenoid throws the arm, the slide drops into the gate. */
export const playProjectorClick = sound(() => {
  strike({ modes: PLASTIC, pitch: 640, ring: 0.03, gain: 0.05, knock: 1.6, knockAt: 1900, knockFor: 0.0035 });
  playTone({ type: "sine", freqStart: 128, freqEnd: 54, duration: 0.07, gain: 0.06, delay: 0.002 });
  strike({ at: vary(0.088, 0.05), modes: PLASTIC, pitch: 930, ring: 0.022, gain: 0.034, knock: 1.3, knockAt: 2700, knockFor: 0.0025 });
  strike({ at: 0.092, modes: WOOD, pitch: 210, ring: 0.034, gain: 0.034, knock: 0.2, knockAt: 500 });
}, { buzz: 11 });

/** Rubber on thick card, a wooden handle above it, and the small sticky sound of it letting go. */
export const playStampPress = sound(() => {
  playTone({ type: "sine", freqStart: 104, freqEnd: 40, duration: 0.12, gain: 0.17 });
  strike({ modes: WOOD, pitch: 236, ring: 0.05, gain: 0.12, knock: 0.9, knockAt: 620, knockFor: 0.009 });
  drag({ duration: 0.05, from: 1100, to: 500, q: 0.6, gain: 0.2, swell: [1, 0.5, 0.12, 0], flutter: [0.3, 60] });
  drag({ at: 0.17, duration: 0.05, from: 1500, to: 2600, q: 0.8, gain: 0.026, swell: [0, 0.3, 1, 0], flutter: [0.7, 150], dry: true });
}, { buzz: [16, 18, 8] });

/** The metal rim of a loupe set down on glass. */
export const playLoupeFocus = sound(() => {
  strike({ modes: BRASS, pitch: 2680, ring: 0.026, gain: 0.06, knock: 0.9, knockAt: 3600, knockFor: 0.0014 });
  strike({ at: 0.001, modes: WOOD, pitch: 520, ring: 0.018, gain: 0.045, knock: 0 });
});

/** Three sprocket teeth going by, slowing down. */
export const playReelSpin = sound(() => {
  [0, 0.038, 0.083].forEach((at, i) => strike({ at, modes: PLASTIC, pitch: 1500 - i * 90, ring: 0.013, gain: 0.038 - i * 0.006, knock: 1.5, knockAt: 2500, knockFor: 0.0018 }));
});
