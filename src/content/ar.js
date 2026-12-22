// Árabe estándar (MSA): alfabeto, primeras palabras y pronunciación.
// Letras: [letra, nombre, transliteración, sonido (explicado en español), ¿no se une a la siguiente?]
export const LETTER_GROUPS = [
  ['Letras 1 · ا ب ت ث', [
    ['ا', 'alif', 'ā / a', 'Soporte de vocal larga «aa»; al principio de palabra lleva hamza (أ).', true],
    ['ب', 'bāʾ', 'b', 'Como la «b» española.', false],
    ['ت', 'tāʾ', 't', 'Como la «t» española.', false],
    ['ث', 'thāʾ', 'th', 'Como la «z» de España (thin).', false],
  ]],
  ['Letras 2 · ج ح خ', [
    ['ج', 'jīm', 'j', 'Como la «j» inglesa de «jam» (dʒ).', false],
    ['ح', 'ḥāʾ', 'ḥ', 'Una «h» aspirada muy fuerte desde la garganta, sin rascar (como al empañar un cristal).', false],
    ['خ', 'khāʾ', 'kh', 'Como la «j» española.', false],
  ]],
  ['Letras 3 · د ذ ر ز', [
    ['د', 'dāl', 'd', 'Como la «d» española.', true],
    ['ذ', 'dhāl', 'dh', 'Como la «d» suave de «cada» o la «th» inglesa de «this».', true],
    ['ر', 'rāʾ', 'r', 'Vibrante, como la «r» española.', true],
    ['ز', 'zāy', 'z', 'Una «s» sonora, con zumbido (como la «z» inglesa).', true],
  ]],
  ['Letras 4 · س ش ص ض', [
    ['س', 'sīn', 's', 'Como la «s» española.', false],
    ['ش', 'shīn', 'sh', 'Como «sh» en inglés.', false],
    ['ص', 'ṣād', 'ṣ', 'Una «s» enfática: la lengua baja y la boca más grave, como si dijeras «so».', false],
    ['ض', 'ḍād', 'ḍ', 'Una «d» enfática, grave y con la lengua ancha.', false],
  ]],
  ['Letras 5 · ط ظ ع غ', [
    ['ط', 'ṭāʾ', 'ṭ', 'Una «t» enfática, grave.', false],
    ['ظ', 'ẓāʾ', 'ẓ', 'Una «dh» enfática.', false],
    ['ع', 'ʿayn', 'ʿ', 'Sonido de garganta sin equivalente: aprieta la garganta como al empezar a tragar y deja salir la voz.', false],
    ['غ', 'ghayn', 'gh', 'Como una «r» francesa, rascando suave al fondo de la garganta.', false],
  ]],
  ['Letras 6 · ف ق ك ل', [
    ['ف', 'fāʾ', 'f', 'Como la «f» española.', false],
    ['ق', 'qāf', 'q', 'Una «k» muy al fondo de la boca, en la úvula.', false],
    ['ك', 'kāf', 'k', 'Como la «k» española.', false],
    ['ل', 'lām', 'l', 'Como la «l» española.', false],
  ]],
  ['Letras 7 · م ن ه و ي', [
    ['م', 'mīm', 'm', 'Como la «m» española.', false],
    ['ن', 'nūn', 'n', 'Como la «n» española.', false],
    ['ه', 'hāʾ', 'h', 'Una «h» suave, como en inglés «hello».', false],
    ['و', 'wāw', 'w / ū', 'Consonante «w» o vocal larga «uu».', true],
    ['ي', 'yāʾ', 'y / ī', 'Consonante «y» o vocal larga «ii».', false],
  ]],
];
export const LETTERS = LETTER_GROUPS.flatMap(([g, list]) => list.map(([c, name, tr, how, nj]) => ({ c, name, tr, how, nj, group: g })));

// Formas según la posición (se dibujan con el «tatweel» ـ, que el sistema une a la letra)
const T = '\u0640';
export const formsOf = (l) => ({ aislada: l.c, inicial: l.nj ? l.c : l.c + T, media: l.nj ? T + l.c : T + l.c + T, final: T + l.c });

// Vocales cortas y signos: [signo sobre ب, nombre, sonido]
export const HARAKAT = [
  ['بَ', 'fatḥa', 'ba', 'Rayita encima: «a» corta.'],
  ['بِ', 'kasra', 'bi', 'Rayita debajo: «i» corta.'],
  ['بُ', 'ḍamma', 'bu', 'Pequeña «و» encima: «u» corta.'],
  ['بْ', 'sukūn', 'b (sin vocal)', 'Circulito: la consonante va sin vocal.'],
  ['بّ', 'shadda', 'bb', 'Como una «w» pequeña: la consonante se duplica.'],
  ['بَا', 'alif largo', 'bā', 'Fatha + alif: «a» larga.'],
  ['بِي', 'yāʾ larga', 'bī', 'Kasra + yāʾ: «i» larga.'],
  ['بُو', 'wāw larga', 'bū', 'Ḍamma + wāw: «u» larga.'],
  ['بًا', 'tanwīn', 'ban', 'Doble signo al final: añade «-n» (marhaban).'],
];

// Primeras palabras (con vocales): [árabe, transliteración, significado, tema, nivel]
export const WORDS = [
  ['مَرْحَبًا', 'marḥaban', 'hola', 'Saludos', 'A1'],
  ['أَهْلًا', 'ahlan', 'hola, bienvenido', 'Saludos', 'A1'],
  ['شُكْرًا', 'shukran', 'gracias', 'Saludos', 'A1'],
  ['نَعَم', 'naʿam', 'sí', 'Saludos', 'A1'],
  ['لَا', 'lā', 'no', 'Saludos', 'A1'],
  ['مِنْ فَضْلِك', 'min faḍlik', 'por favor', 'Saludos', 'A1'],
  ['مَعَ السَّلَامَة', 'maʿa s-salāma', 'adiós', 'Saludos', 'A1'],
  ['اِسْمِي', 'ismī', 'me llamo', 'Saludos', 'A1'],
  ['بَاب', 'bāb', 'puerta', 'Casa', 'A1'],
  ['بَيْت', 'bayt', 'casa', 'Casa', 'A1'],
  ['كِتَاب', 'kitāb', 'libro', 'Objetos', 'A1'],
  ['قَلَم', 'qalam', 'bolígrafo, lápiz', 'Objetos', 'A1'],
  ['سَيَّارَة', 'sayyāra', 'coche', 'Objetos', 'A1'],
  ['مَاء', 'māʾ', 'agua', 'Comida', 'A1'],
  ['خُبْز', 'khubz', 'pan', 'Comida', 'A1'],
  ['حَلِيب', 'ḥalīb', 'leche', 'Comida', 'A1'],
  ['قَهْوَة', 'qahwa', 'café', 'Comida', 'A1'],
  ['شَاي', 'shāy', 'té', 'Comida', 'A1'],
  ['أُمّ', 'umm', 'madre', 'Familia', 'A1'],
  ['أَب', 'ab', 'padre', 'Familia', 'A1'],
  ['أَخ', 'akh', 'hermano', 'Familia', 'A1'],
  ['أُخْت', 'ukht', 'hermana', 'Familia', 'A1'],
  ['وَلَد', 'walad', 'niño', 'Familia', 'A1'],
  ['بِنْت', 'bint', 'niña, chica', 'Familia', 'A1'],
  ['صَدِيق', 'ṣadīq', 'amigo', 'Familia', 'A1'],
  ['شَمْس', 'shams', 'sol', 'Naturaleza', 'A1'],
  ['قَمَر', 'qamar', 'luna', 'Naturaleza', 'A1'],
  ['بَحْر', 'baḥr', 'mar', 'Naturaleza', 'A1'],
  ['سَمَاء', 'samāʾ', 'cielo', 'Naturaleza', 'A1'],
  ['مَدِينَة', 'madīna', 'ciudad', 'Lugares', 'A1'],
  ['مَدْرَسَة', 'madrasa', 'escuela', 'Lugares', 'A1'],
  ['سُوق', 'sūq', 'mercado', 'Lugares', 'A1'],
  ['كَبِير', 'kabīr', 'grande', 'Adjetivos', 'A1'],
  ['صَغِير', 'ṣaghīr', 'pequeño', 'Adjetivos', 'A1'],
  ['جَمِيل', 'jamīl', 'bonito', 'Adjetivos', 'A1'],
  ['جَدِيد', 'jadīd', 'nuevo', 'Adjetivos', 'A1'],
  ['عَيْن', 'ʿayn', 'ojo', 'Cuerpo', 'A1'],
  ['يَد', 'yad', 'mano', 'Cuerpo', 'A1'],
  ['طَالِب', 'ṭālib', 'estudiante', 'Personas', 'A1'],
  ['مُهَنْدِسَة', 'muhandisa', 'ingeniera', 'Personas', 'A1'],
];

export const AR_PHONEMES = {
  'ʕ': { name: 'ع ʿayn', how: 'Aprieta los músculos de la garganta como al empezar a tragar y deja salir la voz. No es una vocal ni una «a».', ex: ['عَيْن', 'نَعَم', 'مَعَ'] },
  'ħ': { name: 'ح ḥāʾ', how: '«H» fuerte y limpia desde la garganta, sin rascar (no es la «j» española).', ex: ['حَلِيب', 'بَحْر', 'مَرْحَبًا'] },
  'x': { name: 'خ khāʾ', how: 'Como la «j» española.', ex: ['خُبْز', 'أَخ', 'أُخْت'] },
  'q': { name: 'ق qāf', how: '«K» al fondo, tocando la úvula con la parte de atrás de la lengua.', ex: ['قَلَم', 'قَمَر', 'سُوق'] },
  'sˤ': { name: 'ص ṣād', how: '«S» enfática: lengua baja y ancha, el sonido sale más grave y oscurece la vocal.', ex: ['صَدِيق', 'صَغِير'] },
  'tˤ': { name: 'ط ṭāʾ', how: '«T» enfática, con la lengua ancha y la boca más «hueca».', ex: ['طَالِب'] },
  'ɣ': { name: 'غ ghayn', how: 'Como la «r» francesa: roce suave al fondo de la garganta.', ex: ['صَغِير'] },
  'θ': { name: 'ث thāʾ', how: 'Como la «z» española.', ex: ['ثَلَاثَة'] },
  'ð': { name: 'ذ dhāl', how: 'Como la «d» de «cada».', ex: ['هَذَا'] },
  'ʔ': { name: 'ء hamza', how: 'Un pequeño corte de voz, como entre las dos «o» de «¡oh-oh!».', ex: ['أُمّ', 'مَاء', 'سَمَاء'] },
};

export const AR_THEORY = {};

// Frases para leer en voz alta
const PRON = WORDS.map(([w, tr]) => ['A1', w, []]).concat([
  ['A1', 'مَرْحَبًا، اِسْمِي إِيفَا.', ['ħ']],
  ['A1', 'شُكْرًا جَزِيلًا.', ['ʔ']],
  ['A2', 'أَنَا مُهَنْدِسَة مِنْ إِسْبَانْيَا.', ['ħ']],
]);

let i = 0;
export default {
  vocab: WORDS.map(([t, tr, es, topic, lvl]) => ({ id: 'ar-v' + i++, t, pos: tr, def: es, es: tr, ex: '', lvl, topic })),
  grammar: [],
  pron: PRON.map(([lvl, text, focus], k) => ({ id: 'ar-p' + k, lvl, text, focus })),
  fluency: [],
  listening: [],
};
export { AR_PHONEMES as PHONEMES, AR_THEORY as THEORY };
