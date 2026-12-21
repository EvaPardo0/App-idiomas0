// Perfil: todo lo que no depende de un idioma concreto (racha, XP, nivel de jugador, hitos)
// y un resumen del nivel en cada idioma.
import { useStore } from '../store.js';
import { stats, milestoneState } from '../game.js';
import { tree, fmt, scoreColor, BANDS } from '../scoring.js';
import { useState } from 'preact/hooks';
import { Bar, Card, Level, Ring } from '../ui.jsx';
import { LANG_NAME } from '../util.js';
import { Immersion } from './home.jsx';

export function Profile({ openLang }) {
  useStore();
  const g = stats();
  const maxW = Math.max(g.goal, ...g.week.map((w) => w.xp));
  const st = useStore();
  return (
    <div>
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

      <Card>
        <h3>Tus idiomas</h3>
        {['en', 'fr'].map((l) => {
          const t = tree(st.attempts, l);
          return (
            <div class="lang-row" onClick={() => openLang(l)}>
              <div class="lang-top">
                <b>{LANG_NAME[l]}</b>
                <span class="lang-n" style={{ color: scoreColor(t.global) }}>{fmt(t.global)}</span>
                {t.global != null && <Level name={t.level} />}
              </div>
              <div class="lang-br">
                {t.branches.filter((b) => b.score != null).map((b) => <span>{b.name.split(' ')[0]} <b style={{ color: scoreColor(b.score) }}>{fmt(b.score)}</b></span>)}
                {t.global == null && <span class="hint">Sin datos aún</span>}
              </div>
            </div>
          );
        })}
      </Card>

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
