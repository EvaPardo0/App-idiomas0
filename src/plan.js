// Construye la sesión diaria y el diagnóstico a partir de tus notas.
import { getState } from './store.js';
import { content, pick, shuffle, PAIRS, CONV, WRITE } from './util.js';
import { ALPHA_MODULES, alphaItems } from './alpha.js';
import { tree, LEVELS, ALL_LEVELS, levelsFor, weakPhonemes } from './scoring.js';
import { isDue, isNew } from './srs.js';
import { EXAMS, taskItems, SHORT } from './exams.js';

const lvIdx = (l) => ALL_LEVELS.indexOf(l);

// Niveles en los que practicar: el tuyo y el siguiente (los ejercicios suben contigo)
export function targetLevels(branch) {
  const Ls = levelsFor(branch.lang);
  if (branch.score == null) return isBeg(branch.lang) ? [Ls[0], Ls[1]] : ['B2', 'C1'];
  let i = Ls.indexOf(branch.level.name);
  if (i < 0) i = ALL_LEVELS.indexOf(branch.level.name) < ALL_LEVELS.indexOf(Ls[0]) ? 0 : Ls.length - 1;
  return [Ls[Math.min(i + 1, Ls.length - 1)], Ls[i]];
}
const isBeg = (lang) => levelsFor(lang)[0] === 'A1';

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

// Sesión diaria pensada para ratos del día a día: vocabulario, pronunciación, hablar y leer/escuchar en corto.
// Las tareas largas de examen (redacción, entrevista, exposé) solo entran una vez por semana como bloque opcional.
export function buildSession(lang, minutes = 20) {
  if (lang === 'ar') return arabicSession(minutes);
  const st = getState();
  const c = content(lang);
  const t = tree(st.attempts, lang);
  const br = Object.fromEntries(t.branches.map((b) => [b.id, b]));
  const quick = minutes <= 7;
  const day = Math.floor(Date.now() / 86400000);
  const weekday = new Date().getDay(); // 6 = sábado

  // Vocabulario
  const nV = quick ? 6 : 10;
  const due = shuffle(c.vocab.filter((v) => isDue(v.id))).slice(0, nV);
  const lv = targetLevels(br.vocab);
  const fresh = shuffle(c.vocab.filter((v) => isNew(v.id) && lv.includes(v.lvl)));
  const blocks = [{ kind: 'vocab', title: 'Vocabulario', items: [...due, ...fresh].slice(0, nV), pool: c.vocab }];

  // Pronunciación: par mínimo con tus fonemas débiles + frases (o shadowing)
  const weakPh = weakPhonemes(st.attempts, lang);
  const pairPool = PAIRS[lang].filter((p) => weakPh.includes(p.a) || weakPh.includes(p.b));
  blocks.push({ kind: 'pair', title: 'Pronunciación · pares mínimos', items: pick(pairPool.length ? pairPool : PAIRS[lang], 1) });
  if (quick) return blocks.filter((b) => b.items.length);
  const pl = targetLevels(br.pron);
  const sents = [...shuffle(c.pron.filter((p) => p.focus.some((f) => weakPh.includes(f)))), ...shuffle(c.pron.filter((p) => pl.includes(p.lvl)))].filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i).slice(0, 2);
  blocks.push({ kind: day % 2 ? 'shadow' : 'pron', title: day % 2 ? 'Pronunciación · shadowing' : 'Pronunciación · lectura', items: sents });

  // Leer o escuchar algo corto con formato de examen
  if (lang === 'en') {
    const tk = ['ctw', 'daily', 'choose', 'ann'][day % 4];
    const sec = tk === 'ctw' || tk === 'daily' ? 'read' : 'list';
    blocks.push(examBlock(lang, tk, (sec === 'read' ? 'Reading · ' : 'Listening · ') + { ctw: 'Complete the Words', daily: 'Read in Daily Life', choose: 'Choose a Response', ann: 'Announcement' }[tk], targetLevels(br[sec])));
  } else if (lang === 'fr') {
    blocks.push(examBlock(lang, 'co_court', 'Compréhension de l’oral · document court', targetLevels(br.list), 1));
  } else {
    const ex = EXAMS[lang].sections;
    const sec = day % 2 ? ex.find((x) => x.id === 'list') : ex.find((x) => x.id === 'read');
    if (sec && sec.tasks[0]) blocks.push(examBlock(lang, sec.tasks[0][0], sec.name, targetLevels(br[sec.id]), 1));
  }

  // Hablar un poco: repetir frases o 60–90 s de habla libre
  const fl = targetLevels(br.speak);
  if (lang === 'en' && day % 2 === 0) blocks.push(examBlock(lang, 'repeat', 'Speaking · Listen and Repeat', fl));
  else blocks.push({ kind: 'flu', title: 'Hablar · 60–90 s', items: pick(c.fluency.filter((f) => fl.includes(f.lvl)).length ? c.fluency.filter((f) => fl.includes(f.lvl)) : c.fluency, 1) });

  blocks.push({ kind: 'err', title: 'Tus errores', items: errorCards(lang, 3) });

  // Una vez por semana (sábado), una tarea larga de examen opcional: la sección de producción más floja
  if (weekday === 6) {
    const prod = ['write', 'speak'].sort((a, b) => (br[a].score ?? 0) - (br[b].score ?? 0))[0];
    const tk = lang === 'en' ? (prod === 'write' ? (day % 2 ? 'email' : 'discuss') : 'interview') : lang === 'fr' ? (prod === 'write' ? (day % 2 ? 'synth' : 'essai') : 'expose') : EXAMS[lang].sections.find((x) => x.id === prod).tasks[0][0];
    blocks.push({ ...examBlock(lang, tk, 'Opcional · tarea larga de examen', targetLevels(br[prod])), optional: true });
  }
  return blocks.filter((b) => b.items.length);
}

export function buildDiagnostic(lang) {
  const c = content(lang);
  const Ls = levelsFor(lang);
  const per = (list, n) => Ls.flatMap((L) => pick(list.filter((x) => x.lvl === L), n));
  const mix = (task, n) => { const all = taskItems(lang, task); return Ls.flatMap((L) => pick(all.filter((x) => x.lvl === L), 1)).slice(0, n); };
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
  } else if (lang !== 'fr') {
    blocks.push({ kind: 'gram', title: 'Diagnóstico · Gramática', items: per(c.grammar, 2) });
    for (const sec of EXAMS[lang].sections) for (const [tk, name] of sec.tasks) {
      const items = sec.id === 'list' || sec.id === 'read' ? mix(tk, 3) : pick(taskItems(lang, tk).filter((x) => x.lvl === 'A2'), 1);
      blocks.push({ kind: 'exam', title: name + (sec.id === 'write' || sec.id === 'speak' ? ' (opcional)' : ''), items });
    }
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
  if (lang !== 'en' && lang !== 'fr') {
    const t = tree(getState().attempts, lang);
    return { minutes: 60, blocks: EXAMS[lang].sections.flatMap((sec) => sec.tasks.map(([tk, name]) => ({ kind: 'exam', title: name, items: pickTask(lang, tk, sec.id === 'list' || sec.id === 'read' ? 2 : 1, targetLevels(t.branches.find((b) => b.id === sec.id))) }))).filter((b) => b.items.length) };
  }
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

// Árabe (desde cero): el siguiente módulo del alfabeto que no dominas + palabras nuevas + leer en voz alta
function arabicSession(minutes) {
  const st = getState();
  const c = content('ar');
  const t = tree(st.attempts, 'ar');
  const alpha = t.branches.find((b) => b.id === 'alpha');
  const sc = (m) => alpha.subs.find((x) => x.name === m)?.score;
  const mod = ALPHA_MODULES.find((m) => !(sc(m) >= 80)) || ALPHA_MODULES[ALPHA_MODULES.length - 1];
  const blocks = [{ kind: 'alpha', title: 'Alfabeto · ' + mod, items: alphaItems(mod) }];
  if (minutes > 7) {
    const due = shuffle(c.vocab.filter((v) => isDue(v.id))).slice(0, 6);
    const fresh = c.vocab.filter((v) => isNew(v.id)).slice(0, 4);
    blocks.push({ kind: 'vocab', title: 'Primeras palabras', items: [...due, ...fresh].slice(0, 8), pool: c.vocab });
    blocks.push({ kind: 'pron', title: 'Leer en voz alta', items: pick(c.pron.slice(0, 20), 2) });
  }
  return blocks.filter((b) => b.items.length);
}
