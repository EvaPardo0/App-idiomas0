// Construye la sesión diaria y el diagnóstico a partir de tus notas.
import { getState } from './store.js';
import { content, pick, shuffle, PAIRS, CONV, WRITE } from './util.js';
import { tree, LEVELS, weakPhonemes } from './scoring.js';
import { isDue, isNew } from './srs.js';

const lvIdx = (l) => LEVELS.indexOf(l);

// Niveles en los que practicar: el siguiente que te falta y el actual (para consolidar)
function targetLevels(branch) {
  const n = branch.level.num; // 0..4
  const next = LEVELS[Math.min(n, 3)];
  const cur = LEVELS[Math.max(0, n - 1)];
  return n >= 4 ? ['C2'] : [next, cur, ...(n < 2 ? ['C1'] : [])];
}

export function dictItems(lang) {
  const c = content(lang);
  return [
    ...c.pron.map((p) => ({ id: p.id + '-d', text: p.text, lvl: p.lvl })),
    ...c.vocab.filter((v) => v.lvl !== 'B1').map((v) => ({ id: v.id + '-d', text: v.ex, lvl: v.lvl })),
  ];
}

export function buildSession(lang, minutes = 20) {
  const st = getState();
  const c = content(lang);
  const t = tree(st.attempts, lang);
  const br = Object.fromEntries(t.branches.map((b) => [b.id, b]));
  const k = minutes / 20;
  const recent = new Set(st.attempts.filter((a) => a.lang === lang && Date.now() - a.ts < 3 * 86400000 && a.score >= 80).map((a) => a.ref));

  // Vocabulario: primero lo que toca repasar; luego nuevo de los temas y niveles más flojos
  const nV = Math.round(12 * k);
  const due = shuffle(c.vocab.filter((v) => isDue(v.id))).slice(0, nV);
  const lv = targetLevels(br.vocab);
  const weakTopics = br.vocab.subs.slice(0, 3).map((s) => s.name);
  const fresh = shuffle(c.vocab.filter((v) => isNew(v.id) && lv.includes(v.lvl))).sort((a, b) => (weakTopics.includes(b.topic) ? 1 : 0) - (weakTopics.includes(a.topic) ? 1 : 0));
  const vocab = [...due, ...fresh].slice(0, nV);

  // Gramática: puntos más flojos y nivel objetivo, sin repetir lo acertado hace poco
  const nG = Math.round(5 * k);
  const gl = targetLevels(br.gram);
  const weakPts = br.gram.subs.filter((s) => s.score < 85).map((s) => s.name);
  const gpool = c.grammar.filter((g) => !recent.has(g.id));
  const gram = [
    ...shuffle(gpool.filter((g) => weakPts.includes(g.point))).slice(0, Math.ceil(nG / 2)),
    ...shuffle(gpool.filter((g) => gl.includes(g.lvl))),
    ...shuffle(gpool),
  ].filter((g, i, a) => a.findIndex((x) => x.id === g.id) === i).slice(0, nG);

  // Pronunciación: frases con tus fonemas débiles
  const nP = Math.round(3 * k);
  const weakPh = weakPhonemes(st.attempts, lang);
  const pl = targetLevels(br.pron);
  const pron = [
    ...shuffle(c.pron.filter((p) => p.focus.some((f) => weakPh.includes(f)))),
    ...shuffle(c.pron.filter((p) => pl.includes(p.lvl))),
    ...shuffle(c.pron),
  ].filter((g, i, a) => a.findIndex((x) => x.id === g.id) === i).filter((p) => !recent.has(p.id)).slice(0, nP);

  // Comprensión: alterna texto con preguntas y dictados
  const ll = targetLevels(br.list);
  const day = Math.floor(Date.now() / 86400000);
  const listen = day % 2 === 0
    ? { kind: 'list', items: pick(c.listening.filter((l) => ll.includes(l.lvl)).length ? c.listening.filter((l) => ll.includes(l.lvl)) : c.listening, 1) }
    : { kind: 'dict', items: pick(dictItems(lang).filter((d) => ll.includes(d.lvl)), Math.round(3 * k)) };

  // Tus errores pendientes (nuevos o que toca repasar)
  const errs = errorCards(lang, Math.round(3 * k));

  const fl = targetLevels(br.flu);
  const flu = pick(c.fluency.filter((f) => fl.includes(f.lvl)).length ? c.fluency.filter((f) => fl.includes(f.lvl)) : c.fluency, 1);

  // Un par mínimo con tus fonemas débiles (o uno al azar)
  const pairPool = PAIRS[lang].filter((p) => weakPh.includes(p.a) || weakPh.includes(p.b));
  const pair = pick(pairPool.length ? pairPool : PAIRS[lang], 1);

  return [
    { kind: 'vocab', title: 'Vocabulario', items: vocab, pool: c.vocab },
    { kind: 'gram', title: 'Gramática', items: gram },
    { kind: 'pair', title: 'Pares mínimos', items: pair },
    { kind: 'pron', title: 'Pronunciación', items: pron },
    { kind: listen.kind, title: 'Comprensión auditiva', items: listen.items },
    { kind: 'err', title: 'Tus errores', items: errs },
    day % 2 === 1 && CONV[lang].length
      ? { kind: 'conv', title: 'Conversación', items: pick(CONV[lang].filter((x) => fl.includes(x.lvl)).length ? CONV[lang].filter((x) => fl.includes(x.lvl)) : CONV[lang], 1) }
      : { kind: 'flu', title: 'Fluidez', items: flu },
  ].filter((b) => b.items.length);
}

export function buildDiagnostic(lang) {
  const c = content(lang);
  const per = (list, n) => LEVELS.flatMap((L) => pick(list.filter((x) => x.lvl === L), n));
  return [
    { kind: 'vocab', title: 'Diagnóstico · Vocabulario', items: shuffle(per(c.vocab, 5)).sort((a, b) => lvIdx(a.lvl) - lvIdx(b.lvl)), pool: c.vocab },
    { kind: 'gram', title: 'Diagnóstico · Gramática', items: per(c.grammar, 3) },
    { kind: 'list', title: 'Diagnóstico · Comprensión', items: ['B2', 'C1', 'C2'].map((L) => pick(c.listening.filter((x) => x.lvl === L), 1)[0]).filter(Boolean) },
    { kind: 'dict', title: 'Diagnóstico · Dictado', items: ['B2', 'C1', 'C2'].map((L) => pick(dictItems(lang).filter((x) => x.lvl === L), 1)[0]) },
    { kind: 'pron', title: 'Diagnóstico · Pronunciación', items: per(c.pron, 1) },
    { kind: 'flu', title: 'Diagnóstico · Fluidez', items: pick(c.fluency.filter((f) => f.lvl === 'C1'), 1) },
    { kind: 'write', title: 'Diagnóstico · Escritura (opcional)', items: pick(WRITE[lang].filter((w) => w.lvl === 'C1'), 1) },
  ];
}

export function errorCards(lang, n = 10) {
  const st = getState();
  const list = st.errors.filter((e) => e.lang === lang && e.card && e.id);
  const due = list.filter((e) => !st.srs[e.id] || st.srs[e.id].due <= Date.now());
  return due.sort((a, b) => (st.srs[a.id] ? 1 : 0) - (st.srs[b.id] ? 1 : 0)).slice(0, n);
}

// Simulacro de examen con el formato del C2 (Cambridge) o del DALF
export function buildMock(lang) {
  const c = content(lang);
  const top = ['C1', 'C2'];
  const kwt = c.grammar.filter((g) => g.point === (lang === 'en' ? 'Transformaciones (C2)' : 'Reformulation (C2)'));
  return {
    minutes: 75,
    blocks: [
      { kind: 'gram', title: lang === 'en' ? 'Use of English · gramática' : 'Structures de la langue', items: pick(c.grammar.filter((g) => top.includes(g.lvl) && g.type === 'mc'), 8) },
      { kind: 'gram', title: lang === 'en' ? 'Use of English · transformaciones' : 'Reformulation', items: pick(kwt, 5) },
      { kind: 'vocab', title: 'Léxico', items: pick(c.vocab.filter((v) => v.lvl === 'C2'), 10), pool: c.vocab },
      { kind: 'list', title: lang === 'en' ? 'Listening' : 'Compréhension orale', items: pick(c.listening.filter((l) => top.includes(l.lvl)), 2) },
      { kind: 'write', title: lang === 'en' ? 'Writing' : 'Production écrite', items: pick(WRITE[lang].filter((w) => w.lvl === 'C2'), 1) },
      { kind: 'flu', title: lang === 'en' ? 'Speaking' : 'Production orale', items: pick(c.fluency.filter((f) => f.lvl === 'C2'), 1) },
    ],
  };
}
