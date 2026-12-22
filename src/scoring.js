// Motor de notas: cada intento 0-100 → nota por subrama → nota por rama → nota global y nivel CEFR.
export const BRANCHES = []; // (las habilidades dependen del idioma: ver exams.js)
export const LEVELS = ['B1', 'B2', 'C1', 'C2'];
export const ALL_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
// Idiomas que empiezas desde cero: niveles de A1 a B2; los de repaso (inglés, francés): B1–C2
const BEGIN = ['it', 'de', 'ar'];
export const isBeginner = (lang) => BEGIN.includes(lang);
export const levelsFor = (lang) => (isBeginner(lang) ? ['A1', 'A2', 'B1', 'B2'] : LEVELS);

const ALPHA = 0.3;
export function ewma(list) {
  if (!list.length) return null;
  let s = list[0].score;
  for (let i = 1; i < list.length; i++) s += ALPHA * (list[i].score - s);
  return s;
}

const byTs = (a, b) => a.ts - b.ts;

const VOWELS = new Set('iɪeɛæaɑɒɔoʊuʌəɜɝɚyøœɘɵɐɶ'.split(''));
export function phonemeGroup(ph) {
  const ch = [...ph.replace(/[ːˈˌ̃]/g, '')][0] || '';
  if (ph.includes('̃')) return 'Vocales nasales';
  return VOWELS.has(ch) ? 'Vocales' : 'Consonantes';
}

// ---------------------------------------------------------------------------
import { branchesFor } from './exams.js';

// La nota ES el nivel. Escala común a todos los idiomas:
//   < 35 A1 · 35–49 A2 · 50–64 B1 · 65–79 B2 · 80–92 C1 · 93–100 C2
// Vocabulario, gramática, comprensión y escritura: estimación adaptativa (tipo Elo).
//   Cada ejercicio tiene dificultad según su nivel; acertar uno difícil sube mucho,
//   fallar uno fácil baja mucho. Así aprobar ejercicios B1 nunca da un C2.
// Pronunciación y fluidez: la calidad medida del audio (0-100) ya es absoluta.
// ---------------------------------------------------------------------------
export const BANDS = [['A1', 0], ['A2', 35], ['B1', 50], ['B2', 65], ['C1', 80], ['C2', 93]];
// Dificultad calibrada para que acertar ~80% de los ejercicios de un nivel te sitúe en el centro de esa banda
const DIFF = { A1: 28, A2: 42.5, B1: 51.5, B2: 66.5, C1: 80.5, C2: 89.5 };
const ELO = new Set(['vocab', 'gram', 'list', 'write', 'read', 'speak']);

export function bandOf(score) {
  if (score == null) return { name: '—', num: 0, next: null };
  score = Math.round(score); // el nivel coincide siempre con la nota que ves
  let i = 0;
  for (let k = 0; k < BANDS.length; k++) if (score >= BANDS[k][1]) i = k;
  const next = BANDS[i + 1] ? { name: BANDS[i + 1][0], at: BANDS[i + 1][1], gap: BANDS[i + 1][1] - score } : null;
  return { name: BANDS[i][0], num: i, next };
}

// Estimación de habilidad a partir de intentos con nivel
export function ability(list) {
  const rated = list.filter((a) => DIFF[a.level] || a.abs);
  if (!rated.length) return ewma(list);
  let th = rated[0] && isBeginner(rated[0].lang) ? 30 : 68, n = 0;
  for (const a of rated) {
    // Tareas puntuadas con rúbrica oficial (redacción, entrevista…): su nota ya está en la escala; acercamos la estimación a ella
    if (a.abs || !DIFF[a.level]) { th = th + (n === 0 ? 1 : 0.45) * (a.score - th); n++; continue; }
    const w = a.kind === 'diag' ? 1.6 : 1; // el diagnóstico pesa más al principio
    const o = Math.min(a.score, 95) / 100;
    const p = 1 / (1 + Math.exp(-(th - DIFF[a.level]) / 4));
    // un ejercicio muy por debajo de tu nivel informa poco: pesa la mitad (un fallo tonto no te hunde)
    const K = Math.max(2.5, 16 / Math.sqrt(n + 1)) * w * (DIFF[a.level] < th - 12 ? 0.5 : 1);
    th = Math.max(20, Math.min(100, th + K * (o - p)));
    n++;
  }
  return th;
}

const scoreOf = (branch, list) => (ELO.has(branch) ? ability(list) : ewma(list));

// Árbol completo de un idioma.
export function tree(attempts, lang, until = Infinity) {
  const mine = attempts.filter((a) => a.lang === lang && a.ts <= until).sort(byTs);
  const branches = branchesFor(lang).map((b) => {
    const all = mine.filter((a) => a.branch === b.id);
    const head = all.filter((a) => !a.detail);
    const det = all.filter((a) => a.detail);
    const subMap = {};
    for (const a of head) (subMap[a.sub] = subMap[a.sub] || []).push(a);
    const subs = Object.entries(subMap).map(([name, l]) => ({ name, score: scoreOf(b.id, l), n: l.length, last: l[l.length - 1].score }));
    const score = head.length ? scoreOf(b.id, head) : null;
    const detMap = {};
    for (const a of det) (detMap[a.sub] = detMap[a.sub] || []).push(a);
    const details = Object.entries(detMap).map(([name, l]) => ({ name, score: ewma(l), n: l.length, last: l[l.length - 1].score, group: a2group(b.id, name) }));
    // acierto medio por nivel de ejercicio (informativo)
    const per = levelsFor(lang).map((L) => { const l = head.filter((a) => a.level === L); return { L, raw: l.length, score: l.length ? l.reduce((t, a) => t + a.score, 0) / l.length : null }; });
    const level = { ...bandOf(score), per };
    return { ...b, lang, score, n: head.length, subs: subs.sort((x, y) => x.score - y.score), details: details.sort((x, y) => x.score - y.score), level };
  });
  // Dos notas:
  //  · global ("Mi nivel"): media de todo lo que has practicado (secciones del examen + vocabulario, pronunciación, gramática)
  //  · exam: solo las secciones del examen, para la equivalencia oficial (TOEFL / DALF)
  const examB = branches.filter((b) => b.exam);
  const withData = branches.filter((b) => b.score != null);
  const examData = examB.filter((b) => b.score != null);
  // En idiomas que empiezas: la pronunciación no puede subirte «Mi nivel» por encima de lo que sabes del idioma
  // (un hispanohablante pronuncia bien el italiano sin saber italiano) y la gramática pesa doble.
  const beg = isBeginner(lang);
  const rest = withData.filter((b) => b.id !== 'pron').map((b) => b.score);
  const val = (b) => (beg && b.id === 'pron' && rest.length ? Math.min(b.score, Math.max(...rest)) : b.score);
  const wt = (b) => (beg && b.id === 'gram' ? 2 : 1);
  const global = withData.length ? withData.reduce((t, b) => t + val(b) * wt(b), 0) / withData.reduce((t, b) => t + wt(b), 0) : null;
  const exam = examData.length ? examData.reduce((t, b) => t + b.score, 0) / examData.length : null;
  const g = bandOf(global);
  const ge = bandOf(exam);
  return { branches, global, exam, examLevel: ge.name, examEvaluated: examData.length, complete: examData.length === examB.length, evaluated: withData.length, examCount: examB.length, level: g.name, levelNum: g.num, next: g.next, n: mine.filter((a) => !a.detail).length };
}

function a2group(branch, name) {
  if (branch === 'pron' && name.startsWith('ph:')) return phonemeGroup(name.slice(3));
  if (branch === 'pron') return 'Entonación y ritmo';
  return null;
}

export function numToLevel(n) {
  return BANDS[Math.max(0, Math.min(n, 4))][0];
}

export const fmt = (x) => (x == null ? '—' : Math.round(x));

export function scoreColor(x) {
  if (x == null) return 'var(--mute)';
  if (x >= 93) return 'var(--g)';
  if (x >= 80) return 'var(--g2)';
  if (x >= 65) return 'var(--y)';
  return 'var(--r)';
}

// Diferencia de notas entre antes y después de una sesión
export function deltas(attempts, lang, since) {
  const before = tree(attempts, lang, since - 1);
  const after = tree(attempts, lang);
  return { before, after };
}

// Subramas más flojas para orientar la práctica
export function weakest(attempts, lang, branch, k = 3) {
  const t = tree(attempts, lang).branches.find((b) => b.id === branch);
  return t.subs.slice(0, k).map((s) => s.name);
}
export function weakPhonemes(attempts, lang, k = 4) {
  const t = tree(attempts, lang).branches.find((b) => b.id === 'pron');
  return t.details.filter((d) => d.name.startsWith('ph:') && d.n >= 2).slice(0, k).map((d) => d.name.slice(3));
}
