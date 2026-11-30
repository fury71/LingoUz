// Synthesized SFX + Music ADSR Notes via WebAudio API + Multi-Language SpeechSynthesis + Haptics

let ctx: AudioContext | null = null;
let soundEnabled = true;

export function setSoundEnabled(val: boolean) {
  soundEnabled = val;
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      ctx = new AudioCtx();
    }
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType = 'sine',
  vol = 0.14,
  delay = 0,
  endFreq?: number
) {
  if (!soundEnabled) return;
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
  }
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function vibrate(pattern: number | number[] = 15) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore
    }
  }
}

export function playTap() {
  tone(440, 0.05, 'sine', 0.07, 0, 340);
}

export function playPop() {
  tone(560, 0.07, 'triangle', 0.11, 0, 760);
}

export function playCorrect() {
  tone(523.25, 0.12, 'triangle', 0.16, 0);
  tone(659.25, 0.13, 'triangle', 0.16, 0.08);
  tone(783.99, 0.24, 'sine', 0.18, 0.16);
  vibrate(18);
}

export function playCombo() {
  tone(659.25, 0.1, 'triangle', 0.16, 0);
  tone(880, 0.12, 'triangle', 0.16, 0.07);
  tone(1046.5, 0.22, 'sine', 0.18, 0.14);
  vibrate([20, 30, 20]);
}

export function playWrong() {
  tone(195, 0.14, 'sawtooth', 0.08, 0, 155);
  tone(150, 0.22, 'sawtooth', 0.09, 0.11, 115);
  vibrate([30, 40, 30]);
}

export function playChest() {
  [587.33, 739.99, 880, 1174.66].forEach((n, i) => {
    tone(n, 0.16, 'sine', 0.14, i * 0.07);
  });
}

export function playVictory() {
  [
    { f: 523.25, d: 0.12, t: 0 },
    { f: 659.25, d: 0.12, t: 0.1 },
    { f: 783.99, d: 0.12, t: 0.2 },
    { f: 1046.5, d: 0.36, t: 0.32 },
  ].forEach((n) => tone(n.f, n.d, 'triangle', 0.18, n.t));
  vibrate([25, 40, 25]);
}

// Musical Note Frequencies (C4..C5 + sharps) with WebAudio ADSR Envelope
export const NOTE_FREQUENCIES: Record<string, number> = {
  C4: 261.63,
  'C#4': 277.18,
  D4: 293.66,
  'D#4': 311.13,
  E4: 329.63,
  F4: 349.23,
  'F#4': 369.99,
  G4: 392.0,
  'G#4': 415.3,
  A4: 440.0,
  'A#4': 466.16,
  B4: 493.88,
  C5: 523.25,
};

export function playMusicNote(note: string, durationSec = 0.45, delaySec = 0) {
  if (!soundEnabled) return;
  const c = getCtx();
  if (!c) return;
  const freq = NOTE_FREQUENCIES[note] || 440;
  const start = c.currentTime + delaySec;

  const osc = c.createOscillator();
  const osc2 = c.createOscillator();
  const gain = c.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, start);
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, start);

  // ADSR envelope: Attack 0.02s, Decay 0.12s, Sustain 0.55, Release 0.18s
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.linearRampToValueAtTime(0.24, start + 0.02);
  gain.gain.linearRampToValueAtTime(0.14, start + 0.14);
  gain.gain.setValueAtTime(0.14, start + Math.max(0.15, durationSec - 0.15));
  gain.gain.exponentialRampToValueAtTime(0.001, start + durationSec);

  const subGain = c.createGain();
  subGain.gain.setValueAtTime(0.05, start);

  osc.connect(gain);
  osc2.connect(subGain);
  subGain.connect(gain);
  gain.connect(c.destination);

  osc.start(start);
  osc2.start(start);
  osc.stop(start + durationSec + 0.04);
  osc2.stop(start + durationSec + 0.04);
}

export function speakText(text: string, lang = 'en-US', rate: 1 | 0.65 = 1) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = lang;
    utt.rate = rate;
    utt.pitch = 1.02;
    const voices = window.speechSynthesis.getVoices();
    const prefix = lang.split('-')[0];
    const match =
      voices.find((v) => v.lang === lang && v.localService) ||
      voices.find((v) => v.lang === lang) ||
      voices.find((v) => v.lang.startsWith(prefix));
    if (match) utt.voice = match;
    window.speechSynthesis.speak(utt);
  } catch {
    // Graceful silent fallback
  }
}
