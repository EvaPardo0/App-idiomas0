import { EN_THEORY, EN_POINT_MAP } from './en_theory.js';
export { EN_THEORY as THEORY, EN_POINT_MAP as POINT_MAP };
import { TECH_EN } from './tech.js';
import { EN_GENERAL } from './en_general.js';
import { EN_GRAMMAR } from './en_grammar.js';
import { EN_PRON, EN_LISTEN, EN_FLU } from './en_extra.js';
// Contenido base de inglés (americano). Todo va etiquetado por nivel para poder estimar el CEFR.
// Vocabulario: [término, categoría, definición, español, ejemplo, nivel, tema]
const V = [
  // B1 (calibración)
  ['deadline', 'noun', 'the latest time by which something must be done', 'fecha límite', "We can't miss the deadline for the proposal.", 'B1', 'Negocios'],
  ['to postpone', 'verb', 'to arrange for something to happen later', 'aplazar', 'They postponed the meeting until Friday.', 'B1', 'Reuniones y negociación'],
  ['reliable', 'adj', 'able to be trusted to work or behave well', 'fiable', 'We need a more reliable supplier.', 'B1', 'Negocios'],
  ['to fix', 'verb', 'to repair something', 'arreglar', 'Can you fix the bug before the release?', 'B1', 'Tecnología'],
  ['profit', 'noun', 'money earned after costs are paid', 'beneficio', 'The company made a small profit last year.', 'B1', 'Finanzas'],
  ['to agree on', 'phrasal verb', 'to reach a shared decision about something', 'ponerse de acuerdo en', 'We agreed on a price.', 'B1', 'Reuniones y negociación'],
  // B2
  ['to follow up on', 'phrasal verb', 'to take further action about something', 'hacer seguimiento de', "I'll follow up on the quote tomorrow.", 'B2', 'Reuniones y negociación'],
  ['bottleneck', 'noun', 'a point where progress is slowed', 'cuello de botella', 'Testing has become the main bottleneck.', 'B2', 'Tecnología'],
  ['to outsource', 'verb', 'to pay an outside company to do work', 'subcontratar', 'They outsource most of the machining.', 'B2', 'Negocios'],
  ['workload', 'noun', 'the amount of work a person has to do', 'carga de trabajo', 'My workload doubled this quarter.', 'B2', 'Negocios'],
  ['to be on track', 'idiom', 'to be making the expected progress', 'ir según lo previsto', "We're on track to deliver in March.", 'B2', 'Expresiones'],
  ['revenue', 'noun', 'total income a company receives from sales', 'ingresos', 'Revenue grew 20% year over year.', 'B2', 'Finanzas'],
  ['to troubleshoot', 'verb', 'to find and solve problems in a system', 'diagnosticar y resolver fallos', 'We spent the morning troubleshooting the sensor.', 'B2', 'Tecnología'],
  ['to set up', 'phrasal verb', 'to arrange or establish something', 'montar, configurar', 'Can you set up a call with the client?', 'B2', 'Reuniones y negociación'],
  ['feasible', 'adj', 'possible and practical to do', 'viable', 'Is that timeline even feasible?', 'B2', 'Negocios'],
  ['to cut corners', 'idiom', 'to do something badly to save time or money', 'hacer chapuzas para ahorrar', "We can't afford to cut corners on safety.", 'B2', 'Expresiones'],
  ['shortfall', 'noun', 'an amount by which something is less than needed', 'déficit', 'There is a funding shortfall of two million.', 'B2', 'Finanzas'],
  ['to back up (a claim)', 'phrasal verb', 'to provide evidence for something', 'respaldar', 'Can you back that up with data?', 'B2', 'Reuniones y negociación'],
  ['upfront', 'adv/adj', 'paid or done in advance; honest and direct', 'por adelantado; franco', "Let me be upfront: the budget is tight.", 'B2', 'Expresiones'],
  ['to scale up', 'phrasal verb', 'to increase size or capacity', 'escalar, ampliar', 'We need to scale up production next year.', 'B2', 'Negocios'],
  ['stakeholder', 'noun', 'a person with an interest in a project', 'parte interesada', 'All stakeholders signed off on the plan.', 'B2', 'Negocios'],
  ['cash flow', 'noun', 'money moving in and out of a business', 'flujo de caja', 'Cash flow is our biggest risk this year.', 'B2', 'Finanzas'],
  ['to hold off on', 'phrasal verb', 'to delay doing something', 'esperar antes de', "Let's hold off on hiring until Q2.", 'B2', 'Reuniones y negociación'],
  ['a ballpark figure', 'idiom', 'a rough estimate', 'una cifra aproximada', 'Can you give me a ballpark figure?', 'B2', 'Expresiones'],
  // C1
  ['to leverage', 'verb', 'to use something to maximum advantage', 'aprovechar, apalancar', 'We can leverage our flight heritage to win the bid.', 'C1', 'Negocios'],
  ['to iron out', 'phrasal verb', 'to resolve remaining problems', 'limar (problemas)', 'We still need to iron out a few details.', 'C1', 'Reuniones y negociación'],
  ['to push back (on)', 'phrasal verb', 'to resist or object to', 'oponerse, rebatir', 'Legal pushed back on the liability clause.', 'C1', 'Reuniones y negociación'],
  ['trade-off', 'noun', 'a balance between two desirable but incompatible things', 'compromiso, contrapartida', "There's a trade-off between mass and stiffness.", 'C1', 'Tecnología'],
  ['to streamline', 'verb', 'to make a process simpler and more efficient', 'optimizar, agilizar', 'We streamlined the approval process.', 'C1', 'Negocios'],
  ['leeway', 'noun', 'freedom to act or decide', 'margen de maniobra', "We have some leeway on the delivery date.", 'C1', 'Reuniones y negociación'],
  ['to hedge', 'verb', 'to protect against risk; to avoid committing', 'cubrirse (riesgo); no comprometerse', 'He hedged when I asked for a date.', 'C1', 'Finanzas'],
  ['to get buy-in', 'idiom', 'to obtain agreement and support', 'conseguir el apoyo', 'We need buy-in from management first.', 'C1', 'Expresiones'],
  ['to flag', 'verb', 'to draw attention to a problem', 'señalar, avisar de', 'I flagged the issue in yesterday’s review.', 'C1', 'Reuniones y negociación'],
  ['robust', 'adj', 'strong and unlikely to fail', 'robusto', 'We need a more robust test procedure.', 'C1', 'Tecnología'],
  ['to underpin', 'verb', 'to support or form the basis of', 'sustentar', 'These assumptions underpin the whole model.', 'C1', 'Registro culto'],
  ['to bear the brunt of', 'idiom', 'to suffer the main impact of', 'llevarse la peor parte', 'Small suppliers bore the brunt of the delays.', 'C1', 'Expresiones'],
  ['overhead', 'noun', 'ongoing business costs not tied to production', 'gastos generales', 'Overhead eats up a third of our margin.', 'C1', 'Finanzas'],
  ['to pivot', 'verb', 'to change strategy fundamentally', 'pivotar, cambiar de rumbo', 'The startup pivoted to defense contracts.', 'C1', 'Negocios'],
  ['a sticking point', 'idiom', 'an issue blocking agreement', 'el punto de fricción', 'Payment terms remain the main sticking point.', 'C1', 'Reuniones y negociación'],
  ['to spearhead', 'verb', 'to lead an initiative', 'encabezar, liderar', 'She spearheaded the new qualification campaign.', 'C1', 'Negocios'],
  ['to tackle', 'verb', 'to make a determined effort to deal with', 'abordar', "Let's tackle the thermal issue first.", 'C1', 'Reuniones y negociación'],
  ['benchmark', 'noun', 'a standard used for comparison', 'referencia, punto de comparación', 'This sets a new benchmark for the industry.', 'C1', 'Tecnología'],
  ['to be up in the air', 'idiom', 'to be undecided', 'estar en el aire', 'The launch date is still up in the air.', 'C1', 'Expresiones'],
  ['to allocate', 'verb', 'to distribute resources for a purpose', 'asignar', 'We allocated two engineers to the fix.', 'C1', 'Finanzas'],
  ['to drill down', 'phrasal verb', 'to examine in more detail', 'profundizar en', "Let's drill down into the failure data.", 'C1', 'Tecnología'],
  ['viable', 'adj', 'capable of working successfully', 'viable', 'Is there a viable business model here?', 'C1', 'Negocios'],
  ['to go the extra mile', 'idiom', 'to make more effort than expected', 'esforzarse al máximo', 'The team went the extra mile to hit the date.', 'C1', 'Expresiones'],
  ['rollout', 'noun', 'the gradual introduction of a product or system', 'despliegue', 'The rollout starts in Europe in May.', 'C1', 'Tecnología'],
  ['equity', 'noun', 'ownership in a company in the form of shares', 'participación, capital', 'Founders kept 60% of the equity.', 'C1', 'Finanzas'],
  ['to take something on board', 'idiom', 'to accept and consider an idea', 'tener en cuenta', "Thanks, I'll take that on board.", 'C1', 'Expresiones'],
  // C2
  ['to mitigate', 'verb', 'to make something less severe', 'mitigar, atenuar', 'Redundancy mitigates the risk of a single-point failure.', 'C2', 'Tecnología'],
  ['to circumvent', 'verb', 'to find a way around an obstacle or rule', 'eludir, sortear', 'They tried to circumvent export regulations.', 'C2', 'Registro culto'],
  ['to exacerbate', 'verb', 'to make a problem worse', 'agravar', 'The delay only exacerbated cash-flow problems.', 'C2', 'Registro culto'],
  ['contingent on', 'adj', 'dependent on something happening', 'supeditado a', 'The deal is contingent on regulatory approval.', 'C2', 'Negocios'],
  ['to concede', 'verb', 'to admit something is true; to give up a point', 'conceder, admitir', 'I concede that the schedule was optimistic.', 'C2', 'Reuniones y negociación'],
  ['to belabor the point', 'idiom', 'to keep discussing something already understood', 'insistir demasiado en algo', "I don't want to belabor the point, but…", 'C2', 'Expresiones'],
  ['ubiquitous', 'adj', 'present everywhere', 'omnipresente', 'Small satellites have become ubiquitous.', 'C2', 'Registro culto'],
  ['to dovetail', 'verb', 'to fit together neatly', 'encajar perfectamente', 'Our roadmap dovetails with theirs.', 'C2', 'Negocios'],
  ['caveat', 'noun', 'a warning or condition', 'salvedad, advertencia', 'One caveat: these results are preliminary.', 'C2', 'Registro culto'],
  ['to pre-empt', 'verb', 'to act in advance to prevent something', 'adelantarse a, prevenir', 'We pre-empted their objections in the deck.', 'C2', 'Reuniones y negociación'],
  ['a moot point', 'idiom', 'something no longer relevant or open to debate', 'una cuestión irrelevante ya', 'Whether we could have won is a moot point now.', 'C2', 'Expresiones'],
  ['to galvanize', 'verb', 'to shock or excite someone into action', 'galvanizar, movilizar', 'The failure galvanized the team.', 'C2', 'Registro culto'],
  ['tenuous', 'adj', 'very weak or slight', 'débil, endeble', 'The link between the two is tenuous at best.', 'C2', 'Registro culto'],
  ['to hammer out', 'phrasal verb', 'to reach an agreement after long discussion', 'negociar a fondo hasta acordar', 'They hammered out a deal overnight.', 'C2', 'Reuniones y negociación'],
  ['to be at loggerheads', 'idiom', 'to be in strong disagreement', 'estar enfrentados', 'Engineering and sales are at loggerheads over the spec.', 'C2', 'Expresiones'],
  ['due diligence', 'noun', 'thorough investigation before a deal', 'diligencia debida', 'Investors are still doing due diligence.', 'C2', 'Finanzas'],
  ['to underscore', 'verb', 'to emphasize', 'subrayar, recalcar', 'The incident underscores the need for better testing.', 'C2', 'Registro culto'],
  ['a double-edged sword', 'idiom', 'something with both good and bad effects', 'un arma de doble filo', 'Rapid growth is a double-edged sword.', 'C2', 'Expresiones'],
  ['to capitalize on', 'phrasal verb', 'to take advantage of', 'sacar partido de', 'We should capitalize on the momentum.', 'C2', 'Negocios'],
  ['commensurate with', 'adj', 'in proportion to', 'acorde con', 'Salary will be commensurate with experience.', 'C2', 'Registro culto'],
  ['to whittle down', 'phrasal verb', 'to reduce gradually', 'ir reduciendo', 'We whittled the list down to three vendors.', 'C2', 'Negocios'],
  ['headwinds', 'noun', 'factors that slow progress', 'vientos en contra', 'The sector faces strong macroeconomic headwinds.', 'C2', 'Finanzas'],
  ['to obviate', 'verb', 'to remove a need or difficulty', 'obviar, hacer innecesario', 'The new design obviates the need for a second actuator.', 'C2', 'Tecnología'],
  ['to toe the line', 'idiom', 'to follow the official rules', 'acatar las normas', 'Everyone is expected to toe the line.', 'C2', 'Expresiones'],
  ['salient', 'adj', 'most noticeable or important', 'más destacado', 'Let me summarize the salient points.', 'C2', 'Registro culto'],
  ['to bootstrap', 'verb', 'to start a company with minimal outside funding', 'arrancar con recursos propios', 'They bootstrapped for two years before raising.', 'C2', 'Negocios'],
  ['to rein in', 'phrasal verb', 'to restrict or control', 'frenar, controlar', 'We need to rein in spending.', 'C2', 'Finanzas'],
  ['a tall order', 'idiom', 'a very difficult task', 'mucho pedir', 'Delivering in six weeks is a tall order.', 'C2', 'Expresiones'],
];

// Gramática. type: mc (opciones, a = índice), fill (a = respuestas aceptadas), fix (reescribir)
const G = [
  { lvl: 'B1', point: 'Present perfect vs past simple', type: 'mc', q: 'I ___ him since the conference in May.', opts: ["didn't see", "haven't seen", "don't see", "wasn't seeing"], a: 1, exp: '«Since» + punto en el pasado que llega al presente → present perfect.' },
  { lvl: 'B1', point: 'Preposiciones', type: 'mc', q: 'The meeting is ___ Monday ___ 10 a.m.', opts: ['in / at', 'on / at', 'at / on', 'on / in'], a: 1, exp: 'Días con «on», horas con «at».' },
  { lvl: 'B1', point: 'Comparativos', type: 'fill', q: 'This solution is much ___ (cheap) than the previous one.', a: ['cheaper'], exp: 'Adjetivo corto: -er.' },
  { lvl: 'B2', point: 'Condicionales', type: 'mc', q: 'If we ___ the issue earlier, we would have saved weeks.', opts: ['caught', 'had caught', 'would catch', 'have caught'], a: 1, exp: 'Tercer condicional: if + past perfect, would have + participio.' },
  { lvl: 'B2', point: 'Pasiva', type: 'fill', q: 'The results ___ (publish) next week. (futuro, pasiva)', a: ['will be published', 'are going to be published'], exp: 'Pasiva de futuro: will be + participio.' },
  { lvl: 'B2', point: 'Gerundio vs infinitivo', type: 'mc', q: 'I remember ___ the door, but it was open when I came back.', opts: ['to lock', 'locking', 'lock', 'to have locked'], a: 1, exp: '«Remember + -ing» = recordar algo que ya hiciste. «Remember to» = acordarte de hacerlo.' },
  { lvl: 'B2', point: 'Estilo indirecto', type: 'fix', q: 'She asked me where was the report.', a: ['She asked me where the report was.'], exp: 'En preguntas indirectas no se invierte sujeto y verbo.' },
  { lvl: 'B2', point: 'Artículos', type: 'fix', q: 'The engineering is a demanding career.', a: ['Engineering is a demanding career.'], exp: 'Sustantivos abstractos en sentido general van sin «the» (error típico de hispanohablantes).' },
  { lvl: 'B2', point: 'Verbos modales de deducción', type: 'mc', q: "He ___ have left already — his laptop is gone.", opts: ['must', 'should', 'can', 'would'], a: 0, exp: '«Must have» = deducción casi segura sobre el pasado.' },
  { lvl: 'B2', point: 'Preposiciones', type: 'fix', q: 'It depends of the budget.', a: ['It depends on the budget.'], exp: '«Depend on», nunca «of» (calco del español).' },
  { lvl: 'C1', point: 'Inversión', type: 'mc', q: '___ had we started the test when the power failed.', opts: ['Hardly', 'No sooner', 'Not only', 'Rarely'], a: 0, exp: '«Hardly… when» con inversión. «No sooner» va con «than».' },
  { lvl: 'C1', point: 'Condicionales mixtos', type: 'mc', q: "If I had accepted that offer, I ___ in Toulouse now.", opts: ['would live', 'would be living', 'would have lived', 'will be living'], a: 1, exp: 'Pasado hipotético con consecuencia presente: would (be) + …' },
  { lvl: 'C1', point: 'Subjuntivo y wish', type: 'fill', q: 'I wish you ___ (stop) interrupting me in meetings.', a: ['would stop'], exp: '«Wish + would» para quejarte de un comportamiento de otra persona.' },
  { lvl: 'C1', point: 'Cleft sentences', type: 'fix', q: 'What I need is that you send me the data.', a: ['What I need is for you to send me the data.', 'What I need is you to send me the data.'], exp: 'Tras «need» no va «that + sujeto»; usa «for you to».' },
  { lvl: 'C1', point: 'Modales en pasado', type: 'mc', q: "You ___ told me the test was cancelled — I drove in for nothing!", opts: ['must have', 'might have', 'should have', 'would have'], a: 2, exp: '«Should have» = reproche por algo que no se hizo. «Might have» también puede expresar reproche, pero «should have» es la respuesta estándar.' },
  { lvl: 'C1', point: 'Pasiva', type: 'fill', q: 'The supplier is said ___ (go) bankrupt last year.', a: ['to have gone'], exp: 'Pasiva impersonal sobre el pasado: be said + to have + participio.' },
  { lvl: 'C1', point: 'Participios', type: 'fix', q: 'Having finished the test, the report was written by Ana.', a: ['Having finished the test, Ana wrote the report.'], exp: 'Participio colgante: el sujeto de la oración principal debe ser quien hace la acción del participio.' },
  { lvl: 'C1', point: 'Gerundio vs infinitivo', type: 'mc', q: 'We are looking forward ___ from you.', opts: ['to hear', 'hearing', 'to hearing', 'for hearing'], a: 2, exp: '«Look forward to» + -ing: «to» es preposición.' },
  { lvl: 'C1', point: 'Concordancia', type: 'mc', q: 'Neither the manager nor the engineers ___ aware of the change.', opts: ['was', 'were', 'is', 'has been'], a: 1, exp: 'Con «neither… nor», el verbo concuerda con el sujeto más cercano (engineers).' },
  { lvl: 'C1', point: 'Artículos', type: 'mc', q: 'She plays ___ violin and works as ___ consultant.', opts: ['the / a', '— / a', 'the / —', 'a / the'], a: 0, exp: 'Instrumentos con «the»; profesiones con «a».' },
  { lvl: 'C2', point: 'Inversión', type: 'fill', q: 'Only after we ___ (run) the simulation did we see the resonance.', a: ['had run', 'ran'], exp: 'Tras «Only after + cláusula» la inversión va en la oración principal, no en la subordinada.' },
  { lvl: 'C2', point: 'Subjuntivo y wish', type: 'mc', q: 'The board insisted that he ___ immediately.', opts: ['resigns', 'resign', 'resigned', 'would resign'], a: 1, exp: 'Subjuntivo mandativo (muy americano): insist/recommend that + forma base.' },
  { lvl: 'C2', point: 'Condicionales', type: 'mc', q: '___ the funding fall through, we would need a plan B.', opts: ['If', 'Were', 'Should', 'Had'], a: 2, exp: 'Condicional invertido: Should + sujeto + forma base.' },
  { lvl: 'C2', point: 'Inversión', type: 'mc', q: '___ the circumstances, I would have accepted.', opts: ['Had I known', 'If I knew', 'Did I know', 'Were I known'], a: 0, exp: 'Tercer condicional invertido: Had + sujeto + participio.' },
  { lvl: 'C2', point: 'Cleft sentences', type: 'fill', q: "It ___ until the audit that we realized the scale of the problem. (negativa)", a: ["wasn't", 'was not'], exp: '«It wasn’t until… that…»: énfasis en el momento.' },
  { lvl: 'C2', point: 'Elipsis y sustitución', type: 'mc', q: 'They said the prototype would be ready, and ___ it was.', opts: ['so', 'such', 'as', 'thus'], a: 0, exp: '«And so it was» = y así fue; sustitución con «so».' },
  { lvl: 'C2', point: 'Concordancia', type: 'mc', q: 'The data ___ that our assumption was wrong.', opts: ['suggests', 'suggest', 'Both are acceptable', 'is suggesting'], a: 2, exp: 'En inglés americano «data» suele ir en singular; en registro científico, en plural. Ambas son aceptables.' },
  { lvl: 'C2', point: 'Participios', type: 'fill', q: '___ (consider) the risks involved, the decision was surprisingly quick.', a: ['Considering'], exp: '«Considering» (como «given») funciona como preposición, por eso aquí no es un participio colgante.' },
  { lvl: 'C2', point: 'Preposiciones', type: 'mc', q: 'The proposal was rejected ___ the grounds that it was too costly.', opts: ['for', 'on', 'by', 'under'], a: 1, exp: 'Colocación fija: «on the grounds that».' },
  { lvl: 'C2', point: 'Modales en pasado', type: 'fix', q: "You needn't to have bought a new one.", a: ["You needn't have bought a new one.", "You didn't need to buy a new one."], exp: '«Needn’t have + participio» = lo hiciste y no hacía falta. Sin «to».' },
];

// Pronunciación: frases para leer, con fonemas foco para hispanohablantes
const P = [
  { lvl: 'B1', text: 'I think this is the third time this month.', focus: ['θ', 'ð', 'ɪ'] },
  { lvl: 'B1', text: 'She sells very good vegetables at the market.', focus: ['v', 'z', 'ʃ'] },
  { lvl: 'B1', text: 'The ship left the port with a full sheet of cargo.', focus: ['ɪ', 'i', 'ʊ', 'u'] },
  { lvl: 'B1', text: 'Is it hot or cold in the hut?', focus: ['ɑ', 'ʌ', 'h'] },
  { lvl: 'B2', text: 'We worked on the quarterly report through the weekend.', focus: ['ɝ', 'θ', 'w', 'ɔ'] },
  { lvl: 'B2', text: 'Although the weather was rough, the launch went ahead.', focus: ['ð', 'ʌ', 'f', 'ɹ'] },
  { lvl: 'B2', text: 'Please measure the pressure in the vessel before the next run.', focus: ['ʒ', 'ʃ', 'ɛ'] },
  { lvl: 'B2', text: 'Our budget is thinner than we thought it would be.', focus: ['θ', 'ð', 'ʊ', 'dʒ'] },
  { lvl: 'C1', text: 'The rationale behind the decision was never thoroughly explained.', focus: ['æ', 'θ', 'ʃ', 'ɹ'] },
  { lvl: 'C1', text: 'Little by little, the bottle on the metal table got hotter.', focus: ['t', 'l', 'ɑ'] },
  { lvl: 'C1', text: 'I would rather we reconsidered the whole architecture.', focus: ['ð', 'ɹ', 'ʊ', 'k'] },
  { lvl: 'C1', text: 'The valuation varied dramatically from one investor to another.', focus: ['v', 'eɪ', 'æ', 'ɹ'] },
  { lvl: 'C2', text: 'Notwithstanding the setbacks, the board was unequivocally supportive.', focus: ['θ', 'ð', 'ɪ', 'ə'] },
  { lvl: 'C2', text: 'Their thoroughly rehearsed pitch thoroughly underwhelmed the investors.', focus: ['ð', 'θ', 'ɝ', 'ɛ'] },
  { lvl: 'C2', text: "Specifically, the hypothesis wasn't statistically significant.", focus: ['s', 'θ', 'ɪ', 'ə'] },
  { lvl: 'C2', text: 'The entrepreneurial ecosystem in Europe is particularly fragmented.', focus: ['ɝ', 'ə', 'ɹ', 'l'] },
];

// Fluidez: preguntas de habla libre (1-2 min)
const F = [
  { lvl: 'B2', q: 'Describe your current job and what a typical week looks like.' },
  { lvl: 'B2', q: 'Talk about a recent problem at work and how you solved it.' },
  { lvl: 'C1', q: 'What are the biggest challenges for a European space startup today?' },
  { lvl: 'C1', q: 'Tell me about a time you disagreed with a colleague. How did you handle it?' },
  { lvl: 'C1', q: 'Why do you want to do an MBA, and why now?' },
  { lvl: 'C2', q: 'Should governments fund deep tech directly, or leave it to private capital? Argue a position.' },
  { lvl: 'C2', q: 'Is remote work making engineers better or worse at their jobs? Defend your view with nuance.' },
  { lvl: 'C2', q: 'Explain a complex technical concept from your field to an investor with no engineering background.' },
];

// Comprensión auditiva: textos que se escuchan (sin verlos) con preguntas
const L = [
  { lvl: 'B1', rate: 0.95, text: "Hi Eva, it's Mark from procurement. The parts you ordered last week won't arrive on Thursday as planned. The supplier had a problem with their truck, so the new delivery date is Monday morning. If that's a problem for your test, call me before five today and I'll see if we can pick them up ourselves.", qs: [
    { q: 'When will the parts arrive now?', opts: ['Thursday', 'Monday morning', 'Today at five', 'Next week'], a: 1 },
    { q: 'What should Eva do if the delay is a problem?', opts: ['Email the supplier', 'Cancel the test', 'Call Mark before five', 'Pick up the parts'], a: 2 },
  ] },
  { lvl: 'B2', rate: 1.0, text: "Okay, quick update on hiring. We got approval for two new positions, but only one can start before the summer because of the budget freeze. Finance suggested we bring in a contractor for three months to cover the gap. I'm not thrilled about it, but it's better than overloading the team during the busiest quarter.", qs: [
    { q: 'Why can only one person start before the summer?', opts: ['There are no good candidates', 'Because of the budget freeze', 'The team is too small', 'Finance rejected both positions'], a: 1 },
    { q: 'What is the temporary solution?', opts: ['Overtime for the team', 'Delaying the project', 'Hiring a contractor for three months', 'Cancelling one position'], a: 2 },
  ] },
  { lvl: 'C1', rate: 1.05, text: "Look, I'm not against the partnership in principle. My concern is that we'd be handing over our test data without any guarantee of exclusivity. If they walk away in a year, they've basically got our know-how for free. So before we sign anything, I'd want a clause that ties data access to a minimum order volume. Otherwise, frankly, I'd rather we went it alone.", qs: [
    { q: "What is the speaker's main concern?", opts: ['The price is too high', 'Losing know-how without commitment', 'The partner is unreliable technically', 'Legal costs'], a: 1 },
    { q: 'What condition does the speaker want?', opts: ['Exclusive rights for the partner', 'Data access linked to minimum orders', 'A shorter contract', 'A free trial'], a: 1 },
    { q: 'What is the speaker\'s attitude?', opts: ['Firmly against any deal', 'Enthusiastic', 'Open but cautious', 'Indifferent'], a: 2 },
  ] },
  { lvl: 'C2', rate: 1.15, text: "What strikes me about the current funding climate is that investors say they want deep tech, but their term sheets tell a different story. They're pricing these companies as if they were software businesses, expecting revenue within eighteen months, which is frankly at odds with hardware development cycles. The founders who are thriving are the ones who've decoupled their revenue from their core product, selling test services or engineering hours while the main platform matures.", qs: [
    { q: 'What contradiction does the speaker point out?', opts: ['Investors avoid deep tech entirely', 'Investors claim to want deep tech but expect software-like timelines', 'Founders refuse to sell services', 'Hardware is cheaper than software'], a: 1 },
    { q: 'Which founders are doing well, according to the speaker?', opts: ['Those who raise the most money', 'Those who launch fastest', 'Those who earn revenue from services while the core product matures', 'Those who pivot to software'], a: 2 },
    { q: '"At odds with" means…', opts: ['in line with', 'in conflict with', 'ahead of', 'independent of'], a: 1 },
  ] },
  { lvl: 'C2', rate: 1.2, text: "I'd push back slightly on the idea that the delay was purely a supply-chain issue. Yes, the components arrived late, but even if they'd been on time, we hadn't signed off on the design, so we'd have been sitting on parts we couldn't use. If anything, the supplier gave us cover for a scheduling problem that was largely of our own making.", qs: [
    { q: 'What does the speaker imply?', opts: ['The supplier was entirely to blame', 'The team caused most of the delay itself', 'The design was finished on time', 'The components were defective'], a: 1 },
    { q: '"Gave us cover" means…', opts: ['protected the hardware', 'provided an excuse', 'paid compensation', 'took over the work'], a: 1 },
  ] },
];

// Guía de articulación pensada para hispanohablantes
export const PHONEMES = {
  'θ': { name: '/θ/ think', how: 'Como la «z» de Madrid: punta de la lengua entre los dientes, soplando sin vibrar. No la conviertas en /s/ ni en /t/.', ex: ['think', 'thorough', 'method'] },
  'ð': { name: '/ð/ this', how: 'Igual que /θ/ pero con vibración de cuerdas vocales, como la «d» suave de «nada» pero con la lengua visible entre los dientes.', ex: ['this', 'although', 'rather'] },
  'ɪ': { name: '/ɪ/ ship', how: 'Más corta y relajada que la «i» española, casi hacia una «e». Mandíbula un poco más abierta.', ex: ['ship', 'fix', 'bit'] },
  'i': { name: '/i/ sheep', how: 'Larga y tensa, labios estirados como sonriendo. Alárgala de verdad.', ex: ['sheep', 'feasible', 'lead'] },
  'æ': { name: '/æ/ cat', how: 'Entre «a» y «e»: boca muy abierta y lengua baja y adelantada. Muy americana; no la cambies por «a».', ex: ['rationale', 'cat', 'plan'] },
  'ʌ': { name: '/ʌ/ cut', how: 'Una «a» corta y central, con la boca poco abierta y relajada.', ex: ['cut', 'budget', 'rough'] },
  'ɑ': { name: '/ɑ/ hot', how: 'Una «a» larga y abierta, de fondo de la boca (en americano «hot» suena «jaat»).', ex: ['hot', 'bottle', 'option'] },
  'ə': { name: '/ə/ schwa', how: 'La vocal más común del inglés: sonido neutro y débil en sílabas átonas. No pronuncies todas las vocales enteras.', ex: ['about', 'problem', 'support'] },
  'ɝ': { name: '/ɝ/ work', how: 'Vocal con la lengua retraída y curvada (r americana) sin tocar el paladar. Labios algo redondeados.', ex: ['work', 'first', 'thermal'] },
  'ɚ': { name: '/ɚ/ better', how: 'Schwa con r americana, átona: «better» = «béder».', ex: ['better', 'never', 'paper'] },
  'ʊ': { name: '/ʊ/ book', how: 'Corta y relajada, entre «u» y «o». Labios poco redondeados.', ex: ['book', 'would', 'full'] },
  'u': { name: '/u/ food', how: 'Larga y tensa con labios muy redondeados.', ex: ['food', 'through', 'move'] },
  'eɪ': { name: '/eɪ/ day', how: 'Diptongo: «e» que se desliza a «i». No la dejes en una «e» pura.', ex: ['day', 'vary', 'rate'] },
  'oʊ': { name: '/oʊ/ go', how: 'Diptongo: «o» que se cierra hacia «u».', ex: ['go', 'though', 'notebook'] },
  'v': { name: '/v/ very', how: 'Dientes superiores sobre el labio inferior y vibración. Nunca como «b».', ex: ['very', 'vessel', 'vibration'] },
  'z': { name: '/z/ zero', how: 'Una /s/ con vibración (zumbido). En inglés la «s» entre vocales suele ser /z/: «busy», «reason».', ex: ['zero', 'reason', 'is'] },
  'ʃ': { name: '/ʃ/ she', how: 'Como el «sh» de mandar callar, labios adelantados.', ex: ['she', 'pressure', 'efficient'] },
  'ʒ': { name: '/ʒ/ measure', how: 'Como /ʃ/ pero con vibración, como la «ll» rioplatense.', ex: ['measure', 'decision', 'usual'] },
  'dʒ': { name: '/dʒ/ job', how: 'Africada sonora: «d» + /ʒ/. No la cambies por «y» ni por «ch».', ex: ['job', 'budget', 'project'] },
  'tʃ': { name: '/tʃ/ check', how: 'Como la «ch» española, con los labios algo más adelantados.', ex: ['check', 'chart', 'architecture'] },
  'ŋ': { name: '/ŋ/ thing', how: 'Nasal de fondo de la boca; la «g» final no se pronuncia: «thing» no es «zing-g».', ex: ['thing', 'testing', 'long'] },
  'h': { name: '/h/ hot', how: 'Solo aire, suave. No es la «j» española, que raspa.', ex: ['hot', 'hardware', 'ahead'] },
  'ɹ': { name: '/ɹ/ red', how: 'La lengua se curva hacia atrás sin tocar nada. Nunca vibrante como la «r» española.', ex: ['red', 'rough', 'rather'] },
  'l': { name: '/l/ table', how: 'Al final de palabra es una «l oscura»: la parte de atrás de la lengua se levanta («table», «full»).', ex: ['little', 'table', 'metal'] },
  'w': { name: '/w/ work', how: 'Labios muy redondeados que se abren rápido. No pongas una «g» delante («güork»).', ex: ['work', 'would', 'weekend'] },
  'j': { name: '/j/ yes', how: 'Como la «i» de «hielo», suave, sin convertirla en «ll» fuerte.', ex: ['yes', 'use', 'year'] },
  't': { name: '/t/ (flap)', how: 'Entre vocales en americano suena como una «r» española suave: «better», «metal», «little».', ex: ['better', 'metal', 'hotter'] },
  's': { name: '/s/ speak', how: 'Nunca añadas una «e» delante de s + consonante: «specific», no «especific».', ex: ['specific', 'statistic', 'start'] },
  'ɔ': { name: '/ɔ/ thought', how: 'O abierta y larga con labios algo redondeados (thought, law). En muchas zonas de EE. UU. se acerca a /ɑ/.', ex: ['thought', 'law', 'caught'] },
  'oʊ': { name: '/oʊ/ go', how: 'Diptongo: «o» que se cierra hacia «u». No la dejes en una «o» pura.', ex: ['go', 'though', 'notebook'] },
  'ɛ': { name: '/ɛ/ bed', how: 'Como la «e» española, pero algo más abierta.', ex: ['bed', 'test', 'vessel'] },
  'k': { name: '/k/ cat', how: 'Aspirada al principio de sílaba tónica: suelta un poco de aire.', ex: ['cat', 'consider', 'architecture'] },
  'f': { name: '/f/ rough', how: 'Igual que en español; ojo con «gh» final que suena /f/: rough, enough.', ex: ['rough', 'enough', 'fix'] },
};

const GEN = EN_GENERAL;
const GRAM = EN_GRAMMAR;
const seen = new Set(V.map((v) => v[0].toLowerCase()));
for (const [lvl, cats] of Object.entries(GEN))
  for (const [topic, list] of Object.entries(cats))
    for (const [t, pos, def, es, ex] of list) {
      if (seen.has(t.toLowerCase())) continue;
      seen.add(t.toLowerCase());
      V.push([t, pos, def, es, ex, lvl, topic]);
    }
for (const row of TECH_EN) if (!seen.has(row[0].toLowerCase())) { seen.add(row[0].toLowerCase()); V.push(row); }
for (const [point, list] of Object.entries(GRAM))
  for (const [lvl, type, q, opts, a, exp] of list) G.push(type === 'mc' ? { lvl, point, type, q, opts, a, exp } : { lvl, point, type, q, a: opts, exp: a });
for (const [lvl, text, focus] of EN_PRON) P.push({ lvl, text, focus });
for (const [lvl, rate, text, qs] of EN_LISTEN) L.push({ lvl, rate, text, qs: qs.map(([q, opts, a]) => ({ q, opts, a })) });
for (const [lvl, q] of EN_FLU) F.push({ lvl, q });

for (const g of G) g.point = EN_POINT_MAP[g.point] || g.point;

let i = 0;
export default {
  vocab: V.map(([t, pos, def, es, ex, lvl, topic]) => ({ id: 'en-v' + i++, t, pos, def, es, ex, lvl, topic })),
  grammar: G.map((g, k) => ({ id: 'en-g' + k, ...g })),
  pron: P.map((p, k) => ({ id: 'en-p' + k, ...p })),
  fluency: F.map((f, k) => ({ id: 'en-f' + k, ...f })),
  listening: L.map((l, k) => ({ id: 'en-l' + k, ...l })),
};
