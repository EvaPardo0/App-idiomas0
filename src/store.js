// Estado persistente en localStorage. Todo vive en el dispositivo (exportable a JSON).
import { useEffect, useState } from 'preact/hooks';

const KEY = 'idiomas-v1';

const empty = () => ({
  settings: {
    lang: 'en',
    minutes: 20,
    dailyGoal: 150,
    sound: true,
    azureKey: '',
    azureRegion: 'westeurope',
    provider: 'gemini',
    geminiKey: '',
    geminiModel: 'gemini-3.8-flash',
    geminiFast: 'gemini-3.5-flash-lite',
    anthropicKey: '',
    model: 'claude-sonnet-5-5',
    fastModel: 'claude-haiku-5-5',
    voiceEn: 'en-US-AvaNeural',
    voiceFr: 'fr-FR-DeniseNeural',
  },
  attempts: [], // {id, ts, lang, branch, sub, level, score, kind, ref}
  srs: {}, // cardId -> {due, ivl, ease, reps, lapses, last}
  custom: { en: [], fr: [] }, // tarjetas añadidas por ti o generadas
  errors: [], // {ts, lang, branch, sub, text, fix, why}
  diag: { en: null, fr: null }, // fecha del último diagnóstico
  ipaCache: {},
  immersion: [], // {ts, lang, min, type}
  gen: {}, // tareas de examen generadas con IA
  history: [], // instantáneas diarias de notas {day, lang, global, branches}
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const d = JSON.parse(raw);
    const e = empty();
    return { ...e, ...d, settings: { ...e.settings, ...(d.settings || {}) }, custom: { ...e.custom, ...(d.custom || {}) }, diag: { ...e.diag, ...(d.diag || {}) } };
  } catch {
    return empty();
  }
}

let state = load();
// Migración: nombres de categorías gramaticales unificados
import('./util.js').then(({ POINT_MAP }) => {
  let changed = false;
  const attempts = state.attempts.map((a) => {
    const m = a.branch === 'gram' && POINT_MAP[a.lang] && POINT_MAP[a.lang][a.sub];
    if (m) { changed = true; return { ...a, sub: m }; }
    if (a.branch === 'flu') { changed = true; return { ...a, branch: 'speak' }; }
    return a;
  });
  if (changed) update({ attempts });
});
const subs = new Set();

export const getState = () => state;
export function update(fn) {
  const next = typeof fn === 'function' ? fn(state) : fn;
  state = { ...state, ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('No se pudo guardar', e);
  }
  subs.forEach((s) => s(state));
}
export function useStore() {
  const [s, set] = useState(state);
  useEffect(() => {
    subs.add(set);
    return () => subs.delete(set);
  }, []);
  return s;
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function addAttempts(list) {
  const ts = Date.now();
  update((s) => ({ attempts: [...s.attempts, ...list.map((a) => ({ id: uid(), ts, ...a, score: Math.round(Math.max(0, Math.min(100, a.score))) }))] }));
}

export function logError(e) {
  if (!e.text || !e.fix || e.branch === 'vocab') return update((s) => ({ errors: [{ ts: Date.now(), ...e }, ...s.errors].slice(0, 400) }));
  update((s) => ({ errors: [{ ts: Date.now(), id: 'err-' + uid(), card: true, ...e }, ...s.errors].slice(0, 400) }));
}

export function setSettings(patch) {
  update((s) => ({ settings: { ...s.settings, ...patch } }));
}

export function exportData() {
  const s = { ...state, settings: { ...state.settings, azureKey: '', anthropicKey: '', geminiKey: '' } };
  return JSON.stringify(s, null, 1);
}
// Copia de seguridad automática antes de borrar o importar
const BK = 'idiomas-backup';
function backup() { try { localStorage.setItem(BK, JSON.stringify({ at: Date.now(), data: state })); } catch {} }
export function backupInfo() { try { const b = JSON.parse(localStorage.getItem(BK)); return b && b.at ? { at: b.at, n: (b.data.attempts || []).length } : null; } catch { return null; } }
export function restoreBackup() {
  const b = JSON.parse(localStorage.getItem(BK));
  const cur = state; backup.call(null); // guarda lo actual por si acaso
  update({ ...empty(), ...b.data, settings: { ...b.data.settings, azureKey: cur.settings.azureKey, geminiKey: cur.settings.geminiKey, anthropicKey: cur.settings.anthropicKey } });
}
export function importData(text) {
  const d = JSON.parse(text);
  if (!d.attempts) throw new Error('Archivo no válido');
  backup();
  const keep = { azureKey: state.settings.azureKey, anthropicKey: state.settings.anthropicKey, geminiKey: state.settings.geminiKey };
  update({ ...empty(), ...d, settings: { ...empty().settings, ...d.settings, ...keep } });
}
export function resetAll() {
  backup();
  const keep = state.settings;
  state = empty();
  update({ settings: keep });
}
