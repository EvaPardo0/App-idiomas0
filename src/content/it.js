// Contenido base de italiano (desde cero hasta B2). Etiquetado por nivel y tema.
import { IT_VOCAB, IT_PRON, IT_LISTEN, IT_FLU } from './it_vocab.js';
import { IT_GRAMMAR, IT_THEORY, IT_PHONEMES } from './it_grammar.js';
export { IT_THEORY as THEORY, IT_PHONEMES as PHONEMES };
export const POINT_MAP = {};

const V = [];
const seen = new Set();
for (const [lvl, cats] of Object.entries(IT_VOCAB))
  for (const [topic, list] of Object.entries(cats))
    for (const [t, pos, def, es, ex] of list) {
      if (seen.has(t.toLowerCase())) continue;
      seen.add(t.toLowerCase());
      V.push({ t, pos, def, es, ex, lvl, topic });
    }
const G = [];
for (const [point, list] of Object.entries(IT_GRAMMAR))
  for (const [lvl, type, q, opts, a, exp] of list) G.push(type === 'mc' ? { lvl, point, type, q, opts, a, exp } : { lvl, point, type, q, a: opts, exp: a });

export default {
  vocab: V.map((v, i) => ({ id: 'it-v' + i, ...v })),
  grammar: G.map((g, i) => ({ id: 'it-g' + i, ...g })),
  pron: IT_PRON.map(([lvl, text, focus], i) => ({ id: 'it-p' + i, lvl, text, focus })),
  fluency: IT_FLU.map(([lvl, q], i) => ({ id: 'it-f' + i, lvl, q })),
  listening: IT_LISTEN.map(([lvl, dialog, title, text, q], i) => ({ id: 'it-l' + i, lvl, rate: lvl.startsWith('A') ? 0.85 : 0.95, title, text: dialog ? text.replace(/^[AB]: /gm, '') : text, qs: q.map(([qq, opts, a]) => ({ q: qq, opts, a })) })),
};
