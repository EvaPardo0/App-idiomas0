// Ejercicios del alfabeto árabe: oír la letra, reconocerla, sus formas, vocales y leer palabras.
import { LETTER_GROUPS, LETTERS, formsOf, HARAKAT, WORDS } from './content/ar.js';
import { shuffle, pick } from './util.js';

export const ALPHA_MODULES = [...LETTER_GROUPS.map(([g]) => g), 'Formas en la palabra', 'Vocales y signos', 'Leer palabras'];
const say = (l) => (l.c === 'ا' ? 'آ' : l.c + '\u064E'); // la letra con «a» para oírla
const opts = (right, pool, key, n = 4) => shuffle([right, ...shuffle(pool.filter((x) => x[key] !== right[key])).slice(0, n - 1)]);
let k = 0;
const id = (m) => 'alpha-' + m + '-' + k++;

export function alphaItems(module, n = 10) {
  const out = [];
  const g = LETTER_GROUPS.find(([name]) => name === module);
  if (g) {
    const list = LETTERS.filter((l) => l.group === module);
    const prev = LETTERS.slice(0, LETTERS.indexOf(list[list.length - 1]) + 1); // letras ya vistas (para las opciones)
    for (const l of list) {
      out.push({ id: id('h'), mode: 'learn', module, l, audio: say(l) });
      out.push({ id: id('h'), mode: 'hear', module, audio: say(l), prompt: '¿Qué letra oyes?', big: null, opts: opts(l, prev.length >= 4 ? prev : LETTERS, 'c').map((x) => ({ label: x.c, ok: x.c === l.c, ar: true })), answer: `${l.c} · ${l.name} (${l.tr})` });
      out.push({ id: id('n'), mode: 'name', module, big: l.c, audio: say(l), prompt: '¿Cómo suena esta letra?', opts: opts(l, prev.length >= 4 ? prev : LETTERS, 'tr').map((x) => ({ label: x.tr + ' · ' + x.name, ok: x.c === l.c })), answer: `${l.name} (${l.tr}) — ${l.how}` });
    }
    const learn = out.filter((x) => x.mode === 'learn');
    return [...learn, ...shuffle(out.filter((x) => x.mode !== 'learn'))];
  }
  if (module === 'Formas en la palabra') {
    for (const l of pick(LETTERS.filter((x) => !x.nj), n)) {
      const f = formsOf(l);
      const pos = pick(['inicial', 'media', 'final'], 1)[0];
      out.push({ id: id('f'), mode: 'form', module, big: f[pos], prompt: `Esta es «${l.name}». ¿En qué posición está escrita?`, opts: ['aislada', 'inicial', 'media', 'final'].map((p) => ({ label: p, ok: p === pos })), answer: `Aislada ${f.aislada} · inicial ${f.inicial} · media ${f.media} · final ${f.final}` });
    }
    return out;
  }
  if (module === 'Vocales y signos') {
    for (const h of HARAKAT) out.push({ id: id('v'), mode: 'learn-h', module, h, audio: h[0] });
    for (const h of shuffle(HARAKAT)) {
      out.push({ id: id('v'), mode: 'name', module, big: h[0], audio: h[0], prompt: '¿Cómo se lee?', opts: opts(h, HARAKAT, 2).map((x) => ({ label: x[2], ok: x[2] === h[2] })), answer: `${h[1]}: ${h[3]}` });
    }
    return [...out.filter((x) => x.mode === 'learn-h'), ...out.filter((x) => x.mode !== 'learn-h').slice(0, n)];
  }
  if (module === 'Leer palabras') {
    for (const w of pick(WORDS, n)) out.push({ id: id('r'), mode: 'read', module, big: w[0], audio: w[0], prompt: '¿Cómo se lee esta palabra?', opts: opts(w, WORDS, 1).map((x) => ({ label: x[1], ok: x[1] === w[1] })), answer: `${w[1]} — ${w[2]}` });
    return out;
  }
  return out;
}
