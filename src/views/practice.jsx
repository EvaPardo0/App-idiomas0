// Práctica libre por módulo + gestión de vocabulario propio + registro de errores.
import { useState } from 'preact/hooks';
import { useStore, update, uid, getState } from '../store.js';
import { content, pick, shuffle, PAIRS, PHONEMES, CONV, WRITE, READY } from '../util.js';
import { dictItems, errorCards, buildMock, pickTask, targetLevels } from '../plan.js';
import { ALPHA_MODULES, alphaItems } from '../alpha.js';
import { LETTER_GROUPS, LETTERS } from '../content/ar.js';
import { EXAMS, SHORT, saveGenerated, taskItems, sectionOf } from '../exams.js';
import { LEVELS, levelsFor, tree, scoreColor as scoreColorOf } from '../scoring.js';
import { hasAI, genCards, genGrammar, genListening, genTask } from '../ai.js';
import { Card, Err, Level, Listen, Bar, Sheet } from '../ui.jsx';
import { Branch, LangHeader, RingTiles } from './home.jsx';
import { prevTree } from '../progress.js';
import { useBack } from '../back.js';
import { Theory } from '../theory.jsx';

const MODS = [
  ['conv', 'Conversación por voz', 'Roles reales: reuniones, negociación, entrevista MBA…'],
  ['write', 'Expresión escrita', 'Redacciones corregidas con nota por criterio'],
  ['err', 'Tus errores', 'Repasa lo que has fallado hasta dominarlo'],
  ['vocab', 'Vocabulario', 'Tarjetas con repetición espaciada'],
  ['gram', 'Gramática', 'Ejercicios por punto gramatical'],
  ['pron', 'Pronunciación', 'Lectura con nota por fonema'],
  ['pair', 'Pares mínimos', 'Oído + voz: ship/sheep, rue/roue…'],
  ['shadow', 'Shadowing', 'Escucha y repite sin leer: ritmo y entonación'],
  ['list', 'Comprensión', 'Audios con preguntas'],
  ['dict', 'Dictado', 'Escribe lo que oyes'],
  ['flu', 'Fluidez', 'Habla libre 60–90 s'],
];

export function Practice({ lang, start, go }) {
  if (!READY.includes(lang)) return <Soon lang={lang} go={go} />;
  return <PracticeReady lang={lang} start={start} go={go} />;
}

function Soon({ lang, go }) {
  const st = useStore();
  const t = tree(st.attempts, lang);
  return (
    <div>
      <LangHeader lang={lang} go={go} />
      <div class="sec-h"><h3>Día a día</h3></div>
      <RingTiles branches={t.branches.filter((b) => !b.exam)} actions={{}} soon />
      <div class="sec-h"><h3>{EXAMS[lang].name}</h3><small>4 secciones</small></div>
      <RingTiles branches={t.branches.filter((b) => b.exam)} actions={{}} sec soon />
    </div>
  );
}

function PracticeReady({ lang, start, go }) {
  const st = useStore();
  const c = content(lang);
  const [lvl, setLvl] = useState('');
  const [tab, setTab] = useState('mods');
  const [chooser, setChooser] = useState(null);
  const byLvl = (l) => (lvl ? l.filter((x) => x.lvl === lvl) : l);
  useBack(!!chooser || tab !== 'mods', () => (chooser ? setChooser(null) : setTab('mods')));

  const run = (kind) => {
    const src = { conv: CONV[lang], write: WRITE[lang], err: errorCards(lang, 15), shadow: c.pron, vocab: c.vocab, gram: c.grammar, pron: c.pron, list: c.listening, dict: dictItems(lang), flu: c.fluency, pair: PAIRS[lang] }[kind];
    const n = { conv: 1, write: 1, err: 15, shadow: 5, vocab: 15, gram: 8, pron: 5, list: 2, dict: 5, flu: 1, pair: 3 }[kind];
    let pool = kind === 'err' ? src : byLvl(src);
    // Sin filtro de nivel: ejercicios de tu nivel o por encima (los fáciles no te suben la nota)
    if (!lvl && (kind === 'gram' || kind === 'list' || kind === 'pron')) {
      const sc = tree(getState().attempts, lang).branches.find((b) => b.id === (kind === 'list' ? 'list' : kind))?.score;
      const D = { A1: 28, A2: 42.5, B1: 51.5, B2: 66.5, C1: 80.5, C2: 89.5 };
      if (sc != null) { const hard = pool.filter((x) => (D[x.lvl] || 0) >= sc - 10); if (hard.length >= n * 2) pool = hard; }
    }
    let items = kind === 'conv' || kind === 'write' ? null : pick(pool, n);
    // gramática: al menos la mitad escritas (completar o corregir), que es lo exigente
    if (kind === 'gram') { const wr = pool.filter((x) => x.type !== 'mc'); items = shuffle([...pick(wr, Math.ceil(n / 2)), ...pick(pool.filter((x) => x.type === 'mc'), n)]).filter((x, k, a) => a.findIndex((y) => y.id === x.id) === k).slice(0, n); }
    if (!items) return setChooser(kind);
    start([{ kind, title: MODS.find((m) => m[0] === kind)[1], items, pool: c.vocab }], 'Práctica');
  };

  if (chooser) {
    const list = byLvl(chooser === 'conv' ? CONV[lang] : WRITE[lang]);
    return (
      <>
        <div class="sub-h"><button class="back" onClick={() => setChooser(null)}>←</button><h2>{chooser === 'conv' ? 'Conversación' : 'Escribir'}</h2></div>
        <Card>
          <h3>{chooser === 'conv' ? 'Elige una conversación' : 'Elige una tarea de escritura'}</h3>
          {list.map((x) => (
            <div class="vrow click" onClick={() => { setChooser(null); start([{ kind: chooser, title: chooser === 'conv' ? 'Conversación' : 'Expresión escrita', items: [x] }], 'Práctica'); }}>
              <div><b>{x.title || x.type}</b> <Level name={x.lvl} /><div class="hint">{x.goal || x.task}</div></div>
              <span>→</span>
            </div>
          ))}
        </Card>
      </>
    );
  }
  const mock = () => { const m = buildMock(lang); start(m.blocks, lang === 'en' ? 'Simulacro TOEFL' : lang === 'fr' ? 'Simulacro DALF C1' : 'Simulacro ' + ex.name, m.minutes); };
  const nErr = errorCards(lang, 99).length;
  const ex = EXAMS[lang];
  const runTask = (task) => {
    const secB = tree(getState().attempts, lang).branches.find((b) => b.id === sectionOf(lang, task));
    const items = pickTask(lang, task, SHORT[task], lvl ? [lvl] : targetLevels(secB));
    if (!items.length) return;
    const sec = ex.sections.find((x) => x.tasks.some(([t]) => t === task));
    start([{ kind: 'exam', title: sec.name + ' · ' + sec.tasks.find(([t]) => t === task)[1], items }], 'Práctica');
  };
  const EXTRA_ACTS = lang === 'ar' ? {} : lang === 'it' ? {
    list: [['Dictado', 'extra', () => run('dict'), ['Dictado']]],
    speak: [['Conversación con IA', 'extra', () => run('conv'), ['Conversación']]],
  } : {
    list: [['Dictado', 'extra', () => run('dict'), ['Dictado']]],
    write: [['Redacción libre', 'extra', () => run('write'), ['Redacción libre']]],
    speak: [['Conversación con IA', 'extra', () => run('conv'), ['Conversación']], ['Habla libre', 'extra', () => run('flu'), ['Habla libre']]],
  };
  const ACTIONS = {
    vocab: [
      ['Tarjetas', 'repaso', () => run('vocab'), (b) => ({ score: b.score })],
      ['Por temas', 'módulos', () => setTab('topics'), () => ({ label: `${[...new Set(c.vocab.map((v) => v.topic))].length} temas` })],
      ['Banco', 'listas', () => setTab('bank'), () => ({ label: `${Object.values(st.srs).filter((x) => x.ivl >= 21).length} dominadas de ${c.vocab.length}` })],
      ['Mis palabras', '', () => setTab('vocab'), () => ({ label: `${(st.custom[lang] || []).length} palabras` })],
    ],
    gram: [
      ['Teoría y ejercicios', 'por categoría', () => setTab('gram'), (b) => (b.subs.length ? { label: `más floja: ${b.subs[0].name}` } : null)],
      ['Mezcla rápida', 'a tu nivel', () => run('gram'), (b) => ({ score: b.score })],
    ],
    pron: [
      ['Leer frases', '', () => run('pron'), ['Lectura']],
      ['Pares mínimos', '', () => run('pair'), ['Pares mínimos (oído)', 'Pares mínimos (voz)']],
      ['Shadowing', '', () => run('shadow'), ['Shadowing']],
      ['Fonemas', '', () => setTab('ph'), (b) => { const ph = b.details.filter((d) => d.name.startsWith('ph:')); return ph.length ? { label: `más flojo: /${ph[0].name.slice(3)}/ ${Math.round(ph[0].score)}` } : null; }],
    ],
  };
  for (const sec of ex.sections) ACTIONS[sec.id] = [...sec.tasks.map(([t, n]) => [n, `${taskItems(lang, t).length} ejercicios`, () => runTask(t), [n, ...(t === 'synth' ? ['Synthèse'] : t === 'essai' ? ['Essai argumenté'] : t === 'expose' ? ['Exposé + entretien'] : t === 'it_scrittura' ? ['Redacción libre'] : t === 'it_parlato' ? ['Habla libre'] : t === 'discuss' ? ['Academic Discussion'] : [])]]), ...(EXTRA_ACTS[sec.id] || [])];
  if (lang === 'ar') {
    ACTIONS.alpha = [
      ['Ver el alfabeto', 'las 28 letras', () => setTab('abc'), () => ({ label: '28 letras con audio' })],
      ...ALPHA_MODULES.map((m) => [m, '', () => start([{ kind: 'alpha', title: m, items: alphaItems(m) }], 'Alfabeto'), [m]]),
    ];
    ACTIONS.pron = ACTIONS.pron.filter(([t]) => t === 'Leer frases' || t === 'Fonemas').map((a) => (a[0] === 'Leer frases' ? ['Leer en voz alta', ...a.slice(1)] : a));
    delete ACTIONS.gram;
  }
  if (tab !== 'mods') {
    const TITLES = { abc: 'Alfabeto árabe', topics: 'Vocabulario por temas', ph: 'Fonemas', bank: 'Banco de vocabulario', vocab: 'Mi vocabulario', gram: 'Gramática', err: 'Tus errores', res: 'Recursos' };
    return (
      <div>
        <div class="sub-h">
          <button class="back" onClick={() => setTab('mods')}>←</button>
          <h2>{TITLES[tab]}</h2>
        </div>
        {tab === 'ph' && <PhonemeLab lang={lang} st={st} start={start} />}
        {tab === 'abc' && <AlphabetTable />}
        {tab === 'topics' && <Topics lang={lang} st={st} start={start} />}
        {tab === 'bank' && <Bank lang={lang} st={st} start={start} />}
        {tab === 'vocab' && <VocabManager lang={lang} st={st} start={start} />}
        {tab === 'gram' && <WeakGrammar lang={lang} st={st} start={start} />}
        {tab === 'err' && <Errors lang={lang} st={st} />}
        {tab === 'res' && <Resources lang={lang} />}
      </div>
    );
  }
  const t = tree(st.attempts, lang);
  const prev = prevTree(st.attempts, lang);
  return (
    <div>
      <LangHeader lang={lang} go={go} />
      <div class="lvl-pick">
        <span>Nivel</span>
        <div class="seg small">
          <button class={!lvl ? 'on' : ''} onClick={() => setLvl('')}>Todos</button>
          {levelsFor(lang).map((L) => <button class={lvl === L ? 'on' : ''} onClick={() => setLvl(L)}>{L}</button>)}
        </div>
      </div>
      <div class="sec-h"><h3>Día a día</h3></div>
      <RingTiles branches={t.branches.filter((b) => !b.exam)} actions={ACTIONS} prev={prev} />
      <div class="sec-h"><h3>{ex.name}</h3><small>{t.exam == null ? '4 secciones' : Math.round(t.exam) + '%'}</small></div>
      <RingTiles branches={t.branches.filter((b) => b.exam)} actions={ACTIONS} prev={prev} sec soon={lang === 'ar'} extra={hasAI() ? (b) => <GenTask lang={lang} sec={ex.sections.find((x) => x.id === b.id)} lvl={lvl} start={start} /> : null} />
      <div class="sec-h"><h3>Repasar y examen</h3></div>
      <div class="tiles">
        <button class="tile ic-err" onClick={() => (nErr ? run('err') : setTab('err'))}><b>Tus errores</b><small>{nErr ? `${nErr} pendientes` : 'Al día'}</small></button>
        <button class="tile ic-exam" onClick={mock}><b>Simulacro</b><small>{lang === 'en' ? 'TOEFL completo · ~95 min' : lang === 'fr' ? 'DALF C1 completo · 4 h' : `${ex.name} · a tu nivel`}</small></button>
        <button class="tile ic-exam" onClick={() => setTab('res')}><b>Recursos</b><small>Diccionarios y nativos</small></button>
        <button class="tile ic-exam" onClick={() => go('diag')}><b>Diagnóstico</b><small>{st.diag[lang] ? 'Repetir' : '~25 min'}</small></button>
      </div>
    </div>
  );
}

function VocabManager({ lang, st, start }) {
  const c = content(lang);
  const [f, setF] = useState({ t: '', def: '', es: '', ex: '', lvl: 'C1', topic: 'Negocios' });
  const [gen, setGen] = useState({ topic: 'Negocios', lvl: 'C2', n: 10 });
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const topics = [...new Set(c.vocab.map((v) => v.topic))];
  const add = (cards) => update((s) => ({ custom: { ...s.custom, [lang]: [...(s.custom[lang] || []), ...cards.map((x) => ({ id: lang + '-c' + uid(), pos: '', ...x }))] } }));
  const mine = st.custom[lang] || [];
  const doGen = async () => {
    setBusy(true); setErr('');
    try {
      const cards = await genCards(lang, gen.topic, gen.lvl, gen.n, c.vocab.map((v) => v.t));
      add(cards.filter((x) => x.t && x.def).map((x) => ({ ...x, lvl: gen.lvl, topic: gen.topic })));
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <>
      <Card>
        <h3>Añadir una palabra o expresión</h3>
        <input class="inp" placeholder="Término" value={f.t} onInput={(e) => setF({ ...f, t: e.target.value })} />
        <input class="inp" placeholder={lang === 'en' ? 'Definición en inglés' : 'Définition en français'} value={f.def} onInput={(e) => setF({ ...f, def: e.target.value })} />
        <input class="inp" placeholder="Traducción" value={f.es} onInput={(e) => setF({ ...f, es: e.target.value })} />
        <input class="inp" placeholder="Frase de ejemplo" value={f.ex} onInput={(e) => setF({ ...f, ex: e.target.value })} />
        <div class="row">
          <select class="inp" value={f.lvl} onChange={(e) => setF({ ...f, lvl: e.target.value })}>{LEVELS.map((L) => <option>{L}</option>)}</select>
          <input class="inp" list="topics" value={f.topic} onInput={(e) => setF({ ...f, topic: e.target.value })} />
          <datalist id="topics">{topics.map((t) => <option value={t} />)}</datalist>
        </div>
        <button class="btn primary" disabled={!f.t || !f.def} onClick={() => { add([{ ...f, ex: f.ex || f.t }]); setF({ ...f, t: '', def: '', es: '', ex: '' }); }}>Añadir</button>
      </Card>
      <Card>
        <h3>Generar tarjetas nuevas con IA</h3>
        <div class="row">
          <input class="inp" list="topics" value={gen.topic} onInput={(e) => setGen({ ...gen, topic: e.target.value })} />
          <select class="inp" value={gen.lvl} onChange={(e) => setGen({ ...gen, lvl: e.target.value })}>{LEVELS.map((L) => <option>{L}</option>)}</select>
          <select class="inp" value={gen.n} onChange={(e) => setGen({ ...gen, n: +e.target.value })}>{[5, 10, 20].map((n) => <option>{n}</option>)}</select>
        </div>
        <button class="btn primary" disabled={busy || !hasAI()} onClick={doGen}>{busy ? 'Generando…' : 'Generar'}</button>
        {!hasAI() && <div class="hint">Necesitas la clave de Gemini.</div>}
        <Err msg={err} />
      </Card>
      <Card>
        <h3>Tus tarjetas ({mine.length})</h3>
        {mine.length > 0 && <button class="btn sm" onClick={() => start([{ kind: 'vocab', title: 'Mis tarjetas', items: shuffle(mine).slice(0, 20), pool: c.vocab }], 'Práctica')}>Practicar las mías</button>}
        {del && <Sheet title={`¿Borrar «${del.t}»?`} text="Se quita de tus palabras." ok="Borrar" cancel="Cancelar" danger onOk={() => { update((s) => ({ custom: { ...s.custom, [lang]: s.custom[lang].filter((x) => x.id !== del.id) } })); setDel(null); }} onCancel={() => setDel(null)} />}
        {mine.slice().reverse().map((v) => (
          <div class="vrow">
            <div><b>{v.t}</b> <Level name={v.lvl} /> <span class="hint">{v.topic}</span><div class="hint">{v.def}</div></div>
            <button class="btn ghost sm" onClick={() => setDel(v)}>Borrar</button>
          </div>
        ))}
      </Card>
    </>
  );
}

function WeakGrammar({ lang, st, start }) {
  const c = content(lang);
  const t = tree(st.attempts, lang).branches.find((b) => b.id === 'gram');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [th, setTh] = useState(null);
  const points = [...new Set(c.grammar.map((g) => g.point))];
  const scored = points.map((p) => ({ p, s: t.subs.find((x) => x.name === p), n: c.grammar.filter((g) => g.point === p).length })).sort((a, b) => (levelsFor(lang)[0] === 'A1' ? 0 : (a.s ? a.s.score : 101) - (b.s ? b.s.score : 101)));
  const gen = async (point) => {
    setBusy(point); setErr('');
    try {
      const lvl = t.level.next && LEVELS.includes(t.level.next.name) ? t.level.next.name : 'C2';
      const items = await genGrammar(lang, point, lvl, 6);
      start([{ kind: 'gram', title: point, items: items.map((x, i) => ({ id: 'gen-' + uid() + i, lvl, point, ...x, a: x.type === 'mc' ? x.opts.indexOf([].concat(x.a)[0]) : x.a })).filter((x) => x.type !== 'mc' || x.a >= 0) }], 'Práctica');
    } catch (e) { setErr(e.message); }
    setBusy('');
  };
  if (th) return (
    <>
      <div class="sub-h"><button class="back" onClick={() => setTh(null)}>←</button><h2 style={{ fontSize: '18px' }}>{th}</h2></div>
      <Card><Theory lang={lang} point={th} /></Card>
      <button class="btn primary wide" onClick={() => start([{ kind: 'gram', title: th, items: shuffle(c.grammar.filter((g) => g.point === th)) }], 'Práctica')}>Practicar {th}</button>
    </>
  );
  return (
    <Card>
      <h3>Gramática por categorías</h3>
      <Err msg={err} />
      {scored.map(({ p, s, n }) => (
        <div class="gram-row">
          <Bar small label={p} value={s ? s.score : null} right={s ? Math.round(s.score) : `— · ${n} ej.`} />
          <div class="row" style={{ marginTop: '4px' }}>
            <button class="btn ghost sm" onClick={() => setTh(p)}>Teoría</button>
            <button class="btn sm" onClick={() => start([{ kind: 'gram', title: p, items: shuffle(c.grammar.filter((g) => g.point === p)) }], 'Práctica')}>Practicar ({n})</button>
            {hasAI() && <button class="btn ghost sm" disabled={!!busy} onClick={() => gen(p)}>{busy === p ? 'Generando…' : '+6 con IA'}</button>}
          </div>
        </div>
      ))}
    </Card>
  );
}

function Errors({ lang, st }) {
  const list = st.errors.filter((e) => e.lang === lang).slice(0, 100);
  return (
    <Card>
      <h3>Tus últimos errores</h3>
      {!list.length && <div class="hint">Nada todavía.</div>}
      {list.map((e) => (
        <div class="fix">
          <span class="hint">{e.sub}</span>
          {e.branch === 'vocab' ? <div><b>{e.text}</b>: {e.fix}</div> : <div><s>{e.text}</s> → <b>{e.fix}</b></div>}
          {e.why && <div class="hint">{e.why}</div>}
        </div>
      ))}
    </Card>
  );
}

function status(st, id) {
  const s = st.srs[id];
  if (!s) return ['nueva', 'var(--mute)'];
  if (s.ivl >= 21) return ['dominada', 'var(--g)'];
  if (s.ivl >= 3) return ['aprendiendo', 'var(--g2)'];
  return ['repasar', 'var(--y)'];
}

function Bank({ lang, st, start }) {
  const c = content(lang);
  const [lvl, setLvl] = useState(levelsFor(lang)[0] === 'A1' ? '' : 'C1');
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const [limit, setLimit] = useState(60);
  const cats = [...new Set(c.vocab.map((v) => v.topic))];
  const ql = q.trim().toLowerCase();
  const list = c.vocab.filter((v) => (!lvl || v.lvl === lvl) && (!cat || v.topic === cat) && (!ql || (v.t + ' ' + v.es + ' ' + v.def).toLowerCase().includes(ql)));
  const known = list.filter((v) => st.srs[v.id] && st.srs[v.id].ivl >= 21).length;
  return (
    <>
      <div class="chips">
        <button class={!lvl ? 'on' : ''} onClick={() => setLvl('')}>Todos</button>
        {levelsFor(lang).map((L) => <button class={lvl === L ? 'on' : ''} onClick={() => setLvl(L)}>{L}</button>)}
      </div>
      <div class="chips">
        <button class={!cat ? 'on' : ''} onClick={() => setCat('')}>Todas</button>
        {cats.map((t) => <button class={cat === t ? 'on' : ''} onClick={() => setCat(t)}>{t}</button>)}
      </div>
      <input class="inp" placeholder="Buscar (inglés, francés o español)" value={q} onInput={(e) => setQ(e.target.value)} />
      <Card>
        <div class="row" style={{ marginTop: '0', justifyContent: 'space-between' }}>
          <span><b>{list.length}</b> entradas · {known} dominadas</span>
          {list.length > 0 && <button class="btn primary sm" onClick={() => start([{ kind: 'vocab', title: (cat || 'Vocabulario') + (lvl ? ' ' + lvl : ''), items: shuffle(list).slice(0, 20), pool: c.vocab }], 'Práctica')}>Practicar 20</button>}
        </div>
        {list.slice(0, limit).map((v) => {
          const [sl, sc] = status(st, v.id);
          return (
            <div class="bank-row" onClick={() => setOpen(open === v.id ? null : v.id)}>
              <div class="bank-top">
                <b>{v.t}</b>
                <span class="hint" style={{ margin: 0 }}>{v.es}</span>
                <span class="bank-st" style={{ color: sc }}>{sl}</span>
              </div>
              {open === v.id && (
                <div class="bank-body" onClick={(e) => e.stopPropagation()}>
                  <div class="meta"><Level name={v.lvl} /> {v.topic} · {v.pos}</div>
                  <div>{v.def}</div>
                  <div class="ex">{v.ex}</div>
                  <Listen text={v.t} lang={lang} label="Término" slow={false} /> <Listen text={v.ex} lang={lang} label="Frase" />
                  <a class="btn ghost sm" href={youglish(v.t, lang)} target="_blank" rel="noopener">Nativos en vídeo</a>
                </div>
              )}
            </div>
          );
        })}
        {list.length > limit && <button class="btn ghost wide" onClick={() => setLimit(limit + 100)}>Ver más ({list.length - limit})</button>}
      </Card>
    </>
  );
}

function PhonemeLab({ lang, st, start }) {
  const c = content(lang);
  const pron = tree(st.attempts, lang).branches.find((b) => b.id === 'pron');
  const sc = (ph) => pron.details.find((d) => d.name === 'ph:' + ph);
  const [sel, setSel] = useState(null);
  const list = Object.entries(PHONEMES[lang]).map(([ph, d]) => ({ ph, ...d, s: sc(ph) })).sort((a, b) => (a.s ? a.s.score : 101) - (b.s ? b.s.score : 101));
  if (sel) {
    const d = PHONEMES[lang][sel];
    const pairs = PAIRS[lang].filter((p) => p.a === sel || p.b === sel);
    const sents = c.pron.filter((p) => (p.focus || []).includes(sel));
    const s = sc(sel);
    return (
      <>
        <div class="sub-h"><button class="back" onClick={() => setSel(null)}>←</button><h2>/{sel}/</h2></div>
        <Card>
          <div class="ph-big">/{sel}/</div>
          <div class="center"><b>{d.name}</b></div>
          {s && <Bar label="Tu nota" value={s.score} right={`${Math.round(s.score)} (${s.n})`} />}
          <div class="theory"><div>{d.how}</div></div>
          <h4>Ejemplos</h4>
          <div class="row">{d.ex.map((w) => <Listen text={w} lang={lang} label={w} slow={false} />)}</div>
          <div class="row">
            {pairs.length > 0 && <button class="btn primary" onClick={() => start([{ kind: 'pair', title: 'Pares mínimos /' + sel + '/', items: pairs }], 'Práctica')}>Pares mínimos ({pairs.length})</button>}
            {sents.length > 0 && <button class="btn" onClick={() => start([{ kind: 'pron', title: 'Frases con /' + sel + '/', items: shuffle(sents).slice(0, 5) }], 'Práctica')}>Frases ({sents.length})</button>}
          </div>
        </Card>
      </>
    );
  }
  return (
    <Card>
      <h3>Laboratorio de fonemas</h3>
      <div class="ph-grid">
        {list.map((p) => (
          <button class="ph-cell" onClick={() => setSel(p.ph)} style={{ borderColor: p.s ? scoreColorOf(p.s.score) : 'var(--line)' }}>
            <b>/{p.ph}/</b>
            <small>{p.s ? Math.round(p.s.score) : '—'}</small>
          </button>
        ))}
      </div>
    </Card>
  );
}

function GenListen({ lang, lvl, start }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [topic, setTopic] = useState('');
  const go = async () => {
    setBusy(true); setErr('');
    try {
      const L = lvl && lvl !== 'B1' ? lvl : 'C2';
      const x = await genListening(lang, L, topic);
      const item = { id: 'genL-' + uid(), lvl: L, rate: L === 'C2' ? 1.15 : L === 'C1' ? 1.05 : 1, text: x.text, qs: x.qs.filter((q) => q.opts && q.opts[q.a] != null) };
      start([{ kind: 'list', title: 'Audio nuevo ' + L, items: [item] }], 'Práctica');
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <Card class="mod">
      <div class="mod-in" style={{ cursor: 'default' }}>
        <div style={{ flex: 1 }}>
          <b>Audio nuevo con IA</b>
          <div class="hint">Comprensión ilimitada a tu nivel ({lvl && lvl !== 'B1' ? lvl : 'C2'}).</div>
          <input class="inp" placeholder="Tema (opcional)" value={topic} onInput={(e) => setTopic(e.target.value)} />
          <Err msg={err} />
        </div>
        <button class="btn primary sm" disabled={busy} onClick={go}>{busy ? '…' : 'Crear'}</button>
      </div>
    </Card>
  );
}

export const youglish = (t, lang) => `https://youglish.com/pronounce/${encodeURIComponent(t.replace(/^(to |un |une |le |la |les |l’|l')/i, '').replace(/\s*\(.*?\)/g, ''))}/${lang === 'en' ? 'english/us' : 'french/fr'}`;

const RES = {
  en: [
    ['Cambridge C2 Proficiency: preparación y exámenes de muestra', 'https://www.cambridgeenglish.org/exams-and-tests/proficiency/preparation/', 'Formato oficial del C2 y modelos para practicar.'],
    ['BBC Learning English', 'https://www.bbc.co.uk/learningenglish', 'Audios y vídeos cortos con transcripción.'],
    ['YouGlish', 'https://youglish.com/english/us', 'Cualquier palabra pronunciada por nativos en vídeos reales.'],
    ['Merriam-Webster', 'https://www.merriam-webster.com', 'Diccionario americano con pronunciación.'],
    ['Cambridge Dictionary', 'https://dictionary.cambridge.org', 'Definiciones con nivel CEFR de cada acepción.'],
    ['English Vocabulary Profile', 'https://www.englishprofile.org/wordlists/evp', 'Qué palabras y significados corresponden a cada nivel A1–C2.'],
    ['TED Talks (con transcripción)', 'https://www.ted.com/talks', 'Escucha a velocidad real y practica shadowing.'],
  ],
  fr: [
    ['DALF C1/C2: France Éducation International', 'https://www.france-education-international.fr/diplome/dalf', 'Información oficial y ejemplos de examen.'],
    ['TV5Monde Apprendre', 'https://apprendre.tv5monde.com', 'Vídeos por nivel con ejercicios.'],
    ['RFI Français facile', 'https://francaisfacile.rfi.fr', 'Noticias y audios adaptados.'],
    ['YouGlish (francés)', 'https://youglish.com/french/fr', 'Pronunciación de nativos en vídeos reales.'],
    ['CNRTL', 'https://www.cnrtl.fr', 'Diccionario de referencia, sinónimos y etimología.'],
    ['Le Conjugueur (Le Figaro)', 'https://leconjugueur.lefigaro.fr', 'Conjugación completa, incluidos subjuntivo y passé simple.'],
    ['France Culture (podcasts)', 'https://www.radiofrance.fr/franceculture', 'Francés culto y rápido, ideal para C2.'],
  ],
};

function Resources({ lang }) {
  const [q, setQ] = useState('');
  return (
    <>
      <Card>
        <h3>¿Cómo lo dicen los nativos?</h3>
        <div class="row" style={{ marginTop: '0' }}>
          <input class="inp" placeholder="Palabra o expresión" value={q} onInput={(e) => setQ(e.target.value)} />
          <a class={'btn primary' + (q.trim() ? '' : ' disabled')} href={q.trim() ? youglish(q.trim(), lang) : undefined} target="_blank" rel="noopener">Buscar</a>
        </div>
      </Card>
      <Card>
        <h3>Recursos recomendados</h3>
        {RES[lang].map(([t, u, d]) => (
          <a class="res" href={u} target="_blank" rel="noopener"><b>{t}</b><div class="hint">{d}</div></a>
        ))}
      </Card>
    </>
  );
}

// Crea una tarea nueva con el formato exacto del examen (IA) y la lanza
function GenTask({ lang, sec, lvl, start }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const go = async (task, name) => {
    setBusy(task); setErr('');
    try {
      const secB = tree(getState().attempts, lang).branches.find((b) => b.id === sec.id);
      const L = lvl || (lang === 'en' || lang === 'fr' ? (lvl && lvl !== 'B1' ? lvl : 'C1') : targetLevels(secB)[1]);
      const x = await genTask(lang, task, L);
      const fix = (q) => (q || []).filter((y) => y.opts && y.opts[y.a] != null);
      const base = { id: 'g' + uid(), lvl: L };
      const item = {
        ctw: { ...base, text: x.text },
        daily: { ...base, kind: x.kind, text: x.text, qs: fix(x.qs) },
        acad: { ...base, title: x.title, text: x.text, qs: fix(x.qs) },
        choose: { ...base, prompt: x.prompt, opts: x.opts, a: x.a },
        conv: { ...base, text: x.text, qs: fix(x.qs), dialog: true, plays: 1 },
        ann: { ...base, text: x.text, qs: fix(x.qs), plays: 1 },
        talk: { ...base, text: x.text, qs: fix(x.qs), plays: 1 },
        build: { ...base, prompt: x.prompt, chunks: x.chunks, alts: [] },
        email: { ...base, situation: x.situation, goals: x.goals, minutes: 7 },
        discuss: { ...base, context: x.context, question: x.question, posts: x.posts, minutes: 10 },
        repeat: { ...base, title: x.title, sentences: (x.sentences || []).slice(0, 7) },
        interview: { ...base, title: x.title, questions: (x.questions || []).slice(0, 4) },
        co_long: { ...base, title: x.title, text: x.text, qs: fix(x.qs), plays: 2, dialog: (x.text || '').trim().startsWith('—') },
        co_court: { ...base, title: x.title, text: x.text, qs: fix(x.qs), plays: 1 },
        it_ascolto: { ...base, title: x.title, text: x.text, dialog: !!x.dialog, qs: fix(x.qs), plays: 2 },
        it_lettura: { ...base, title: x.title, text: x.text, qs: fix(x.qs) },
        it_scrittura: { ...base, type: x.type, prompt: x.task, min: x.min || 40, max: x.max || 150 },
        it_parlato: { ...base, q: x.q },
        ce: { ...base, title: x.title, text: x.text, qs: fix(x.qs) },
        synth: { ...base, theme: x.theme, docs: x.docs, prompt: x.prompt, part: 'synth', min: 220, max: 240 },
        essai: { ...base, theme: x.theme, docs: x.docs, prompt: x.prompt, part: 'essai', min: 250, max: 400 },
        expose: { ...base, theme: x.theme, docs: x.docs, question: x.question },
      }[task];
      saveGenerated(lang, task, item);
      const full = taskItems(lang, task).find((y) => y.id === lang + '-' + item.id);
      start([{ kind: 'exam', title: sec.name + ' · ' + name + ' (nuevo)', items: [full] }], 'Práctica');
    } catch (e) { setErr(e.message); }
    setBusy('');
  };
  return (
    <div class="gen">
      <button class="more" onClick={() => setOpen(!open)}>{open ? 'Cerrar ▴' : '＋ Crear ejercicio nuevo con IA ▾'}</button>
      {open && (
        <div class="acts">
          {sec.tasks.map(([t, n]) => <button class="act" disabled={!!busy} onClick={() => go(t, n)}><b>{busy === t ? 'Creando…' : n}</b><small>nuevo · {lvl && lvl !== 'B1' ? lvl : 'C1'}</small></button>)}
        </div>
      )}
      <Err msg={err} />
    </div>
  );
}

// Vocabulario por temas: cada tema es un módulo con su progreso
function Topics({ lang, st, start }) {
  const c = content(lang);
  const t = tree(st.attempts, lang).branches.find((b) => b.id === 'vocab');
  const ORDER = levelsFor(lang).concat(LEVELS);
  const topics = [...new Set(c.vocab.map((v) => v.topic))].map((name) => {
    const list = c.vocab.filter((v) => v.topic === name);
    const lv = list.map((v) => v.lvl).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))[0];
    const seen = list.filter((v) => st.srs[v.id]).length;
    const known = list.filter((v) => st.srs[v.id] && st.srs[v.id].ivl >= 21).length;
    return { name, list, lv, seen, known };
  }).sort((a, b) => ORDER.indexOf(a.lv) - ORDER.indexOf(b.lv));
  return (
    <div class="panel">
      {topics.map((x) => (
        <button class="prow" style={{ gridTemplateColumns: '1fr 74px 52px' }} onClick={() => start([{ kind: 'vocab', title: x.name, items: [...x.list.filter((v) => !st.srs[v.id]), ...shuffle(x.list.filter((v) => st.srs[v.id]))].slice(0, 12), pool: c.vocab }], 'Vocabulario')}>
          <span><b>{x.name}</b><br /><small class="hint" style={{ margin: 0 }}>{x.lv} · {x.list.length} palabras</small></span>
          <span class="pbar"><span style={{ width: (100 * x.seen) / x.list.length + '%', background: 'var(--acc2)' }} /></span>
          <span class="pv" style={{ fontSize: '13px' }}>{x.seen}/{x.list.length}</span>
        </button>
      ))}
    </div>
  );
}

// Tabla del alfabeto árabe: toca una letra para oírla
function AlphabetTable() {
  return (
    <>
      {LETTER_GROUPS.map(([g, list]) => (
        <div class="card">
          <h3 style={{ marginTop: 0 }}>{g.split(' · ')[0]}</h3>
          <div class="ar-table">
            {list.map(([c, name, tr]) => (
              <button onClick={() => speakAr(c === 'ا' ? 'آ' : c + '\u064E')}><b dir="rtl">{c}</b><small>{name} · {tr}</small></button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
const speakAr = (t) => import('../speech.js').then((m) => m.speak(t, 'ar', { rate: 0.8 })).catch(() => {});
