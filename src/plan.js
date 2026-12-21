// Construye la sesión diaria y el diagnóstico a partir de tus notas.
import { getState } from './store.js';
import { content, pick, shuffle, PAIRS, CONV, WRITE } from './util.js';
import { tree, LEVELS, weakPhonemes } from './scoring.js';
import { isDue, isNew } from './srs.js';
import { EXAMS, taskItems, SHORT } from './exams.js';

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

// Elige unidades de una tarea de examen: primero las no hechas recientemente y del nivel objetivo
export function pickTask(lang, task, n, levels) {
  const st = getState();
  const done = new Set(st.attempts.filter((a) => a.lang === lang && Date.now() - a.ts < 14 * 86400000).map((a) => String(a.ref).replace(/-\d+$/, '')));
  const all = taskItems(lang, task);
  const fresh = all.filter((x) => !done.has(x.id));
  const pref = (l) => l.filter((x) => !levels || levels.includes(x.lvl));
  return [...shuffle(pref(fresh)), ...shuffle(fresh), ...shuffle(all)].filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i).slice(0, n);
}
const examBlock = (lang, task, title, levels, n) => ({ kind: 'exam', title, items: pickTask(lang, task, n || SHORT[task], levels) });

export function buildSession(lang, minutes = 20) {
  const st = getState();
  const c = content(lang);
  const t = tree(st.attempts, lang);
  const br = Object.fromEntries(t.branches.map((b) => [b.id, b]));
  const k = minutes / 20;
  const day = Math.floor(Date.now() / 86400000);
  const ex = EXAMS[lang];

  // Vocabulario: lo que toca repasar y nuevo de los temas y niveles más flojos
  const nV = Math.round(8 * k);
  const due = shuffle(c.vocab.filter((v) => isDue(v.id))).slice(0, nV);
  const lv = targetLevels(br.vocab);
  const fresh = shuffle(c.vocab.filter((v) => isNew(v.id) && lv.includes(v.lvl)));
  const vocab = [...due, ...fresh].slice(0, nV);

  // Examen: la sección más floja recibe más práctica; rota tareas cada día
  const secs = ex.sections.map((s) => ({ ...s, b: br[s.id] })).sort((a, b) => (a.b.score ?? 0) - (b.b.score ?? 0));
  const weakest = secs[0];
  const blocks = [{ kind: 'vocab', title: 'Vocabulario', items: vocab, pool: c.vocab }];
  const receptive = ex.sections.filter((s) => s.id === 'read' || s.id === 'list');
  for (const s of receptive) {
    const tasks = s.tasks.map(([tk]) => tk);
    const tk = tasks[(day + (s.id === weakest.id ? 1 : 0)) % tasks.length];
    blocks.push(examBlock(lang, tk, `${s.name} · ${s.tasks.find(([x]) => x === tk)[1]}`, targetLevels(br[s.id])));
  }
  // Producción: un día escritura, otro día expresión oral (la más floja tiene prioridad)
  const prodSec = weakest.id === 'write' || weakest.id === 'speak' ? ex.sections.find((s) => s.id === weakest.id) : ex.sections.find((s) => s.id === (day % 2 ? 'speak' : 'write'));
  const pTasks = prodSec.tasks.map(([tk]) => tk);
  if (lang === 'en' && prodSec.id === 'write') blocks.push(examBlock(lang, 'build', 'Writing · Build a Sentence', targetLevels(br.write)));
  const ptk = pTasks.filter((x) => x !== 'build')[day % pTasks.filter((x) => x !== 'build').length];
  blocks.push(examBlock(lang, ptk, `${prodSec.name} · ${prodSec.tasks.find(([x]) => x === ptk)[1]}`, targetLevels(br[prodSec.id])));

  // Pronunciación: un par mínimo con tus fonemas débiles
  const weakPh = weakPhonemes(st.attempts, lang);
  const pairPool = PAIRS[lang].filter((p) => weakPh.includes(p.a) || weakPh.includes(p.b));
  blocks.push({ kind: 'pair', title: 'Pronunciación · pares mínimos', items: pick(pairPool.length ? pairPool : PAIRS[lang], 1) });
  blocks.push({ kind: 'err', title: 'Tus errores', items: errorCards(lang, Math.round(3 * k)) });
  return blocks.filter((b) => b.items.length);
}

export function buildDiagnostic(lang) {
  const c = content(lang);
  const per = (list, n) => LEVELS.flatMap((L) => pick(list.filter((x) => x.lvl === L), n));
  const mix = (task, n) => { const all = taskItems(lang, task); return LEVELS.flatMap((L) => pick(all.filter((x) => x.lvl === L), 1)).slice(0, n); };
  const ex = EXAMS[lang];
  const blocks = [{ kind: 'vocab', title: 'Diagnóstico · Vocabulario', items: shuffle(per(c.vocab, 3)).sort((a, b) => lvIdx(a.lvl) - lvIdx(b.lvl)), pool: c.vocab }];
  if (lang === 'en') {
    blocks.push(
      { kind: 'exam', title: 'Reading · Complete the Words', items: mix('ctw', 3) },
      { kind: 'exam', title: 'Reading · Read in Daily Life', items: mix('daily', 2) },
      { kind: 'exam', title: 'Reading · Academic Passage', items: mix('acad', 1) },
      { kind: 'exam', title: 'Listening · Choose a Response', items: mix('choose', 4) },
      { kind: 'exam', title: 'Listening · Conversation', items: mix('conv', 1) },
      { kind: 'exam', title: 'Listening · Academic Talk', items: mix('talk', 1) },
      { kind: 'exam', title: 'Writing · Build a Sentence', items: mix('build', 4) },
      { kind: 'exam', title: 'Writing · Academic Discussion', items: pick(taskItems(lang, 'discuss').filter((x) => x.lvl === 'C1'), 1) },
      { kind: 'exam', title: 'Speaking · Listen and Repeat', items: pick(taskItems(lang, 'repeat'), 1) },
      { kind: 'exam', title: 'Speaking · Interview', items: pick(taskItems(lang, 'interview').filter((x) => x.lvl === 'C1'), 1) },
    );
  } else {
    blocks.push(
      { kind: 'exam', title: 'Compréhension de l’oral · documents courts', items: pick(taskItems(lang, 'co_court'), 2) },
      { kind: 'exam', title: 'Compréhension de l’oral · document long', items: pick(taskItems(lang, 'co_long'), 1) },
      { kind: 'exam', title: 'Compréhension des écrits', items: pick(taskItems(lang, 'ce'), 1) },
      { kind: 'exam', title: 'Production écrite · essai', items: pick(taskItems(lang, 'essai'), 1) },
      { kind: 'exam', title: 'Production orale (opcional)', items: pick(taskItems(lang, 'expose'), 1) },
    );
  }
  blocks.push({ kind: 'pron', title: 'Diagnóstico · Pronunciación', items: per(c.pron, 1) });
  return blocks.filter((b) => b.items.length);
}

export function errorCards(lang, n = 10) {
  const st = getState();
  const list = st.errors.filter((e) => e.lang === lang && e.card && e.id);
  const due = list.filter((e) => !st.srs[e.id] || st.srs[e.id].due <= Date.now());
  return due.sort((a, b) => (st.srs[a.id] ? 1 : 0) - (st.srs[b.id] ? 1 : 0)).slice(0, n);
}

// Simulacro completo con la estructura del examen real
export function buildMock(lang) {
  const all = (task, n) => pickTask(lang, task, n, ['C1', 'C2']);
  if (lang === 'en') {
    return {
      minutes: 95,
      blocks: [
        { kind: 'exam', title: 'Reading · Complete the Words', items: all('ctw', 2) },
        { kind: 'exam', title: 'Reading · Read in Daily Life', items: all('daily', 3) },
        { kind: 'exam', title: 'Reading · Academic Passage', items: all('acad', 2) },
        { kind: 'exam', title: 'Listening · Choose a Response', items: all('choose', 8) },
        { kind: 'exam', title: 'Listening · Conversation', items: all('conv', 2) },
        { kind: 'exam', title: 'Listening · Announcement', items: all('ann', 2) },
        { kind: 'exam', title: 'Listening · Academic Talk', items: all('talk', 2) },
        { kind: 'exam', title: 'Writing · Build a Sentence', items: all('build', 10) },
        { kind: 'exam', title: 'Writing · Email', items: all('email', 1) },
        { kind: 'exam', title: 'Writing · Academic Discussion', items: all('discuss', 1) },
        { kind: 'exam', title: 'Speaking · Listen and Repeat', items: all('repeat', 1) },
        { kind: 'exam', title: 'Speaking · Interview', items: all('interview', 1) },
      ].filter((b) => b.items.length),
    };
  }
  return {
    minutes: 240,
    blocks: [
      { kind: 'exam', title: 'Compréhension de l’oral · document long', items: all('co_long', 1) },
      { kind: 'exam', title: 'Compréhension de l’oral · documents courts', items: all('co_court', 3) },
      { kind: 'exam', title: 'Compréhension des écrits', items: all('ce', 1) },
      { kind: 'exam', title: 'Production écrite · synthèse', items: all('synth', 1) },
      { kind: 'exam', title: 'Production écrite · essai', items: all('essai', 1) },
      { kind: 'exam', title: 'Production orale', items: all('expose', 1) },
    ].filter((b) => b.items.length),
  };
}
