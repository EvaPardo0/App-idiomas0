// Progreso en el tiempo: nota al final de cada día y diferencia con el último día anterior con datos.
import { tree } from './scoring.js';

export const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const DAY = 86400000;

// Árbol "como estaba" al terminar el último día con práctica anterior a hoy
export function prevTree(attempts, lang) {
  const t0 = startOfToday();
  const before = attempts.filter((a) => a.lang === lang && a.ts < t0);
  if (!before.length) return null;
  return tree(attempts, lang, t0 - 1);
}

// Serie diaria (nota al cierre de cada día) de los últimos n días, para una función que extrae un valor del árbol
export function dailySeries(attempts, lang, pickFn, n = 30) {
  const mine = attempts.filter((a) => a.lang === lang);
  if (!mine.length) return [];
  const first = Math.min(...mine.map((a) => a.ts));
  const end = startOfToday() + DAY;
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const until = end - i * DAY - 1;
    if (until < first) continue;
    const d = new Date(until);
    const has = mine.some((a) => a.ts > until - DAY && a.ts <= until);
    out.push({ day: d, label: d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }), v: pickFn(tree(attempts, lang, until)), active: has });
  }
  return out;
}

export const deltaOf = (now, prev) => (now == null || prev == null ? null : Math.round(now) - Math.round(prev));
