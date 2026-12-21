// Repetición espaciada (variante de SM-2) a partir de la nota real del ejercicio.
import { getState, update } from './store.js';

const DAY = 86400000;

export function review(cardId, score) {
  const s = getState().srs[cardId] || { ivl: 0, ease: 2.5, reps: 0, lapses: 0 };
  let { ivl, ease, reps, lapses } = s;
  const q = score >= 95 ? 5 : score >= 80 ? 4 : score >= 60 ? 3 : score >= 40 ? 2 : 1;
  if (q < 3) {
    reps = 0;
    lapses++;
    ivl = 0; // vuelve hoy/mañana
  } else {
    reps++;
    ivl = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(ivl * ease);
    if (q === 3) ivl = Math.max(1, Math.round(ivl * 0.7));
  }
  ease = Math.max(1.3, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  const due = Date.now() + (ivl === 0 ? 10 * 60000 : ivl * DAY);
  update((st) => ({ srs: { ...st.srs, [cardId]: { ivl, ease, reps, lapses, due, last: Date.now() } } }));
}

export const isNew = (id) => !getState().srs[id];
export const isDue = (id) => {
  const s = getState().srs[id];
  return s && s.due <= Date.now();
};
export const isMature = (id) => {
  const s = getState().srs[id];
  return s && s.reps >= 3;
};
