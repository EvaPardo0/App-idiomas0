// Ejercicios con el formato exacto del TOEFL iBT y del DALF C1.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { addAttempts, logError } from './store.js';
import { speak, speakDialog, startAssessment, hasAzure, playBlob } from './speech.js';
import { hasAI, rateToefl, rateDalf, juryQuestion } from './ai.js';
import { makeCtw, bandToPct, dalfToPct, EXAMS } from './exams.js';
import { norm, shuffle } from './util.js';
import { scoreColor } from './scoring.js';
import { sfx } from './sound.js';
import { Big, Bar, Card, Err, Level, RecButton, Listen } from './ui.jsx';
import { WriteItem, FluItem } from './exercises.jsx';

const Next = ({ onClick, label = 'Siguiente' }) => <button class="btn primary wide" onClick={onClick}>{label} →</button>;
const taskName = (lang, task) => EXAMS[lang].sections.flatMap((s) => s.tasks).find(([t]) => t === task)?.[1] || task;
const Head = ({ lang, item, extra }) => (
  <div class="meta"><Level name={item.lvl} /> <span class="exam-tag">{EXAMS[lang].name}</span> {taskName(lang, item.task)}{extra ? ' · ' + extra : ''}</div>
);
const ResHead = ({ score, label }) => (
  <div class="res-head"><span class="res-n" style={{ color: scoreColor(score) }}>{Math.round(score)}%</span><span class="res-why">{label}</span></div>
);
function feedbackLists(ev) {
  return (
    <>
      {ev.criteria && ev.criteria.length > 0 && ev.criteria.map((c) => <Bar small label={c.name} value={(100 * c.score) / c.max} right={`${c.score}/${c.max}`} />)}
      {ev.strengths && ev.strengths.length > 0 && (<><h4>Lo que está bien</h4>{ev.strengths.map((x) => <div class="hint">· {x}</div>)}</>)}
      {ev.errors && ev.errors.length > 0 && (<><h4>Errores</h4>{ev.errors.map((e) => <div class="fix"><s>{e.said}</s> → <b>{e.fix}</b><div class="hint">{e.why}</div></div>)}</>)}
      {ev.upgrades && ev.upgrades.length > 0 && (<><h4>Para subir de banda</h4>{ev.upgrades.map((u) => <div class="fix">{u.said} → <b>{u.better}</b></div>)}</>)}
      {ev.model && (<><h4>Respuesta modelo</h4><div class="transcript">{ev.model}</div></>)}
    </>
  );
}
const logAll = (lang, section, ev) => (ev.errors || []).forEach((e) => logError({ lang, branch: section, sub: e.point, text: e.said, fix: e.fix, why: e.why }));

// ---------- Complete the Words ----------
export function CtwItem({ lang, item, onNext }) {
  const built = useMemo(() => makeCtw(item.text), [item.id]);
  const blanks = built.parts.filter((p) => p.miss);
  const [vals, setVals] = useState({});
  const [res, setRes] = useState(null);
  const check = () => {
    let ok = 0, k = 0;
    const marks = {};
    built.parts.forEach((p, i) => { if (p.miss) { const good = norm(vals[i] || '') === norm(p.miss); marks[i] = good; ok += good; k++; } });
    const score = (100 * ok) / k;
    addAttempts([{ lang, branch: item.section, sub: taskName(lang, item.task), level: item.lvl, score, kind: 'exam', ref: item.id }]);
    sfx(score >= 90 ? 'great' : score >= 60 ? 'good' : 'bad');
    setRes({ score, ok, k, marks });
  };
  return (
    <Card>
      <Head lang={lang} item={item} />
      <div class="hint">Completa las letras que faltan en el párrafo.</div>
      <div class="ctw">
        {built.head}
        {built.parts.map((p, i) => p.miss ? (
          <span class={'ctw-w' + (res ? (res.marks[i] ? ' ok' : ' bad') : '')}>
            {p.keep}
            <input value={vals[i] || ''} disabled={!!res} style={{ width: (Math.max(2, p.miss.length) + 0.8) + 'ch' }} maxLength={p.miss.length + 2} autocapitalize="off" autocomplete="off" spellcheck={false} onInput={(e) => setVals({ ...vals, [i]: e.target.value })} />
            {res && !res.marks[i] && <small>{p.keep + p.miss}</small>}
            {p.tail}
          </span>
        ) : <span>{p.t}</span>)}
      </div>
      {!res && <button class="btn primary wide" onClick={check}>Comprobar</button>}
      {res && <div class="result"><ResHead score={res.score} label={`${res.ok}/${res.k} palabras`} /><Next onClick={() => onNext({ score: res.score })} /></div>}
    </Card>
  );
}

// ---------- Preguntas sobre un texto o un audio ----------
function Questions({ qs, done, ans, setAns }) {
  return qs.map((q, i) => (
    <div class="lq">
      <div class="q sm">{i + 1}. {q.q}</div>
      <div class="opts">
        {q.opts.map((o, j) => (
          <button class={'opt' + (ans[i] === j ? ' picked' : '') + (done ? (j === q.a ? ' right' : ans[i] === j ? ' wrong' : '') : '')} disabled={done} onClick={() => setAns({ ...ans, [i]: j })}>{o}</button>
        ))}
      </div>
    </div>
  ));
}
function scoreQs(lang, item, ans) {
  const list = item.qs.map((q, i) => ({ lang, branch: item.section, sub: taskName(lang, item.task), level: item.lvl, score: ans[i] === q.a ? 100 : 0, kind: 'exam', ref: item.id + '-' + i }));
  addAttempts(list);
  const ok = item.qs.filter((q, i) => ans[i] === q.a).length;
  const score = (100 * ok) / item.qs.length;
  sfx(score >= 90 ? 'great' : score >= 60 ? 'good' : 'bad');
  return { score, ok };
}

export function ReadItem({ lang, item, onNext }) {
  const [ans, setAns] = useState({});
  const [res, setRes] = useState(null);
  return (
    <Card>
      <Head lang={lang} item={item} extra={item.kind} />
      {item.title && <h3>{item.title}</h3>}
      <div class="passage">{item.text}</div>
      <Questions qs={item.qs} done={!!res} ans={ans} setAns={setAns} />
      {!res && <button class="btn primary wide" disabled={Object.keys(ans).length < item.qs.length} onClick={() => setRes(scoreQs(lang, item, ans))}>Corregir</button>}
      {res && <div class="result"><ResHead score={res.score} label={`${res.ok}/${item.qs.length} correctas`} /><Next onClick={() => onNext({ score: res.score })} /></div>}
    </Card>
  );
}

export function ListenItem({ lang, item, onNext }) {
  const [plays, setPlays] = useState(0);
  const [busy, setBusy] = useState(false);
  const [ans, setAns] = useState({});
  const [res, setRes] = useState(null);
  const max = item.plays || 1;
  const play = async () => {
    setBusy(true);
    if (item.dialog) await speakDialog(item.text, lang); else await speak(item.text, lang);
    setBusy(false);
    setPlays((p) => p + 1);
  };
  return (
    <Card>
      <Head lang={lang} item={item} extra={max === 2 ? (lang === 'fr' ? 'deux écoutes' : 'dos escuchas') : 'una escucha'} />
      {item.title && <h3>{item.title}</h3>}
      <button class="btn primary" disabled={busy || plays >= max || !!res} onClick={play}>{busy ? 'Reproduciendo…' : plays === 0 ? '▶ Escuchar' : plays < max ? '▶ Segunda escucha' : 'Sin más escuchas'}</button>
      {plays > 0 && <Questions qs={item.qs} done={!!res} ans={ans} setAns={setAns} />}
      {plays > 0 && !res && <button class="btn primary wide" disabled={Object.keys(ans).length < item.qs.length} onClick={() => setRes(scoreQs(lang, item, ans))}>Corregir</button>}
      {res && (
        <div class="result">
          <ResHead score={res.score} label={`${res.ok}/${item.qs.length} correctas`} />
          <h4>Transcripción</h4>
          <div class="transcript passage">{item.text}</div>
          <Next onClick={() => onNext({ score: res.score })} />
        </div>
      )}
    </Card>
  );
}

// ---------- Listen and Choose a Response ----------
export function ChooseItem({ lang, item, onNext }) {
  const [played, setPlayed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pick, setPick] = useState(null);
  const play = async () => { setBusy(true); await speak(item.prompt, lang); setBusy(false); setPlayed(true); };
  const choose = (j) => {
    if (pick != null) return;
    setPick(j);
    const score = j === item.a ? 100 : 0;
    addAttempts([{ lang, branch: item.section, sub: taskName(lang, item.task), level: item.lvl, score, kind: 'exam', ref: item.id }]);
    sfx(score ? 'good' : 'bad');
  };
  return (
    <Card>
      <Head lang={lang} item={item} extra="una escucha" />
      <div class="hint">Escucha y elige la respuesta más adecuada.</div>
      <button class="btn primary" disabled={busy || played} onClick={play}>{busy ? 'Reproduciendo…' : played ? 'Escuchado' : '▶ Escuchar'}</button>
      {played && (
        <div class="opts">
          {item.opts.map((o, j) => <button class={'opt' + (pick != null ? (j === item.a ? ' right' : pick === j ? ' wrong' : '') : '')} onClick={() => choose(j)}>{o}</button>)}
        </div>
      )}
      {pick != null && (
        <div class="result">
          <div class="hint">Has oído: «{item.prompt}»</div>
          <Next onClick={() => onNext({ score: pick === item.a ? 100 : 0 })} />
        </div>
      )}
    </Card>
  );
}

// ---------- Build a Sentence ----------
export function BuildItem({ lang, item, onNext }) {
  const pool = useMemo(() => shuffle(item.chunks.map((c, i) => ({ c, i }))), [item.id]);
  const [sel, setSel] = useState([]);
  const [res, setRes] = useState(null);
  const left = pool.filter((p) => !sel.includes(p));
  const check = () => {
    const got = norm(sel.map((p) => p.c).join(' '));
    const ok = [item.chunks, ...(item.alts || [])].some((a) => norm([].concat(a).join(' ')) === got);
    const score = ok ? 100 : 0;
    addAttempts([{ lang, branch: item.section, sub: taskName(lang, item.task), level: item.lvl, score, kind: 'exam', ref: item.id }]);
    if (!ok) logError({ lang, branch: item.section, sub: 'Build a Sentence', text: sel.map((p) => p.c).join(' '), fix: item.chunks.join(' '), why: 'Orden de la frase' });
    sfx(ok ? 'good' : 'bad');
    setRes({ score, ok });
  };
  return (
    <Card>
      <Head lang={lang} item={item} />
      <div class="hint">Ordena los fragmentos para responder.</div>
      <div class="msg ai" style={{ maxWidth: '100%' }}>{item.prompt}</div>
      <div class="build-ans">{sel.length ? sel.map((p) => <button class="chip on" disabled={!!res} onClick={() => setSel(sel.filter((x) => x !== p))}>{p.c}</button>) : <span class="hint">Toca los fragmentos en orden</span>}</div>
      <div class="build-pool">{left.map((p) => <button class="chip" disabled={!!res} onClick={() => setSel([...sel, p])}>{p.c}</button>)}</div>
      {!res && <button class="btn primary wide" disabled={left.length > 0} onClick={check}>Comprobar</button>}
      {res && (
        <div class="result">
          <div class="cmp">
            <div class={'cmp-row ' + (res.ok ? 'ok' : 'bad')}><span class="cmp-l">Tu respuesta</span><span>{sel.map((p) => p.c).join(' ')}</span></div>
            {!res.ok && <div class="cmp-row ok"><span class="cmp-l">Correcta</span><span>{item.chunks.join(' ')}</span></div>}
          </div>
          <Next onClick={() => onNext({ score: res.score })} />
        </div>
      )}
    </Card>
  );
}

// ---------- Cronómetro ----------
function useTimer(minutes) {
  const [t0] = useState(Date.now());
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const iv = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(iv); }, []);
  const left = Math.max(0, minutes * 60 - (now - t0) / 1000);
  return `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
}

// ---------- TOEFL: Write an Email / Academic Discussion ----------
export function TWriteItem({ lang, item, onNext }) {
  const [txt, setTxt] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [out, setOut] = useState(null);
  const clock = useTimer(item.minutes || 10);
  const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
  const go = async () => {
    setBusy(true); setErr('');
    try {
      const ev = await rateToefl(item.task, item, txt);
      const score = bandToPct(ev.band);
      addAttempts([{ lang, branch: 'write', abs: true, sub: taskName(lang, item.task), level: item.lvl, score, kind: 'exam', ref: item.id }]);
      logAll(lang, 'write', ev);
      sfx(ev.band >= 5.5 ? 'great' : ev.band >= 4.5 ? 'good' : 'bad');
      setOut({ ev, score });
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <Card>
      <Head lang={lang} item={item} extra={`${item.minutes} min · ${clock}`} />
      {item.task === 'email' ? (
        <>
          <div class="q">{item.situation}</div>
          <div class="hint">Escribe un email que:</div>
          {item.goals.map((g) => <div class="goal">· {g}</div>)}
        </>
      ) : (
        <>
          <div class="hint">{item.context}</div>
          <div class="post prof"><b>Professor</b>{item.question}</div>
          {item.posts.map(([n, t]) => <div class="post"><b>{n}</b>{t}</div>)}
          <div class="hint">Escribe tu aportación (recomendado: 100 palabras o más).</div>
        </>
      )}
      {!out && (
        <>
          <textarea class="inp write" rows="9" value={txt} onInput={(e) => setTxt(e.target.value)} placeholder="Your response" />
          <div class="row" style={{ justifyContent: 'space-between' }}>
            <span class="hint">{words} palabras</span>
            <button class="btn primary" disabled={busy || words < 25 || !hasAI()} onClick={go}>{busy ? 'Corrigiendo…' : 'Entregar'}</button>
          </div>
          {!hasAI() && <div class="hint">La corrección con la rúbrica oficial necesita la clave de Gemini.</div>}
          <Err msg={err} />
        </>
      )}
      {out && (
        <div class="result">
          <Big value={out.score} label={`Rúbrica ${out.ev.rubric}/5 · banda ${out.ev.band}/6`} sub={out.ev.summary} />
          {feedbackLists(out.ev)}
          <Next onClick={() => onNext({ score: out.score })} />
        </div>
      )}
    </Card>
  );
}

// ---------- TOEFL: Listen and Repeat ----------
const REP_LVL = ['B1', 'B1', 'B2', 'B2', 'C1', 'C1', 'C2'];
export function RepeatItem({ lang, item, onNext }) {
  const [i, setI] = useState(0);
  const [stage, setStage] = useState('listen');
  const [rec, setRec] = useState(null);
  const [lvl, setLvl] = useState(0);
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState('');
  const s = item.sentences[i];
  if (!hasAzure()) return <Card><Head lang={lang} item={item} /><Err msg="Listen and Repeat necesita la clave gratuita de Azure Speech (Ajustes)." /><Next onClick={() => onNext(null)} label="Saltar" /></Card>;
  const play = async () => { setStage('playing'); await speak(s, lang); setStage('say'); };
  const start = async () => { setErr(''); try { setRec(await startAssessment({ lang, reference: s, onLevel: setLvl })); } catch (e) { setErr(e.message); } };
  const stop = async () => {
    const c = rec; setRec(null);
    try {
      const r = await c.stop();
      const comp = r.empty ? 0 : r.comp, acc = r.empty ? 0 : r.acc;
      const rub = comp >= 95 && acc >= 80 ? 5 : comp >= 85 && acc >= 70 ? 4 : comp >= 70 ? 3 : comp >= 40 ? 2 : comp > 0 ? 1 : 0;
      addAttempts([{ lang, branch: 'speak', sub: 'Listen and Repeat', level: REP_LVL[i] || 'C1', score: rub * 20, kind: 'exam', ref: item.id + '-' + i }]);
      sfx(rub >= 4 ? 'good' : 'bad');
      const nr = [...rows, { s, rub, said: r.text, wav: r.wav }];
      setRows(nr);
      if (i + 1 < item.sentences.length) { setI(i + 1); setStage('listen'); } else setStage('done');
    } catch (e) { setErr(e.message); }
  };
  const avg = rows.length ? rows.reduce((t, r) => t + r.rub, 0) / rows.length : 0;
  return (
    <Card>
      <Head lang={lang} item={item} extra={`${item.title} · frase ${Math.min(i + 1, item.sentences.length)}/7`} />
      {stage !== 'done' && (
        <>
          <div class="hint">Escucha la frase una vez y repítela exactamente.</div>
          {stage === 'listen' && <button class="btn primary" onClick={play}>▶ Escuchar frase {i + 1}</button>}
          {stage === 'playing' && <div class="hint">Escuchando…</div>}
          {stage === 'say' && <RecButton recording={!!rec} level={lvl} onStart={start} onStop={stop} maxSecs={12} />}
        </>
      )}
      <Err msg={err} />
      {rows.map((r, k) => (
        <div class="rep-row">
          <span class="rep-n" style={{ color: scoreColor(r.rub * 20) }}>{r.rub}/5</span>
          <div><div>{r.s}</div><div class="hint">Dijiste: {r.said || '—'}</div></div>
          <button class="mini" onClick={() => playBlob(r.wav)}>▶</button>
        </div>
      ))}
      {stage === 'done' && <div class="result"><ResHead score={avg * 20} label={`media ${avg.toFixed(1)}/5`} /><Next onClick={() => onNext({ score: avg * 20 })} /></div>}
    </Card>
  );
}

// ---------- Grabación libre (entrevista, exposé) ----------
function useFreeRec(lang) {
  const [rec, setRec] = useState(null);
  const [lvl, setLvl] = useState(0);
  const [partial, setPartial] = useState('');
  const start = async () => { setPartial(''); setRec(await startAssessment({ lang, reference: '', onLevel: setLvl, onPartial: setPartial })); };
  const stop = async () => { const c = rec; setRec(null); return c.stop(); };
  return { rec, lvl, partial, start, stop };
}

// ---------- TOEFL: Take an Interview ----------
export function InterviewItem({ lang, item, onNext }) {
  const [i, setI] = useState(0);
  const [stage, setStage] = useState('ask');
  const [answers, setAnswers] = useState([]);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [out, setOut] = useState(null);
  const R = useFreeRec(lang);
  if (!hasAzure() || !hasAI()) return <Card><Head lang={lang} item={item} /><Err msg="La entrevista necesita las claves de Azure (voz) y Gemini (corrección)." /><Next onClick={() => onNext(null)} label="Saltar" /></Card>;
  const q = item.questions[i];
  const ask = async () => { setStage('asking'); await speak(q, lang); setStage('answer'); };
  const start = async () => { setErr(''); try { await R.start(); } catch (e) { setErr(e.message); } };
  const stop = async () => {
    try {
      const r = await R.stop();
      const na = [...answers, { q, text: r.text || '(sin respuesta)', acc: r.acc, flu: r.flu, wav: r.wav }];
      setAnswers(na);
      if (i + 1 < item.questions.length) { setI(i + 1); setStage('ask'); } else finish(na);
    } catch (e) { setErr(e.message); }
  };
  const finish = async (na) => {
    setStage('done'); setBusy('Evaluando con la rúbrica oficial…');
    try {
      const ev = await rateToefl('interview', item, na.map((a, k) => `Q${k + 1}: ${a.q}\nA${k + 1}: ${a.text}`).join('\n'));
      const score = bandToPct(ev.band);
      const accs = na.filter((a) => a.acc != null);
      addAttempts([
        { lang, branch: 'speak', abs: true, sub: 'Take an Interview', level: item.lvl, score, kind: 'exam', ref: item.id },
        ...(accs.length ? [{ lang, branch: 'speak', sub: 'Pronunciación en habla', score: accs.reduce((t, a) => t + a.acc, 0) / accs.length, detail: true }] : []),
      ]);
      logAll(lang, 'speak', ev);
      setOut({ ev, score });
      sfx(ev.band >= 5.5 ? 'great' : ev.band >= 4.5 ? 'good' : 'bad');
    } catch (e) { setErr(e.message); }
    setBusy('');
  };
  return (
    <Card>
      <Head lang={lang} item={item} extra={`${item.title} · pregunta ${Math.min(i + 1, 4)}/4 · 45 s`} />
      {stage !== 'done' && (
        <>
          {stage === 'ask' && <button class="btn primary" onClick={ask}>▶ Escuchar la pregunta {i + 1}</button>}
          {stage === 'asking' && <div class="hint">El entrevistador está hablando…</div>}
          {stage === 'answer' && (<><div class="msg ai" style={{ maxWidth: '100%' }}>{q}</div><RecButton recording={!!R.rec} level={R.lvl} onStart={start} onStop={stop} maxSecs={45} /></>)}
          {R.rec && R.partial && <div class="partial">{R.partial}</div>}
        </>
      )}
      {busy && <div class="hint">{busy}</div>}
      <Err msg={err} />
      {out && (
        <div class="result">
          <Big value={out.score} label={`Rúbrica ${out.ev.rubric}/5 · banda ${out.ev.band}/6`} sub={out.ev.summary} />
          {answers.map((a) => <div class="fix"><b>{a.q}</b><div class="hint">{a.text}</div><button class="mini" onClick={() => playBlob(a.wav)}>▶ mi respuesta</button></div>)}
          {feedbackLists(out.ev)}
          <Next onClick={() => onNext({ score: out.score })} />
        </div>
      )}
    </Card>
  );
}

// ---------- DALF: synthèse / essai ----------
function Docs({ docs, open: o = true }) {
  const [open, setOpen] = useState(o);
  return (
    <div class="docs">
      <button class="more" onClick={() => setOpen(!open)}>{open ? 'Ocultar documentos ▴' : 'Ver documentos ▾'}</button>
      {open && docs.map((d, i) => Array.isArray(d) ? <div class="doc"><b>{d[0]}</b><div>{d[1]}</div></div> : <div class="doc"><b>Document {i + 1}</b><div>{d}</div></div>)}
    </div>
  );
}
export function DWriteItem({ lang, item, onNext }) {
  const key = 'draft-' + item.id;
  const [txt, setTxt] = useState(() => { try { return localStorage.getItem(key) || ''; } catch { return ''; } });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [out, setOut] = useState(null);
  const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
  const synth = item.task === 'synth';
  const max = synth ? 13 : 12;
  const save = (v) => { setTxt(v); try { localStorage.setItem(key, v); } catch {} };
  const go = async () => {
    setBusy(true); setErr('');
    try {
      const ev = await rateDalf(item.task, item, txt);
      const s25 = (ev.score / max) * 25;
      const score = dalfToPct(s25);
      addAttempts([{ lang, branch: 'write', abs: true, sub: synth ? 'Synthèse' : 'Essai argumenté', level: item.lvl, score, kind: 'exam', ref: item.id }]);
      logAll(lang, 'write', ev);
      try { localStorage.removeItem(key); } catch {}
      sfx(ev.score / max >= 0.75 ? 'great' : ev.score / max >= 0.5 ? 'good' : 'bad');
      setOut({ ev, score });
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const range = synth ? `${item.min}–${item.max} palabras` : `${item.min} palabras mínimo`;
  const okLen = synth ? words >= item.min * 0.9 && words <= item.max * 1.1 : words >= item.min;
  return (
    <Card>
      <Head lang={lang} item={item} extra={range} />
      <h3>{item.theme}</h3>
      <Docs docs={item.docs} />
      <div class="q sm">{synth ? 'Vous ferez une synthèse des documents proposés, en 220 à 240 mots. Elle doit être objective (sans opinion personnelle) et comporter un titre.' : item.prompt}</div>
      {!out && (
        <>
          <textarea class="inp write" rows="12" value={txt} onInput={(e) => save(e.target.value)} placeholder="Votre texte (se guarda solo)" />
          <div class="row" style={{ justifyContent: 'space-between' }}>
            <span class="hint" style={{ color: okLen ? 'var(--g)' : 'var(--y)' }}>{words} palabras</span>
            <button class="btn primary" disabled={busy || words < 60 || !hasAI()} onClick={go}>{busy ? 'Corrigiendo…' : 'Entregar'}</button>
          </div>
          {!hasAI() && <div class="hint">La corrección con la rejilla oficial necesita la clave de Gemini.</div>}
          <Err msg={err} />
        </>
      )}
      {out && (
        <div class="result">
          <Big value={out.score} label={`${out.ev.score}/${max} (rejilla DALF)`} sub={out.ev.summary} />
          {feedbackLists(out.ev)}
          <Next onClick={() => onNext({ score: out.score })} />
        </div>
      )}
    </Card>
  );
}

// ---------- DALF: exposé + entretien ----------
export function ExposeItem({ lang, item, onNext }) {
  const [stage, setStage] = useState('prep'); // prep → expose → jury → done
  const [prepMin, setPrepMin] = useState(10);
  const [expose, setExpose] = useState(null);
  const [qa, setQa] = useState([]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [out, setOut] = useState(null);
  const [notes, setNotes] = useState('');
  const R = useFreeRec(lang);
  const clock = useTimer(prepMin);
  if (!hasAzure() || !hasAI()) return <Card><Head lang={lang} item={item} /><Err msg="La producción oral necesita las claves de Azure (voz) y Gemini (jurado y corrección)." /><Next onClick={() => onNext(null)} label="Saltar" /></Card>;
  const start = async () => { setErr(''); try { await R.start(); } catch (e) { setErr(e.message); } };
  const stopExpose = async () => {
    try {
      const r = await R.stop();
      setExpose(r); setStage('jury'); setBusy('Le jury prépare une question…');
      const nq = await juryQuestion(item, r.text, []);
      setQ(nq); setBusy(''); speak(nq, lang);
    } catch (e) { setErr(e.message); setBusy(''); }
  };
  const stopAnswer = async () => {
    try {
      const r = await R.stop();
      const nqa = [...qa, { q, a: r.text || '(sin respuesta)' }];
      setQa(nqa);
      if (nqa.length >= 3) return finish(nqa);
      setBusy('Le jury prépare une question…');
      const nq = await juryQuestion(item, expose.text, nqa.map((x) => x.q));
      setQ(nq); setBusy(''); speak(nq, lang);
    } catch (e) { setErr(e.message); setBusy(''); }
  };
  const finish = async (nqa) => {
    setStage('done'); setBusy('Le jury délibère…');
    try {
      const full = `EXPOSÉ: ${expose.text}\n\nENTRETIEN:\n` + nqa.map((x) => `Jury: ${x.q}\nCandidate: ${x.a}`).join('\n');
      const ev = await rateDalf('oral', item, full);
      const score = dalfToPct(ev.score);
      addAttempts([
        { lang, branch: 'speak', abs: true, sub: 'Exposé + entretien', level: item.lvl, score, kind: 'exam', ref: item.id },
        ...(expose.acc != null ? [{ lang, branch: 'speak', sub: 'Pronunciación en habla', score: expose.acc, detail: true }] : []),
      ]);
      logAll(lang, 'speak', ev);
      setOut({ ev, score });
      sfx(ev.score >= 18 ? 'great' : ev.score >= 12.5 ? 'good' : 'bad');
    } catch (e) { setErr(e.message); }
    setBusy('');
  };
  const mins = expose ? Math.round(expose.secs / 60) : 0;
  return (
    <Card>
      <Head lang={lang} item={item} />
      <h3>{item.theme}</h3>
      <div class="q sm"><b>Problématique :</b> {item.question}</div>
      {stage === 'prep' && (
        <>
          <Docs docs={item.docs} />
          <div class="row">
            <span class="hint">Preparación ({prepMin} min · en el examen son 60): <b>{clock}</b></span>
            <select class="inp" style={{ maxWidth: '110px' }} value={prepMin} onChange={(e) => setPrepMin(+e.target.value)}>{[5, 10, 20, 60].map((m) => <option value={m}>{m} min</option>)}</select>
          </div>
          <textarea class="inp" rows="5" value={notes} onInput={(e) => setNotes(e.target.value)} placeholder="Tu plan: introducción, problemática, 2-3 partes, conclusión" />
          <button class="btn primary wide" onClick={() => setStage('expose')}>Empezar el exposé</button>
        </>
      )}
      {stage === 'expose' && (
        <>
          {notes && <div class="transcript">{notes}</div>}
          <div class="hint">Exposé de unos 5-10 minutos (en el examen, unos 10). Toca para terminar.</div>
          <RecButton recording={!!R.rec} level={R.lvl} onStart={start} onStop={stopExpose} maxSecs={720} />
          {R.rec && R.partial && <div class="partial">{R.partial.slice(-300)}</div>}
        </>
      )}
      {stage === 'jury' && (
        <>
          <div class="hint">Exposé grabado ({mins} min). Entretien con el jurado: pregunta {qa.length + 1}/3.</div>
          {q && <div class="msg ai" style={{ maxWidth: '100%' }}>{q} <button class="mini" onClick={() => speak(q, lang)}>▶</button></div>}
          {q && !busy && <RecButton recording={!!R.rec} level={R.lvl} onStart={start} onStop={stopAnswer} maxSecs={180} />}
        </>
      )}
      {busy && <div class="hint">{busy}</div>}
      <Err msg={err} />
      {out && (
        <div class="result">
          <Big value={out.score} label={`${out.ev.score}/25 (rejilla DALF)`} sub={out.ev.summary} />
          {feedbackLists(out.ev)}
          {expose && <button class="btn ghost sm" onClick={() => playBlob(expose.wav)}>▶ Mi exposé</button>}
          <Next onClick={() => onNext({ score: out.score })} />
        </div>
      )}
    </Card>
  );
}

export const EXAM_COMPONENTS = { gwrite: (p) => <WriteItem {...p} item={{ ...p.item, task: p.item.prompt }} />, gspeak: (p) => <FluItem {...p} />, ctw: CtwItem, read: ReadItem, listen: ListenItem, choose: ChooseItem, build: BuildItem, twrite: TWriteItem, repeat: RepeatItem, interview: InterviewItem, dwrite: DWriteItem, expose: ExposeItem };
