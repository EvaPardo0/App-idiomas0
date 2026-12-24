// Formato de examen por idioma: secciones, tareas, conversión a la escala oficial y banco de tareas.
import * as T from './content/toefl.js';
import * as D from './content/dalf.js';
import { IT_LISTEN, IT_READ, IT_WRITE, IT_FLU } from './content/it_vocab.js';
import { getState, update } from './store.js';

export const EXAMS = {
  en: {
    name: 'TOEFL iBT',
    sections: [
      { id: 'read', name: 'Reading', tasks: [['ctw', 'Complete the Words'], ['daily', 'Read in Daily Life'], ['acad', 'Read an Academic Passage']] },
      { id: 'list', name: 'Listening', tasks: [['choose', 'Listen and Choose a Response'], ['conv', 'Listen to a Conversation'], ['ann', 'Listen to an Announcement'], ['talk', 'Listen to an Academic Talk']] },
      { id: 'write', name: 'Writing', tasks: [['build', 'Build a Sentence'], ['email', 'Write an Email'], ['discuss', 'Academic Discussion']] },
      { id: 'speak', name: 'Speaking', tasks: [['repeat', 'Listen and Repeat'], ['interview', 'Take an Interview']] },
    ],
  },
  fr: {
    name: 'DALF C1',
    sections: [
      { id: 'list', name: 'Compréhension de l’oral', tasks: [['co_long', 'Document long (2 écoutes)'], ['co_court', 'Documents courts']] },
      { id: 'read', name: 'Compréhension des écrits', tasks: [['ce', 'Texte argumentatif']] },
      { id: 'write', name: 'Production écrite', tasks: [['synth', 'Synthèse de documents'], ['essai', 'Essai argumenté']] },
      { id: 'speak', name: 'Production orale', tasks: [['expose', 'Exposé + entretien']] },
    ],
  },
  it: {
    name: 'CILS',
    sections: [
      { id: 'list', name: 'Ascolto', tasks: [['it_ascolto', 'Ascolto']] },
      { id: 'read', name: 'Lettura', tasks: [['it_lettura', 'Lettura']] },
      { id: 'write', name: 'Scrittura', tasks: [['it_scrittura', 'Scrittura']] },
      { id: 'speak', name: 'Parlato', tasks: [['it_parlato', 'Parlato']] },
    ],
  },
  de: {
    name: 'Goethe C2',
    sections: [
      { id: 'list', name: 'Hören', tasks: [] },
      { id: 'read', name: 'Lesen', tasks: [] },
      { id: 'write', name: 'Schreiben', tasks: [] },
      { id: 'speak', name: 'Sprechen', tasks: [] },
    ],
  },
  zh: {
    name: 'HSK',
    sections: [
      { id: 'list', name: 'Comprensión auditiva', tasks: [] },
      { id: 'read', name: 'Lectura', tasks: [] },
      { id: 'write', name: 'Escritura', tasks: [] },
      { id: 'speak', name: 'Expresión oral', tasks: [] },
    ],
  },
  ar: {
    name: 'Secciones',
    sections: [
      { id: 'list', name: 'Comprensión oral', tasks: [] },
      { id: 'read', name: 'Comprensión escrita', tasks: [] },
      { id: 'write', name: 'Expresión escrita', tasks: [] },
      { id: 'speak', name: 'Expresión oral', tasks: [] },
    ],
  },
};
export const EXTRAS = [
  { id: 'vocab', name: 'Vocabulario' },
  { id: 'pron', name: 'Pronunciación' },
  { id: 'gram', name: 'Gramática' },
];
export const branchesFor = (lang) => [...EXAMS[lang].sections.map((s) => ({ id: s.id, name: s.name, exam: true })), ...(lang === 'ar' ? [{ id: 'alpha', name: 'Alfabeto' }] : []), ...EXTRAS];

// ---------- Escalas ----------
// TOEFL: bandas 1–6 (CEFR: 6 = C2, 5–5.5 = C1, 4–4.5 = B2, 3–3.5 = B1)
const BAND_PCT = [[6, 96], [5.5, 89], [5, 83], [4.5, 76], [4, 69], [3.5, 61], [3, 54], [2.5, 47], [2, 40], [1.5, 32], [1, 25]];
const BAND_MIN = [[6, 93], [5.5, 86], [5, 80], [4.5, 72], [4, 65], [3.5, 57], [3, 50], [2.5, 43], [2, 36], [1.5, 28], [1, 0]];
export const bandToPct = (b) => (BAND_PCT.find(([x]) => b >= x) || [1, 25])[1];
export const pctToBand = (p) => (p == null ? null : (BAND_MIN.find(([, m]) => Math.round(p) >= m) || [1])[0]);
// DALF C1: cada prueba /25; 12,5/25 de media (50/100) = C1 aprobado
export const dalfToPct = (s25) => (s25 >= 12.5 ? 80 + ((s25 - 12.5) / 12.5) * 13 : 40 + (s25 / 12.5) * 40);
export const pctToDalf = (p) => (p == null ? null : p >= 80 ? Math.min(25, 12.5 + ((p - 80) / 13) * 12.5) : Math.max(0, (12.5 * (p - 40)) / 40));

export function examEquivalent(lang, t) {
  const secs = t.branches.filter((b) => b.exam);
  if (lang !== 'en' && lang !== 'fr') return { label: null, per: secs.map((b) => [b.name, '—']) };
  if (lang === 'en') {
    const per = secs.map((b) => ({ name: b.name, v: pctToBand(b.score) }));
    const done = per.filter((x) => x.v != null);
    const overall = done.length ? Math.round((done.reduce((s, x) => s + x.v, 0) / done.length) * 2) / 2 : null;
    return { label: overall == null ? null : `≈ TOEFL ${overall.toFixed(1).replace('.0', '')}/6`, per: per.map((x) => [x.name, x.v == null ? '—' : x.v.toFixed(1).replace('.0', '') + '/6']) };
  }
  const per = secs.map((b) => ({ name: b.name, v: pctToDalf(b.score) }));
  const done = per.filter((x) => x.v != null);
  const total = done.length ? (done.reduce((s, x) => s + x.v, 0) / done.length) * 4 : null;
  const fail = done.some((x) => x.v < 5);
  return {
    label: total == null ? null : `≈ DALF C1 ${Math.round(total)}/100${total >= 50 && !fail ? ' · aprobado' : ''}`,
    per: per.map((x) => [x.name, x.v == null ? '—' : x.v.toFixed(1).replace('.', ',') + '/25' + (x.v < 5 ? ' ⚠' : '')]),
    warn: fail ? 'Una prueba por debajo de 5/25 es eliminatoria en el DALF.' : null,
  };
}

// ---------- Banco de tareas ----------
const qs = (list) => list.map(([q, opts, a]) => ({ q, opts, a }));
function seed(lang) {
  if (lang === 'en') {
    return {
      ctw: T.CTW.map(([lvl, text], i) => ({ id: 'ctw' + i, lvl, text })),
      daily: T.DAILY.map(([lvl, kind, text, q], i) => ({ id: 'daily' + i, lvl, kind, text, qs: qs(q) })),
      acad: T.ACAD.map(([lvl, title, text, q], i) => ({ id: 'acad' + i, lvl, title, text, qs: qs(q) })),
      choose: T.CHOOSE.map(([lvl, prompt, opts, a], i) => ({ id: 'choose' + i, lvl, prompt, opts, a })),
      conv: T.LISTEN.filter((x) => x[1] === 'conv').map(([lvl, , text, q], i) => ({ id: 'conv' + i, lvl, text, dialog: true, qs: qs(q), plays: 1 })),
      ann: T.LISTEN.filter((x) => x[1] === 'ann').map(([lvl, , text, q], i) => ({ id: 'ann' + i, lvl, text, qs: qs(q), plays: 1 })),
      talk: T.LISTEN.filter((x) => x[1] === 'talk').map(([lvl, , text, q], i) => ({ id: 'talk' + i, lvl, text, qs: qs(q), plays: 1 })),
      build: T.BUILD.map(([lvl, prompt, chunks, alts], i) => ({ id: 'build' + i, lvl, prompt, chunks, alts })),
      email: T.EMAIL.map(([lvl, situation, goals], i) => ({ id: 'email' + i, lvl, situation, goals, minutes: 7 })),
      discuss: T.DISCUSS.map(([lvl, context, question, posts], i) => ({ id: 'disc' + i, lvl, context, question, posts, minutes: 10 })),
      repeat: T.REPEAT.map(([lvl, title, sentences], i) => ({ id: 'rep' + i, lvl, title, sentences })),
      interview: T.INTERVIEW.map(([lvl, title, questions], i) => ({ id: 'int' + i, lvl, title, questions })),
    };
  }
  if (lang === 'it') {
    return {
      it_ascolto: IT_LISTEN.map(([lvl, dialog, title, text, q], i) => ({ id: 'ita' + i, lvl, title, text, dialog, qs: qs(q), plays: 2 })),
      it_lettura: IT_READ.map(([lvl, title, text, q], i) => ({ id: 'itl' + i, lvl, title, text, qs: qs(q) })),
      it_scrittura: IT_WRITE.map(([lvl, type, prompt, min, max], i) => ({ id: 'its' + i, lvl, type, prompt, min, max })),
      it_parlato: IT_FLU.map(([lvl, q], i) => ({ id: 'itp' + i, lvl, q })),
    };
  }
  if (lang !== 'fr') return {};
  return {
    co_long: D.CO.filter((x) => x[1] === 'long').map(([lvl, , title, text, q], i) => ({ id: 'col' + i, lvl, title, text, dialog: text.startsWith('—'), qs: qs(q), plays: 2 })),
    co_court: D.CO.filter((x) => x[1] === 'court').map(([lvl, , title, text, q], i) => ({ id: 'coc' + i, lvl, title, text, qs: qs(q), plays: 1 })),
    ce: D.CE.map(([lvl, title, text, q], i) => ({ id: 'ce' + i, lvl, title, text, qs: qs(q) })),
    synth: D.PE.map(([lvl, theme, docs], i) => ({ id: 'syn' + i, lvl, theme, docs, part: 'synth', min: 220, max: 240 })),
    essai: D.PE.map(([lvl, theme, docs, prompt], i) => ({ id: 'ess' + i, lvl, theme, docs, prompt, part: 'essai', min: 250, max: 400 })),
    expose: D.PO.map(([lvl, theme, docs, question], i) => ({ id: 'po' + i, lvl, theme, docs, question })),
  };
}

const KIND = { ctw: 'ctw', daily: 'read', acad: 'read', ce: 'read', choose: 'choose', conv: 'listen', ann: 'listen', talk: 'listen', co_long: 'listen', co_court: 'listen', build: 'build', email: 'twrite', discuss: 'twrite', repeat: 'repeat', interview: 'interview', synth: 'dwrite', essai: 'dwrite', expose: 'expose', it_ascolto: 'listen', it_lettura: 'read', it_scrittura: 'gwrite', it_parlato: 'gspeak' };
export const kindOf = (task) => KIND[task];
export const sectionOf = (lang, task) => EXAMS[lang].sections.find((s) => s.tasks.some(([t]) => t === task)).id;

export function taskItems(lang, task) {
  const base = seed(lang)[task] || [];
  const gen = ((getState().gen || {})[lang] || {})[task] || [];
  return [...base, ...gen].map((x) => ({ ...x, id: lang + '-' + x.id, task, section: sectionOf(lang, task) }));
}
export function saveGenerated(lang, task, item) {
  update((s) => {
    const g = { ...(s.gen || {}) };
    g[lang] = { ...(g[lang] || {}) };
    g[lang][task] = [...(g[lang][task] || []), item].slice(-60);
    return { gen: g };
  });
}

// Cuántas unidades forman un ejercicio corto de cada tarea
export const SHORT = { ctw: 1, daily: 2, acad: 1, choose: 5, conv: 2, ann: 2, talk: 1, build: 5, email: 1, discuss: 1, repeat: 1, interview: 1, co_long: 1, co_court: 2, ce: 1, synth: 1, essai: 1, expose: 1, it_ascolto: 1, it_lettura: 1, it_scrittura: 1, it_parlato: 1 };

// Complete the Words: primera frase intacta; luego se borra la 2.ª mitad de cada 2.ª palabra (10 huecos)
export function makeCtw(text) {
  const firstEnd = text.search(/[.!?]\s/) + 1 || text.length;
  const head = text.slice(0, firstEnd);
  const rest = text.slice(firstEnd);
  const parts = rest.split(/(\s+)/);
  let wordIdx = 0, blanks = 0;
  const out = [];
  for (const p of parts) {
    const m = p.match(/^([A-Za-zÀ-ÿ’']+)([^A-Za-zÀ-ÿ’']*)$/);
    if (!m || /^\s+$/.test(p)) { out.push({ t: p }); continue; }
    wordIdx++;
    const w = m[1];
    if (wordIdx % 2 === 0 && w.length >= 2 && blanks < 10) {
      const keep = Math.ceil(w.length / 2);
      out.push({ keep: w.slice(0, keep), miss: w.slice(keep), tail: m[2] });
      blanks++;
    } else out.push({ t: p });
  }
  return { head, parts: out };
}
