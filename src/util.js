import EN, { PHONEMES as PH_EN, THEORY as TH_EN, POINT_MAP as PM_EN } from './content/en.js';
import FR, { PHONEMES as PH_FR, THEORY as TH_FR, POINT_MAP as PM_FR } from './content/fr.js';
import IT, { PHONEMES as PH_IT, THEORY as TH_IT, POINT_MAP as PM_IT } from './content/it.js';
import AR, { PHONEMES as PH_AR, THEORY as TH_AR } from './content/ar.js';
import { IT_CONV, IT_WRITE, IT_PAIRS } from './content/it_vocab.js';
import { PAIRS as PAIRS_RAW } from './content/pairs.js';
import { CONV as CONV_RAW, WRITE as WRITE_RAW, FUNC as FUNC_RAW } from './content/speaking.js';
export const CONV = Object.fromEntries(Object.entries({ ...CONV_RAW, it: IT_CONV }).map(([l, list]) => [l, list.map(([lvl, title, role, goal, opener], i) => ({ id: l + '-conv' + i, lvl, title, role, goal, opener }))]));
export const WRITE = Object.fromEntries(Object.entries({ ...WRITE_RAW, it: IT_WRITE }).map(([l, list]) => [l, list.map(([lvl, type, task, min, max], i) => ({ id: l + '-w' + i, lvl, type, task, min, max }))]));
const FUNC = Object.fromEntries(Object.entries(FUNC_RAW).map(([l, list]) => [l, list.map(([t, fn, use, es, ex, lvl], i) => ({ id: l + '-fn' + i, t, pos: fn, def: use, es, ex, lvl, topic: 'Frases para reuniones' }))]));
export const PAIRS = Object.fromEntries(Object.entries({ ...PAIRS_RAW, it: IT_PAIRS, ar: [], de: [] }).map(([l, list]) => [l, list.map(([a, b, lvl, pairs, tip], i) => ({ id: l + '-pair' + i, a, b, lvl, pairs, tip }))]));
export const THEORY = { en: TH_EN, fr: TH_FR, it: TH_IT, ar: TH_AR };
export const POINT_MAP = { en: PM_EN, fr: PM_FR, it: PM_IT, ar: {} };
import { getState } from './store.js';

const BASE = { en: EN, fr: FR, it: IT, ar: AR };
export const PHONEMES = { en: PH_EN, fr: PH_FR, it: PH_IT, ar: PH_AR };
export const LANG_NAME = { en: 'Inglés', fr: 'Francés', it: 'Italiano', de: 'Alemán', ar: 'Árabe', zh: 'Chino' };
export const LANGS = ['en', 'fr', 'it', 'de', 'ar', 'zh'];
export const READY = ['en', 'fr', 'it', 'ar'];

export function content(lang) {
  const c = BASE[lang];
  const custom = getState().custom[lang] || [];
  return { ...c, vocab: [...c.vocab, ...(FUNC[lang] || []), ...custom] };
}

export function norm(s) {
  return (s || '')
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/[.,;:!?¿¡"«»()…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
const stripLead = (s) => s.replace(/^(to |a |an |the |un |une |le |la |les |l'|se |s')/, '').replace(/\s*\(.*?\)\s*/g, ' ').trim();

export function lev(a, b) {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

// Nota de una respuesta escrita frente a varias soluciones (100 exacta, 70 errata leve, 0 si no)
export function matchScore(answer, accepted) {
  const a = norm(answer);
  if (!a) return 0;
  let best = 0;
  for (const raw of [].concat(accepted)) {
    for (const alt of raw.split('|')) {
      const t = norm(alt);
      // un espacio de más o de menos (l' ho / l'ho, del l' / dell') no es un error de gramática
      const ns = (x) => stripLead(x).replace(/[\s']/g, '');
      if (a === t || stripLead(a) === stripLead(t) || ns(a) === ns(t)) return 100;
      const dist = lev(stripLead(a), stripLead(t));
      const len = stripLead(t).length;
      if (dist <= 1 && len >= 5) best = Math.max(best, 75);
      else if (dist <= 2 && len >= 9) best = Math.max(best, 60);
    }
  }
  return best;
}

// Precisión de un dictado por palabras
export function dictationScore(answer, ref) {
  const a = norm(answer).split(' ').filter(Boolean);
  const r = norm(ref).split(' ').filter(Boolean);
  if (!a.length) return { score: 0, marks: r.map((w) => ({ w, ok: false })) };
  // alineación por distancia de edición a nivel de palabra
  const m = r.length, n = a.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (r[i - 1] === a[j - 1] ? 0 : 1));
  // reconstruir qué palabras de la referencia acertaste
  const marks = [];
  let i = m, j = n;
  while (i > 0) {
    if (j > 0 && d[i][j] === d[i - 1][j - 1] + (r[i - 1] === a[j - 1] ? 0 : 1)) {
      marks.unshift({ w: r[i - 1], ok: r[i - 1] === a[j - 1], got: a[j - 1] });
      i--; j--;
    } else if (d[i][j] === d[i - 1][j] + 1) {
      marks.unshift({ w: r[i - 1], ok: false });
      i--;
    } else j--;
  }
  const score = Math.max(0, 100 * (1 - d[m][n] / m));
  return { score, marks };
}

export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const pick = (arr, k) => shuffle(arr).slice(0, k);
export const today = () => new Date().toISOString().slice(0, 10);

export const FILLERS = {
  en: ['um', 'uh', 'erm', 'er', 'like', 'you know', 'i mean', 'basically', 'kind of', 'sort of', 'actually', 'so yeah'],
  fr: ['euh', 'ben', 'bah', 'du coup', 'en fait', 'genre', 'voilà', 'quoi', 'tu vois', 'bref', 'enfin'],
};
