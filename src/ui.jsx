import { useEffect, useRef, useState } from 'preact/hooks';
import { fmt, scoreColor } from './scoring.js';
import { speak } from './speech.js';

export function Big({ value, label, sub }) {
  return (
    <div class="big">
      <div class="big-n" style={{ color: scoreColor(value) }}>
        {fmt(value)}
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

export function Card({ children, class: c }) {
  return <div class={'card ' + (c || '')}>{children}</div>;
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
