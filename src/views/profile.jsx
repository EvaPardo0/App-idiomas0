// Perfil: todo lo que no depende de un idioma concreto (racha, XP, nivel de jugador, hitos)
// y un resumen del nivel en cada idioma.
import { useStore } from '../store.js';
import { stats, milestoneState } from '../game.js';
import { tree, fmt, scoreColor, BANDS } from '../scoring.js';
import { useState } from 'preact/hooks';
import { Bar, Card, Level, Ring, Big, Up } from '../ui.jsx';
import { prevTree, deltaOf } from '../progress.js';
import { hasAzure } from '../speech.js';
import { THEMES } from '../themes.js';
import { hasAI } from '../ai.js';
import { LANG_NAME } from '../util.js';
import { Immersion, ExamPill, LangProgress } from './home.jsx';
import { examEquivalent } from '../exams.js';

export function Profile({ openLang, go }) {
  useStore();
  const g = stats();
  const maxW = Math.max(g.goal, ...g.week.map((w) => w.xp));
  const st = useStore();
  return (
    <div>
      {(!hasAzure() || !hasAI()) && (
        <div class="warn-line" onClick={() => go('settings')}>
          Faltan claves gratuitas ({[!hasAzure() && 'Azure', !hasAI() && 'Gemini'].filter(Boolean).join(' y ')}) para voz y correcciones · <b>Configurar →</b>
        </div>
      )}
      {['en', 'fr', 'it', 'ar'].filter((l) => l === 'en' || l === 'fr' || st.attempts.some((a) => a.lang === l)).map((l) => {
        const t = tree(st.attempts, l);
        const prev = prevTree(st.attempts, l);
        const pb = (id) => prev && prev.branches.find((x) => x.id === id);
        return (
          <Card class="lang-card" style={{ '--acc2': THEMES[l].acc, '--tint': THEMES[l].tint, '--acc': THEMES[l].hero }}>
            <div class="home-top" onClick={() => openLang(l)}>
              <Big value={t.global} label={LANG_NAME[l]} sub={t.global == null ? 'Sin datos aún' : t.next ? `${Math.ceil(t.next.gap)} ${Math.ceil(t.next.gap) === 1 ? 'punto' : 'puntos'} para ${t.next.name}` : 'Nivel máximo'} />
              <div class="home-lvl">
                <div class="hint">Nivel</div>
                <div class="cefr">{t.global == null ? '—' : t.level}</div>
                <div class="hint">Mi nivel</div>
              </div>
            </div>
            <ExamPill lang={l} t={t} open prev={prev} />
            {t.global != null && <LangProgress lang={l} />}
            <h5>Todas las habilidades</h5>
            {t.branches.map((b) => (
              <div class="mini-br">
                <span>{b.name}</span>
                <div class="bar-track"><div class="bar-fill" style={{ width: (b.score || 0) + '%', background: scoreColor(b.score) }} /></div>
                <b style={{ color: scoreColor(b.score) }}>{fmt(b.score)}<Up d={deltaOf(b.score, pb(b.id)?.score)} small /></b>
                {b.score != null ? <Level name={b.level.name} /> : <span class="lvl">—</span>}
              </div>
            ))}
            <button class="btn ghost wide" onClick={() => openLang(l)}>Practicar {LANG_NAME[l].toLowerCase()} →</button>
          </Card>
        );
      })}
      <div class="stats">
        <Ring value={g.today} max={g.goal} label={<><b>{g.today}</b><small>/{g.goal} hoy</small></>} />
        <div class="stat"><b>{g.streak}</b><small>días de racha</small><small>mejor: {g.best}</small></div>
        <div class="stat lvlbox">
          <b>Nv. {g.level.lvl}</b>
          <div class="bar-track"><div class="bar-fill" style={{ width: (100 * g.level.into) / g.level.need + '%', background: 'var(--acc2)' }} /></div>
          <small>{g.level.into}/{g.level.need} XP · {g.total} en total</small>
        </div>
        <div class="week">
          {g.week.map((w) => (
            <div class="wk"><div class="wk-b" style={{ height: Math.max(3, (34 * w.xp) / maxW) + 'px', background: w.xp >= g.goal ? 'var(--g)' : 'var(--acc2)' }} /><small>{w.d}</small></div>
          ))}
        </div>
      </div>



      <Immersion g={g} />

      <Card>
        <h3>Hitos</h3>
        {milestoneState(g).map((m) => (
          <Bar small label={`${m.label} · ${m.done}/${m.total}`} value={m.next ? (100 * m.v) / m.next : 100} right={m.next ? `${m.v} / ${m.next}` : `${m.v} ✓`} />
        ))}
      </Card>
      <HowItWorks goal={g.goal} />
    </div>
  );
}

function HowItWorks({ goal }) {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <div class="branch-h" onClick={() => setOpen(!open)} style={{ marginBottom: '0' }}>
        <div class="branch-name"><span class="chev">{open ? '▾' : '▸'}</span> Cómo funcionan las notas</div>
      </div>
      {open && (
        <div class="how">
          <div class="scale">{BANDS.map(([n, v], i) => <span><b>{n}</b> {i === 0 ? '<50' : v + (BANDS[i + 1] ? '–' + (BANDS[i + 1][1] - 1) : '+')}</span>)}</div>
          <p>La nota de cada habilidad es tu nivel en ella, con esta escala. La nota del idioma es la media de las habilidades que ya has practicado.</p>
          <p>En vocabulario, gramática, comprensión y escritura cuenta la dificultad del ejercicio: acertar uno C2 sube mucho y fallar uno B1 baja mucho. En pronunciación y fluidez es la calidad medida en tu audio.</p>
          <p><b>XP:</b> cada ejercicio da su nota/10, más un extra si sacas 80 o 90, multiplicado por el nivel del ejercicio (B2 ×1,2 · C1 ×1,5 · C2 ×2). Los aciertos seguidos suman bonus.</p>
          <p><b>Racha:</b> días seguidos llegando a tu objetivo de {goal} XP (lo cambias en Ajustes).</p>
        </div>
      )}
    </Card>
  );
}
