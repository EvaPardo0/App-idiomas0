// Práctica libre por módulo + gestión de vocabulario propio + registro de errores.
import { useState } from 'preact/hooks';
import { useStore, update, uid } from '../store.js';
import { content, pick, shuffle } from '../util.js';
import { dictItems } from '../plan.js';
import { LEVELS, tree } from '../scoring.js';
import { hasAI, genCards, genGrammar } from '../ai.js';
import { Card, Err, Level } from '../ui.jsx';

const MODS = [
  ['vocab', 'Vocabulario', 'Tarjetas con repetición espaciada'],
  ['gram', 'Gramática', 'Ejercicios por punto gramatical'],
  ['pron', 'Pronunciación', 'Lectura con nota por fonema'],
  ['list', 'Comprensión', 'Audios con preguntas'],
  ['dict', 'Dictado', 'Escribe lo que oyes'],
  ['flu', 'Fluidez', 'Habla libre 60–90 s'],
];

export function Practice({ lang, start }) {
  const st = useStore();
  const c = content(lang);
  const [lvl, setLvl] = useState('');
  const [tab, setTab] = useState('mods');
  const byLvl = (l) => (lvl ? l.filter((x) => x.lvl === lvl) : l);

  const run = (kind) => {
    const src = { vocab: c.vocab, gram: c.grammar, pron: c.pron, list: c.listening, dict: dictItems(lang), flu: c.fluency }[kind];
    const n = { vocab: 15, gram: 8, pron: 5, list: 2, dict: 5, flu: 1 }[kind];
    const items = pick(byLvl(src), n);
    start([{ kind, title: MODS.find((m) => m[0] === kind)[1], items, pool: c.vocab }], 'Práctica');
  };

  return (
    <div>
      <div class="tabs">
        <button class={tab === 'mods' ? 'on' : ''} onClick={() => setTab('mods')}>Módulos</button>
        <button class={tab === 'vocab' ? 'on' : ''} onClick={() => setTab('vocab')}>Mi vocabulario</button>
        <button class={tab === 'gram' ? 'on' : ''} onClick={() => setTab('gram')}>Puntos flojos</button>
        <button class={tab === 'err' ? 'on' : ''} onClick={() => setTab('err')}>Errores</button>
      </div>
      {tab === 'mods' && (
        <>
          <div class="chips">
            <button class={!lvl ? 'on' : ''} onClick={() => setLvl('')}>Todos</button>
            {LEVELS.map((L) => <button class={lvl === L ? 'on' : ''} onClick={() => setLvl(L)}>{L}</button>)}
          </div>
          {MODS.map(([k, n, d]) => (
            <Card class="mod" >
              <div onClick={() => run(k)} class="mod-in">
                <div><b>{n}</b><div class="hint">{d}</div></div>
                <span>→</span>
              </div>
            </Card>
          ))}
        </>
      )}
      {tab === 'vocab' && <VocabManager lang={lang} st={st} start={start} />}
      {tab === 'gram' && <WeakGrammar lang={lang} st={st} start={start} />}
      {tab === 'err' && <Errors lang={lang} st={st} />}
    </div>
  );
}

function VocabManager({ lang, st, start }) {
  const c = content(lang);
  const [f, setF] = useState({ t: '', def: '', es: '', ex: '', lvl: 'C1', topic: 'Negocios' });
  const [gen, setGen] = useState({ topic: 'Negocios', lvl: 'C2', n: 10 });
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
        {mine.slice().reverse().map((v) => (
          <div class="vrow">
            <div><b>{v.t}</b> <Level name={v.lvl} /> <span class="hint">{v.topic}</span><div class="hint">{v.def}</div></div>
            <button class="btn ghost sm" onClick={() => update((s) => ({ custom: { ...s.custom, [lang]: s.custom[lang].filter((x) => x.id !== v.id) } }))}>Borrar</button>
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
  const points = [...new Set(c.grammar.map((g) => g.point))];
  const scored = points.map((p) => ({ p, s: t.subs.find((x) => x.name === p) })).sort((a, b) => (a.s ? a.s.score : 101) - (b.s ? b.s.score : 101));
  const gen = async (point) => {
    setBusy(point); setErr('');
    try {
      const lvl = t.level.next ? t.level.next.L : 'C2';
      const items = await genGrammar(lang, point, lvl, 6);
      start([{ kind: 'gram', title: point, items: items.map((x, i) => ({ id: 'gen-' + uid() + i, lvl, point, ...x, a: x.type === 'mc' ? x.opts.indexOf([].concat(x.a)[0]) : x.a })).filter((x) => x.type !== 'mc' || x.a >= 0) }], 'Práctica');
    } catch (e) { setErr(e.message); }
    setBusy('');
  };
  return (
    <Card>
      <h3>Puntos gramaticales (de peor a mejor)</h3>
      <Err msg={err} />
      {scored.map(({ p, s }) => (
        <div class="vrow">
          <div><b>{p}</b> <span class="hint">{s ? Math.round(s.score) + ' · ' + s.n + ' intentos' : 'sin datos'}</span></div>
          <div class="row">
            <button class="btn sm" onClick={() => start([{ kind: 'gram', title: p, items: shuffle(c.grammar.filter((g) => g.point === p)) }], 'Práctica')}>Practicar</button>
            {hasAI() && <button class="btn ghost sm" disabled={!!busy} onClick={() => gen(p)}>{busy === p ? 'Generando…' : 'Nuevos con IA'}</button>}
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
