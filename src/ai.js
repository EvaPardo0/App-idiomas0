// IA para correcciones: Gemini (capa gratuita) por defecto; Anthropic opcional: correcciones, evaluación del habla libre y contenido nuevo.
import { getState, update } from './store.js';

const S = () => getState().settings;
export const hasAI = () => (S().provider === 'anthropic' ? !!S().anthropicKey : !!S().geminiKey);
const LANG = { en: 'inglés americano', fr: 'francés de Francia' };

async function call(system, user, { fast = false, max = 1500, asJson = false } = {}) {
  const s = S();
  if (s.provider === 'anthropic') return callAnthropic(s, system, user, fast, max);
  if (!s.geminiKey) throw new Error('Falta la clave gratuita de Gemini (Ajustes).');
  const model = (fast ? s.geminiFast : s.geminiModel) || 'gemini-3.8-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': s.geminiKey.trim() },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { maxOutputTokens: max * 3, temperature: 0.4, ...(asJson ? { responseMimeType: 'application/json' } : {}) },
    }),
  });
  if (!r.ok) {
    if (r.status === 400 || r.status === 403) throw new Error('Gemini rechaza la clave o el modelo (revisa Ajustes).');
    if (r.status === 429) throw new Error('Límite gratuito de Gemini alcanzado por ahora; prueba en un minuto o mañana.');
    if (r.status === 404) throw new Error('Ese modelo de Gemini no existe; cámbialo en Ajustes.');
    throw new Error('Error de Gemini (' + r.status + ')');
  }
  const j = await r.json();
  return (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
}

async function callAnthropic(s, system, user, fast, max) {
  if (!s.anthropicKey) throw new Error('Falta la clave de la API de Anthropic (Ajustes).');
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': s.anthropicKey.trim(),
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({ model: fast ? s.fastModel : s.model, max_tokens: max, system, messages: [{ role: 'user', content: user }] }),
  });
  if (!r.ok) {
    if (r.status === 401) throw new Error('La clave de Anthropic no es válida.');
    if (r.status === 429) throw new Error('Demasiadas peticiones seguidas; espera unos segundos.');
    throw new Error('Error de la API (' + r.status + ')');
  }
  const j = await r.json();
  return j.content.map((c) => c.text || '').join('');
}

async function json(system, user, opts) {
  const t = await call(system + '\nResponde SOLO con JSON válido, sin texto alrededor ni ```.', user, { ...opts, asJson: true });
  const m = t.match(/[\[{][\s\S]*[\]}]/);
  return JSON.parse(m ? m[0] : t);
}

// Evaluación de habla libre: gramática, vocabulario y coherencia sobre la transcripción.
export function evalSpeech(lang, prompt, transcript, level) {
  return json(
    `Eres un examinador exigente de ${LANG[lang]} nivel ${level} (estándar Cambridge C2 / DALF). Evalúas a una hablante española de nivel alto. Sé estricto y concreto: nada de elogios vacíos. Explicaciones en español.`,
    `Pregunta: "${prompt}"
Transcripción automática de lo que dijo (puede faltar puntuación; no penalices la puntuación):
"""${transcript}"""
Devuelve:
{"grammar": 0-100, "vocab": 0-100 (precisión y riqueza léxica para el nivel ${level}), "coherence": 0-100 (estructura, conectores, responde a la pregunta),
 "errors": [{"said": "fragmento exacto", "fix": "versión correcta", "why": "explicación breve", "point": "nombre corto del punto gramatical o léxico"}],
 "upgrades": [{"said": "expresión básica que usó", "better": "alternativa de nivel ${level}"}],
 "model": "versión corregida y mejorada de su respuesta, natural, de nivel ${level}"}`,
    { max: 2000 }
  );
}

// Corrige una respuesta escrita que no coincide literalmente con la solución.
export function checkAnswer(lang, item, answer) {
  return json(
    `Corriges ejercicios de gramática de ${LANG[lang]} para nivel ${item.lvl}. Sé estricto: solo es correcta si un nativo culto la aceptaría sin dudar en ese contexto. Explicación en español, breve.`,
    `Enunciado: ${item.q}
Solución de referencia: ${[].concat(item.a).join(' | ')}
Respuesta de la alumna: ${answer}
Devuelve {"correct": true|false, "score": 0-100, "why": "..."}`,
    { fast: true, max: 400 }
  );
}

// Fonemas IPA por palabra (para etiquetar la nota de cada fonema en francés)
export async function ipaFor(lang, text) {
  const key = lang + '|' + text;
  const cache = getState().ipaCache || {};
  if (cache[key]) return cache[key];
  const r = await json(
    `Eres fonetista de ${LANG[lang]} (pronunciación estándar).`,
    `Divide en palabras exactamente como aparecen (los apóstrofos unen: "l'entreprise" es una palabra) y da sus fonemas IPA uno a uno, sin liaisons entre palabras.
Texto: "${text}"
Devuelve [{"w": "palabra", "ph": ["fonema", ...]}]`,
    { fast: true, max: 1200 }
  );
  update((s) => ({ ipaCache: { ...s.ipaCache, [key]: r } }));
  return r;
}

// Genera tarjetas de vocabulario nuevas
export function genCards(lang, topic, level, n, exclude) {
  return json(
    `Creas vocabulario de ${LANG[lang]} nivel ${level} para una profesional técnica que quiere sonar como un nativo culto en negocios y tecnología.`,
    `Tema: ${topic}. Genera ${n} palabras o expresiones útiles y de nivel ${level} que NO estén en: ${exclude.slice(0, 200).join(', ')}.
Devuelve [{"t": "término", "pos": "categoría (verb, noun, idiom…)", "def": "definición en ${lang === 'en' ? 'inglés' : 'francés'}", "es": "traducción al español", "ex": "frase de ejemplo natural"}]`,
    { fast: false, max: 2500 }
  );
}

// Genera ejercicios de gramática para un punto flojo
export function genGrammar(lang, point, level, n) {
  return json(
    `Creas ejercicios de gramática de ${LANG[lang]} nivel ${level}, del estilo de Cambridge C2 Proficiency / DALF. Explicaciones en español.`,
    `Punto: ${point}. Genera ${n} ejercicios variados.
Tipos: "mc" (4 opciones, una correcta), "fill" (hueco ___ a escribir), "fix" (frase con un error a reescribir entera).
Devuelve [{"type": "mc|fill|fix", "q": "enunciado", "opts": ["..."] (solo mc), "a": "respuesta" o ["respuestas aceptadas"], "exp": "explicación"}]`,
    { max: 2500 }
  );
}

// Genera un audio de comprensión nuevo (texto + preguntas) a tu nivel
export function genListening(lang, level, topic) {
  return json(
    `Escribes ejercicios de comprensión oral de ${LANG[lang]} nivel ${level}, estilo Cambridge/DALF: lenguaje natural hablado, con matices, ironía o implícitos en C1–C2.`,
    `Tema: ${topic || 'libre, interesante y variado (sociedad, ciencia, viajes, cultura, trabajo)'}.
Escribe un monólogo o fragmento de conversación de ${level === 'C2' ? '110-140' : level === 'C1' ? '90-120' : '70-90'} palabras y 3 preguntas de opción múltiple (4 opciones, una correcta) que exijan entender detalles, opinión o significado implícito; al menos una sobre una expresión idiomática del texto.
Devuelve {"text": "...", "qs": [{"q": "...", "opts": ["..."], "a": índice_correcto}]}`,
    { max: 1500 }
  );
}

// Corrige una frase escrita por ti usando una palabra o expresión
export function checkUsage(lang, card, sentence) {
  return json(
    `Eres profesor de ${LANG[lang]} nivel C2. Evalúas si una frase usa correctamente una palabra o expresión. Estricto pero justo. Explicaciones en español.`,
    `Palabra/expresión: "${card.t}" (${card.def}).
Frase de la alumna: "${sentence}"
Devuelve {"score": 0-100 (uso correcto, natural y con el sentido adecuado; resta por errores gramaticales), "verdict": "una frase", "fix": "versión corregida o mejorada"}`,
    { fast: true, max: 500 }
  );
}

// Conversación con roles: siguiente réplica del personaje
export async function chatTurn(lang, sc, history) {
  const sys = `${sc.role}
Habla SIEMPRE en ${LANG[lang]} natural y de nivel ${sc.lvl}, como un nativo real (contracciones, expresiones idiomáticas). Respuestas breves: 1–3 frases, y termina a menudo con una pregunta para que la alumna tenga que hablar. No corrijas errores ni salgas del personaje. Contexto: la alumna se llama Eva y su objetivo es: ${sc.goal}`;
  const convo = history.map((h) => (h.who === 'ai' ? 'TÚ: ' : 'EVA: ') + h.text).join('\n');
  return (await call(sys, `Conversación hasta ahora:\n${convo}\n\nEscribe solo tu siguiente réplica.`, { max: 300 })).trim().replace(/^TÚ:\s*/, '');
}

export function evalConversation(lang, sc, history) {
  const convo = history.map((h) => (h.who === 'ai' ? 'INTERLOCUTOR: ' : 'EVA: ') + h.text).join('\n');
  return json(
    `Eres examinador de expresión oral de ${LANG[lang]} (Cambridge C2 / DALF). Evalúas SOLO las intervenciones de EVA (transcripción automática, ignora la puntuación). Estricto y concreto. Explicaciones en español.`,
    `Situación: ${sc.title}. Objetivo de Eva: ${sc.goal}
${convo}
Devuelve {"grammar": 0-100, "vocab": 0-100, "interaction": 0-100 (reacciona, desarrolla, pregunta, gestiona la conversación), "task": 0-100 (cumple el objetivo), "errors": [{"said": "...", "fix": "...", "why": "...", "point": "..."}], "upgrades": [{"said": "...", "better": "..."}], "summary": "2 frases de valoración"}`,
    { max: 2000 }
  );
}

export function evalWriting(lang, task, text) {
  return json(
    `Eres examinador oficial de expresión escrita de ${LANG[lang]} (criterios Cambridge C1/C2 y DALF). Corriges a una hispanohablante. Estricto: un 90+ solo si es de nivel ${task.lvl} impecable. Explicaciones en español.`,
    `Tarea (${task.type}, nivel ${task.lvl}, ${task.min}-${task.max} palabras): ${task.task}
Texto:
"""${text}"""
Devuelve {"content": 0-100 (responde a la tarea), "organisation": 0-100 (estructura, cohesión, conectores), "language": 0-100 (gramática y precisión), "range": 0-100 (riqueza léxica y estructuras de nivel), "register": 0-100 (registro adecuado al tipo de texto),
"errors": [{"said": "fragmento", "fix": "corrección", "why": "...", "point": "punto gramatical o léxico"}], "upgrades": [{"said": "...", "better": "expresión de nivel ${task.lvl}"}], "summary": "valoración en 2-3 frases", "model": "versión mejorada del texto, misma extensión aproximada"}`,
    { max: 3500 }
  );
}
