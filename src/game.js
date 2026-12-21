// Recompensas con números reales: XP, racha diaria, objetivo del día, récords e hitos.
import { getState } from './store.js';

const MULT = { B1: 1, B2: 1.2, C1: 1.5, C2: 2 };
const dayKey = (ts) => {
  const d = new Date(ts);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
export const todayKey = () => dayKey(Date.now());

export function xpOf(score, level) {
  if (score == null) return 0;
  const base = score / 10 + (score >= 90 ? 5 : score >= 80 ? 2 : 0);
  return Math.round(base * (MULT[level] || 1));
}

export function stats(lang) {
  const st = getState();
  const goal = st.settings.dailyGoal || 150;
  const head = st.attempts.filter((a) => !a.detail && (!lang || a.lang === lang));
  const byDay = {};
  let total = 0;
  for (const a of head) {
    const x = xpOf(a.score, a.level);
    total += x;
    const k = dayKey(a.ts);
    byDay[k] = (byDay[k] || 0) + x;
  }
  // (la inmersión se suma más abajo; la racha se recalcula con ella)
  // racha: días seguidos cumpliendo el objetivo (hoy cuenta si ya lo has cumplido; si no, no la rompe aún)
  let streak = 0;
  const d = new Date();
  if ((byDay[dayKey(d)] || 0) >= goal) streak = 1;
  d.setDate(d.getDate() - 1);
  while ((byDay[dayKey(d)] || 0) >= goal) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  // mejor racha histórica
  const days = Object.keys(byDay).sort();
  let best = 0, run = 0, prev = null;
  for (const k of days) {
    if (byDay[k] < goal) { run = 0; prev = k; continue; }
    const p = prev && new Date(prev);
    if (p) p.setDate(p.getDate() + 1);
    run = p && dayKey(p) === k && run > 0 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  // Inmersión (podcasts, series, lectura, conversación real): 1 XP por minuto, hasta 90 al día
  const imm = {};
  for (const x of st.immersion || []) if (!lang || x.lang === lang) { const k = dayKey(x.ts); imm[k] = (imm[k] || 0) + x.min; }
  for (const [k, m] of Object.entries(imm)) { const x = Math.min(90, m); byDay[k] = (byDay[k] || 0) + x; total += x; }
  const week = [];
  for (let i = 6; i >= 0; i--) {
    const x = new Date();
    x.setDate(x.getDate() - i);
    week.push({ k: dayKey(x), d: 'LMXJVSD'[(x.getDay() + 6) % 7], xp: byDay[dayKey(x)] || 0 });
  }
  streak = 0;
  const d2 = new Date();
  if ((byDay[dayKey(d2)] || 0) >= goal) streak = 1;
  d2.setDate(d2.getDate() - 1);
  while ((byDay[dayKey(d2)] || 0) >= goal) { streak++; d2.setDate(d2.getDate() - 1); }
  const today = byDay[todayKey()] || 0;
  const immWeek = Object.entries(imm).filter(([k]) => Date.now() - new Date(k).getTime() < 7 * 86400000).reduce((t, [, m]) => t + m, 0);
  const mastered = Object.values(st.srs).filter((s) => s.ivl >= 21).length;
  const learning = Object.values(st.srs).length;
  return { immWeek, total, today, goal, streak, best: Math.max(best, streak), week, mastered, learning, level: playerLevel(total) };
}

// Nivel de jugador: cada nivel cuesta un poco más que el anterior
export function playerLevel(xp) {
  let lvl = 1, need = 300, acc = 0;
  while (xp >= acc + need) { acc += need; lvl++; need = Math.round(need * 1.15); }
  return { lvl, into: xp - acc, need };
}

export const MILESTONES = [
  { id: 'w50', label: 'Palabras dominadas', key: 'mastered', steps: [25, 50, 100, 250, 500, 1000] },
  { id: 'xp', label: 'XP total', key: 'total', steps: [500, 2000, 5000, 10000, 25000, 50000] },
  { id: 'streak', label: 'Mejor racha (días)', key: 'best', steps: [3, 7, 14, 30, 60, 100, 365] },
];
export function milestoneState(s) {
  return MILESTONES.map((m) => {
    const v = s[m.key];
    const next = m.steps.find((x) => x > v) || null;
    const done = m.steps.filter((x) => x <= v).length;
    return { ...m, v, next, done, total: m.steps.length };
  });
}
