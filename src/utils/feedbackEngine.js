/**
 * Studio-Grade Procedural Web Audio Synthesizer & Cross-Platform Haptic Engine.
 * - Master DynamicsCompressorNode limiter + high-clarity hardware gain staging (0.10 - 0.28).
 * - Pre-baked reusable 1.0s noise buffer (zero runtime GC allocation).
 * - Pure ref-based velocity-reactive scroll audio (low / mid / fast flick) + zero React state.
 */

const STORAGE_KEY = "vm-sfx";
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

let ctx = null;
let masterGain = null;
let compressor = null;
let noiseBuffer = null;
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

function getBus() {
  if (typeof window === "undefined" || !enabled) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(4, ctx.currentTime);
    compressor.attack.setValueAtTime(0.003, ctx.currentTime);
    compressor.release.setValueAtTime(0.16, ctx.currentTime);

    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.85, ctx.currentTime);
    masterGain.connect(compressor);
    compressor.connect(ctx.destination);

    // Pre-bake 1.0s warm pink/white grain buffer once per session
    const len = ctx.sampleRate;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.86 * b0 + 0.14 * white;
      data[i] = b0 * 1.8;
    }
    noiseBuffer = buf;
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return { ctx, dest: masterGain };
}

export function primeAudioOnGesture() {
  if (typeof window === "undefined") return () => {};
  const wake = () => {
    if (enabled) getBus();
  };
  window.addEventListener("pointerdown", wake, { once: true, passive: true });
  window.addEventListener("keydown", wake, { once: true, passive: true });
  return () => {
    window.removeEventListener("pointerdown", wake);
    window.removeEventListener("keydown", wake);
  };
}

export function isSfxEnabled() {
  return enabled;
}

export function setSfxEnabled(next) {
  enabled = Boolean(next);
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
  } catch {}
  if (enabled) {
    getBus();
    playSwitch();
  }
  listeners.forEach((cb) => cb(enabled));
}

export function subscribeSfx(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function haptic(pattern) {
  if (!enabled || typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try {
    navigator.vibrate(pattern);
  } catch {}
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

export function playTap() {
  if (!enabled) return;
  playTone({ type: "sine", freqStart: 210, freqEnd: 54, duration: 0.042, gain: 0.22 });
  playTone({ type: "triangle", freqStart: 3600, freqEnd: 1800, duration: 0.008, gain: 0.09 });
  haptic(12);
}

export function playSwitch() {
  if (!enabled) return;
  playTone({ type: "sine", freqStart: 360, freqEnd: 640, duration: 0.065, gain: 0.18 });
  playTone({ type: "triangle", freqStart: 720, freqEnd: 960, duration: 0.04, gain: 0.07, delay: 0.015 });
  haptic(14);
}

export function playVideoStart() {
  if (!enabled) return;
  playNoiseBurst({ freqStart: 2200, freqEnd: 1100, q: 2, duration: 0.032, gain: 0.18 });
  playTone({ type: "sine", freqStart: 145, freqEnd: 72, duration: 0.08, gain: 0.22 });
  haptic([10, 22, 16]);
}

export function playModalOpen() {
  if (!enabled) return;
  playTone({ type: "triangle", freqStart: 261.63, freqEnd: 261.63, duration: 0.24, gain: 0.14 });
  playTone({ type: "triangle", freqStart: 392.0, freqEnd: 392.0, duration: 0.22, gain: 0.11, delay: 0.025 });
  playTone({ type: "sine", freqStart: 587.33, freqEnd: 587.33, duration: 0.24, gain: 0.09, delay: 0.05 });
  haptic([12, 28, 16]);
}

export function playModalClose() {
  if (!enabled) return;
  playTone({ type: "triangle", freqStart: 340, freqEnd: 110, duration: 0.15, gain: 0.14 });
  playNoiseBurst({ freqStart: 1600, freqEnd: 600, q: 1.8, duration: 0.08, gain: 0.07 });
  haptic(8);
}

export function playSuccess() {
  if (!enabled) return;
  playTone({ type: "sine", freqStart: 1046.5, freqEnd: 1046.5, duration: 0.14, gain: 0.16 });
  playTone({ type: "sine", freqStart: 1318.51, freqEnd: 1318.51, duration: 0.15, gain: 0.16, delay: 0.055 });
  playTone({ type: "sine", freqStart: 1567.98, freqEnd: 1567.98, duration: 0.24, gain: 0.18, delay: 0.11 });
  haptic([12, 30, 18]);
}

export function playSignature() {
  if (!enabled) return;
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
  haptic([8, 90, 10, 80, 8, 120, 14]);
}

export function playChapterTick() {
  if (!enabled) return;
  playTone({ type: "triangle", freqStart: 1480, freqEnd: 980, duration: 0.018, gain: 0.12 });
  playTone({ type: "sine", freqStart: 260, freqEnd: 140, duration: 0.025, gain: 0.12 });
  haptic(8);
}

export function playCarouselSnap() {
  if (!enabled) return;
  playTone({ type: "sine", freqStart: 920, freqEnd: 480, duration: 0.026, gain: 0.15 });
  haptic(9);
}

/**
 * Pure ref-driven velocity-reactive scroll audio & haptic engine (zero React state).
 */
export function initScrollSoundEngine() {
  if (typeof window === "undefined") return () => {};
  
  // Check if Lenis is active (smooth scroll) - if so, don't run native scroll listener
  const hasLenis = document.documentElement.classList.contains("lenis");
  if (hasLenis) return () => {};

  let lastY = window.scrollY;
  let lastTs = performance.now();
  let accumDist = 0;
  let lastTickAt = 0;
  let lastHapticAt = 0;
  let hasScrolledOnce = false;

  const onScroll = () => {
    if (!enabled || document.hidden) return;
    const now = performance.now();
    const y = window.scrollY;
    const dt = now - lastTs;
    const dy = Math.abs(y - lastY);
    lastY = y;
    lastTs = now;

    if (!hasScrolledOnce) {
      hasScrolledOnce = true;
      return;
    }
    if (dt <= 0 || dt > 120 || dy < 1) {
      accumDist = 0;
      return;
    }

    const vel = (dy / dt) * 1000;
    accumDist += dy;

    if (vel < 80) return;

    let stepPx = 115;
    let minGapMs = 95;
    let tier = "low";

    if (vel > 1400) {
      stepPx = 190;
      minGapMs = 42;
      tier = "high";
    } else if (vel >= 450) {
      stepPx = 150;
      minGapMs = 65;
      tier = "mid";
    }

    if (accumDist < stepPx || now - lastTickAt < minGapMs) return;
    accumDist = 0;
    lastTickAt = now;

    if (tier === "low") {
      const f = 420 + Math.min(120, ((vel - 80) / 370) * 120);
      playTone({ type: "triangle", freqStart: f, freqEnd: f * 0.85, duration: 0.016, gain: 0.11 });
      if (now - lastHapticAt >= 120) { lastHapticAt = now; haptic(5); }
    } else if (tier === "mid") {
      const f = 640 + Math.min(340, ((vel - 450) / 950) * 340);
      playTone({ type: "sine", freqStart: f, freqEnd: f * 0.92, duration: 0.018, gain: 0.14 });
      if (now - lastHapticAt >= 100) { lastHapticAt = now; haptic(6); }
    } else {
      const f = 1150 + Math.min(600, ((vel - 1400) / 1800) * 600);
      playTone({ type: "sine", freqStart: f, freqEnd: f * 0.88, duration: 0.02, gain: 0.15 });
      playNoiseBurst({ freqStart: 1200, freqEnd: 2600, q: 2.2, duration: 0.055, gain: 0.13 });
      if (now - lastHapticAt >= 90) { lastHapticAt = now; haptic(8); }
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}
