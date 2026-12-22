// Ejecuta una lista de bloques (sesión diaria, diagnóstico o práctica suelta) y muestra el resumen con notas.
import { useMemo, useState } from 'preact/hooks';
import { Block } from '../exercises.jsx';
import { useStore, update } from '../store.js';
import { tree, BRANCHES, fmt, scoreColor } from '../scoring.js';
import { Big, Bar, Delta, Card, Level, Sheet } from '../ui.jsx';
import { useBack } from '../back.js';
import { snapshot } from './home.jsx';
import { stats } from '../game.js';
import { sfx } from '../sound.js';
import { useEffect } from 'preact/hooks';

export function Run({ lang, blocks, diag, title, onExit, minutes }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (!minutes) return; const iv = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(iv); }, []);
  const st = useStore();
  const t0 = useMemo(() => Date.now(), []);
  const before = useMemo(() => tree(st.attempts, lang), []);
  const g0 = useMemo(() => stats(), []);
  const [bi, setBi] = useState(0);
  const [res, setRes] = useState([]);
  const done = bi >= blocks.length;
  const [ask, setAsk] = useState(false);
  useBack(true, () => (done ? onExit() : setAsk((a) => !a)));

  const onDone = (scores) => {
    setRes((r) => [...r, { title: blocks[bi].title, kind: blocks[bi].kind, scores }]);
    if (bi + 1 >= blocks.length) {
      if (diag) update((s) => ({ diag: { ...s.diag, [lang]: Date.now() } }));
      snapshot(lang);
    }
    setBi(bi + 1);
  };

  if (!done) {
    const b = blocks[bi];
    return (
      <div>
        <div class="run-h">
          <button class="btn ghost sm" onClick={() => setAsk(true)}>✕</button>
          {ask && <Sheet title="¿Salir de la práctica?" text="Lo que ya has hecho está puntuado y guardado." ok="Salir" cancel="Seguir" onOk={onExit} onCancel={() => setAsk(false)} />}
          <span>{title} · bloque {bi + 1}/{blocks.length}{minutes ? <Clock left={minutes * 60 - (now - t0) / 1000} /> : null}</span>
          {bi < blocks.length - 1 && <button class="btn ghost sm" onClick={() => onDone([])}>Saltar bloque</button>}
        </div>
        <Block key={bi} lang={lang} kind={b.kind} items={b.items} pool={b.pool} diag={diag} title={b.title} onDone={onDone} />
      </div>
    );
  }

  const after = tree(st.attempts, lang);
  const g1 = stats();
  const flat = res.flatMap((r) => r.scores);
  const xp = flat.reduce((t, s) => t + (s.xp || 0), 0);
  const maxCombo = flat.reduce((t, s) => Math.max(t, s.combo || 0), 0);
  const goalHit = g0.today < g1.goal && g1.today >= g1.goal;
  const lvlUp = g1.level.lvl > g0.level.lvl;
  const levelsUp = after.branches.filter((b) => b.level.num > before.branches.find((x) => x.id === b.id).level.num);
  const all = res.flatMap((r) => r.scores.map((s) => s.score)).filter((x) => x != null);
  const sessionScore = all.length ? all.reduce((a, b) => a + b, 0) / all.length : null;
  return (
    <div>
      <Celebrate on={goalHit || lvlUp || levelsUp.length > 0} />
      <div class="xp-sum">
        <div><b>+{xp}</b><small>XP</small></div>
        <div><b>{maxCombo}</b><small>mejor racha</small></div>
        <div><b>{g1.today}/{g1.goal}</b><small>objetivo hoy</small></div>
        <div><b>{g1.streak}</b><small>días seguidos</small></div>
      </div>
      {(goalHit || lvlUp || levelsUp.length > 0) && (
        <Card class="hit">
          {goalHit && <div><b>Objetivo diario cumplido.</b> Racha: {g1.streak} {g1.streak === 1 ? 'día' : 'días'}.</div>}
          {lvlUp && <div><b>Nivel {g1.level.lvl}</b> alcanzado.</div>}
          {levelsUp.map((b) => <div><b>{b.name}: {b.level.name}</b> conseguido.</div>)}
        </Card>
      )}
      <Card>
        <Big value={sessionScore} label={diag ? 'Nota del diagnóstico' : 'Nota de la sesión'} sub={`${all.length} ejercicios · ${Math.round((Date.now() - t0) / 60000)} min`} />
        {res.filter((r) => r.scores.length).map((r) => {
          const v = r.scores.map((s) => s.score).filter((x) => x != null);
          return <Bar label={r.title.replace('Diagnóstico · ', '')} value={v.length ? v.reduce((a, b) => a + b, 0) / v.length : null} right={`${fmt(v.length ? v.reduce((a, b) => a + b, 0) / v.length : null)}  (${v.length})`} />;
        })}
      </Card>
      <Card>
        <h3>Tu nivel ahora</h3>
        <div class="lvl-row">
          <span class="g-n" style={{ color: scoreColor(after.global) }}>{fmt(after.global)}%</span>
          <Delta before={before.global} after={after.global} />
          <Level name={after.level} />

        </div>
        {after.branches.map((b) => {
          const pb = before.branches.find((x) => x.id === b.id);
          return (
            <div class="sum-row">
              <span>{b.name}</span>
              <span style={{ color: scoreColor(b.score) }}>{fmt(b.score)}</span>
              <Delta before={pb.score} after={b.score} />
              <Level name={b.level.name} />
            </div>
          );
        })}
      </Card>
      {diag && (
        <Card>
          <h3>Qué te ha salido peor</h3>
          {after.branches.flatMap((b) => [...b.subs, ...b.details.filter((d) => d.name.startsWith('ph:'))].map((s) => ({ ...s, b: b.name }))).filter((s) => s.score < 75).sort((a, b) => a.score - b.score).slice(0, 10).map((s) => (
            <Bar small label={`${s.b} · ${s.name.replace('ph:', '/') + (s.name.startsWith('ph:') ? '/' : '')}`} value={s.score} />
          ))}
          <div class="hint">La sesión diaria empezará por estas subramas.</div>
        </Card>
      )}
      <button class="btn primary wide" onClick={onExit}>Volver al inicio</button>
    </div>
  );
}

function Celebrate({ on }) {
  useEffect(() => { if (on) sfx('level'); }, []);
  return null;
}

function Clock({ left }) {
  const l = Math.max(0, Math.round(left));
  const m = Math.floor(l / 60), s = String(l % 60).padStart(2, '0');
  return <b class={'clock' + (l < 300 ? ' low' : '')}> · {m}:{s}</b>;
}
