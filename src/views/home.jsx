// Inicio: árbol de notas del idioma, nivel CEFR y evolución.
import { useEffect, useState, useMemo } from 'preact/hooks';
import { useStore, getState, update, uid } from '../store.js';
import { tree, fmt, scoreColor, BANDS } from '../scoring.js';
import { Big, Bar, Card, Level, Spark, Ring, Up, ProgressChart } from '../ui.jsx';
import { prevTree, dailySeries, recentSeries, deltaOf } from '../progress.js';
import { stats, milestoneState } from '../game.js';
import { today, LANG_NAME } from '../util.js';
import { isDue } from '../srs.js';
import { content } from '../util.js';
import { hasAzure } from '../speech.js';
import { hasAI } from '../ai.js';
import { examEquivalent } from '../exams.js';

export function snapshot(lang) {
  const t = tree(getState().attempts, lang);
  if (t.global == null) return;
  const day = today();
  const snap = { day, lang, global: t.global, branches: Object.fromEntries(t.branches.map((b) => [b.id, b.score])) };
  update((s) => ({ history: [...s.history.filter((h) => !(h.day === day && h.lang === lang)), snap].slice(-800) }));
}

import { pctToBand, pctToDalf } from '../exams.js';
const eqOf = (b) => (b.lang === 'fr' ? `≈ ${pctToDalf(b.score).toFixed(1).replace('.', ',')}/25 en el DALF C1` : `≈ banda ${pctToBand(b.score)}/6 en el TOEFL`);
// nota de un tipo de ejercicio dentro de una rama: media de sus subramas
export function subVal(b, subs) {
  if (!subs || !b) return null;
  if (typeof subs === 'function') return subs(b);
  const l = [...b.subs, ...b.details].filter((x) => subs.includes(x.name));
  return l.length ? { score: l.reduce((t, x) => t + x.score, 0) / l.length } : null;
}

export function Branch({ b, actions, extra, prev }) {
  const st = useStore();
  const [open, setOpen] = useState(false);
  const pb = prev && prev.branches.find((x) => x.id === b.id);
  const d = deltaOf(b.score, pb && pb.score);
  return (
    <div class={'card skill sk-' + b.id}>
      <div class="branch-h click" onClick={() => setOpen(!open)}>
        <div class="branch-name">{b.name}</div>
        {b.score != null && <Level name={b.level.name} />}
        <span class="branch-n" style={{ color: scoreColor(b.score) }}>{fmt(b.score)}</span>
        <Up d={d} />
        <span class="chev">{open ? '▴' : '▾'}</span>
      </div>
      <div class="bar-track"><div class="bar-fill" style={{ width: (b.score || 0) + '%', background: scoreColor(b.score) }} /></div>
      {b.exam && b.score != null && <div class="exam-eq">{eqOf(b)}</div>}
      {open && <BranchProgress b={b} actions={actions} attempts={st.attempts} />}
      {actions && (
        <div class="acts">
          {actions.map(([t, dsc, fn, subs]) => {
            const v = subVal(b, subs);
            const pv = Array.isArray(subs) ? subVal(pb, subs) : null;
            return (
              <button class="act" onClick={fn}>
                <span class="act-top"><b>{t}</b>{v && v.score != null && <span class="act-n" style={{ color: scoreColor(v.score) }}>{Math.round(v.score)}<Up d={deltaOf(v.score, pv && pv.score)} small /></span>}</span>
                {v && v.score != null ? (
                  <span class="act-bar"><span style={{ width: v.score + '%', background: scoreColor(v.score) }} /></span>
                ) : (
                  <small>{(v && v.label) || dsc || 'sin hacer'}</small>
                )}
              </button>
            );
          })}
        </div>
      )}
      {extra}
    </div>
  );
}

// Evolución de una habilidad: nota al cierre de cada día + últimos intentos de cada ejercicio
function BranchProgress({ b, actions, attempts }) {
  const pick = (t) => t.branches.find((x) => x.id === b.id)?.score;
  const series = useMemo(() => { const d = dailySeries(attempts, b.lang, pick); return d.filter((p) => p.v != null).length >= 2 ? d : recentSeries(attempts.filter((a) => a.branch === b.id), b.lang, () => null).length ? recentSeries(attempts, b.lang, pick).filter((p, i, arr) => i === 0 || p.v !== arr[i - 1].v || i === arr.length - 1) : []; }, [attempts.length, b.id, b.lang]);
  const first = series.find((p) => p.v != null), last = series[series.length - 1];
  const rows = (actions || []).filter(([, , , subs]) => Array.isArray(subs)).map(([t, , , subs]) => {
    const raw = attempts.filter((a) => a.lang === b.lang && a.branch === b.id && subs.includes(a.sub)).slice(-15).map((a) => a.score);
    return { t, raw, v: subVal(b, subs) };
  }).filter((r) => r.raw.length);
  return (
    <div class="bprog">
      <div class="trend">Evolución{first && last && last.v != null && first !== last ? <> · desde el {first.label}: <Up d={deltaOf(last.v, first.v)} /></> : null}</div>
      <ProgressChart series={series} />
      {rows.length > 0 && <div class="trend">Últimos intentos</div>}
      {rows.map((r) => (
        <div class="prog-row">
          <span>{r.t}</span>
          <Spark values={r.raw} w={70} h={22} />
          <b style={{ color: scoreColor(r.v && r.v.score) }}>{r.v ? Math.round(r.v.score) : '—'}</b>
          <span class="hint">{r.raw.length}×</span>
        </div>
      ))}
    </div>
  );
}

export function LangHeader({ lang, go }) {
  const st = useStore();
  const t = tree(st.attempts, lang);
  const prev = useMemo(() => prevTree(st.attempts, lang), [st.attempts.length, lang]);
  const [chart, setChart] = useState(false);
  const due = content(lang).vocab.filter((v) => isDue(v.id)).length;
  useEffect(() => snapshot(lang), [lang]);
  const todayN = st.attempts.filter((a) => a.lang === lang && !a.detail && new Date(a.ts).toISOString().slice(0, 10) === today()).length;
  return (
    <div>
      <Card class="lang-head">
        <div class="lh-row">
          <div class="lh-score" style={{ color: scoreColor(t.global) }} onClick={() => setChart(!chart)}>{fmt(t.global)}<Up d={deltaOf(t.global, prev && prev.global)} /><span class="chev lh-chev">{chart ? '▴' : '▾'}</span></div>
          <div class="lh-mid">
            <div class="lh-name">{LANG_NAME[lang]} {t.global != null && <Level name={t.level} />}<span class="lh-sub">mi nivel</span></div>
            <div class="hint">{t.global == null ? 'Sin datos aún' : t.next ? `${Math.ceil(t.next.gap)} ${Math.ceil(t.next.gap) === 1 ? 'punto' : 'puntos'} para ${t.next.name}` : 'Nivel máximo'}{due > 0 ? ` · ${due} tarjetas para hoy` : ''}</div>
          </div>
        </div>
        {chart && <LangProgress lang={lang} />}
        <ExamPill lang={lang} t={t} prev={prev} />
        {!st.diag[lang] ? (
          <button class="btn primary wide" onClick={() => go('diag')}>Hacer el diagnóstico inicial (~25 min)</button>
        ) : (
          <div class="sess-row">
            <button class="btn primary" onClick={() => go('session')}>Sesión de hoy · {st.settings.minutes} min</button>
            <button class="btn" onClick={() => go('quick')}>Rato corto · 5 min</button>
          </div>
        )}
      </Card>
    </div>
  );
}

// Evolución de "Mi nivel" y de la nota de examen día a día
export function LangProgress({ lang }) {
  const st = useStore();
  const pick = (t) => t.global, pickE = (t) => t.exam;
  const dg = useMemo(() => dailySeries(st.attempts, lang, pick), [st.attempts.length, lang]);
  const daily = dg.filter((p) => p.v != null).length >= 2;
  const g = useMemo(() => (daily ? dg : recentSeries(st.attempts, lang, pick)), [st.attempts.length, lang, daily]);
  const e = useMemo(() => (daily ? dailySeries(st.attempts, lang, pickE) : recentSeries(st.attempts, lang, pickE)), [st.attempts.length, lang, daily]);
  const f = g.find((p) => p.v != null), l = g[g.length - 1];
  if (g.filter((p) => p.v != null).length < 2) return null;
  return (
    <div class="bprog">
      <div class="trend">{daily ? 'Mi nivel · por días' : 'Mi nivel · hoy'}{f && l && l.v != null && f !== l ? <> · <Up d={deltaOf(l.v, f.v)} /></> : null}</div>
      <ProgressChart series={g} />
      {e.filter((p) => p.v != null).length >= 2 && <><div class="trend">Nota de examen</div><ProgressChart series={e} h={110} /></>}
    </div>
  );
}

const IMM_TYPES = ['Podcast / radio', 'Serie / película', 'Lectura', 'Conversación real', 'Vídeo / YouTube', 'Clase'];
export function Immersion({ g }) {
  const st = useStore();
  const [lang, setLang] = useState(st.settings.lang);
  const [type, setType] = useState(IMM_TYPES[0]);
  const add = (min) => update((s) => ({ immersion: [...(s.immersion || []), { id: uid(), ts: Date.now(), lang, min, type }] }));
  const recent = (st.immersion || []).filter((x) => x.lang === lang).slice(-4).reverse();
  return (
    <Card>
      <h3>Inmersión</h3>
      <div class="hint">Esta semana: <b>{g.immWeek} min</b></div>
      <div class="chips" style={{ marginTop: '8px' }}>{['en', 'fr'].map((l) => <button class={lang === l ? 'on' : ''} onClick={() => setLang(l)}>{LANG_NAME[l]}</button>)}</div>
      <div class="chips">{IMM_TYPES.map((t) => <button class={type === t ? 'on' : ''} onClick={() => setType(t)}>{t}</button>)}</div>
      <div class="row" style={{ marginTop: '0' }}>{[10, 20, 30, 45, 60].map((m) => <button class="btn sm" onClick={() => add(m)}>+{m} min</button>)}</div>
      {recent.map((x) => <div class="hint">{new Date(x.ts).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })} · {x.type} · {x.min} min</div>)}
    </Card>
  );
}

// Nota de examen (solo secciones oficiales) con su equivalencia y el desglose por partes
export function ExamPill({ lang, t, open: o = false, prev }) {
  const [open, setOpen] = useState(o);
  const e = examEquivalent(lang, t);
  const name = lang === 'en' ? 'TOEFL' : 'DALF C1';
  return (
    <div class="exam-pill">
      <div class="ep-top" onClick={() => setOpen(!open)}>
        <span class="ep-l">Nota de examen</span>
        <b style={{ color: scoreColor(t.exam) }}>{t.exam == null ? '—' : Math.round(t.exam) + '%'}<Up d={deltaOf(t.exam, prev && prev.exam)} small /></b>
        <span class="ep-eq">{e.label || `Sin datos de ${name} aún`}</span>
        <span class="chev">{open ? '▴' : '▾'}</span>
      </div>
      {open && (
        <div class="ep-body">
          {t.branches.filter((b) => b.exam).map((b, i) => (
            <div class="mini-br">
              <span>{b.name}</span>
              <div class="bar-track"><div class="bar-fill" style={{ width: (b.score || 0) + '%', background: scoreColor(b.score) }} /></div>
              <b style={{ color: scoreColor(b.score) }}>{fmt(b.score)}</b>
              <span class="ep-off">{e.per[i][1]}</span>
            </div>
          ))}
          {e.warn && <div class="hint" style={{ color: 'var(--r)' }}>{e.warn}</div>}
        </div>
      )}
    </div>
  );
}
