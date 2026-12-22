import { useEffect, useRef, useState } from 'preact/hooks';
import { fmt, scoreColor } from './scoring.js';
import { speak } from './speech.js';

export function useCount(value, ms = 700) {
  const [v, setV] = useState(value == null ? null : 0);
  useEffect(() => {
    if (value == null) return setV(null);
    const t0 = performance.now();
    let raf;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      setV(value * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return v;
}

export function Big({ value, label, sub }) {
  const v = useCount(value);
  return (
    <div class="big">
      <div class="big-n" style={{ color: value == null ? "var(--mute)" : "var(--acc2)" }}>
        {fmt(v)}
        {value != null && <span class="pct">%</span>}
      </div>
      {label && <div class="big-l">{label}</div>}
      {sub && <div class="big-s">{sub}</div>}
    </div>
  );
}

export function Bar({ value, label, right, small, onClick }) {
  return (
    <div class={'bar' + (small ? ' small' : '') + (onClick ? ' click' : '')} onClick={onClick}>
      <div class="bar-top">
        <span>{label}</span>
        <span class="bar-r">{right != null ? right : fmt(value)}</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style={{ width: (value || 0) + '%', background: scoreColor(value) }} />
      </div>
    </div>
  );
}

export function Delta({ before, after }) {
  if (after == null) return null;
  if (before == null) return <span class="delta new">nuevo</span>;
  const d = Math.round(after) - Math.round(before);
  return <span class={'delta ' + (d > 0 ? 'up' : d < 0 ? 'down' : '')}>{d > 0 ? '+' + d : d === 0 ? '=' : d}</span>;
}

export function Listen({ text, lang, rate = 1, label = 'Escuchar', slow = true }) {
  const [busy, setBusy] = useState(false);
  const go = async (r) => {
    setBusy(true);
    try { await speak(text, lang, { rate: r }); } finally { setBusy(false); }
  };
  return (
    <span class="listen">
      <button class="btn sm ghost" disabled={busy} onClick={() => go(rate)}>▶ {label}</button>
      {slow && <button class="btn sm ghost" disabled={busy} onClick={() => go(0.7)}>▶ Lento</button>}
    </span>
  );
}

export function Card({ children, class: c, style }) {
  return <div class={'card ' + (c || '')} style={style}>{children}</div>;

}

export function Progress({ i, n }) {
  return (
    <div class="prog">
      <div class="prog-fill" style={{ width: (100 * i) / Math.max(1, n) + '%' }} />
    </div>
  );
}

export function Err({ msg }) {
  return msg ? <div class="err">{msg}</div> : null;
}

export function Level({ name }) {
  return <span class={'lvl lvl-' + name.replace(/[^A-Z0-9]/g, '')}>{name}</span>;
}

// Botón de grabación con medidor de nivel y contador
export function RecButton({ recording, onStart, onStop, level, disabled, maxSecs }) {
  const [t, setT] = useState(0);
  const iv = useRef();
  useEffect(() => {
    if (recording) {
      const t0 = Date.now();
      iv.current = setInterval(() => {
        const s = (Date.now() - t0) / 1000;
        setT(s);
        if (maxSecs && s >= maxSecs) onStop();
      }, 200);
    } else {
      clearInterval(iv.current);
      setT(0);
    }
    return () => clearInterval(iv.current);
  }, [recording]);
  return (
    <div class="rec-wrap">
      <button class={'rec' + (recording ? ' on' : '')} disabled={disabled} onClick={recording ? onStop : onStart} style={recording ? { boxShadow: `0 0 0 ${4 + level * 40}px rgba(220,60,60,.18)` } : null}>
        {recording ? '■' : '●'}
      </button>
      <div class="rec-l">{recording ? `Grabando ${t.toFixed(0)} s${maxSecs ? ' / ' + maxSecs : ''} · toca para terminar` : 'Toca para grabar'}</div>
    </div>
  );
}

export function Spark({ values, w = 280, h = 48 }) {
  const v = values.filter((x) => x != null);
  if (v.length < 2) return null;
  const min = Math.min(...v) - 3, max = Math.max(...v) + 3;
  const pts = v.map((x, i) => [(i * w) / (v.length - 1), h - ((x - min) / (max - min)) * h]);
  return (
    <svg class="spark" viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none">
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--acc)" stroke-width="2" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3" fill="var(--acc)" />
    </svg>
  );
}

export function Ring({ value, max, size = 64, stroke = 7, label }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const k = Math.min(1, (value || 0) / max);
  return (
    <div class="ring" style={{ width: size + 'px', height: size + 'px' }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--line)" stroke-width={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={k >= 1 ? 'var(--g)' : 'var(--acc2)'} stroke-width={stroke} fill="none" stroke-linecap="round" stroke-dasharray={c} stroke-dashoffset={c * (1 - k)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset .6s' }} />
      </svg>
      <div class="ring-l">{label}</div>
    </div>
  );
}

// Diferencia con el día anterior con práctica
export function Up({ d, small }) {
  if (d == null || d === 0) return d === 0 ? <span class={'up eq' + (small ? ' sm' : '')}>=</span> : null;
  return <span class={'up ' + (d > 0 ? 'pos' : 'neg') + (small ? ' sm' : '')}>{d > 0 ? '▲' : '▼'}{Math.abs(d)}</span>;
}

// Gráfico de progreso diario con escala de niveles
export function ProgressChart({ series, h = 150 }) {
  const pts = series.filter((p) => p.v != null);
  if (pts.length < 2) return null;
  const w = 320, padL = 26, padB = 18, padT = 6;
  const vals = pts.map((p) => p.v);
  const lo = Math.max(0, Math.floor((Math.min(...vals) - 6) / 5) * 5), hi = Math.min(100, Math.ceil((Math.max(...vals) + 4) / 5) * 5);
  const X = (i) => padL + (i * (w - padL - 4)) / (pts.length - 1);
  const Y = (v) => padT + (1 - (v - lo) / Math.max(1, hi - lo)) * (h - padT - padB);
  const bands = [[50, 'B1'], [65, 'B2'], [80, 'C1'], [93, 'C2']].filter(([v]) => v > lo && v < hi);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" class="pchart">
      {bands.map(([v, n]) => (<g><line x1={padL} x2={w - 4} y1={Y(v)} y2={Y(v)} class="pc-band" /><text x={2} y={Y(v) + 4} class="pc-t">{n}</text></g>))}
      <polyline points={pts.map((p, i) => `${X(i)},${Y(p.v)}`).join(' ')} fill="none" stroke="var(--acc2)" stroke-width="2.5" stroke-linejoin="round" />
      {pts.map((p, i) => p.active && <circle cx={X(i)} cy={Y(p.v)} r="3.2" fill="var(--acc2)" />)}
      <text x={padL} y={h - 4} class="pc-t">{pts[0].label}</text>
      <text x={w - 4} y={h - 4} class="pc-t" text-anchor="end">{pts[pts.length - 1].label}</text>
      <text x={X(pts.length - 1) - 4} y={Y(pts[pts.length - 1].v) - 7} class="pc-v" text-anchor="end">{Math.round(pts[pts.length - 1].v)}</text>
    </svg>
  );
}

// Anillo con la nota dentro (diseño de anillos)
export function SRing({ v, size = 58, stroke = 7, color = 'var(--acc2)', track = 'var(--tint)', fs = 18, sub, ink, onDark }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const has = v != null;
  return (
    <div class="sring" style={{ width: size + 'px', height: size + 'px' }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={has || onDark ? track : '#EEEEF2'} stroke-width={stroke} />
        {has && <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} stroke-width={stroke} stroke-linecap="round" stroke-dasharray={`${(c * Math.min(100, v)) / 100} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dasharray .6s' }} />}
      </svg>
      <div style={{ fontSize: fs + 'px', color: has ? ink || 'inherit' : onDark ? ink : '#8A8FA0', opacity: !has && onDark ? 0.85 : 1 }}>{has ? Math.round(v) : '—'}{sub && <small>{sub}</small>}</div>
    </div>
  );
}

// Hoja de confirmación propia (en lugar del aviso del navegador)
export function Sheet({ title, text, ok, cancel = 'Seguir', danger, onOk, onCancel, typeWord }) {
  const [typed, setTyped] = useState('');
  const ready = !typeWord || typed.trim().toUpperCase() === typeWord;
  return (
    <div class="sheet-bg" onClick={onCancel}>
      <div class="sheet" onClick={(e) => e.stopPropagation()}>
        <div class="sheet-t">{title}</div>
        {text && <div class="sheet-x">{text}</div>}
        {typeWord && <input class="inp" placeholder={`Escribe ${typeWord}`} value={typed} onInput={(e) => setTyped(e.target.value)} autocapitalize="characters" />}
        <div class="sheet-b">
          <button class="btn" onClick={onCancel}>{cancel}</button>
          <button class={'btn primary' + (danger ? ' danger' : '')} disabled={!ready} onClick={onOk}>{ok}</button>
        </div>
      </div>
    </div>
  );
}
