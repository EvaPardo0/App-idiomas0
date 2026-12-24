// IA para correcciones: Gemini (capa gratuita) por defecto; Anthropic opcional: correcciones, evaluación del habla libre y contenido nuevo.
import { getState, update } from './store.js';

const S = () => getState().settings;
export const hasAI = () => (S().provider === 'anthropic' ? !!S().anthropicKey : !!S().geminiKey);
const LANG = { en: 'inglés americano', fr: 'francés de Francia', it: 'italiano', de: 'alemán de Alemania', ar: 'árabe estándar moderno', zh: 'chino mandarín' };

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
Devuelve [{"t": "término", "pos": "categoría (verb, noun, idiom…)", "def": "${lang === 'en' || lang === 'fr' ? 'definición en ' + (lang === 'en' ? 'inglés' : 'francés') : 'traducción al español'}", "es": "traducción al español", "ex": "frase de ejemplo natural"}]`,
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

// ---------- Corrección con las rúbricas oficiales ----------
// TOEFL: rúbrica 0–5 de la tarea + banda estimada 1–6 (escala oficial alineada con el CEFR: 6 = C2)
export function rateToefl(task, item, response) {
  const ctx = task === 'email'
    ? `Write an Email (7 min). Situation: ${item.situation}. The email must: ${item.goals.join('; ')}.`
    : task === 'discuss'
      ? `Write for an Academic Discussion (10 min, ~100+ words). ${item.context} Professor: ${item.question} ${item.posts.map(([n, t]) => n + ': ' + t).join(' ')}`
      : `Take an Interview (45 s per answer). Questions and transcribed answers:\n${response}`;
  return json(
    `Eres evaluador certificado del TOEFL iBT 2026. Aplica la rúbrica oficial 0–5 de la tarea (5 fully successful, 4 generally successful, 3 partially successful, 2 mostly unsuccessful, 1 unsuccessful, 0 off-topic/blank) y estima la banda 1–6 de la escala oficial alineada con el CEFR (6 = C2, 5–5.5 = C1, 4–4.5 = B2, 3–3.5 = B1). Sé tan exigente como un evaluador real. Explicaciones en español.`,
    `${ctx}
${task === 'interview' ? '' : 'Respuesta de la candidata:\n"""' + response + '"""'}
Devuelve {"rubric": 0-5, "band": 1-6 (en pasos de 0.5), "summary": "valoración en 2 frases", "strengths": ["..."], "errors": [{"said": "...", "fix": "...", "why": "...", "point": "..."}], "upgrades": [{"said": "...", "better": "..."}], "model": "respuesta modelo de banda 6"}`,
    { max: 3000 }
  );
}

// DALF C1: rejillas oficiales (synthèse /13, essai /12, production orale /25)
export function rateDalf(part, item, text) {
  const docs = (item.docs || []).map((d, i) => (Array.isArray(d) ? d[0] + ': ' + d[1] : `Document ${i + 1}: ${d}`)).join('\n');
  const spec = part === 'synth'
    ? 'Synthèse de documents (220-240 mots, objective, sans opinion personnelle, avec un titre, en reformulant). Rejilla oficial /13: respect de la consigne, capacité à reformuler, cohérence et cohésion, compétence lexicale, compétence grammaticale.'
    : part === 'essai'
      ? `Essai argumenté (250 mots minimum). Consigne: ${item.prompt}. Rejilla oficial /12: respect de la consigne, argumentation, cohérence et cohésion, compétence lexicale, compétence grammaticale.`
      : `Production orale (exposé à partir des documents puis entretien). Problématique: ${item.question}. Rejilla oficial /25: exposé (problématique, plan, argumentation), entretien (défendre ses opinions, réagir), compétences lexicale, grammaticale, phonologique.`;
  const max = part === 'synth' ? 13 : part === 'essai' ? 12 : 25;
  return json(
    `Eres examinador habilitado del DALF C1 (France Éducation International). Corriges con la rejilla oficial y con la misma exigencia que en un examen real. Explicaciones en español.`,
    `${spec}
Dossier:
${docs}
Texto de la candidata${part === 'oral' ? ' (transcripción del exposé y del entretien)' : ''}:
"""${text}"""
Devuelve {"score": 0-${max} (con medios puntos), "criteria": [{"name": "...", "score": n, "max": n}], "summary": "valoración en 2-3 frases", "errors": [{"said": "...", "fix": "...", "why": "...", "point": "..."}], "upgrades": [{"said": "...", "better": "..."}], "model": "versión modelo breve"}`,
    { max: 3200 }
  );
}

// Preguntas del jurado tras el exposé
export function juryQuestion(item, transcript, asked) {
  return call(
    'Eres miembro del jurado del DALF C1. Haces UNA pregunta breve y exigente en francés sobre el exposé, para que la candidata defienda o matice su postura. No evalúes, solo pregunta.',
    `Problématique: ${item.question}\nExposé (transcription): ${transcript}\nQuestions déjà posées: ${asked.join(' | ') || 'aucune'}\nÉcris seulement ta question.`,
    { max: 200 }
  );
}

// ---------- Generador de tareas nuevas con el formato exacto ----------
const GEN_SPEC = {
  ctw: 'Un párrafo académico de 70-100 palabras en inglés (tema científico, histórico o social). Devuelve {"text": "..."}',
  daily: 'Un texto cotidiano breve en inglés (email, aviso, menú, mensaje, cartel; 40-150 palabras) con 2-3 preguntas de opción múltiple (4 opciones). Devuelve {"kind": "Email|Aviso|…", "text": "...", "qs": [{"q": "...", "opts": ["..."], "a": índice}]}',
  acad: 'Un texto académico en inglés de ~200 palabras con 5 preguntas (idea principal, detalle, vocabulario en contexto, inferencia, propósito retórico), 4 opciones. Devuelve {"title": "...", "text": "...", "qs": [...]}',
  choose: 'Una frase hablada en inglés (pregunta o comentario de campus o trabajo) y 4 respuestas posibles; solo una es natural y adecuada. Devuelve {"prompt": "...", "opts": ["..."], "a": índice}',
  conv: 'Una conversación breve en inglés entre dos personas (5-8 turnos, cada línea empieza por "A: " o "B: "), con 2 preguntas de 4 opciones. Devuelve {"text": "A: ...\\nB: ...", "qs": [...]}',
  ann: 'Un anuncio hablado en inglés (40-85 palabras, campus o transporte) con 2 preguntas de 4 opciones. Devuelve {"text": "...", "qs": [...]}',
  talk: 'Una charla académica breve en inglés (100-250 palabras) con 4 preguntas (idea principal, detalle, función de un ejemplo, actitud del hablante). Devuelve {"text": "...", "qs": [...]}',
  build: 'Una frase de A y la respuesta de B troceada en 4-6 fragmentos que hay que ordenar. Devuelve {"prompt": "...", "chunks": ["fragmento1", "..."] (en el orden correcto)}',
  email: 'Una situación para escribir un email en inglés y 3 objetivos que el email debe cumplir. Devuelve {"situation": "...", "goals": ["...", "...", "..."]}',
  discuss: 'Un foro académico: contexto de la clase, pregunta del profesor y dos posts breves de estudiantes con posturas distintas. Devuelve {"context": "...", "question": "...", "posts": [["Nombre", "post"], ["Nombre", "post"]]}',
  repeat: 'Un contexto (campus, laboratorio, museo…) y 7 frases en inglés que un guía diría, de longitud y complejidad crecientes (de 5 a 22 palabras). Devuelve {"title": "...", "sentences": ["..."]}',
  interview: 'Un tema de entrevista y 4 preguntas en inglés de dificultad creciente (de personal a opinión argumentada). Devuelve {"title": "...", "questions": ["..."]}',
  co_long: 'Un document sonore long en français (entretien radiophonique ou conférence, 350-450 mots; si c’est un entretien, chaque réplique commence par "— ") avec 6 questions à 4 options (idées, détails, opinion, implicite). Devuelve {"title": "...", "text": "...", "qs": [...]}',
  co_court: 'Un document sonore court en français (flash info, annonce, chronique; 60-110 mots) avec 2 questions à 4 options. Devuelve {"title": "...", "text": "...", "qs": [...]}',
  ce: 'Un texte argumentatif en français (presse d’idées, 450-600 mots) avec 6 questions à 4 options (thèse, arguments, reformulation d’expressions, intention de l’auteur). Devuelve {"title": "...", "text": "...", "qs": [...]}',
  synth: 'Un dossier DALF C1 de 2 ou 3 documents en français (200-300 mots chacun) sobre un tema de sociedad, con puntos de vista diferentes, y la consigne d’un essai argumenté. Devuelve {"theme": "...", "docs": [["Document 1 — tipo", "texto"], ...], "prompt": "consigne de l’essai"}',
  expose: 'Un sujet d’exposé DALF C1: 2 documents courts en français (40-70 mots) avec des points de vue opposés et une problématique. Devuelve {"theme": "...", "docs": ["...", "..."], "question": "..."}',
};
Object.assign(GEN_SPEC, {
  it_ascolto: 'Un diálogo o anuncio en italiano adaptado EXACTAMENTE al nivel indicado (A1: frases muy cortas y vocabulario básico; B2: natural). Si es diálogo, cada línea empieza por "A: " o "B: ". Con 2-3 preguntas en italiano de 4 opciones. Devuelve {"title": "...", "dialog": true|false, "text": "...", "qs": [{"q": "...", "opts": ["..."], "a": índice}]}',
  it_lettura: 'Un texto en italiano (mensaje, aviso, anuncio, email o artículo) adaptado EXACTAMENTE al nivel indicado (A1: 30-60 palabras; A2: 60-100; B1: 100-150; B2: 150-220), con 2-3 preguntas en italiano de 4 opciones. Devuelve {"title": "...", "text": "...", "qs": [...]}',
  it_scrittura: 'Una consigna de escritura en italiano adecuada al nivel (A1: mensaje corto; B2: ensayo breve). Devuelve {"type": "Messaggio|Email|Racconto|Opinione|Saggio", "task": "...", "min": número, "max": número}',
  it_parlato: 'Una pregunta en italiano para hablar 1-2 minutos, adecuada al nivel. Devuelve {"q": "..."}',
});
export function genTask(lang, task, level) {
  const t = task === 'essai' ? 'synth' : task;
  return json(
    `Creas material de práctica con el formato EXACTO del ${lang === 'en' ? 'TOEFL iBT (2026)' : lang === 'fr' ? 'DALF C1' : 'examen CILS de italiano'}, nivel ${level}. Contenido original, natural y correcto. Las respuestas correctas deben ser inequívocas y los distractores plausibles.`,
    GEN_SPEC[t] + `\nNivel objetivo: ${level}. Tema distinto de los habituales; varía.`,
    { max: 3500 }
  );
}

// Entonación y ritmo a partir del audio (Gemini escucha la grabación). Azure solo la mide en inglés.
export const canHearAudio = () => S().provider !== 'anthropic' && !!S().geminiKey;
export async function rateIntonation(lang, text, wav) {
  const s = S();
  const b64 = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(wav); });
  const model = s.geminiFast || s.geminiModel || 'gemini-3.5-flash-lite';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': s.geminiKey.trim() },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: `Eres un fonetista exigente de ${LANG[lang]}. Evalúas SOLO la entonación y el ritmo (melodía de la frase, acentos de palabra y de frase, enlace entre palabras, pausas) de una hablante hispanohablante, comparándolos con un nativo. No evalúes los sonidos individuales. Sé estricta: 90+ solo si suena nativo. Responde SOLO JSON: {"score": 0-100, "tip": "un consejo concreto en español, máx. 20 palabras"}` }] },
      contents: [{ role: 'user', parts: [{ text: `Frase leída: «${text}»` }, { inline_data: { mime_type: 'audio/wav', data: b64 } }] }],
      generationConfig: { maxOutputTokens: 400, temperature: 0.2, responseMimeType: 'application/json' },
    }),
  });
  if (!r.ok) throw new Error('Gemini ' + r.status);
  const j = await r.json();
  const t = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
  const o = JSON.parse((t.match(/{[\s\S]*}/) || [t])[0]);
  return { score: Math.max(0, Math.min(100, Number(o.score) || 0)), tip: o.tip || '' };
}
