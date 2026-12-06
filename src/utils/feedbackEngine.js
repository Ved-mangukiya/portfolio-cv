/**
 * Zero-dependency Procedural Web Audio Synthesizer & Cross-Platform Haptic Engine.
 * Synthesizes subtle tactile hardware ticks, ceramic switch pops, warm swells & fountain-pen grain.
 */

const STORAGE_KEY = "vm-sfx";
let ctx = null;
let lastHoverAt = 0;
let listeners = new Set();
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

function getContext() {
  if (typeof window === "undefined" || !enabled) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function primeAudioOnGesture() {
  if (typeof window === "undefined") return () => {};
  const wake = () => {
    if (enabled) getContext();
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
    getContext();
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
  try {
    navigator.vibrate(pattern);
  } catch {}
}

function playTone({
  type = "sine",
  freqStart = 440,
  freqEnd = 440,
  duration = 0.06,
  gain = 0.06,
  delay = 0,
}) {
  const c = getContext();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
  }
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(gain, now + Math.min(0.006, duration * 0.2));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(amp);
  amp.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

export function playHover() {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastHoverAt < 45) return;
  lastHoverAt = now;
  const c = getContext();
  if (!c) return;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const bp = c.createBiquadFilter();
  const amp = c.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(2600, t);
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(2600, t);
  bp.Q.setValueAtTime(6, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(0.025, t + 0.002);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.011);
  osc.connect(bp);
  bp.connect(amp);
  amp.connect(c.destination);
  osc.start(t);
  osc.stop(t + 0.014);
}

export function playTap() {
  if (!enabled) return;
  playTone({ type: "sine", freqStart: 190, freqEnd: 58, duration: 0.036, gain: 0.09 });
  playTone({ type: "triangle", freqStart: 3200, freqEnd: 1600, duration: 0.007, gain: 0.03 });
  haptic(10);
}

export function playSwitch() {
  if (!enabled) return;
  playTone({ type: "sine", freqStart: 320, freqEnd: 520, duration: 0.055, gain: 0.075 });
  haptic(12);
}

export function playModalOpen() {
  if (!enabled) return;
  playTone({ type: "triangle", freqStart: 140, freqEnd: 360, duration: 0.24, gain: 0.065 });
  playTone({ type: "sine", freqStart: 210, freqEnd: 540, duration: 0.22, gain: 0.035, delay: 0.02 });
  haptic([12, 28, 16]);
}

export function playModalClose() {
  if (!enabled) return;
  playTone({ type: "triangle", freqStart: 300, freqEnd: 110, duration: 0.14, gain: 0.06 });
  haptic(8);
}

export function playSuccess() {
  if (!enabled) return;
  playTone({ type: "sine", freqStart: 1046.5, freqEnd: 1046.5, duration: 0.16, gain: 0.07 });
  playTone({ type: "sine", freqStart: 1567.98, freqEnd: 1567.98, duration: 0.24, gain: 0.07, delay: 0.065 });
  haptic([12, 35, 18]);
}

export function playSignature() {
  if (!enabled) return;
  const c = getContext();
  if (!c) return;
  // Soft paper-grain fountain noise + gentle ink-lift harmonic ping
  const bursts = [0.05, 0.45, 0.95, 1.45, 2.08];
  bursts.forEach((offset) => {
    const dur = 0.22;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.4;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1900;
    bp.Q.value = 2.4;
    const amp = c.createGain();
    const start = c.currentTime + offset;
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(0.022, start + 0.04);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(bp);
    bp.connect(amp);
    amp.connect(c.destination);
    src.start(start);
  });
  playTone({ type: "sine", freqStart: 1174, freqEnd: 1318, duration: 0.16, gain: 0.04, delay: 2.42 });
  haptic([8, 40, 8, 40, 14]);
}

export function playChapterTick() {
  if (!enabled) return;
  playTone({ type: "triangle", freqStart: 1400, freqEnd: 1180, duration: 0.015, gain: 0.02 });
  haptic(6);
}

export function playCarouselSnap() {
  if (!enabled) return;
  playTone({ type: "sine", freqStart: 880, freqEnd: 540, duration: 0.024, gain: 0.035 });
  haptic(7);
}
