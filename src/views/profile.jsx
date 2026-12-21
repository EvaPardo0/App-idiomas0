// Perfil: todo lo que no depende de un idioma concreto (racha, XP, nivel de jugador, hitos)
// y un resumen del nivel en cada idioma.
import { useStore } from '../store.js';
import { stats, milestoneState } from '../game.js';
import { tree, fmt, scoreColor } from '../scoring.js';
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
        <div class="hint">XP: nota/10 por ejercicio, +2 si sacas ≥80 y +5 si sacas ≥90, multiplicado por nivel (B2 ×1,2 · C1 ×1,5 · C2 ×2). Las rachas de aciertos suman bonus. La racha diaria cuenta los días en que llegas a {g.goal} XP.</div>
      </Card>
    </div>
  );
}
