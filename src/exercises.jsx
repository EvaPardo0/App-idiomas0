// Ejercicios. Cada uno guarda sus propios intentos (nota 0-100) y llama a onNext({score, label}).
import { formsOf } from './content/ar.js';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { addAttempts, logError } from './store.js';
import { review, isMature } from './srs.js';
import { getState } from './store.js';
import { startAssessment, hasAzure, playBlob, speak } from './speech.js';
import { hasAI, canHearAudio, rateIntonation, checkAnswer, evalSpeech, ipaFor, checkUsage, chatTurn, evalConversation, evalWriting } from './ai.js';
import { matchScore, dictationScore, shuffle, norm, PHONEMES, FILLERS } from './util.js';
import { Big, Bar, Listen, Card, Err, RecButton, Level, Progress } from './ui.jsx';
import { fmt, scoreColor } from './scoring.js';
import { xpOf } from './game.js';
import { Theory } from './theory.jsx';
import { EXAM_COMPONENTS } from './examItems.jsx';
import { kindOf } from './exams.js';
import { sfx } from './sound.js';

const Next = ({ onClick, label = 'Siguiente' }) => (
  <button class="btn primary wide" onClick={onClick}>{label} →</button>
);

// ---------------- Vocabulario ----------------
// Quita el término de su frase de ejemplo (para ejercicios de contexto)
// término sin «to/the/a/un/le…» delante, para encajar en el hueco de la frase
const bare = (t) => t.replace(/^(to |a |an |the |un |une |le |la |les |l’|l')/i, '').replace(/\s*\(.*?\)/g, '').split(' / ')[0].trim();

function blankOut(card) {
  const core = card.t.replace(/^(to |a |an |un |une |le |la |les |l’|l')/i, '').replace(/\s*\(.*?\)/g, '').split(' / ')[0].trim();
  const words = core.split(' ');
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // intenta el término completo y luego sin la primera palabra flexionable
  for (const cand of [core, words.length > 2 ? words.slice(1).join(' ') : null]) {
    if (!cand) continue;
    const re = new RegExp('\\b' + esc(cand).replace(/\s+/g, '\\s+') + '\\w*', 'i');
    if (re.test(card.ex)) return card.ex.replace(re, '_____');
  }
  // primera palabra con flexión (to struggle → struggled)
  if (words.length <= 3 && words[0].length > 3) {
    const re = new RegExp('\\b' + esc(words[0].slice(0, Math.max(4, words[0].length - 2))) + '\\w*' + (words.length > 1 ? '(\\s+\\S+){0,' + (words.length - 1) + '}' : ''), 'i');
    if (re.test(card.ex)) return card.ex.replace(re, '_____');
  }
  return null;
}

export function VocabItem({ lang, card, pool, diag, onNext }) {
  // Siempre directo a las opciones (con «No lo sé» disponible), también en el diagnóstico
  const cloze = useMemo(() => blankOut(card), [card.id]);
  const mode = useMemo(() => {
    if (diag || lang === 'ar') return 'mc';
    const s = getState().srs[card.id];
    if (isMature(card.id)) return hasAI() && Math.random() < 0.35 ? 'use' : 'type';
    if (s && s.reps >= 1 && cloze) return 'cloze';
    return 'mc';
  }, [card.id]);
  const [stage, setStage] = useState(mode); // ask → mc | type → done
  const [ans, setAns] = useState('');
  const [res, setRes] = useState(null);
  const t0 = useRef(Date.now());
  const opts = useMemo(() => {
    // Distractores del mismo tipo (y nivel) para que no se adivine por descarte
    const cand = pool.filter((c) => c.id !== card.id && c.def !== card.def);
    const same = shuffle(cand.filter((c) => c.topic === card.topic && c.lvl === card.lvl));
    const others = [...same, ...shuffle(cand.filter((c) => c.topic === card.topic)), ...shuffle(cand)].filter((c, i, a) => a.findIndex((x) => x.id === c.id) === i).slice(0, 3);
    return shuffle([card, ...others]);
  }, [card.id]);

  const finish = (score, how) => {
    const secs = (Date.now() - t0.current) / 1000;
    // Solo penaliza la lentitud al escribir la palabra (en opciones necesitas leer con calma)
    const slow = score === 100 && how === 'escrito' && secs > 25;
    if (slow) score = 90; // has tardado: lo sabes, pero no con soltura
    // «No lo sé»: no puntúa (ni sube ni baja tu nota), pero la tarjeta vuelve pronto para aprenderla
    if (how === 'no lo sé') {
      review(card.id, 0);
      setRes({ score: null, how, secs });
      setStage('done');
      return;
    }
    addAttempts([{ lang, branch: 'vocab', sub: card.topic, level: card.lvl, score, kind: diag ? 'diag' : 'vocab', ref: card.id }]);
    review(card.id, score);
    if (score < 80) logError({ lang, branch: 'vocab', sub: card.topic, text: card.t, fix: card.def, why: card.es });
    setRes({ score, how, secs, slow });
    setStage('done');
    sfx(score >= 95 ? 'great' : score >= 60 ? 'good' : 'bad');
  };

  return (
    <Card>
      <div class="meta"><Level name={card.lvl} /> {card.topic}</div>
      {stage === 'cloze' ? (
        <>
          <div class="hint">Completa la frase:</div>
          <div class="q">{cloze}</div>
          <div class="opts">
            {opts.map((o) => (
              <button class="opt" onClick={() => finish(o.id === card.id ? 100 : 0, 'contexto')}>{bare(o.t)}</button>
            ))}
            <button class="btn ghost sm" onClick={() => finish(0, 'no lo sé')}>No lo sé</button>
          </div>
        </>
      ) : stage === 'use' ? (
        <UseIt lang={lang} card={card} onScore={(sc) => finish(sc, 'frase propia')} />
      ) : stage === 'type' ? (
        <>
          <div class="q">{card.def}</div>
          <div class="hint">{card.es}</div>
          <div class="ex">{card.ex.replace(new RegExp(card.t.replace(/^(to |un |une |le |la |les )/, '').split(' ')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '_____')}</div>
          <input class="inp" value={ans} onInput={(e) => setAns(e.target.value)} placeholder="Escribe el término" autoFocus onKeyDown={(e) => e.key === 'Enter' && finish(matchScore(ans, card.t), 'escrito')} />
          <div class="row">
            <button class="btn primary" onClick={() => finish(matchScore(ans, card.t), 'escrito')}>Comprobar</button>
            <button class="btn ghost" onClick={() => finish(0, 'no lo sé')}>No lo sé</button>
          </div>
        </>
      ) : (
        <>
          <div class="term">{card.t} <span class="pos">{card.pos}</span></div>
          <Listen text={card.t} lang={lang} slow={false} />
          {stage === 'ask' && (
            <>
              <div class="hint">¿Sabes lo que significa?</div>
              <div class="row">
                <button class="btn primary" onClick={() => setStage('mc')}>Sí, lo sé</button>
                <button class="btn ghost" onClick={() => finish(0, 'no lo conoce')}>No</button>
              </div>
            </>
          )}
          {stage === 'mc' && (
            <div class="opts">
              {opts.map((o) => (
                <button class="opt" onClick={() => finish(o.id === card.id ? 100 : 0, 'opciones')}>{o.def}</button>
              ))}
              <button class="btn ghost sm" onClick={() => finish(0, 'no lo sé')}>No lo sé</button>
            </div>
          )}
        </>
      )}
      {stage === 'done' && (
        <div class="result">
          <div class="res-head">
            <span class="res-n" style={{ color: res.score == null ? 'var(--acc2)' : scoreColor(res.score) }}>{res.score == null ? 'Nueva' : res.score + '%'}</span>
            <span class="res-why">{res.score == null ? 'No cuenta para tu nota · te la volveré a preguntar pronto' : res.slow ? `Correcto, pero lento (${res.secs.toFixed(0)} s). Escríbela en menos de 25 s para el 100%` : res.score === 100 ? `Correcto · ${res.secs.toFixed(1)} s` : res.score >= 60 && res.how === 'escrito' ? 'Casi: revisa la ortografía' : res.score >= 60 ? 'Aceptable' : 'Incorrecto'}</span>
          </div>
          <div class="term sm">{card.t}</div>
          <div>{card.def}</div>
          <div class="hint">{card.es}</div>
          <div class="ex">{card.ex} <Listen text={card.ex} lang={lang} label="Frase" /></div>
          <a class="btn ghost sm" href={`https://youglish.com/pronounce/${encodeURIComponent(card.t.replace(/^(to |un |une |le |la |les |l’|l')/i, '').replace(/\s*\(.*?\)/g, ''))}/${lang === 'en' ? 'english/us' : 'french/fr'}`} target="_blank" rel="noopener">Nativos en vídeo</a>
          <Next onClick={() => onNext(res.score == null ? { score: null, skip: true } : { score: res.score, label: card.t })} />
        </div>
      )}
    </Card>
  );
}

function UseIt({ lang, card, onScore }) {
  const [txt, setTxt] = useState('');
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState(null);
  const [err, setErr] = useState('');
  const go = async () => {
    setBusy(true); setErr('');
    try { const x = await checkUsage(lang, card, txt); setR(x); } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <>
      <div class="hint">Escribe una frase tuya usando:</div>
      <div class="term">{card.t}</div>
      <div class="hint">{card.es}</div>
      {!r && (
        <>
          <textarea class="inp" rows="3" value={txt} onInput={(e) => setTxt(e.target.value)} placeholder="Tu frase" />
          <div class="row">
            <button class="btn primary" disabled={busy || txt.trim().split(' ').length < 4} onClick={go}>{busy ? 'Corrigiendo…' : 'Corregir'}</button>
            <button class="btn ghost" onClick={() => onScore(0)}>No sé usarla</button>
          </div>
          <Err msg={err} />
        </>
      )}
      {r && (
        <div class="result">
          <div class="hint">{r.verdict}</div>
          {r.fix && <div class="fix"><b>{r.fix}</b></div>}
          <button class="btn primary wide" onClick={() => onScore(r.score)}>Ver nota →</button>
        </div>
      )}
    </>
  );
}

// ---------------- Gramática ----------------
export function GramItem({ lang, item, diag, onNext }) {
  const [ans, setAns] = useState('');
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const opts = useMemo(() => (item.type === 'mc' ? shuffle(item.opts.map((o, i) => ({ o, i }))) : null), [item.id]);

  const done = (score, why, given) => {
    addAttempts([{ lang, branch: 'gram', sub: item.point, level: item.lvl, score, kind: diag ? 'diag' : 'gram', ref: item.id }]);
    if (score < 80) {
      const right = item.type === 'mc' ? item.opts[item.a] : [].concat(item.a)[0];
      const q = item.q.split('\n').pop().replace(/\s*\(.*?\)\s*$/, '');
      const fill = (x) => (q.includes('___') ? q.replace('___', x) : x);
      logError({ lang, branch: 'gram', sub: item.point, text: item.type === 'fix' ? item.q : fill(given || '…'), fix: item.type === 'fix' ? right : fill(right), why: item.exp });
    }
    setRes({ score, why, given });
    sfx(score >= 95 ? 'great' : score >= 80 ? 'good' : 'bad');
  };
  const check = async () => {
    let s = matchScore(ans, item.a);
    if (s < 100 && hasAI() && norm(ans).length > 1) {
      setBusy(true);
      try {
        const r = await checkAnswer(lang, item, ans);
        setBusy(false);
        return done(r.correct ? Math.max(s, r.score ?? 100) : Math.min(s || r.score || 0, 60), r.why, ans);
      } catch (e) {
        setBusy(false);
      }
    }
    done(s, null, ans);
  };

  return (
    <Card>
      <div class="meta"><Level name={item.lvl} /> {item.point} · {item.type === 'fix' ? 'Corrige la frase' : item.type === 'fill' ? 'Completa' : 'Elige'}</div>
      <div class="q">{item.q}</div>
      {!res && item.type === 'mc' && (
        <div class="opts">
          {opts.map(({ o, i }) => (
            <button class="opt" onClick={() => done(i === item.a ? 100 : 0, null, o)}>{o}</button>
          ))}
        </div>
      )}
      {!res && item.type !== 'mc' && (
        <>
          {item.type === 'fix' ? (
            <textarea class="inp" rows="3" value={ans} onInput={(e) => setAns(e.target.value)} placeholder="Reescribe la frase corregida" />
          ) : (
            <input class="inp" value={ans} onInput={(e) => setAns(e.target.value)} placeholder="Tu respuesta" onKeyDown={(e) => e.key === 'Enter' && check()} />
          )}
          <div class="row">
            <button class="btn primary" disabled={busy} onClick={check}>{busy ? 'Corrigiendo…' : 'Comprobar'}</button>
            <button class="btn ghost" onClick={() => done(0, null, '(sin respuesta)')}>No lo sé</button>
          </div>
        </>
      )}
      {res && (
        <div class="result">
          <div class="res-head">
            <span class="res-n" style={{ color: scoreColor(res.score) }}>{res.score}%</span>
            <span class="res-why">{res.score >= 80 ? 'Correcto' : 'Incorrecto'}</span>
          </div>
          <div class="cmp">
            <div class={'cmp-row ' + (res.score >= 80 ? 'ok' : 'bad')}>
              <span class="cmp-l">Tu respuesta</span>
              <span>{res.given && res.given !== '(sin respuesta)' ? res.given : '— (sin respuesta)'}</span>
            </div>
            {res.score < 100 && (
              <div class="cmp-row ok">
                <span class="cmp-l">{[].concat(item.a).length > 1 && item.type !== 'mc' ? 'Respuestas válidas' : 'Correcta'}</span>
                <span>{item.type === 'mc' ? item.opts[item.a] : [].concat(item.a).join('  ·  ')}</span>
              </div>
            )}
          </div>
          {res.why && <div class="hint">{res.why}</div>}
          <div class="exp">{item.exp}</div>
          {res.score < 80 && <Theory lang={lang} point={item.point} compact />}
          <Next onClick={() => onNext({ score: res.score, label: item.point })} />
        </div>
      )}
    </Card>
  );
}

// ---------------- Pronunciación ----------------
function labelFrench(words, ipa) {
  if (!ipa) return words;
  const map = {};
  for (const x of ipa) map[norm(x.w)] = x.ph;
  return words.map((w) => {
    const ph = map[norm(w.word)];
    if (ph && ph.length === w.phonemes.length) return { ...w, phonemes: w.phonemes.map((p, i) => ({ ...p, ph: p.ph || ph[i] })) };
    return w;
  });
}

export function PronResult({ lang, r, reference }) {
  const [sel, setSel] = useState(null);
  const tips = PHONEMES[lang];
  return (
    <div class="result">
      <Big value={r.pron} label="Pronunciación" />
      <Bar label="Precisión (fonemas)" value={r.acc} />
      <Bar label="Fluidez" value={r.flu} />
      {r.pros != null && <Bar label="Entonación y ritmo" value={r.pros} />}
      {r.prosTip && <div class="hint">{r.prosTip}</div>}
      {reference && r.comp < 95 && <div class="hint" style={{ color: 'var(--r)' }}>Te has saltado alguna palabra ({Math.round(r.comp)}% de la frase).</div>}
      <div class="words">
        {r.words.map((w, i) => (
          <span class={'w' + (sel === i ? ' sel' : '') + (w.err === 'Omission' ? ' omit' : '')} style={{ color: w.err === 'Omission' ? 'var(--mute)' : scoreColor(w.acc), borderColor: scoreColor(w.acc) }} onClick={() => setSel(sel === i ? null : i)}>
            {w.word}
            <small>{w.err === 'Omission' ? 'omitida' : Math.round(w.acc)}</small>
          </span>
        ))}
      </div>
      <div class="hint">Toca una palabra para ver la nota de cada fonema.</div>
      {sel != null && r.words[sel] && (
        <div class="phs">
          <div class="row"><b>{r.words[sel].word}</b> <Listen text={r.words[sel].word} lang={lang} /></div>
          {r.words[sel].phonemes.map((p) => {
            const heard = p.heard && p.heard[0] && p.heard[0].ph !== p.ph && p.acc < 80 ? p.heard[0].ph : null;
            const tip = tips[p.ph];
            return (
              <div class="ph">
                <span class="ph-s" style={{ background: scoreColor(p.acc) }}>/{p.ph || '?'}/</span>
                <span class="ph-n">{Math.round(p.acc)}</span>
                <span class="ph-t">
                  {heard && <b>Ha sonado como /{heard}/. </b>}
                  {p.acc < 80 && tip ? tip.how : p.acc >= 80 ? 'Bien' : ''}
                </span>
              </div>
            );
          })}
        </div>
      )}
      <div class="row">
        <button class="btn ghost sm" onClick={() => playBlob(r.wav)}>▶ Mi grabación</button>
      </div>
    </div>
  );
}

function pronAttempts(lang, item, r, diag, shadow) {
  const list = [{ lang, branch: 'pron', sub: shadow ? 'Shadowing' : 'Lectura', level: item.lvl, score: r.pron, kind: diag ? 'diag' : 'pron', ref: item.id }];
  const det = (sub, score) => score != null && list.push({ lang, branch: 'pron', sub, score, detail: true });
  det('Precisión', r.acc);
  det('Fluidez de lectura', r.flu);
  det('Entonación y ritmo', r.pros);
  const per = {};
  for (const w of r.words) if (w.err !== 'Omission') for (const p of w.phonemes) if (p.ph) (per[p.ph] = per[p.ph] || []).push(p.acc);
  for (const [ph, l] of Object.entries(per)) det('ph:' + ph, l.reduce((a, b) => a + b, 0) / l.length);
  addAttempts(list);
}

export function PronItem({ lang, item, diag, onNext, shadow }) {
  const [shown, setShown] = useState(!shadow);
  const [rec, setRec] = useState(null);
  const [lvl, setLvl] = useState(0);
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState(null);
  const [err, setErr] = useState('');
  const [best, setBest] = useState(null);
  const [tries, setTries] = useState(0);
  const ipa = useRef(null);
  useEffect(() => {
    if (lang !== 'en' && hasAI()) ipaFor(lang, item.text).then((x) => (ipa.current = x)).catch(() => {});
  }, [item.id]);

  if (!hasAzure()) return <Card><div class="q">{item.text}</div><Err msg="Para evaluar la pronunciación necesitas la clave gratuita de Azure Speech (Ajustes)." /><Next onClick={() => onNext(null)} label="Saltar" /></Card>;

  const start = async () => {
    setErr(''); setR(null);
    try {
      const c = await startAssessment({ lang, reference: item.text, onLevel: setLvl });
      setRec(c);
    } catch (e) { setErr(e.message || String(e)); }
  };
  const stop = async () => {
    const c = rec; setRec(null); setBusy(true);
    try {
      let res = await c.stop();
      if (res.empty) { setErr('No se ha detectado voz. Acércate al micro y vuelve a intentarlo.'); setBusy(false); return; }
      if (lang !== 'en') res = { ...res, words: labelFrench(res.words, ipa.current) };
      // Fuera del inglés Azure no mide la entonación: la escucha Gemini en tu grabación
      if (res.pros == null && res.wav && canHearAudio()) {
        try {
          const it = await rateIntonation(lang, item.text, res.wav);
          const pron = res.acc * 0.6 + res.flu * 0.15 + res.comp * 0.15 + it.score * 0.1;
          res = { ...res, pros: it.score, prosTip: it.tip, pron };
        } catch {}
      }
      setR(res);
      sfx(res.pron >= 90 ? 'great' : res.pron >= 75 ? 'good' : 'bad');
      setTries((t) => t + 1);
      // La primera lectura es la que cuenta para el nivel; los reintentos solo mejoran los fonemas
      if (tries === 0) { pronAttempts(lang, item, res, diag, shadow); setBest(res.pron); }
      else { pronAttempts(lang, { ...item, lvl: null }, res, diag, shadow); setBest((b) => Math.max(b, res.pron)); }
    } catch (e) { setErr(e.message || String(e)); }
    setBusy(false);
  };

  return (
    <Card>
      <div class="meta"><Level name={item.lvl} /> Lee en voz alta{item.focus ? ' · foco ' + item.focus.map((f) => '/' + f + '/').join(' ') : ''}</div>
      {shown ? <div class="q big-q">{item.text}</div> : <div class="q big-q hidden-txt">Escucha y repite sin leer · <button class="btn ghost sm" onClick={() => setShown(true)}>mostrar texto</button></div>}
      <Listen text={item.text} lang={lang} label="Nativo" />
      <RecButton recording={!!rec} level={lvl} onStart={start} onStop={stop} disabled={busy} maxSecs={20} />
      {busy && <div class="hint">Analizando el audio…</div>}
      <Err msg={err} />
      {r && <PronResult lang={lang} r={r} reference={item.text} />}
      {r && (
        <div class="row">
          <button class="btn ghost" onClick={start}>Repetir</button>
          <Next onClick={() => onNext({ score: best, label: item.text.slice(0, 30) + '…' })} />
        </div>
      )}
      {r && tries > 1 && <div class="hint">Para la nota de nivel cuenta tu primera lectura. Los reintentos actualizan la nota de cada fonema.</div>}
    </Card>
  );
}

const ShadowItem = (p) => <PronItem {...p} shadow />;

// ---------------- Fluidez (habla libre) ----------------
function fluencyMetrics(lang, r) {
  const words = r.words.filter((w) => w.err !== 'Insertion');
  const n = words.length;
  const speak = n ? words[n - 1].offset + words[n - 1].dur - words[0].offset : r.secs;
  const mins = Math.max(speak, 1) / 60;
  const wpm = n / mins;
  let longPauses = 0;
  for (let i = 1; i < n; i++) if (words[i].offset - (words[i - 1].offset + words[i - 1].dur) > 0.8) longPauses++;
  const t = ' ' + norm(r.text) + ' ';
  let fillers = 0;
  for (const f of FILLERS[lang]) fillers += (t.match(new RegExp(' ' + f + ' ', 'g')) || []).length;
  const [lo, hi] = lang === 'en' ? [130, 175] : [130, 185];
  const rhythm = wpm >= lo && wpm <= hi ? 100 : Math.max(0, 100 - 1.6 * (wpm < lo ? lo - wpm : wpm - hi));
  const pauses = Math.max(0, Math.min(100, (r.flu + Math.max(0, 100 - 12 * (longPauses / mins))) / 2));
  const fill = Math.max(0, 100 - 15 * (fillers / mins));
  return { wpm, longPauses, fillers, mins, speak, rhythm, pauses, fill };
}

export function FluItem({ lang, item, diag, onNext }) {
  const [rec, setRec] = useState(null);
  const [lvl, setLvl] = useState(0);
  const [partial, setPartial] = useState('');
  const [busy, setBusy] = useState('');
  const [out, setOut] = useState(null);
  const [err, setErr] = useState('');
  if (!hasAzure()) return <Card><div class="q">{item.q}</div><Err msg="Para evaluar tu habla necesitas la clave gratuita de Azure Speech (Ajustes)." /><Next onClick={() => onNext(null)} label="Saltar" /></Card>;

  const start = async () => {
    setErr(''); setOut(null); setPartial('');
    try { setRec(await startAssessment({ lang, reference: '', onLevel: setLvl, onPartial: setPartial })); } catch (e) { setErr(e.message || String(e)); }
  };
  const stop = async () => {
    const c = rec; setRec(null); setBusy('Analizando el audio…');
    try {
      const r = await c.stop();
      if (r.empty || r.words.length < 15) { setErr('Demasiado corto para evaluarlo: habla al menos 30–40 segundos.'); setBusy(''); return; }
      const m = fluencyMetrics(lang, r);
      let ai = null;
      if (hasAI()) {
        setBusy('Corrigiendo gramática y vocabulario…');
        try { ai = await evalSpeech(lang, item.q, r.text, item.lvl === 'B2' ? 'C1' : 'C2'); } catch (e) { setErr('Corrección de IA no disponible: ' + e.message); }
      }
      const dims = [
        ['Ritmo', m.rhythm], ['Pausas', m.pauses], ['Muletillas', m.fill], ['Pronunciación en habla', r.acc],
        ...(r.pros != null ? [['Entonación', r.pros]] : []),
        ...(ai ? [['Gramática hablada', ai.grammar], ['Vocabulario hablado', ai.vocab], ['Coherencia', ai.coherence]] : []),
      ];
      const score = dims.reduce((t, d) => t + d[1], 0) / dims.length;
      addAttempts([
        { lang, branch: 'speak', abs: true, sub: 'Habla libre', level: item.lvl, score, kind: diag ? 'diag' : 'flu', ref: item.id },
        ...dims.map(([sub, s]) => ({ lang, branch: 'speak', sub, score: s, detail: true })),
      ]);
      if (ai) for (const e of ai.errors || []) logError({ lang, branch: 'speak', sub: e.point, text: e.said, fix: e.fix, why: e.why });
      setOut({ r, m, ai, dims, score });
    } catch (e) { setErr(e.message || String(e)); }
    setBusy('');
  };

  return (
    <Card>
      <div class="meta"><Level name={item.lvl} /> Habla libre · 60–90 s</div>
      <div class="q">{item.q}</div>
      {!out && <RecButton recording={!!rec} level={lvl} onStart={start} onStop={stop} disabled={!!busy} maxSecs={120} />}
      {rec && partial && <div class="partial">{partial}</div>}
      {busy && <div class="hint">{busy}</div>}
      {!hasAI() && !out && <div class="hint">Sin clave de Gemini solo se puntúan ritmo, pausas, muletillas y pronunciación.</div>}
      <Err msg={err} />
      {out && (
        <div class="result">
          <Big value={out.score} label="Fluidez" sub={`${Math.round(out.m.wpm)} palabras/min · ${out.m.longPauses} pausas largas · ${out.m.fillers} muletillas`} />
          {out.dims.map(([l, v]) => <Bar label={l} value={v} />)}
          <h4>Lo que dijiste</h4>
          <div class="transcript">{out.r.text}</div>
          {out.ai && out.ai.errors && out.ai.errors.length > 0 && (
            <>
              <h4>Errores</h4>
              {out.ai.errors.map((e) => (
                <div class="fix"><s>{e.said}</s> → <b>{e.fix}</b><div class="hint">{e.why}</div></div>
              ))}
            </>
          )}
          {out.ai && out.ai.upgrades && out.ai.upgrades.length > 0 && (
            <>
              <h4>Para sonar más nativa</h4>
              {out.ai.upgrades.map((u) => <div class="fix">{u.said} → <b>{u.better}</b></div>)}
            </>
          )}
          {out.ai && out.ai.model && (
            <>
              <h4>Versión modelo</h4>
              <div class="transcript">{out.ai.model}</div>
              <Listen text={out.ai.model} lang={lang} label="Escuchar versión modelo" />
            </>
          )}
          <div class="row">
            <button class="btn ghost sm" onClick={() => playBlob(out.r.wav)}>▶ Mi grabación</button>
          </div>
          <Next onClick={() => onNext({ score: out.score, label: 'Habla libre' })} />
        </div>
      )}
    </Card>
  );
}

// ---------------- Comprensión auditiva ----------------
export function ListItem({ lang, item, diag, onNext }) {
  const [plays, setPlays] = useState(0);
  const [busy, setBusy] = useState(false);
  const [ans, setAns] = useState({});
  const [done, setDone] = useState(null);
  const play = async () => {
    setBusy(true);
    await speak(item.text, lang, { rate: item.rate || 1 });
    setBusy(false);
    setPlays((p) => p + 1);
  };
  const submit = () => {
    const ok = item.qs.filter((q, i) => ans[i] === q.a).length;
    const score = (100 * ok) / item.qs.length;
    addAttempts([{ lang, branch: 'list', sub: 'Comprensión', level: item.lvl, score, kind: diag ? 'diag' : 'list', ref: item.id }]);
    setDone({ score, ok });
    sfx(score >= 90 ? 'great' : score >= 60 ? 'good' : 'bad');
  };
  return (
    <Card>
      <div class="meta"><Level name={item.lvl} /> Comprensión · máximo 2 escuchas · velocidad ×{item.rate || 1}</div>
      <div class="row">
        <button class="btn primary" disabled={busy || plays >= 2 || done} onClick={play}>{busy ? 'Reproduciendo…' : plays === 0 ? '▶ Escuchar' : plays === 1 ? '▶ Segunda escucha' : 'Sin más escuchas'}</button>
      </div>
      {plays > 0 &&
        item.qs.map((q, i) => (
          <div class="lq">
            <div class="q sm">{i + 1}. {q.q}</div>
            <div class="opts">
              {q.opts.map((o, j) => (
                <button class={'opt' + (ans[i] === j ? ' picked' : '') + (done ? (j === q.a ? ' right' : ans[i] === j ? ' wrong' : '') : '')} disabled={!!done} onClick={() => setAns({ ...ans, [i]: j })}>{o}</button>
              ))}
            </div>
          </div>
        ))}
      {plays > 0 && !done && <button class="btn primary wide" disabled={Object.keys(ans).length < item.qs.length} onClick={submit}>Corregir</button>}
      {done && (
        <div class="result">
          <div class="res-head"><span class="res-n" style={{ color: scoreColor(done.score) }}>{Math.round(done.score)}%</span><span class="res-why">{done.ok}/{item.qs.length} correctas</span></div>
          <h4>Transcripción</h4>
          <div class="transcript">{item.text}</div>
          <Next onClick={() => onNext({ score: done.score, label: 'Comprensión' })} />
        </div>
      )}
    </Card>
  );
}

export function DictItem({ lang, item, diag, onNext }) {
  const [plays, setPlays] = useState(0);
  const [busy, setBusy] = useState(false);
  const [ans, setAns] = useState('');
  const [res, setRes] = useState(null);
  const rate = item.lvl === 'C2' ? 1.15 : item.lvl === 'C1' ? 1.05 : 1;
  const play = async () => { setBusy(true); await speak(item.text, lang, { rate }); setBusy(false); setPlays((p) => p + 1); };
  const check = () => {
    const r = dictationScore(ans, item.text);
    addAttempts([{ lang, branch: 'list', sub: 'Dictado', level: item.lvl, score: r.score, kind: diag ? 'diag' : 'list', ref: item.id }]);
    setRes(r);
    sfx(r.score >= 90 ? 'great' : r.score >= 70 ? 'good' : 'bad');
  };
  return (
    <Card>
      <div class="meta"><Level name={item.lvl} /> Dictado · escribe exactamente lo que oyes (máx. 3 escuchas)</div>
      <button class="btn primary" disabled={busy || plays >= 3 || res} onClick={play}>{busy ? 'Reproduciendo…' : `▶ Escuchar (${plays}/3)`}</button>
      {plays > 0 && !res && (
        <>
          <textarea class="inp" rows="3" value={ans} onInput={(e) => setAns(e.target.value)} placeholder="Escribe lo que oyes" />
          <button class="btn primary wide" onClick={check}>Corregir</button>
        </>
      )}
      {res && (
        <div class="result">
          <div class="res-head"><span class="res-n" style={{ color: scoreColor(res.score) }}>{Math.round(res.score)}%</span><span class="res-why">precisión por palabra</span></div>
          <div class="words">
            {res.marks.map((m) => <span class={'w ' + (m.ok ? 'ok' : 'bad')}>{m.w}{!m.ok && m.got && <small>{m.got}</small>}</span>)}
          </div>
          <Next onClick={() => onNext({ score: res.score, label: 'Dictado' })} />
        </div>
      )}
    </Card>
  );
}

// ---------------- Pares mínimos: discriminación auditiva + producción ----------------
export function PairItem({ lang, item, diag, onNext }) {
  const rounds = useMemo(() => shuffle([...item.pairs, ...item.pairs]).slice(0, 8).map((p) => ({ p, k: Math.random() < 0.5 ? 0 : 1 })), [item.id]);
  const [r, setR] = useState(0);
  const [pick, setPick] = useState(null);
  const [ok, setOk] = useState(0);
  const [stage, setStage] = useState('listen'); // listen → say → done
  const [said, setSaid] = useState(null);
  const [rec, setRec] = useState(null);
  const [lvlm, setLvlm] = useState(0);
  const [err, setErr] = useState('');
  const [listenScore, setListenScore] = useState(null);
  const cur = rounds[r];
  const play = () => speak(cur.p[cur.k], lang, { rate: 0.9 });
  useEffect(() => { if (stage === 'listen' && r === 0) setTimeout(play, 300); }, []);
  const choose = (k) => {
    if (pick != null) return;
    setPick(k);
    const good = k === cur.k;
    sfx(good ? 'good' : 'bad');
    if (good) setOk((o) => o + 1);
  };
  const nextRound = () => {
    if (r + 1 >= rounds.length) {
      const sc = (100 * ok) / rounds.length;
      setListenScore(sc);
      addAttempts([{ lang, branch: 'pron', sub: 'Pares mínimos (oído)', level: item.lvl, score: sc, kind: diag ? 'diag' : 'pron', ref: item.id }]);
      setStage(hasAzure() ? 'say' : 'done');
      return;
    }
    setR(r + 1); setPick(null);
    setTimeout(() => speak(rounds[r + 1].p[rounds[r + 1].k], lang, { rate: 0.9 }), 150);
  };
  const ref = item.pairs.slice(0, 4).map((p) => p.join(' ')).join(', ');
  const startRec = async () => {
    setErr(''); setSaid(null);
    try { setRec(await startAssessment({ lang, reference: ref.replace(/,/g, ''), onLevel: setLvlm })); } catch (e) { setErr(e.message); }
  };
  const stopRec = async () => {
    const c = rec; setRec(null);
    try {
      const res = await c.stop();
      if (res.empty) return setErr('No se ha detectado voz.');
      setSaid(res);
      const list = [{ lang, branch: 'pron', sub: 'Pares mínimos (voz)', level: item.lvl, score: res.pron, kind: diag ? 'diag' : 'pron', ref: item.id + '-say' }];
      for (const ph of [item.a, item.b]) {
        const v = [];
        for (const w of res.words) for (const p of w.phonemes) if (p.ph === ph) v.push(p.acc);
        if (v.length) list.push({ lang, branch: 'pron', sub: 'ph:' + ph, score: v.reduce((a, b) => a + b, 0) / v.length, detail: true });
      }
      addAttempts(list);
      sfx(res.pron >= 85 ? 'great' : res.pron >= 70 ? 'good' : 'bad');
    } catch (e) { setErr(e.message); }
  };
  return (
    <Card>
      <div class="meta"><Level name={item.lvl} /> Pares mínimos /{item.a}/ – /{item.b}/</div>
      <div class="hint">{item.tip}</div>
      {stage === 'listen' && (
        <>
          <div class="q sm">¿Qué palabra oyes? ({r + 1}/{rounds.length})</div>
          <button class="btn sm ghost" onClick={play}>▶ Repetir audio</button>
          <div class="pair">
            {[0, 1].map((k) => (
              <button class={'opt big-opt' + (pick != null ? (k === cur.k ? ' right' : pick === k ? ' wrong' : '') : '')} onClick={() => choose(k)}>
                {cur.p[k]}<small>/{k === 0 ? item.a : item.b}/</small>
              </button>
            ))}
          </div>
          {pick != null && (
            <div class="row">
              <Listen text={cur.p[0]} lang={lang} label={cur.p[0]} slow={false} />
              <Listen text={cur.p[1]} lang={lang} label={cur.p[1]} slow={false} />
              <button class="btn primary" onClick={nextRound}>Siguiente →</button>
            </div>
          )}
        </>
      )}
      {stage !== 'listen' && (
        <div class="result">
          <div class="res-head"><span class="res-n" style={{ color: scoreColor(listenScore) }}>{Math.round(listenScore)}%</span><span class="res-why">oído · {ok}/{rounds.length}</span></div>
        </div>
      )}
      {stage === 'say' && (
        <>
          <div class="q sm">Ahora dilo tú, despacio y marcando la diferencia:</div>
          <div class="q big-q">{ref}</div>
          <Listen text={ref} lang={lang} label="Modelo" />
          <RecButton recording={!!rec} level={lvlm} onStart={startRec} onStop={stopRec} maxSecs={25} />
          <Err msg={err} />
          {said && <PronResult lang={lang} r={said} reference={ref} />}
          <div class="row">
            {said && <button class="btn ghost" onClick={startRec}>Repetir</button>}
            <Next onClick={() => onNext({ score: said ? (listenScore + said.pron) / 2 : listenScore, label: '/' + item.a + '/–/' + item.b + '/' })} label={said ? 'Siguiente' : 'Saltar la parte oral'} />
          </div>
        </>
      )}
      {stage === 'done' && <Next onClick={() => onNext({ score: listenScore, label: 'pares' })} />}
    </Card>
  );
}

// ---------------- Conversación por voz con roles ----------------
export function ConvItem({ lang, item, diag, onNext }) {
  const [hist, setHist] = useState([{ who: 'ai', text: item.opener }]);
  const [rec, setRec] = useState(null);
  const [lvl, setLvl] = useState(0);
  const [partial, setPartial] = useState('');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [typed, setTyped] = useState('');
  const [metrics, setMetrics] = useState([]);
  const [out, setOut] = useState(null);
  const endRef = useRef();
  useEffect(() => { speak(item.opener, lang).catch(() => {}); }, []);
  useEffect(() => { endRef.current && endRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [hist.length, busy]);
  if (!hasAI()) return <Card><div class="q">{item.title}</div><Err msg="La conversación necesita la clave gratuita de Gemini (Ajustes)." /><Next onClick={() => onNext(null)} label="Saltar" /></Card>;

  const reply = async (text, m) => {
    const h = [...hist, { who: 'me', text }];
    setHist(h);
    if (m) setMetrics((x) => [...x, m]);
    setBusy('Pensando…');
    try {
      const r = await chatTurn(lang, item, h);
      setHist([...h, { who: 'ai', text: r }]);
      setBusy('');
      speak(r, lang).catch(() => {});
    } catch (e) { setErr(e.message); setBusy(''); }
  };
  const start = async () => {
    setErr(''); setPartial('');
    try { setRec(await startAssessment({ lang, reference: '', onLevel: setLvl, onPartial: setPartial })); } catch (e) { setErr(e.message); }
  };
  const stop = async () => {
    const c = rec; setRec(null); setBusy('Escuchando…');
    try {
      const r = await c.stop();
      setBusy('');
      if (r.empty || !r.text) return setErr('No se ha entendido nada; vuelve a intentarlo.');
      reply(r.text, { acc: r.acc, flu: r.flu, pros: r.pros, n: r.words.length });
    } catch (e) { setErr(e.message); setBusy(''); }
  };
  const finish = async () => {
    setBusy('Evaluando la conversación…');
    try {
      const ev = await evalConversation(lang, item, hist);
      const n = metrics.reduce((t, m) => t + m.n, 0) || 1;
      const avg = (k) => (metrics.length ? metrics.reduce((t, m) => t + (m[k] ?? 0) * m.n, 0) / n : null);
      const dims = [['Gramática hablada', ev.grammar], ['Vocabulario hablado', ev.vocab], ['Interacción', ev.interaction], ['Objetivo cumplido', ev.task]];
      if (metrics.length) dims.push(['Pronunciación en habla', avg('acc')], ['Pausas', avg('flu')]);
      const score = dims.reduce((t, d) => t + d[1], 0) / dims.length;
      addAttempts([
        { lang, branch: 'speak', abs: true, sub: 'Conversación', level: item.lvl, score, kind: diag ? 'diag' : 'conv', ref: item.id },
        ...dims.map(([sub, v]) => ({ lang, branch: 'speak', sub, score: v, detail: true })),
      ]);
      for (const e of ev.errors || []) logError({ lang, branch: 'speak', sub: e.point, text: e.said, fix: e.fix, why: e.why });
      setOut({ ev, dims, score });
      sfx(score >= 85 ? 'great' : score >= 70 ? 'good' : 'bad');
    } catch (e) { setErr(e.message); }
    setBusy('');
  };
  const myTurns = hist.filter((h) => h.who === 'me').length;

  return (
    <Card>
      <div class="meta"><Level name={item.lvl} /> Conversación · {item.title}</div>
      <div class="hint"><b>Tu objetivo:</b> {item.goal}</div>
      <div class="chat">
        {hist.map((h) => (
          <div class={'msg ' + h.who}>
            {h.text}
            {h.who === 'ai' && <button class="mini" onClick={() => speak(h.text, lang)}>▶</button>}
          </div>
        ))}
        {rec && partial && <div class="msg me partial">{partial}</div>}
        {busy && <div class="hint">{busy}</div>}
        <div ref={endRef} />
      </div>
      <Err msg={err} />
      {!out && (
        <>
          {hasAzure() ? (
            <RecButton recording={!!rec} level={lvl} onStart={start} onStop={stop} disabled={!!busy} maxSecs={90} />
          ) : (
            <div class="row">
              <input class="inp" value={typed} onInput={(e) => setTyped(e.target.value)} placeholder="Sin Azure: escribe tu respuesta" />
              <button class="btn primary" disabled={!typed || !!busy} onClick={() => { reply(typed); setTyped(''); }}>Enviar</button>
            </div>
          )}
          <button class="btn ghost wide" disabled={myTurns < 3 || !!busy} onClick={finish}>{myTurns < 3 ? `Terminar y evaluar (mín. 3 turnos, llevas ${myTurns})` : 'Terminar y evaluar'}</button>
        </>
      )}
      {out && (
        <div class="result">
          <Big value={out.score} label="Conversación" sub={out.ev.summary} />
          {out.dims.map(([l, v]) => <Bar label={l} value={v} />)}
          {out.ev.errors && out.ev.errors.length > 0 && (<><h4>Errores</h4>{out.ev.errors.map((e) => <div class="fix"><s>{e.said}</s> → <b>{e.fix}</b><div class="hint">{e.why}</div></div>)}</>)}
          {out.ev.upgrades && out.ev.upgrades.length > 0 && (<><h4>Para sonar más nativa</h4>{out.ev.upgrades.map((u) => <div class="fix">{u.said} → <b>{u.better}</b></div>)}</>)}
          <div class="hint">Los errores se han añadido a tus tarjetas de repaso.</div>
          <Next onClick={() => onNext({ score: out.score, label: item.title })} />
        </div>
      )}
    </Card>
  );
}

// ---------------- Expresión escrita ----------------
export function WriteItem({ lang, item, diag, onNext }) {
  const key = 'draft-' + item.id;
  const [txt, setTxt] = useState(() => { try { return localStorage.getItem(key) || ''; } catch { return ''; } });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [out, setOut] = useState(null);
  const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
  const save = (v) => { setTxt(v); try { localStorage.setItem(key, v); } catch {} };
  const go = async () => {
    setBusy(true); setErr('');
    try {
      const ev = await evalWriting(lang, item, txt);
      const lenPen = words < item.min * 0.8 ? 15 : words > item.max * 1.25 ? 8 : 0;
      const dims = [['Contenido', ev.content], ['Organización', ev.organisation], ['Corrección', ev.language], ['Riqueza', ev.range], ['Registro', ev.register]];
      const score = Math.max(0, dims.reduce((t, d) => t + d[1], 0) / dims.length - lenPen);
      addAttempts([
        { lang, branch: 'write', abs: true, sub: 'Redacción libre', level: item.lvl, score, kind: diag ? 'diag' : 'write', ref: item.id },
        ...dims.map(([sub, v]) => ({ lang, branch: 'write', sub, score: v, detail: true })),
      ]);
      for (const e of ev.errors || []) logError({ lang, branch: 'write', sub: e.point, text: e.said, fix: e.fix, why: e.why });
      try { localStorage.removeItem(key); } catch {}
      setOut({ ev, dims, score, lenPen });
      sfx(score >= 85 ? 'great' : score >= 70 ? 'good' : 'bad');
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <Card>
      <div class="meta"><Level name={item.lvl} /> {item.type} · {item.min}–{item.max} palabras</div>
      <div class="q">{item.task}</div>
      {!out && (
        <>
          <textarea class="inp write" rows="12" value={txt} onInput={(e) => save(e.target.value)} placeholder="Escribe aquí (se guarda solo)" />
          <div class="row" style={{ justifyContent: 'space-between' }}>
            <span class="hint" style={{ color: words < item.min ? 'var(--y)' : words > item.max ? 'var(--r)' : 'var(--g)' }}>{words} palabras</span>
            <button class="btn primary" disabled={busy || words < 40 || !hasAI()} onClick={go}>{busy ? 'Corrigiendo…' : 'Entregar y corregir'}</button>
          </div>
          {!hasAI() && <div class="hint">Necesitas la clave de Gemini para la corrección.</div>}
          <Err msg={err} />
        </>
      )}
      {out && (
        <div class="result">
          <Big value={out.score} label="Expresión escrita" sub={out.ev.summary} />
          {out.dims.map(([l, v]) => <Bar label={l} value={v} />)}
          {out.lenPen > 0 && <div class="hint">−{out.lenPen} por extensión fuera de rango ({words} palabras).</div>}
          {out.ev.errors && out.ev.errors.length > 0 && (<><h4>Errores</h4>{out.ev.errors.map((e) => <div class="fix"><s>{e.said}</s> → <b>{e.fix}</b><div class="hint">{e.why}</div></div>)}</>)}
          {out.ev.upgrades && out.ev.upgrades.length > 0 && (<><h4>Para subir de nivel</h4>{out.ev.upgrades.map((u) => <div class="fix">{u.said} → <b>{u.better}</b></div>)}</>)}
          {out.ev.model && (<><h4>Versión mejorada</h4><div class="transcript">{out.ev.model}</div></>)}
          <Next onClick={() => onNext({ score: out.score, label: item.type })} />
        </div>
      )}
    </Card>
  );
}

// ---------------- Tus errores como tarjetas ----------------
export function ErrItem({ lang, item, onNext }) {
  const [ans, setAns] = useState('');
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const check = async () => {
    let sc = matchScore(ans, item.fix);
    let why = null;
    if (sc < 100 && hasAI() && ans.trim()) {
      setBusy(true);
      try {
        const r = await checkAnswer(lang, { lvl: 'C1', q: 'Corrige el error de esta frase: ' + item.text, a: item.fix }, ans);
        sc = r.correct ? Math.max(sc, r.score ?? 100) : Math.min(sc || r.score || 0, 60);
        why = r.why;
      } catch {}
      setBusy(false);
    }
    review(item.id, sc);
    addAttempts([{ lang, branch: item.branch === 'write' ? 'write' : item.branch === 'speak' || item.branch === 'flu' ? 'speak' : 'gram', sub: item.branch === 'gram' ? item.sub : 'Corrección de errores', score: sc, kind: 'err', ref: item.id, detail: item.branch !== 'gram' }]);
    sfx(sc >= 80 ? 'good' : 'bad');
    setRes({ sc, why });
  };
  return (
    <Card>
      <div class="meta">Tu error · {item.sub || 'repaso'}</div>
      <div class="hint">Lo dijiste o escribiste así. Corrígelo:</div>
      <div class="q"><s class="bad-s">{item.text}</s></div>
      {!res && (
        <>
          <textarea class="inp" rows="2" value={ans} onInput={(e) => setAns(e.target.value)} placeholder="Versión correcta" />
          <div class="row">
            <button class="btn primary" disabled={busy} onClick={check}>{busy ? 'Corrigiendo…' : 'Comprobar'}</button>
            <button class="btn ghost" onClick={() => { setAns(''); review(item.id, 0); setRes({ sc: 0 }); }}>Ver solución</button>
          </div>
        </>
      )}
      {res && (
        <div class="result">
          <div class="res-head"><span class="res-n" style={{ color: scoreColor(res.sc) }}>{Math.round(res.sc)}%</span></div>
          <div class="sol">{item.fix}</div>
          {item.why && <div class="exp">{item.why}</div>}
          {res.why && <div class="hint">{res.why}</div>}
          <Listen text={item.fix} lang={lang} label="Escuchar" />
          <Next onClick={() => onNext({ score: res.sc, label: 'error' })} />
        </div>
      )}
    </Card>
  );
}

// ---------------- Bloque: una lista de ejercicios seguidos ----------------
export function Block({ lang, kind, items, pool, diag, title, onDone }) {
  const [i, setI] = useState(0);
  const [scores, setScores] = useState([]);
  const [combo, setCombo] = useState(0);
  const [toast, setToast] = useState(null);
  useEffect(() => {
    if (!items.length) onDone([]);
  }, []);
  if (!items.length) return null;
  const it = items[i];
  const next = (r) => {
    let s = scores;
    if (r && r.score != null) {
      const c = r.score >= 80 ? combo + 1 : 0;
      const bonus = c >= 3 ? Math.min(c, 10) : 0; // bonus por racha de aciertos
      const xp = xpOf(r.score, it.lvl) + bonus;
      s = [...scores, { ...r, xp, combo: c }];
      setCombo(c);
      setToast({ xp, c, k: Date.now() });
      setTimeout(() => setToast((t) => (t && Date.now() - t.k > 1500 ? null : t)), 1700);
    }
    setScores(s);
    if (i + 1 >= items.length) onDone(s);
    else setI(i + 1);
  };
  const Comp = kind === 'exam' ? EXAM_COMPONENTS[kindOf(it.task)] : { conv: ConvItem, write: WriteItem, err: ErrItem, shadow: ShadowItem, vocab: VocabItem, gram: GramItem, pron: PronItem, flu: FluItem, list: ListItem, dict: DictItem, pair: PairItem, kwt: GramItem, alpha: AlphaItem }[kind];
  return (
    <div>
      <div class="block-h">
        <span>{title}</span>
        <span>{combo >= 2 && <b class="combo">racha ×{combo}</b>} {i + 1}/{items.length}</span>
      </div>
      <Progress i={i} n={items.length} />
      {toast && <div class="toast" key={toast.k}>+{toast.xp} XP{toast.c >= 3 ? ` · racha ×${toast.c}` : ''}</div>}
      <Comp key={kind + (it.id || i)} lang={lang} {...{ card: it, item: it }} pool={pool} diag={diag} onNext={next} />
    </div>
  );
}

// Alfabeto árabe: aprender la letra, oírla, reconocerla, formas, vocales y lectura
export function AlphaItem({ lang, item, onNext }) {
  const [pickd, setPick] = useState(null);
  useEffect(() => { if (item.audio && item.mode !== 'name' && item.mode !== 'form' && item.mode !== 'read') speak(item.audio, 'ar', { rate: 0.8 }).catch(() => {}); }, [item.id]);
  if (item.mode === 'learn' || item.mode === 'learn-h') {
    const l = item.l;
    return (
      <Card>
        <div class="meta"><Level name="A1" /> {item.module} · nueva</div>
        {l ? (
          <>
            <div class="ar-big" dir="rtl">{l.c}</div>
            <div class="center"><b>{l.name}</b> · {l.tr}</div>
            <div class="theory"><div>{l.how}</div></div>
            <div class="ar-forms" dir="rtl">{Object.entries(formsOf(l)).map(([k, f]) => <div><span dir="rtl">{f}</span><small>{k}</small></div>)}</div>
            {l.nj && <div class="hint">No se une a la letra siguiente: después de ella la palabra «se corta».</div>}
          </>
        ) : (
          <>
            <div class="ar-big" dir="rtl">{item.h[0]}</div>
            <div class="center"><b>{item.h[1]}</b> · {item.h[2]}</div>
            <div class="theory"><div>{item.h[3]}</div></div>
          </>
        )}
        <div class="row"><Listen text={item.audio} lang="ar" label="Escuchar" /></div>
        <button class="btn primary wide" onClick={() => onNext({ score: null, skip: true })}>Entendido →</button>
      </Card>
    );
  }
  const done = pickd != null;
  const ok = done && item.opts[pickd].ok;
  const choose = (i) => {
    if (done) return;
    setPick(i);
    const good = item.opts[i].ok;
    sfx(good ? 'good' : 'bad');
    addAttempts([{ lang: 'ar', branch: 'alpha', sub: item.module, level: 'A1', score: good ? 100 : 0, ref: item.id }]);
    if (item.mode === 'read' || item.mode === 'name') speak(item.audio, 'ar', { rate: 0.8 }).catch(() => {});
  };
  return (
    <Card>
      <div class="meta"><Level name="A1" /> {item.module}</div>
      <div class="hint">{item.prompt}</div>
      {item.big ? <div class="ar-big" dir="rtl">{item.big}</div> : <div class="row center"><Listen text={item.audio} lang="ar" label="Volver a oír" /></div>}
      <div class={'opts' + (item.opts[0].ar ? ' ar-opts' : '')}>
        {item.opts.map((o, i) => (
          <button class={'opt' + (done && o.ok ? ' ok' : '') + (done && i === pickd && !o.ok ? ' bad' : '')} dir={o.ar ? 'rtl' : undefined} onClick={() => choose(i)}>{o.label}</button>
        ))}
      </div>
      {done && (
        <div class="result">
          <div class="res-head"><span class="res-n" style={{ color: scoreColor(ok ? 100 : 0) }}>{ok ? '100%' : '0%'}</span><span class="res-why">{ok ? 'Correcto' : 'Incorrecto'}</span></div>
          <div>{item.answer}</div>
          {item.audio && <div class="row"><Listen text={item.audio} lang="ar" label="Escuchar" /></div>}
          <button class="btn primary wide" onClick={() => onNext({ score: ok ? 100 : 0 })}>Siguiente →</button>
        </div>
      )}
    </Card>
  );
}
