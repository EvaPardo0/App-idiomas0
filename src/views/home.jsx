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

export function snapshot(lang) {
  const t = tree(getState().attempts, lang);
  if (t.global == null) return;
  const day = today();
  const snap = { day, lang, global: t.global, branches: Object.fromEntries(t.branches.map((b) => [b.id, b.score])) };
  update((s) => ({ history: [...s.history.filter((h) => !(h.day === day && h.lang === lang)), snap].slice(-800) }));
}

function Branch({ b }) {
  const [open, setOpen] = useState(false);
  const nx = b.level.next;
  const groups = {};
  for (const d of b.details) (groups[d.group || 'Detalle'] = groups[d.group || 'Detalle'] || []).push(d);
  return (
    <div class="branch">
      <div class="branch-h" onClick={() => setOpen(!open)}>
        <div class="branch-name">
          <span class="chev">{open ? '▾' : '▸'}</span> {b.name}
        </div>
        <Level name={b.level.name} />
        <span class="branch-n" style={{ color: scoreColor(b.score) }}>{fmt(b.score)}</span>
      </div>
      <div class="bar-track"><div class="bar-fill" style={{ width: (b.score || 0) + '%', background: scoreColor(b.score) }} /></div>
      <div class="next">
        {b.score == null ? 'Sin datos aún' : nx ? `${Math.ceil(nx.gap)} puntos para ${nx.name}` : 'Nivel máximo'} · {b.n} ejercicios
      </div>
      {open && (
        <div class="branch-body">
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

export function Home({ lang, go }) {
  const st = useStore();
  const t = tree(st.attempts, lang);
  const hist = st.history.filter((h) => h.lang === lang).map((h) => h.global);
  const due = content(lang).vocab.filter((v) => isDue(v.id)).length;
  useEffect(() => snapshot(lang), [lang]);
  const todayN = st.attempts.filter((a) => a.lang === lang && !a.detail && new Date(a.ts).toISOString().slice(0, 10) === today()).length;
  const g = stats();
  const maxW = Math.max(g.goal, ...g.week.map((w) => w.xp));
  return (
    <div>
      <div class="stats">
        <Ring value={g.today} max={g.goal} label={<><b>{g.today}</b><small>/{g.goal}</small></>} />
        <div class="stat"><b>{g.streak}</b><small>días de racha</small></div>
        <div class="stat lvlbox">
          <b>Nv. {g.level.lvl}</b>
          <div class="bar-track"><div class="bar-fill" style={{ width: (100 * g.level.into) / g.level.need + '%', background: 'var(--acc2)' }} /></div>
          <small>{g.level.into}/{g.level.need} XP</small>
        </div>
        <div class="week">
          {g.week.map((w) => (
            <div class="wk"><div class="wk-b" style={{ height: Math.max(3, (34 * w.xp) / maxW) + 'px', background: w.xp >= g.goal ? 'var(--g)' : 'var(--acc2)' }} /><small>{w.d}</small></div>
          ))}
        </div>
      </div>
      {(!hasAzure() || !hasAI()) && (
        <Card class="warn">
          <b>Configura las claves gratuitas</b>
          <div class="hint">{!hasAzure() && 'Azure Speech (pronunciación, fluidez y voz nativa). '}{!hasAI() && 'Gemini (corrección de habla libre y respuestas escritas).'}</div>
          <button class="btn sm" onClick={() => go('settings')}>Ir a Ajustes</button>
        </Card>
      )}
      <Card>
        <div class="home-top">
          <Big value={t.global} label={LANG_NAME[lang]} sub={t.global == null ? null : t.next ? `${Math.ceil(t.next.gap)} puntos para ${t.next.name}` : 'Nivel máximo'} />
          <div class="home-lvl">
            <div class="hint">Nivel</div>
            <div class="cefr">{t.global == null ? '—' : t.level}</div>
            <div class="hint">{t.evaluated}/{t.branches.length} habilidades</div>
          </div>
        </div>
        <Spark values={hist} />
        <div class="row">
          {!st.diag[lang] ? (
            <button class="btn primary wide" onClick={() => go('diag')}>Hacer el diagnóstico inicial (~25 min)</button>
          ) : (
            <button class="btn primary wide" onClick={() => go('session')}>Sesión de hoy · {st.settings.minutes} min{todayN ? ` · llevas ${todayN}` : ''}</button>
          )}
        </div>
        {due > 0 && <div class="hint">{due} tarjetas para repasar hoy.</div>}
      </Card>
      <Card>
        <h3>Ramas</h3>
        {t.branches.map((b) => <Branch b={b} />)}
        <div class="scale">{BANDS.map(([n, v], i) => <span><b>{n}</b> {i === 0 ? '<50' : v + (BANDS[i + 1] ? '–' + (BANDS[i + 1][1] - 1) : '+')}</span>)}</div>
        <div class="hint">La nota de cada habilidad es directamente tu nivel. En vocabulario, gramática, comprensión y escritura se calcula según la dificultad de cada ejercicio: acertar uno C2 sube mucho y fallar uno B1 baja mucho. La nota del idioma es la media de las habilidades que ya has practicado.</div>
      </Card>
      <Immersion lang={lang} g={g} />
      <Card>
        <h3>Hitos</h3>
        {milestoneState(g).map((m) => (
          <Bar small label={`${m.label} · ${m.done}/${m.total}`} value={m.next ? (100 * m.v) / m.next : 100} right={m.next ? `${m.v} / ${m.next}` : `${m.v} ✓`} />
        ))}
        <div class="hint">XP: nota/10 por ejercicio, +2 si sacas ≥80 y +5 si sacas ≥90, multiplicado por nivel (B2 ×1,2 · C1 ×1,5 · C2 ×2). Las rachas de aciertos suman bonus. La racha diaria cuenta los días en que llegas a {g.goal} XP.</div>
      </Card>
      {st.diag[lang] && <button class="btn ghost wide" onClick={() => go('diag')}>Repetir diagnóstico</button>}
    </div>
  );
}

const IMM_TYPES = ['Podcast / radio', 'Serie / película', 'Lectura', 'Conversación real', 'Vídeo / YouTube', 'Clase'];
function Immersion({ lang, g }) {
  const st = useStore();
  const [type, setType] = useState(IMM_TYPES[0]);
  const add = (min) => update((s) => ({ immersion: [...(s.immersion || []), { id: uid(), ts: Date.now(), lang, min, type }] }));
  const recent = (st.immersion || []).filter((x) => x.lang === lang).slice(-4).reverse();
  return (
    <Card>
      <h3>Inmersión</h3>
      <div class="hint">Apunta lo que escuchas, lees o hablas fuera de la app. Suma 1 XP por minuto (máx. 90 al día). Esta semana: <b>{g.immWeek} min</b>.</div>
      <div class="chips" style={{ marginTop: '8px' }}>{IMM_TYPES.map((t) => <button class={type === t ? 'on' : ''} onClick={() => setType(t)}>{t}</button>)}</div>
      <div class="row" style={{ marginTop: '0' }}>{[10, 20, 30, 45, 60].map((m) => <button class="btn sm" onClick={() => add(m)}>+{m} min</button>)}</div>
      {recent.map((x) => <div class="hint">{new Date(x.ts).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })} · {x.type} · {x.min} min</div>)}
    </Card>
  );
}
