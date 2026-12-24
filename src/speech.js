// Audio: grabación propia del micro (para poder reescucharte) + Azure Pronunciation Assessment
// (nota por frase, palabra y fonema sobre el AUDIO, no sobre texto) + voz nativa neuronal.
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';
import { getState } from './store.js';

const LOCALE = { en: 'en-US', fr: 'fr-FR', it: 'it-IT', de: 'de-DE', ar: 'ar-SA', zh: 'zh-CN' };
const VOICES = { it: ['it-IT-ElsaNeural', 'it-IT-DiegoNeural'], de: ['de-DE-KatjaNeural', 'de-DE-ConradNeural'], ar: ['ar-SA-ZariyahNeural', 'ar-SA-HamedNeural'], zh: ['zh-CN-XiaoxiaoNeural', 'zh-CN-YunxiNeural'] };

export const hasAzure = () => {
  const s = getState().settings;
  return !!(s.azureKey && s.azureRegion);
};

function speechConfig(lang) {
  const s = getState().settings;
  const c = sdk.SpeechConfig.fromSubscription(s.azureKey.trim(), s.azureRegion.trim());
  c.speechRecognitionLanguage = LOCALE[lang];
  c.outputFormat = sdk.OutputFormat.Detailed;
  return c;
}

// ---------- Grabación ----------
function downsample(buf, inRate) {
  const ratio = inRate / 16000;
  const n = Math.floor(buf.length / ratio);
  const out = new Int16Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.floor(i * ratio), b = Math.min(buf.length, Math.floor((i + 1) * ratio));
    let s = 0;
    for (let j = a; j < b; j++) s += buf[j];
    const v = s / Math.max(1, b - a);
    out[i] = Math.max(-1, Math.min(1, v)) * 0x7fff;
  }
  return out;
}

function wavBlob(chunks) {
  const len = chunks.reduce((t, c) => t + c.length, 0);
  const buf = new ArrayBuffer(44 + len * 2);
  const v = new DataView(buf);
  const w = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + len * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, len * 2, true);
  let o = 44;
  for (const c of chunks) for (let i = 0; i < c.length; i++, o += 2) v.setInt16(o, c[i], true);
  return new Blob([buf], { type: 'audio/wav' });
}

// ---------- Evaluación ----------
// reference = texto que debes leer (vacío → habla libre, evaluación sin guion)
export async function startAssessment({ lang, reference = '', onPartial, onLevel }) {
  if (!hasAzure()) throw new Error('Falta la clave de Azure Speech (Ajustes).');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  const fmt = sdk.AudioStreamFormat.getWaveFormatPCM(16000, 16, 1);
  const push = sdk.AudioInputStream.createPushStream(fmt);
  const chunks = [];
  proc.onaudioprocess = (e) => {
    const data = e.inputBuffer.getChannelData(0);
    if (onLevel) {
      let m = 0;
      for (let i = 0; i < data.length; i += 16) m = Math.max(m, Math.abs(data[i]));
      onLevel(m);
    }
    const pcm = downsample(data, ctx.sampleRate);
    chunks.push(pcm);
    push.write(pcm.buffer.slice(0));
  };
  src.connect(proc);
  proc.connect(ctx.destination);

  const rec = new sdk.SpeechRecognizer(speechConfig(lang), sdk.AudioConfig.fromStreamInput(push));
  const pa = new sdk.PronunciationAssessmentConfig(reference, sdk.PronunciationAssessmentGradingSystem.HundredMark, sdk.PronunciationAssessmentGranularity.Phoneme, true);
  pa.phonemeAlphabet = 'IPA';
  pa.nbestPhonemeCount = 5;
  if (lang === 'en') pa.enableProsodyAssessment = true;
  pa.applyTo(rec);

  const segs = [];
  let errMsg = null;
  rec.recognizing = (_s, e) => onPartial && onPartial(segs.map((x) => x.DisplayText).join(' ') + ' ' + e.result.text);
  rec.recognized = (_s, e) => {
    if (e.result.reason !== sdk.ResultReason.RecognizedSpeech) return;
    const j = JSON.parse(e.result.properties.getProperty(sdk.PropertyId.SpeechServiceResponse_JsonResult));
    segs.push({ DisplayText: j.DisplayText, ...(j.NBest && j.NBest[0]) });
    onPartial && onPartial(segs.map((x) => x.DisplayText).join(' '));
  };
  let stopped;
  const stoppedP = new Promise((r) => (stopped = r));
  rec.sessionStopped = () => stopped();
  rec.canceled = (_s, e) => {
    if (e.reason === sdk.CancellationReason.Error) errMsg = e.errorDetails;
    stopped();
  };
  rec.startContinuousRecognitionAsync();
  const t0 = Date.now();

  return {
    async stop() {
      proc.disconnect();
      src.disconnect();
      stream.getTracks().forEach((t) => t.stop());
      ctx.close();
      push.close();
      await Promise.race([stoppedP, new Promise((r) => setTimeout(r, 9000))]);
      await new Promise((r) => rec.stopContinuousRecognitionAsync(r, r));
      rec.close();
      if (errMsg) throw new Error(azureError(errMsg));
      return merge(segs, reference, (Date.now() - t0) / 1000, wavBlob(chunks));
    },
    cancel() {
      try {
        proc.disconnect(); src.disconnect(); stream.getTracks().forEach((t) => t.stop()); ctx.close(); push.close(); rec.close();
      } catch {}
    },
  };
}

function azureError(m) {
  if (/401|1006|Unauthorized|authentication/i.test(m)) return 'Azure rechaza la clave o la región. Revísalas en Ajustes.';
  if (/quota|429/i.test(m)) return 'Has llegado al límite de uso de Azure de este mes.';
  return 'Error de Azure: ' + m;
}

// Escala exigente: Azure da 85–90 a cualquier pronunciación «entendible». Aquí solo un sonido casi nativo
// se acerca a 100: 95 → 85 · 90 → 70 · 85 → 57 · 80 → 45 · 70 → 24 (se aplica a cada fonema)
export const strict = (x) => (x == null ? null : 100 * Math.pow(Math.max(0, Math.min(1, (x - 50) / 50)), 1.6));

function merge(segs, reference, secs, wav) {
  const words = [];
  let wAcc = 0, wFlu = 0, wPros = 0, nPros = 0, wN = 0;
  for (const s of segs) {
    const pa = s.PronunciationAssessment || {};
    const n = (s.Words || []).filter((w) => w.PronunciationAssessment?.ErrorType !== 'Omission').length || 1;
    wAcc += (pa.AccuracyScore ?? 0) * n;
    wFlu += (pa.FluencyScore ?? 0) * n;
    if (pa.ProsodyScore != null) { wPros += pa.ProsodyScore * n; nPros += n; }
    wN += n;
    for (const w of s.Words || []) {
      const p = w.PronunciationAssessment || {};
      words.push({
        word: w.Word,
        acc: p.AccuracyScore ?? 0,
        err: p.ErrorType || 'None',
        offset: (w.Offset || 0) / 1e7,
        dur: (w.Duration || 0) / 1e7,
        phonemes: (w.Phonemes || []).map((ph) => ({
          ph: ph.Phoneme || '',
          acc: ph.PronunciationAssessment?.AccuracyScore ?? 0,
          heard: (ph.PronunciationAssessment?.NBestPhonemes || []).map((x) => ({ ph: x.Phoneme, score: x.Score })),
        })),
      });
    }
  }
  const text = segs.map((s) => s.DisplayText).join(' ').trim();
  if (!segs.length) return { empty: true, words: [], text: '', secs, wav };
  const rawAcc = wAcc / wN, flu = wFlu / wN, pros = nPros ? wPros / nPros : null;
  // precisión exigente: media de cada fonema en escala estricta (un solo sonido mal pesa)
  // cada palabra y cada fonema pasan a la escala exigente (lo que ves en colores y en el laboratorio de fonemas)
  for (const w of words) { w.raw = w.acc; w.acc = Math.round(strict(w.acc)); for (const p of w.phonemes) { p.raw = p.acc; p.acc = Math.round(strict(p.acc)); } }
  const phs = words.filter((w) => w.err !== 'Omission').flatMap((w) => (w.phonemes.length ? w.phonemes.map((p) => p.acc) : [w.acc]));
  const acc = phs.length ? phs.reduce((t, x) => t + x, 0) / phs.length : strict(rawAcc);
  let comp = 100;
  if (reference) {
    const refN = reference.split(/\s+/).filter(Boolean).length;
    const ok = words.filter((w) => w.err !== 'Omission' && w.err !== 'Insertion').length;
    comp = Math.min(100, (100 * ok) / Math.max(1, refN));
  }
  // Nota global de pronunciación (misma filosofía que la PronScore de Azure)
  const parts = [[acc, 0.6], [flu, 0.15], [comp, 0.15]];
  if (pros != null) parts.push([pros, 0.1]);
  const tw = parts.reduce((t, p) => t + p[1], 0);
  const pron = parts.reduce((t, p) => t + p[0] * p[1], 0) / tw;
  return { words, text, acc, rawAcc, flu, comp, pros, pron, secs, wav };
}

// ---------- Voz nativa ----------
const ttsCache = new Map();
let current = null;
export async function speak(text, lang, { rate = 1, alt = false } = {}) {
  if (current) { current.pause(); current = null; }
  const s = getState().settings;
  if (!hasAzure()) return browserSpeak(text, lang, rate);
  const voice = VOICES[lang] ? VOICES[lang][alt ? 1 : 0] : alt ? (lang === 'en' ? 'en-US-AndrewNeural' : 'fr-FR-HenriNeural') : lang === 'en' ? s.voiceEn : s.voiceFr;
  const key = voice + '|' + rate + '|' + text;
  let url = ttsCache.get(key);
  if (!url) {
    const cfg = sdk.SpeechConfig.fromSubscription(s.azureKey.trim(), s.azureRegion.trim());
    cfg.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3;
    const syn = new sdk.SpeechSynthesizer(cfg, null);
    const pct = Math.round((rate - 1) * 100);
    const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${LOCALE[lang]}"><voice name="${voice}"><prosody rate="${pct >= 0 ? '+' : ''}${pct}%">${esc}</prosody></voice></speak>`;
    const data = await new Promise((res, rej) =>
      syn.speakSsmlAsync(ssml, (r) => { syn.close(); r.audioData && r.audioData.byteLength ? res(r.audioData) : rej(new Error(r.errorDetails || 'Sin audio')); }, (e) => { syn.close(); rej(new Error(e)); })
    ).catch((e) => { console.warn(e); return null; });
    if (!data) return browserSpeak(text, lang, rate);
    url = URL.createObjectURL(new Blob([data], { type: 'audio/mpeg' }));
    ttsCache.set(key, url);
  }
  const a = new Audio(url);
  current = a;
  await a.play().catch(() => {});
  return new Promise((r) => (a.onended = r));
}

function browserSpeak(text, lang, rate) {
  return new Promise((r) => {
    if (!window.speechSynthesis) return r();
    speechSynthesis.cancel();
    // Algunos navegadores no avisan al terminar: cierre de seguridad por duración estimada
    const guard = setTimeout(r, 1500 + (text.length * 75) / rate);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LOCALE[lang];
    u.rate = rate;
    const v = speechSynthesis.getVoices().find((x) => x.lang === LOCALE[lang]);
    if (v) u.voice = v;
    u.onend = () => { clearTimeout(guard); r(); };
    u.onerror = () => { clearTimeout(guard); r(); };
    speechSynthesis.speak(u);
  });
}

export function playBlob(blob) {
  if (current) current.pause();
  const a = new Audio(URL.createObjectURL(blob));
  current = a;
  a.play().catch(() => {});
}

// Diálogo con dos voces: líneas que empiezan por "A:"/"B:" o por "—"
export async function speakDialog(text, lang, { rate = 1 } = {}) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  let turn = 0;
  for (const l of lines) {
    const m = l.match(/^(A|B):\s*(.*)$/);
    const alt = m ? m[1] === 'B' : l.startsWith('—') ? turn++ % 2 === 1 : false;
    await speak(m ? m[2] : l.replace(/^—\s*/, ''), lang, { rate, alt });
    await new Promise((r) => setTimeout(r, 250));
  }
}
