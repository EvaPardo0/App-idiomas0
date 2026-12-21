// Ejecuta una lista de bloques (sesión diaria, diagnóstico o práctica suelta) y muestra el resumen con notas.
import { useMemo, useState } from 'preact/hooks';
import { Block } from '../exercises.jsx';
import { useStore, update } from '../store.js';
import { tree, BRANCHES, fmt, scoreColor } from '../scoring.js';
import { Big, Bar, Delta, Card, Level } from '../ui.jsx';
import { snapshot } from './home.jsx';

export function Run({ lang, blocks, diag, title, onExit }) {
  const st = useStore();
  const t0 = useMemo(() => Date.now(), []);
  const before = useMemo(() => tree(st.attempts, lang), []);
  const [bi, setBi] = useState(0);
  const [res, setRes] = useState([]);
  const done = bi >= blocks.length;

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
          <button class="btn ghost sm" onClick={() => { if (confirm('¿Salir? Lo que has hecho ya está puntuado.')) onExit(); }}>✕</button>
          <span>{title} · bloque {bi + 1}/{blocks.length}</span>
          {bi < blocks.length - 1 && <button class="btn ghost sm" onClick={() => onDone([])}>Saltar bloque</button>}
        </div>
        <Block key={bi} lang={lang} kind={b.kind} items={b.items} pool={b.pool} diag={diag} title={b.title} onDone={onDone} />
      </div>
    );
  }

  const after = tree(st.attempts, lang);
  const all = res.flatMap((r) => r.scores.map((s) => s.score)).filter((x) => x != null);
  const sessionScore = all.length ? all.reduce((a, b) => a + b, 0) / all.length : null;
  return (
    <div>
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
          {!after.complete && <span class="hint">provisional</span>}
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
