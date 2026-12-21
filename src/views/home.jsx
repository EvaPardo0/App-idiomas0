// Inicio: árbol de notas del idioma, nivel CEFR y evolución.
import { useEffect, useState } from 'preact/hooks';
import { useStore, getState, update, uid } from '../store.js';
import { tree, fmt, scoreColor, BANDS } from '../scoring.js';
import { Big, Bar, Card, Level, Spark, Ring } from '../ui.jsx';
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
export function Branch({ b, actions, extra }) {
  const [open, setOpen] = useState(false);
  const nx = b.level.next;
  const groups = {};
  for (const d of b.details) (groups[d.group || 'Detalle'] = groups[d.group || 'Detalle'] || []).push(d);
  return (
    <div class={'card skill sk-' + b.id}>
      <div class="branch-h" onClick={() => setOpen(!open)}>
        <div class="branch-name">{b.name}</div>
        <Level name={b.level.name} />
        <span class="branch-n" style={{ color: scoreColor(b.score) }}>{fmt(b.score)}</span>
      </div>
      <div class="bar-track"><div class="bar-fill" style={{ width: (b.score || 0) + '%', background: scoreColor(b.score) }} /></div>
      {actions && (
        <div class="acts">
          {actions.map(([t, d, fn]) => (
            <button class="act" onClick={fn}><b>{t}</b>{d && <small>{d}</small>}</button>
          ))}
        </div>
      )}
      {extra}
      <button class="more" onClick={() => setOpen(!open)}>{open ? 'Ocultar detalle ▴' : 'Ver mi detalle ▾'}</button>
      {open && (
        <div class="branch-body">
          {b.exam && b.score != null && <div class="exam-eq">{eqOf(b)}</div>}
          <div class="next">{b.score == null ? 'Sin datos aún' : nx ? `${Math.ceil(nx.gap)} ${Math.ceil(nx.gap) === 1 ? 'punto' : 'puntos'} para ${nx.name}` : 'Nivel máximo'} · {b.n} ejercicios</div>
          {b.level.per.some((p) => p.raw) && <h5>Acierto según dificultad del ejercicio</h5>}
          {b.level.per.filter((p) => p.raw).map((p) => (
            <Bar small label={'Ejercicios ' + p.L} value={p.score} right={`${fmt(p.score)} (${p.raw})`} />
          ))}
          {b.subs.length > 0 && <h5>{b.id === 'vocab' ? 'Temas' : b.id === 'gram' ? 'Puntos gramaticales' : 'Ejercicios'}</h5>}
          {b.subs.map((s) => <Bar small label={s.name} value={s.score} right={`${fmt(s.score)} · últ. ${fmt(s.last)}`} />)}
          {Object.entries(groups).map(([g, list]) => (
            <>
              <h5>{g}</h5>
              {list.map((d) => <Bar small label={d.name.startsWith('ph:') ? '/' + d.name.slice(3) + '/' : d.name} value={d.score} right={`${fmt(d.score)} (${d.n})`} />)}
            </>
          ))}
          {!b.n && <div class="hint">Todavía sin datos.</div>}
        </div>
      )}
    </div>
  );
}

export function LangHeader({ lang, go }) {
  const st = useStore();
  const t = tree(st.attempts, lang);
  const hist = st.history.filter((h) => h.lang === lang).map((h) => h.global);
  const due = content(lang).vocab.filter((v) => isDue(v.id)).length;
  useEffect(() => snapshot(lang), [lang]);
  const todayN = st.attempts.filter((a) => a.lang === lang && !a.detail && new Date(a.ts).toISOString().slice(0, 10) === today()).length;
  return (
    <div>
      {(!hasAzure() || !hasAI()) && (
        <div class="warn-line" onClick={() => go('settings')}>
          Faltan claves gratuitas ({[!hasAzure() && 'Azure', !hasAI() && 'Gemini'].filter(Boolean).join(' y ')}) para voz y correcciones · <b>Configurar →</b>
        </div>
      )}
      <Card class="lang-head">
        <div class="lh-row">
          <div class="lh-score" style={{ color: scoreColor(t.global) }}>{fmt(t.global)}</div>
          <div class="lh-mid">
            <div class="lh-name">{LANG_NAME[lang]} {t.global != null && <Level name={t.level} />}<span class="lh-sub">mi nivel</span></div>
            <div class="hint">{t.global == null ? 'Sin datos aún' : t.next ? `${Math.ceil(t.next.gap)} ${Math.ceil(t.next.gap) === 1 ? 'punto' : 'puntos'} para ${t.next.name}` : 'Nivel máximo'}{due > 0 ? ` · ${due} tarjetas para hoy` : ''}</div>
          </div>
        </div>
        <ExamPill lang={lang} t={t} />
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
      <div class="hint">Apunta lo que escuchas, lees o hablas fuera de la app. Suma 1 XP por minuto (máx. 90 al día). Esta semana: <b>{g.immWeek} min</b>.</div>
      <div class="chips" style={{ marginTop: '8px' }}>{['en', 'fr'].map((l) => <button class={lang === l ? 'on' : ''} onClick={() => setLang(l)}>{LANG_NAME[l]}</button>)}</div>
      <div class="chips">{IMM_TYPES.map((t) => <button class={type === t ? 'on' : ''} onClick={() => setType(t)}>{t}</button>)}</div>
      <div class="row" style={{ marginTop: '0' }}>{[10, 20, 30, 45, 60].map((m) => <button class="btn sm" onClick={() => add(m)}>+{m} min</button>)}</div>
      {recent.map((x) => <div class="hint">{new Date(x.ts).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })} · {x.type} · {x.min} min</div>)}
    </Card>
  );
}

// Nota de examen (solo secciones oficiales) con su equivalencia y el desglose por partes
export function ExamPill({ lang, t, open: o = false }) {
  const [open, setOpen] = useState(o);
  const e = examEquivalent(lang, t);
  const name = lang === 'en' ? 'TOEFL' : 'DALF C1';
  return (
    <div class="exam-pill">
      <div class="ep-top" onClick={() => setOpen(!open)}>
        <span class="ep-l">Nota de examen</span>
        <b style={{ color: scoreColor(t.exam) }}>{t.exam == null ? '—' : Math.round(t.exam) + '%'}</b>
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
          <div class="hint">Solo cuentan las secciones del examen, con su formato real. Tu nivel de arriba incluye además vocabulario, pronunciación y gramática.</div>
        </div>
      )}
    </div>
  );
}
