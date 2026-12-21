// Sonidos cortos de acierto/fallo (se pueden apagar en Ajustes).
import { getState } from './store.js';
let ctx;
function tone(freq, t0, dur, type = 'sine', vol = 0.08) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + t0);
  g.gain.linearRampToValueAtTime(vol, ctx.currentTime + t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t0 + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + dur + 0.02);
}
export function sfx(kind) {
  if (getState().settings.sound === false) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (kind === 'good') { tone(660, 0, 0.12); tone(990, 0.08, 0.18); }
    else if (kind === 'great') { tone(660, 0, 0.1); tone(880, 0.07, 0.1); tone(1320, 0.14, 0.25); }
    else if (kind === 'bad') { tone(220, 0, 0.22, 'triangle', 0.07); }
    else if (kind === 'level') { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3)); }
    if (navigator.vibrate) navigator.vibrate(kind === 'bad' ? 40 : 15);
  } catch {}
}
