// Motor de notas: cada intento 0-100 → nota por subrama → nota por rama → nota global y nivel CEFR.
export const BRANCHES = [
  { id: 'vocab', name: 'Vocabulario' },
  { id: 'gram', name: 'Gramática' },
  { id: 'pron', name: 'Pronunciación' },
  { id: 'flu', name: 'Fluidez' },
  { id: 'list', name: 'Comprensión auditiva' },
  { id: 'write', name: 'Expresión escrita' },
];
export const LEVELS = ['B1', 'B2', 'C1', 'C2'];
export const PASS = 80; // nota mínima mantenida para dar un nivel por conseguido
export const MIN_N = 3; // intentos mínimos en un nivel para poder darlo por conseguido

const ALPHA = 0.3;
export function ewma(list) {
  if (!list.length) return null;
  let s = list[0].score;
  for (let i = 1; i < list.length; i++) s += ALPHA * (list[i].score - s);
  return s;
}

const byTs = (a, b) => a.ts - b.ts;

const VOWELS = new Set('iɪeɛæaɑɒɔoʊuʌəɜɝɚyøœɘɵɐɶ'.split(''));
export function phonemeGroup(ph) {
  const ch = [...ph.replace(/[ːˈˌ̃]/g, '')][0] || '';
  if (ph.includes('̃')) return 'Vocales nasales';
  return VOWELS.has(ch) ? 'Vocales' : 'Consonantes';
}

// Árbol completo de un idioma.
export function tree(attempts, lang, until = Infinity) {
  const mine = attempts.filter((a) => a.lang === lang && a.ts <= until).sort(byTs);
  const branches = BRANCHES.map((b) => {
    const all = mine.filter((a) => a.branch === b.id);
    const head = all.filter((a) => !a.detail);
    const det = all.filter((a) => a.detail);
    // Subramas de los intentos principales (temas, puntos gramaticales, tipos de ejercicio)
    const subMap = {};
    for (const a of head) (subMap[a.sub] = subMap[a.sub] || []).push(a);
    const subs = Object.entries(subMap).map(([name, l]) => ({ name, score: ewma(l), n: l.length, last: l[l.length - 1].score }));
    let score = null;
    if (subs.length) {
      let w = 0, t = 0;
      for (const s of subs) {
        const wi = Math.min(s.n, 10);
        w += wi;
        t += wi * s.score;
      }
      score = t / w;
    }
    // Detalle (fonemas, dimensiones de fluidez…), agrupado
    const detMap = {};
    for (const a of det) (detMap[a.sub] = detMap[a.sub] || []).push(a);
    const details = Object.entries(detMap).map(([name, l]) => ({ name, score: ewma(l), n: l.length, last: l[l.length - 1].score, group: a2group(b.id, name) }));
    const level = branchLevel(head);
    return { ...b, score, n: head.length, subs: subs.sort((x, y) => x.score - y.score), details: details.sort((x, y) => x.score - y.score), level };
  });
  const withData = branches.filter((b) => b.score != null);
  const global = withData.length ? withData.reduce((t, b) => t + b.score, 0) / withData.length : null;
  const nums = branches.map((b) => b.level.num);
  const complete = withData.length === BRANCHES.length;
  const avg = nums.reduce((t, x) => t + x, 0) / nums.length;
  const gNum = Math.floor(avg + 1e-9);
  return { branches, global, complete, level: numToLevel(gNum), levelFrac: avg, n: mine.filter((a) => !a.detail).length };
}

function a2group(branch, name) {
  if (branch === 'pron' && name.startsWith('ph:')) return phonemeGroup(name.slice(3));
  if (branch === 'pron') return 'Entonación y ritmo';
  return null;
}

export function numToLevel(n) {
  return n <= 0 ? '< B1' : LEVELS[Math.min(n, 4) - 1];
}

// Nivel de una rama: el más alto en el que mantienes ≥80 con al menos 3 intentos de ese nivel.
export function branchLevel(head) {
  const per = LEVELS.map((L) => {
    const l = head.filter((a) => a.level === L).slice(-20);
    // Un intento del diagnóstico pesa como 3 para poder estimar el nivel desde el primer día
    const n = l.reduce((t, a) => t + (a.kind === 'diag' ? 3 : 1), 0);
    return { L, n, raw: l.length, score: ewma(l) };
  });
  let num = 0;
  per.forEach((p, i) => {
    if (p.n >= MIN_N && p.score >= PASS) num = i + 1;
  });
  // Siguiente nivel a conseguir: el primero por encima del actual que ya tenga intentos (o el inmediato)
  const above = per.slice(num);
  const next = above.find((p) => p.raw > 0) || above[0] || null;
  return { num, name: numToLevel(num), per, next };
}

export const fmt = (x) => (x == null ? '—' : Math.round(x));

export function scoreColor(x) {
  if (x == null) return 'var(--mute)';
  if (x >= 90) return 'var(--g)';
  if (x >= 80) return 'var(--g2)';
  if (x >= 65) return 'var(--y)';
  return 'var(--r)';
}

// Diferencia de notas entre antes y después de una sesión
export function deltas(attempts, lang, since) {
  const before = tree(attempts, lang, since - 1);
  const after = tree(attempts, lang);
  return { before, after };
}

// Subramas más flojas para orientar la práctica
export function weakest(attempts, lang, branch, k = 3) {
  const t = tree(attempts, lang).branches.find((b) => b.id === branch);
  return t.subs.slice(0, k).map((s) => s.name);
}
export function weakPhonemes(attempts, lang, k = 4) {
  const t = tree(attempts, lang).branches.find((b) => b.id === 'pron');
  return t.details.filter((d) => d.name.startsWith('ph:') && d.n >= 2).slice(0, k).map((d) => d.name.slice(3));
}
