import { FR_THEORY, FR_POINT_MAP } from './fr_theory.js';
export { FR_THEORY as THEORY, FR_POINT_MAP as POINT_MAP };
import { TECH_FR } from './tech.js';
import { FR_GENERAL } from './fr_general.js';
import { FR_GRAMMAR } from './fr_grammar.js';
import { FR_PRON, FR_LISTEN, FR_FLU } from './fr_extra.js';
// Contenido base de francés (de Francia). Etiquetado por nivel.
const V = [
  // B1
  ['un délai', 'n.m.', 'temps accordé pour faire quelque chose', 'un plazo', 'Le délai de livraison est de trois semaines.', 'B1', 'Negocios'],
  ['reporter', 'v.', 'remettre à plus tard', 'aplazar', 'On a dû reporter la réunion à lundi.', 'B1', 'Reuniones y negociación'],
  ['fiable', 'adj.', 'à qui ou à quoi on peut faire confiance', 'fiable', 'Ce fournisseur est très fiable.', 'B1', 'Negocios'],
  ['un bénéfice', 'n.m.', 'gain financier après les coûts', 'un beneficio', "L'entreprise a fait un petit bénéfice.", 'B1', 'Finanzas'],
  ['se mettre d’accord', 'loc.', 'arriver à une décision commune', 'ponerse de acuerdo', 'Nous nous sommes mis d’accord sur le prix.', 'B1', 'Reuniones y negociación'],
  ['un logiciel', 'n.m.', 'programme informatique', 'un software, programa', 'Il faut mettre à jour le logiciel.', 'B1', 'Tecnología'],
  // B2
  ['relancer', 'v.', 'recontacter quelqu’un pour obtenir une réponse', 'hacer seguimiento, volver a contactar', 'Je vais relancer le fournisseur demain.', 'B2', 'Reuniones y negociación'],
  ['un goulot d’étranglement', 'n.m.', 'point qui ralentit tout le processus', 'un cuello de botella', 'Les essais sont devenus le goulot d’étranglement.', 'B2', 'Tecnología'],
  ['sous-traiter', 'v.', 'confier un travail à une autre entreprise', 'subcontratar', 'Nous sous-traitons l’usinage.', 'B2', 'Negocios'],
  ['la charge de travail', 'n.f.', 'quantité de travail à effectuer', 'la carga de trabajo', 'Ma charge de travail a doublé.', 'B2', 'Negocios'],
  ['le chiffre d’affaires', 'n.m.', 'total des ventes d’une entreprise', 'la facturación', 'Le chiffre d’affaires a progressé de 20 %.', 'B2', 'Finanzas'],
  ['dépanner', 'v.', 'réparer une panne ; aider quelqu’un', 'reparar; echar una mano', 'Tu peux me dépanner sur ce script ?', 'B2', 'Tecnología'],
  ['faisable', 'adj.', 'qui peut être réalisé', 'factible', 'Ce planning est-il vraiment faisable ?', 'B2', 'Negocios'],
  ['bâcler', 'v.', 'faire vite et mal', 'hacer de cualquier manera', 'Il ne faut pas bâcler les essais.', 'B2', 'Expresiones'],
  ['être dans les temps', 'loc.', 'respecter le calendrier', 'ir a tiempo', 'Nous sommes dans les temps pour mars.', 'B2', 'Expresiones'],
  ['une trésorerie', 'n.f.', 'argent disponible d’une entreprise', 'la tesorería', 'La trésorerie est notre principal risque.', 'B2', 'Finanzas'],
  ['un devis', 'n.m.', 'estimation détaillée du prix d’un travail', 'un presupuesto', 'Pouvez-vous nous envoyer un devis ?', 'B2', 'Negocios'],
  ['un ordre du jour', 'n.m.', 'liste des sujets d’une réunion', 'el orden del día', 'Passons au deuxième point de l’ordre du jour.', 'B2', 'Reuniones y negociación'],
  ['mettre en place', 'loc.', 'organiser, installer', 'poner en marcha', 'Nous avons mis en place un nouveau processus.', 'B2', 'Negocios'],
  ['un ordre de grandeur', 'n.m.', 'estimation approximative', 'un orden de magnitud', 'Donne-moi un ordre de grandeur du coût.', 'B2', 'Expresiones'],
  ['une partie prenante', 'n.f.', 'personne ou organisation concernée par un projet', 'una parte interesada', 'Toutes les parties prenantes ont validé.', 'B2', 'Negocios'],
  ['un retard', 'n.m.', 'fait d’arriver après le moment prévu', 'un retraso', 'Ce retard nous coûte cher.', 'B2', 'Negocios'],
  ['valider', 'v.', 'approuver officiellement', 'validar, aprobar', 'Le client a validé le design.', 'B2', 'Reuniones y negociación'],
  ['un rendement', 'n.m.', 'efficacité ; rapport entre gain et investissement', 'un rendimiento', 'Le rendement du moteur est faible.', 'B2', 'Tecnología'],
  // C1
  ['tirer parti de', 'loc.', 'utiliser à son avantage', 'sacar partido de', 'Nous devons tirer parti de notre expérience en vol.', 'C1', 'Negocios'],
  ['peaufiner', 'v.', 'mettre au point avec soin', 'pulir, afinar', 'Il reste quelques détails à peaufiner.', 'C1', 'Reuniones y negociación'],
  ['un compromis', 'n.m.', 'équilibre entre deux exigences opposées', 'un compromiso, equilibrio', 'C’est un compromis entre masse et rigidité.', 'C1', 'Tecnología'],
  ['une marge de manœuvre', 'n.f.', 'liberté d’action', 'un margen de maniobra', 'Nous avons une petite marge de manœuvre sur la date.', 'C1', 'Reuniones y negociación'],
  ['rationaliser', 'v.', 'rendre plus efficace', 'racionalizar, optimizar', 'Nous avons rationalisé le processus d’approbation.', 'C1', 'Negocios'],
  ['soulever (un problème)', 'v.', 'faire remarquer un problème', 'plantear (un problema)', 'J’ai soulevé ce point hier.', 'C1', 'Reuniones y negociación'],
  ['les frais généraux', 'n.m.pl.', 'dépenses de fonctionnement non liées à la production', 'los gastos generales', 'Les frais généraux pèsent sur la marge.', 'C1', 'Finanzas'],
  ['un point de blocage', 'n.m.', 'sujet qui empêche un accord', 'el punto de fricción', 'Les conditions de paiement restent le point de blocage.', 'C1', 'Reuniones y negociación'],
  ['piloter', 'v.', 'diriger un projet', 'liderar, gestionar', 'Elle pilote la campagne de qualification.', 'C1', 'Negocios'],
  ['s’atteler à', 'v.', 's’engager sérieusement dans une tâche', 'ponerse manos a la obra con', 'Attelons-nous d’abord au problème thermique.', 'C1', 'Expresiones'],
  ['être en suspens', 'loc.', 'ne pas être encore décidé', 'estar pendiente', 'La date de lancement est toujours en suspens.', 'C1', 'Expresiones'],
  ['affecter (des ressources)', 'v.', 'attribuer à un usage', 'asignar', 'Nous avons affecté deux ingénieurs au correctif.', 'C1', 'Finanzas'],
  ['approfondir', 'v.', 'étudier plus en détail', 'profundizar', 'Il faudrait approfondir l’analyse des défaillances.', 'C1', 'Tecnología'],
  ['viable', 'adj.', 'qui peut durer et réussir', 'viable', 'Ce modèle économique est-il viable ?', 'C1', 'Negocios'],
  ['mettre les bouchées doubles', 'loc.', 'accélérer et travailler plus', 'redoblar esfuerzos', 'L’équipe a mis les bouchées doubles.', 'C1', 'Expresiones'],
  ['le déploiement', 'n.m.', 'mise en service progressive', 'el despliegue', 'Le déploiement commencera en mai.', 'C1', 'Tecnología'],
  ['les fonds propres', 'n.m.pl.', 'capital appartenant aux actionnaires', 'los fondos propios', 'Les fondateurs ont gardé 60 % des fonds propres.', 'C1', 'Finanzas'],
  ['prendre en compte', 'loc.', 'tenir compte de', 'tener en cuenta', 'Je prends en compte ta remarque.', 'C1', 'Expresiones'],
  ['un enjeu', 'n.m.', 'ce que l’on peut gagner ou perdre ; question importante', 'lo que está en juego, reto', 'C’est un enjeu stratégique pour nous.', 'C1', 'Negocios'],
  ['en revanche', 'loc.', 'introduit une opposition', 'en cambio', 'Le coût est élevé ; en revanche, le délai est court.', 'C1', 'Registro culto'],
  ['à l’issue de', 'loc.', 'à la fin de', 'al término de', 'À l’issue de la réunion, nous signerons.', 'C1', 'Registro culto'],
  ['prendre du recul', 'loc.', 'considérer une situation avec distance', 'tomar distancia', 'Il faut prendre du recul sur ces résultats.', 'C1', 'Expresiones'],
  ['un levier', 'n.m.', 'moyen d’action', 'una palanca, un recurso', 'Le prix est notre principal levier.', 'C1', 'Negocios'],
  // C2
  ['pallier', 'v.', 'remédier provisoirement à (transitif direct)', 'paliar, suplir', 'La redondance permet de pallier une panne.', 'C2', 'Registro culto'],
  ['contourner', 'v.', 'éviter un obstacle par un détour', 'sortear, eludir', 'Ils ont tenté de contourner la réglementation.', 'C2', 'Registro culto'],
  ['aggraver', 'v.', 'rendre plus grave', 'agravar', 'Le retard n’a fait qu’aggraver la situation.', 'C2', 'Registro culto'],
  ['subordonné à', 'adj.', 'qui dépend d’une condition', 'supeditado a', 'L’accord est subordonné à l’aval des autorités.', 'C2', 'Negocios'],
  ['concéder', 'v.', 'admettre, accorder', 'conceder, admitir', 'Je concède que le planning était optimiste.', 'C2', 'Reuniones y negociación'],
  ['enfoncer des portes ouvertes', 'loc.', 'affirmer une évidence', 'descubrir la pólvora', 'Je ne veux pas enfoncer des portes ouvertes, mais…', 'C2', 'Expresiones'],
  ['omniprésent', 'adj.', 'présent partout', 'omnipresente', 'Les petits satellites sont devenus omniprésents.', 'C2', 'Registro culto'],
  ['s’imbriquer', 'v.', 's’emboîter parfaitement', 'encajar', 'Notre feuille de route s’imbrique avec la leur.', 'C2', 'Negocios'],
  ['une réserve', 'n.f.', 'restriction, condition émise', 'una salvedad', 'Sous réserve de confirmation, c’est validé.', 'C2', 'Registro culto'],
  ['devancer', 'v.', 'agir avant quelqu’un ou quelque chose', 'adelantarse a', 'Nous avons devancé leurs objections.', 'C2', 'Reuniones y negociación'],
  ['ça ne sert à rien de tergiverser', 'loc.', 'inutile d’hésiter sans décider', 'no sirve de nada andarse con rodeos', 'Ça ne sert à rien de tergiverser : il faut trancher.', 'C2', 'Expresiones'],
  ['trancher', 'v.', 'prendre une décision nette', 'zanjar, decidir', 'C’est au comité de trancher.', 'C2', 'Reuniones y negociación'],
  ['ténu', 'adj.', 'très faible, très mince', 'tenue, débil', 'Le lien entre les deux est ténu.', 'C2', 'Registro culto'],
  ['être à couteaux tirés', 'loc.', 'être en conflit ouvert', 'estar a matar', 'Les ventes et l’ingénierie sont à couteaux tirés.', 'C2', 'Expresiones'],
  ['l’audit préalable', 'n.m.', 'examen approfondi avant une opération', 'la diligencia debida', 'Les investisseurs mènent l’audit préalable.', 'C2', 'Finanzas'],
  ['souligner', 'v.', 'mettre en évidence', 'subrayar, recalcar', 'Cet incident souligne la nécessité de tester davantage.', 'C2', 'Registro culto'],
  ['une arme à double tranchant', 'loc.', 'chose qui a des effets positifs et négatifs', 'un arma de doble filo', 'Une croissance rapide est une arme à double tranchant.', 'C2', 'Expresiones'],
  ['capitaliser sur', 'v.', 'tirer profit de', 'capitalizar, aprovechar', 'Capitalisons sur cette dynamique.', 'C2', 'Negocios'],
  ['à la hauteur de', 'loc.', 'proportionné à ; au niveau de', 'a la altura de', 'La rémunération sera à la hauteur de l’expérience.', 'C2', 'Registro culto'],
  ['un vent contraire', 'n.m.', 'facteur défavorable', 'un viento en contra', 'Le secteur fait face à des vents contraires.', 'C2', 'Finanzas'],
  ['rendre caduc', 'loc.', 'rendre inutile ou dépassé', 'dejar obsoleto', 'Ce nouveau design rend caduc le second actionneur.', 'C2', 'Tecnología'],
  ['rentrer dans le rang', 'loc.', 'se soumettre à la discipline', 'volver al redil', 'Tout le monde a fini par rentrer dans le rang.', 'C2', 'Expresiones'],
  ['saillant', 'adj.', 'qui ressort, marquant', 'destacado', 'Voici les points saillants.', 'C2', 'Registro culto'],
  ['autofinancer', 'v.', 'financer avec ses propres ressources', 'autofinanciar', 'Ils se sont autofinancés pendant deux ans.', 'C2', 'Negocios'],
  ['juguler', 'v.', 'arrêter, contenir', 'atajar, frenar', 'Il faut juguler les dépenses.', 'C2', 'Finanzas'],
  ['ce n’est pas une mince affaire', 'loc.', 'c’est très difficile', 'no es moco de pavo', 'Livrer en six semaines, ce n’est pas une mince affaire.', 'C2', 'Expresiones'],
  ['néanmoins', 'adv.', 'malgré cela', 'no obstante', 'Le budget est serré ; néanmoins, nous livrerons.', 'C2', 'Registro culto'],
  ['force est de constater', 'loc.', 'on est obligé de reconnaître', 'hay que reconocer', 'Force est de constater que le modèle ne tient pas.', 'C2', 'Registro culto'],
];

const G = [
  { lvl: 'B1', point: 'Passé composé / imparfait', type: 'mc', q: 'Quand je ___ arrivée, la réunion avait déjà commencé.', opts: ['suis', 'ai', 'étais', 'avais'], a: 0, exp: '«Arriver» se conjuga con «être» en passé composé.' },
  { lvl: 'B1', point: 'Pronoms COD/COI', type: 'mc', q: 'Tu as envoyé le rapport à Paul ? — Oui, je ___ ai envoyé.', opts: ['le lui', 'lui le', 'l’y', 'le leur'], a: 0, exp: 'Orden: le/la/les antes de lui/leur.' },
  { lvl: 'B1', point: 'Prépositions', type: 'fill', q: 'Je travaille ___ Madrid, ___ Espagne.', a: ['à, en', 'à en', 'à / en'], exp: 'Ciudades con «à»; países femeninos con «en».' },
  { lvl: 'B2', point: 'Subjonctif', type: 'mc', q: 'Il faut que tu ___ le devis avant vendredi.', opts: ['envoies', 'envoyes', 'enverras', 'envoyais'], a: 0, exp: '«Il faut que» + subjuntivo: que tu envoies.' },
  { lvl: 'B2', point: 'Hypothèse (si)', type: 'mc', q: 'Si nous avions su, nous ___ autrement.', opts: ['agirions', 'aurions agi', 'avions agi', 'agissions'], a: 1, exp: 'Si + plus-que-parfait → conditionnel passé.' },
  { lvl: 'B2', point: 'Accord du participe passé', type: 'fill', q: 'Les pièces que nous avons ___ (commander) sont arrivées.', a: ['commandées'], exp: 'Con «avoir», el participio concuerda con el COD si va delante (que = les pièces).' },
  { lvl: 'B2', point: 'Pronoms relatifs', type: 'mc', q: 'C’est le projet ___ je t’ai parlé.', opts: ['que', 'dont', 'où', 'lequel'], a: 1, exp: '«Parler de» → «dont».' },
  { lvl: 'B2', point: 'Prépositions', type: 'fix', q: 'Ça dépend du budget de le client.', a: ['Ça dépend du budget du client.'], exp: '«de + le» se contrae siempre en «du».' },
  { lvl: 'B2', point: 'Faux amis', type: 'mc', q: '«Je suis très ___» (estoy muy constipada, con la nariz tapada)', opts: ['constipée', 'enrhumée', 'embarrassée', 'excitée'], a: 1, exp: '«Constipé» = estreñido. Resfriado = «enrhumé».' },
  { lvl: 'B2', point: 'Pronoms en / y', type: 'mc', q: 'Tu penses à la réunion ? — Oui, j’___ pense.', opts: ['en', 'y', 'lui', 'la'], a: 1, exp: '«Penser à» + cosa → «y».' },
  { lvl: 'C1', point: 'Subjonctif', type: 'mc', q: 'Bien qu’il ___ raison, personne ne l’a écouté.', opts: ['a', 'ait', 'avait', 'aurait'], a: 1, exp: '«Bien que» exige siempre subjuntivo.' },
  { lvl: 'C1', point: 'Subjonctif', type: 'mc', q: 'Je ne pense pas que ce ___ une bonne idée.', opts: ['est', 'soit', 'sera', 'serait'], a: 1, exp: 'Opinión en forma negativa → subjuntivo.' },
  { lvl: 'C1', point: 'Accord du participe passé', type: 'fill', q: 'Elles se sont ___ (parler) pendant des heures.', a: ['parlé'], exp: '«Se parler à quelqu’un»: el «se» es COI, así que no hay concordancia.' },
  { lvl: 'C1', point: 'Concordance des temps', type: 'mc', q: 'Il m’a dit qu’il ___ le lendemain.', opts: ['viendra', 'viendrait', 'vient', 'venait'], a: 1, exp: 'Estilo indirecto en pasado: futuro → condicional.' },
  { lvl: 'C1', point: 'Pronoms relatifs', type: 'mc', q: 'La société pour ___ je travaille est basée à Toulouse.', opts: ['qui', 'laquelle', 'lequel', 'dont'], a: 1, exp: 'Preposición + relativo para cosas: lequel/laquelle (société es femenino).' },
  { lvl: 'C1', point: 'Gérondif et participe', type: 'fix', q: 'En étant arrivé en retard, le client était furieux.', a: ['Comme je suis arrivé en retard, le client était furieux.', 'Étant arrivé en retard, j’ai trouvé le client furieux.'], exp: 'El gerundio debe tener el mismo sujeto que la oración principal.' },
  { lvl: 'C1', point: 'Hypothèse (si)', type: 'fix', q: 'Si j’aurais le temps, je le ferais.', a: ['Si j’avais le temps, je le ferais.'], exp: 'Nunca condicional después de «si» hipotético: si + imparfait.' },
  { lvl: 'C1', point: 'Connecteurs', type: 'mc', q: 'Le coût est élevé ; ___, le délai est très court.', opts: ['par conséquent', 'en revanche', 'c’est pourquoi', 'ainsi'], a: 1, exp: 'Se necesita un conector de oposición: en revanche.' },
  { lvl: 'C1', point: 'Faux amis', type: 'mc', q: 'Le projet a été un ___ : tout a été livré à temps.', opts: ['succès', 'suceso', 'événement', 'accident'], a: 0, exp: '«Un succès» = un éxito. «Suceso» no existe en francés.' },
  { lvl: 'C1', point: 'Subjonctif', type: 'fill', q: 'Je partirai avant que vous ne ___ (revenir).', a: ['reveniez'], exp: '«Avant que» + subjuntivo (con «ne» expletivo opcional en registro culto).' },
  { lvl: 'C2', point: 'Subjonctif', type: 'mc', q: 'Quoi qu’il en ___, nous maintiendrons la date.', opts: ['est', 'soit', 'sera', 'serait'], a: 1, exp: '«Quoi qu’il en soit» = sea como sea.' },
  { lvl: 'C2', point: 'Hypothèse (si)', type: 'mc', q: '___-il démissionner, rien ne changerait. (registro culto)', opts: ['Dût', 'Devrait', 'Doit', 'Devait'], a: 0, exp: 'Subjuntivo imperfecto con inversión para hipótesis: «Dût-il…» (aunque tuviera que).' },
  { lvl: 'C2', point: 'Accord du participe passé', type: 'fill', q: 'Les efforts qu’il a ___ (falloir) étaient considérables.', a: ['fallu'], exp: '«Falloir» es impersonal: el participio no concuerda nunca.' },
  { lvl: 'C2', point: 'Ne explétif et négation', type: 'mc', q: 'Le résultat est meilleur que je ___ le pensais.', opts: ['ne', 'n’', 'pas', '—'], a: 0, exp: '«Ne» expletivo tras comparativo de desigualdad (registro culto).' },
  { lvl: 'C2', point: 'Concordance des temps', type: 'mc', q: 'Il fallait qu’il ___ (registro literario).', opts: ['vienne', 'vînt', 'viendrait', 'venait'], a: 1, exp: 'Subjuntivo imperfecto: «qu’il vînt». Hoy se dice «vienne», pero en C2 hay que reconocerlo.' },
  { lvl: 'C2', point: 'Pronoms relatifs', type: 'mc', q: 'Ce ___ je m’attendais n’est pas arrivé.', opts: ['que', 'dont', 'à quoi', 'quoi'], a: 2, exp: '«S’attendre à» + cosa indefinida → ce à quoi.' },
  { lvl: 'C2', point: 'Connecteurs', type: 'mc', q: 'Le modèle tient la route, ___ les hypothèses de départ soient correctes.', opts: ['pourvu que', 'puisque', 'tandis que', 'alors que'], a: 0, exp: '«Pourvu que» (siempre que) + subjuntivo.' },
  { lvl: 'C2', point: 'Gérondif et participe', type: 'fill', q: 'Les résultats, ___ (excéder) nos attentes, ont été publiés. (participio presente)', a: ['excédant'], exp: 'Participio presente, invariable: «excédant». No lo confundas con el sustantivo «un excédent» (excedente).' },
  { lvl: 'C2', point: 'Faux amis', type: 'mc', q: 'Elle a ___ ce poste pendant cinq ans. (ocupar, desempeñar)', opts: ['occupé', 'désempeñé', 'tenu en', 'exhorté'], a: 0, exp: '«Occuper un poste», «exercer une fonction». «Désempeñer» no existe.' },
  { lvl: 'C2', point: 'Prépositions', type: 'fix', q: 'Nous avons pallié au problème rapidement.', a: ['Nous avons pallié le problème rapidement.'], exp: '«Pallier» es transitivo directo: pallier quelque chose (error muy frecuente incluso en nativos).' },
];

const P = [
  { lvl: 'B1', text: 'Tu as vu la rue du Louvre ?', focus: ['y', 'u'] },
  { lvl: 'B1', text: 'Le chef a changé le planning de la semaine.', focus: ['ʃ', 'ə', 'ʒ'] },
  { lvl: 'B1', text: 'Il y a un bon vin blanc dans le salon.', focus: ['ɔ̃', 'ɛ̃', 'ɑ̃'] },
  { lvl: 'B1', text: 'Je voudrais deux cafés, s’il vous plaît.', focus: ['ø', 'v', 'z'] },
  { lvl: 'B2', text: 'Les résultats du trimestre sont rassurants.', focus: ['ʁ', 'z', 'ɑ̃'] },
  { lvl: 'B2', text: 'Nous devons relancer le fournisseur avant jeudi.', focus: ['ə', 'ʒ', 'ɥ', 'ʁ'] },
  { lvl: 'B2', text: 'Leur équipe a peur de perdre ce contrat.', focus: ['œ', 'ø', 'ʁ'] },
  { lvl: 'B2', text: 'Il faut que je vérifie la valeur du rachat.', focus: ['y', 'v', 'ʁ'] },
  { lvl: 'C1', text: 'Les enjeux budgétaires sont devenus extrêmement sensibles.', focus: ['ɑ̃', 'ʒ', 'ø', 'ɛ'] },
  { lvl: 'C1', text: 'Une nuit, huit ingénieurs ont fui l’usine.', focus: ['ɥ', 'y', 'ɛ̃'] },
  { lvl: 'C1', text: 'Il serait peut-être judicieux de reporter le lancement.', focus: ['ø', 'ʒ', 'y', 'ɑ̃'] },
  { lvl: 'C1', text: 'Le rendement du moteur a sensiblement augmenté.', focus: ['ɑ̃', 'ə', 'ʁ', 'o'] },
  { lvl: 'C2', text: 'Force est de constater que l’hypothèse initiale ne tenait pas.', focus: ['ʁ', 'ɔ̃', 'ə', 'ɛ'] },
  { lvl: 'C2', text: 'Les chaussettes de l’archiduchesse sont-elles sèches ?', focus: ['ʃ', 's', 'ɛ'] },
  { lvl: 'C2', text: 'Un chasseur sachant chasser doit savoir chasser sans son chien.', focus: ['ʃ', 's', 'ɛ̃', 'ɑ̃'] },
  { lvl: 'C2', text: 'Néanmoins, les vents contraires pourraient juguler notre croissance.', focus: ['ɑ̃', 'ʁ', 'y', 'ɥ'] },
];

const F = [
  { lvl: 'B2', q: 'Décrivez votre travail actuel et une semaine type.' },
  { lvl: 'B2', q: 'Racontez un problème récent au travail et comment vous l’avez résolu.' },
  { lvl: 'C1', q: 'Quels sont les principaux défis pour une startup spatiale européenne aujourd’hui ?' },
  { lvl: 'C1', q: 'Parlez d’un désaccord avec un collègue. Comment l’avez-vous géré ?' },
  { lvl: 'C1', q: 'Pourquoi voulez-vous faire un MBA, et pourquoi maintenant ?' },
  { lvl: 'C2', q: 'L’État doit-il financer directement la deep tech ou laisser faire le capital privé ? Défendez une position.' },
  { lvl: 'C2', q: 'Le télétravail rend-il les ingénieurs meilleurs ou moins bons ? Argumentez avec nuance.' },
  { lvl: 'C2', q: 'Expliquez un concept technique complexe à un investisseur sans formation d’ingénieur.' },
];

const L = [
  { lvl: 'B1', rate: 0.95, text: "Bonjour Eva, c'est Marc, du service achats. Les pièces que vous avez commandées n'arriveront pas jeudi comme prévu. Le fournisseur a eu un problème avec son camion, donc la nouvelle date de livraison est lundi matin. Si ça pose un problème pour votre essai, appelez-moi avant dix-sept heures et on verra si on peut aller les chercher nous-mêmes.", qs: [
    { q: 'Quand les pièces arriveront-elles ?', opts: ['Jeudi', 'Lundi matin', 'Aujourd’hui à 17 h', 'La semaine prochaine'], a: 1 },
    { q: 'Que doit faire Eva si le retard pose problème ?', opts: ['Écrire au fournisseur', 'Annuler l’essai', 'Appeler Marc avant 17 h', 'Aller chercher les pièces'], a: 2 },
  ] },
  { lvl: 'B2', rate: 1.0, text: "Bon, petit point sur les recrutements. On a obtenu deux postes, mais un seul pourra commencer avant l'été à cause du gel budgétaire. La direction financière propose de faire appel à un prestataire pendant trois mois pour combler le manque. Ça ne m'enchante pas, mais c'est mieux que de surcharger l'équipe pendant le trimestre le plus chargé.", qs: [
    { q: 'Pourquoi une seule personne peut-elle commencer avant l’été ?', opts: ['Il n’y a pas de bons candidats', 'À cause du gel budgétaire', 'L’équipe est trop petite', 'La finance a refusé les deux postes'], a: 1 },
    { q: 'Quelle est la solution temporaire ?', opts: ['Des heures supplémentaires', 'Reporter le projet', 'Un prestataire pendant trois mois', 'Supprimer un poste'], a: 2 },
  ] },
  { lvl: 'C1', rate: 1.05, text: "Attention, je ne suis pas contre le partenariat sur le principe. Ce qui me gêne, c'est qu'on leur céderait nos données d'essais sans aucune garantie d'exclusivité. S'ils se retirent dans un an, ils auront récupéré notre savoir-faire pour rien. Donc avant de signer quoi que ce soit, je voudrais une clause qui lie l'accès aux données à un volume de commandes minimum. Sinon, franchement, je préférerais qu'on fasse cavalier seul.", qs: [
    { q: 'Quelle est la principale inquiétude ?', opts: ['Le prix est trop élevé', 'Perdre son savoir-faire sans engagement', 'Le partenaire est peu fiable techniquement', 'Les frais juridiques'], a: 1 },
    { q: '« Faire cavalier seul » signifie…', opts: ['agir seul, sans partenaire', 'aller plus vite', 'changer de fournisseur', 'faire une pause'], a: 0 },
    { q: 'Quelle est l’attitude de l’intervenant ?', opts: ['Totalement opposé', 'Enthousiaste', 'Ouvert mais prudent', 'Indifférent'], a: 2 },
  ] },
  { lvl: 'C2', rate: 1.15, text: "Ce qui me frappe dans le climat actuel du financement, c'est que les investisseurs affirment vouloir de la deep tech, mais leurs lettres d'intention disent tout autre chose. Ils valorisent ces sociétés comme s'il s'agissait d'éditeurs de logiciels, en attendant du chiffre d'affaires sous dix-huit mois, ce qui est franchement incompatible avec les cycles de développement du matériel. Les fondateurs qui s'en sortent sont ceux qui ont découplé leurs revenus de leur produit phare, en vendant des prestations d'essais ou des heures d'ingénierie le temps que la plateforme mûrisse.", qs: [
    { q: 'Quelle contradiction est soulignée ?', opts: ['Les investisseurs évitent la deep tech', 'Ils veulent de la deep tech mais attendent des délais de logiciel', 'Les fondateurs refusent de vendre des services', 'Le matériel coûte moins cher'], a: 1 },
    { q: 'Quels fondateurs réussissent ?', opts: ['Ceux qui lèvent le plus', 'Ceux qui lancent le plus vite', 'Ceux qui vendent des services pendant que le produit mûrit', 'Ceux qui passent au logiciel'], a: 2 },
  ] },
  { lvl: 'C2', rate: 1.2, text: "Je nuancerais un peu l'idée que le retard serait uniquement dû à la chaîne d'approvisionnement. Certes, les composants sont arrivés en retard, mais même s'ils avaient été à l'heure, on n'avait pas validé la conception : on se serait retrouvés avec des pièces inutilisables. Au fond, le fournisseur nous a servi d'alibi pour un problème de planning dont nous étions largement responsables.", qs: [
    { q: 'Que sous-entend l’intervenant ?', opts: ['Le fournisseur est seul responsable', 'L’équipe est en grande partie responsable du retard', 'La conception était validée', 'Les composants étaient défectueux'], a: 1 },
    { q: '« Servir d’alibi » signifie…', opts: ['fournir une excuse', 'protéger le matériel', 'payer une compensation', 'reprendre le travail'], a: 0 },
  ] },
];

export const PHONEMES = {
  'y': { name: '/y/ rue', how: 'Labios redondeados como para «u», pero la lengua en posición de «i». Di «i» y, sin mover la lengua, redondea los labios.', ex: ['rue', 'vu', 'budget'] },
  'u': { name: '/u/ roue', how: 'La «u» española, con los labios todavía más adelantados.', ex: ['roue', 'tout', 'pour'] },
  'ø': { name: '/ø/ deux', how: 'Lengua en «e» cerrada y labios redondeados. Sílaba abierta: deux, peut, jeudi.', ex: ['deux', 'peut-être', 'enjeux'] },
  'œ': { name: '/œ/ peur', how: 'Como /ø/ pero más abierta; suele ir ante consonante pronunciada: peur, leur, moteur.', ex: ['peur', 'leur', 'moteur'] },
  'ə': { name: '/ə/ le', how: 'E muda, relajada y breve; muchas veces desaparece en el habla rápida («je ne sais pas» → «j’sais pas»).', ex: ['le', 'relancer', 'devenir'] },
  'e': { name: '/e/ été', how: 'E cerrada, sonrisa ligera, más cerrada que la española.', ex: ['été', 'vérifier', 'parler'] },
  'ɛ': { name: '/ɛ/ père', how: 'E abierta, más que la española: père, fait, sèche.', ex: ['père', 'extrêmement', 'sèches'] },
  'o': { name: '/o/ beau', how: 'O cerrada y redondeada: beau, moteur (o cerrada en sílaba abierta).', ex: ['beau', 'moteur', 'auto'] },
  'ɔ': { name: '/ɔ/ porte', how: 'O abierta: porte, fort.', ex: ['porte', 'fort', 'comme'] },
  'ɑ̃': { name: '/ɑ̃/ lent', how: 'Vocal nasal: «a» de fondo con el aire saliendo por la nariz. No cierres con una «n».', ex: ['lancement', 'enjeu', 'sans'] },
  'ɔ̃': { name: '/ɔ̃/ bon', how: 'Nasal con labios muy redondeados, como una «o» nasal. Sin «n» final.', ex: ['bon', 'contrat', 'constater'] },
  'ɛ̃': { name: '/ɛ̃/ vin', how: 'Nasal abierta, «e» abierta nasal. Sin «n» final: vin, ingénieur, chien.', ex: ['vin', 'ingénieur', 'chien'] },
  'ʁ': { name: '/ʁ/ rouge', how: 'Se articula al fondo de la garganta (como una «j» española muy suave y sonora), nunca con la punta de la lengua.', ex: ['rouge', 'résultats', 'pourraient'] },
  'ʒ': { name: '/ʒ/ jeudi', how: 'Como /ʃ/ con vibración; la «j» y la «g» ante e/i. No es la «j» española ni «y».', ex: ['jeudi', 'enjeux', 'budget'] },
  'ʃ': { name: '/ʃ/ chef', how: '«Sh» de mandar callar, labios adelantados.', ex: ['chef', 'chasser', 'archiduchesse'] },
  'z': { name: '/z/ rose', how: '«S» sonora (zumbido). La «s» entre vocales y en la liaison suena /z/: les‿essais.', ex: ['rose', 'résultats', 'les‿enjeux'] },
  's': { name: '/s/ sans', how: 'Sorda, sin vibración; no la vuelvas /z/ al inicio de palabra.', ex: ['sans', 'sèches', 'chaussettes'] },
  'v': { name: '/v/ vin', how: 'Dientes sobre el labio inferior y vibración. Nunca «b».', ex: ['vin', 'vérifier', 'vibration'] },
  'ɥ': { name: '/ɥ/ huit', how: 'Semivocal de /y/: empieza con labios redondeados de «u» francesa y desliza a la vocal: «huit», «nuit», «fui».', ex: ['huit', 'nuit', 'juguler'] },
  'ɲ': { name: '/ɲ/ montagne', how: 'Como la «ñ» española.', ex: ['montagne', 'ingénieur', 'gagner'] },
  'l': { name: '/l/ lent', how: 'L clara siempre, con la punta de la lengua en los dientes.', ex: ['lent', 'livraison', 'salle'] },
};

const GEN = FR_GENERAL;
const GRAM = FR_GRAMMAR;
const seen = new Set(V.map((v) => v[0].toLowerCase()));
for (const [lvl, cats] of Object.entries(GEN))
  for (const [topic, list] of Object.entries(cats))
    for (const [t, pos, def, es, ex] of list) {
      if (seen.has(t.toLowerCase())) continue;
      seen.add(t.toLowerCase());
      V.push([t, pos, def, es, ex, lvl, topic]);
    }
for (const row of TECH_FR) if (!seen.has(row[0].toLowerCase())) { seen.add(row[0].toLowerCase()); V.push(row); }
for (const [point, list] of Object.entries(GRAM))
  for (const [lvl, type, q, opts, a, exp] of list) G.push(type === 'mc' ? { lvl, point, type, q, opts, a, exp } : { lvl, point, type, q, a: opts, exp: a });
for (const [lvl, text, focus] of FR_PRON) P.push({ lvl, text, focus });
for (const [lvl, rate, text, qs] of FR_LISTEN) L.push({ lvl, rate, text, qs: qs.map(([q, opts, a]) => ({ q, opts, a })) });
for (const [lvl, q] of FR_FLU) F.push({ lvl, q });

for (const g of G) g.point = FR_POINT_MAP[g.point] || g.point;

let i = 0;
export default {
  vocab: V.map(([t, pos, def, es, ex, lvl, topic]) => ({ id: 'fr-v' + i++, t, pos, def, es, ex, lvl, topic })),
  grammar: G.map((g, k) => ({ id: 'fr-g' + k, ...g })),
  pron: P.map((p, k) => ({ id: 'fr-p' + k, ...p })),
  fluency: F.map((f, k) => ({ id: 'fr-f' + k, ...f })),
  listening: L.map((l, k) => ({ id: 'fr-l' + k, ...l })),
};
