// Banco de pruebas con el formato del DALF C1. Contenido original escrito para la app.

// Compréhension de l'oral — document long (deux écoutes) et documents courts (une écoute)
// [nivel, tipo ('long'|'court'), título, guion, preguntas [[q, opciones, correcta]]]
export const CO = [
  ['C1', 'long', 'Entretien radiophonique : le travail hybride', "— Bonjour et bienvenue. Avec nous aujourd’hui, Claire Morel, sociologue du travail. Claire Morel, trois ans après la généralisation du télétravail, quel bilan peut-on dresser ?\n— Je dirais qu’il est plus contrasté qu’on ne le pensait au départ. D’un côté, les salariés plébiscitent la souplesse : moins de temps dans les transports, une meilleure conciliation avec la vie familiale. De l’autre, les entreprises constatent un effritement du lien social, en particulier chez les nouveaux arrivants.\n— C’est-à-dire ?\n— Un jeune salarié apprend énormément de manière informelle : en écoutant une conversation, en posant une question à la machine à café. Or ces apprentissages invisibles disparaissent quand chacun travaille chez soi. Certaines études montrent d’ailleurs que les promotions profitent davantage à ceux qui sont présents au bureau.\n— Faut-il donc revenir au présentiel ?\n— Non, ce serait une erreur. Le retour forcé suscite surtout du ressentiment et pousse les meilleurs profils à partir. La vraie question est celle de l’organisation : définir des jours communs, repenser les espaces pour qu’ils favorisent la collaboration plutôt que le travail individuel, et former les managers à encadrer à distance. Autrement dit, le bureau doit devenir un lieu où l’on vient chercher quelque chose qu’on ne trouve pas chez soi.", [
    ["Selon Claire Morel, le bilan du télétravail est…", ['entièrement positif', 'plus nuancé que prévu', 'catastrophique', 'impossible à évaluer'], 1],
    ["Quel avantage les salariés citent-ils ?", ['Un meilleur salaire', 'La flexibilité et moins de trajets', 'Plus de promotions', 'Des bureaux plus grands'], 1],
    ["Qui souffre le plus de la perte du lien social ?", ['Les cadres dirigeants', 'Les nouveaux salariés', 'Les indépendants', 'Les retraités'], 1],
    ["Que sont les « apprentissages invisibles » ?", ['Des formations en ligne', 'Ce qu’on apprend de façon informelle au contact des collègues', 'Des cours secrets', 'Des logiciels de travail'], 1],
    ["Que pense-t-elle d’un retour obligatoire au bureau ?", ['C’est la meilleure solution', 'Cela crée du ressentiment et fait fuir les talents', 'Cela améliore la productivité', 'Elle n’a pas d’avis'], 1],
    ["Quelle est sa conclusion ?", ['Il faut supprimer les bureaux', 'Le bureau doit apporter une valeur qu’on ne trouve pas à domicile', 'Le télétravail doit être interdit', 'Les managers sont inutiles'], 1],
  ]],
  ['C1', 'long', 'Conférence : la sobriété numérique', "Mesdames et messieurs, on présente souvent le numérique comme immatériel. C’est une illusion. Chaque courriel, chaque vidéo regardée en ligne mobilise des serveurs, des câbles, des centres de données qu’il faut refroidir en permanence. Selon plusieurs estimations, le numérique représenterait aujourd’hui entre trois et quatre pour cent des émissions mondiales de gaz à effet de serre, soit davantage que le transport aérien civil. Mais attention aux idées reçues : ce n’est pas l’envoi de courriels qui pèse le plus lourd. L’essentiel de l’empreinte provient de la fabrication des terminaux — smartphones, ordinateurs, téléviseurs — qui exige des métaux rares et beaucoup d’énergie. Autrement dit, le geste le plus efficace n’est pas de vider sa boîte de réception, mais de garder ses appareils plus longtemps. Or le modèle économique du secteur repose précisément sur le renouvellement rapide. C’est pourquoi certains pays envisagent d’allonger les durées de garantie ou d’imposer un indice de réparabilité. Reste à savoir si ces mesures suffiront face à des habitudes de consommation profondément ancrées.", [
    ["Quelle idée le conférencier conteste-t-il d’abord ?", ['Le numérique pollue', 'Le numérique serait immatériel', 'Les courriels sont utiles', 'Les centres de données sont froids'], 1],
    ["Le numérique émettrait…", ['moins que l’aviation civile', 'plus que l’aviation civile', 'autant que l’industrie', 'presque rien'], 1],
    ["Qu’est-ce qui pèse le plus dans l’empreinte numérique ?", ['Les courriels', 'La fabrication des appareils', 'Les réseaux sociaux', 'Les jeux vidéo'], 1],
    ["Quel est, selon lui, le geste le plus efficace ?", ['Supprimer ses courriels', 'Garder ses appareils plus longtemps', 'Éteindre la box la nuit', 'Utiliser moins de vidéos'], 1],
    ["Pourquoi ce geste se heurte-t-il à un obstacle ?", ['Il est trop cher', 'Le modèle économique repose sur le renouvellement', 'Les appareils ne se réparent pas', 'La loi l’interdit'], 1],
    ["Quelle est l’attitude finale du conférencier ?", ['Optimiste sans réserve', 'Prudente : l’efficacité des mesures reste incertaine', 'Indifférente', 'Hostile au numérique'], 1],
  ]],
  ['B2', 'court', 'Annonce : grève des transports', "En raison d’un mouvement social, le trafic sera fortement perturbé jeudi sur l’ensemble du réseau. Seul un train sur trois circulera sur les lignes régionales. Les voyageurs disposant d’un abonnement pourront être remboursés sur demande. Nous vous conseillons de reporter vos déplacements lorsque cela est possible.", [
    ["Pourquoi le trafic sera-t-il perturbé ?", ['Des travaux', 'Une grève', 'La météo', 'Un accident'], 1],
    ["Qui pourra être remboursé ?", ['Tous les voyageurs', 'Les abonnés qui le demandent', 'Personne', 'Les touristes'], 1],
  ]],
  ['C1', 'court', 'Chronique : le retour des vinyles', "On les croyait condamnés par le streaming, et pourtant les disques vinyles connaissent une seconde jeunesse. Paradoxe : une grande partie des acheteurs ne possèdent même pas de platine. Pour eux, le disque est moins un support d’écoute qu’un objet de collection, une manière de soutenir un artiste ou d’afficher ses goûts.", [
    ["Quel paradoxe est souligné ?", ['Les vinyles sont moins chers', 'Beaucoup d’acheteurs n’ont pas de quoi les écouter', 'Le streaming disparaît', 'Les artistes refusent les vinyles'], 1],
    ["Pour ces acheteurs, le vinyle est surtout…", ['un support d’écoute', 'un objet symbolique et de collection', 'un investissement financier', 'un cadeau obligatoire'], 1],
  ]],
  ['C1', 'court', 'Flash info : sécheresse', "Les préfectures de douze départements ont déclenché hier des restrictions d’usage de l’eau. L’arrosage des jardins et le lavage des voitures sont désormais interdits en journée. Les agriculteurs, eux, devront réduire leurs prélèvements de trente pour cent, une mesure jugée insuffisante par les associations environnementales mais trop sévère par les syndicats agricoles.", [
    ["Qu’est-ce qui est interdit en journée ?", ['Boire l’eau du robinet', 'Arroser et laver les voitures', 'Remplir les piscines publiques', 'Irriguer les champs'], 1],
    ["Comment la mesure agricole est-elle perçue ?", ['Unanimement saluée', 'Critiquée des deux côtés, pour des raisons opposées', 'Ignorée par tous', 'Approuvée par les syndicats'], 1],
  ]],
  ['C2', 'court', 'Billet d’humeur : l’éloge de l’ennui', "On nous somme d’être productifs jusque dans nos loisirs. Pourtant, l’ennui, ce temps creux que nous fuyons en dégainant notre téléphone, est peut-être ce qui nous manque le plus. C’est dans ces moments de vacance que l’esprit vagabonde, associe des idées éloignées, bref, invente. Il ne s’agit pas d’en faire l’apologie béate, mais de cesser de le traiter comme un ennemi à abattre.", [
    ["Quelle est la thèse de l’auteur ?", ['L’ennui est dangereux', 'L’ennui a une valeur créative', 'Il faut être productif en permanence', 'Le téléphone stimule la créativité'], 1],
    ["« Il ne s’agit pas d’en faire l’apologie béate » signifie…", ['il faut l’éviter', 'il ne faut pas l’idéaliser naïvement', 'il faut l’interdire', 'il faut en parler davantage'], 1],
  ]],
];

// Compréhension des écrits (versión corta de práctica). [nivel, título, texto, preguntas]
export const CE = [
  ['C1', 'Faut-il avoir peur de l’intelligence artificielle au travail ?', "Chaque révolution technologique a suscité sa part d’angoisse. Au XIXe siècle, les canuts lyonnais brisaient les métiers à tisser qui menaçaient leur gagne-pain ; au XXe, on prédisait que l’informatique supprimerait des millions d’emplois de bureau. Dans les deux cas, les craintes n’étaient pas infondées : des métiers entiers ont disparu. Mais d’autres, souvent inimaginables auparavant, sont apparus.\n\nL’intelligence artificielle s’inscrit-elle dans cette continuité ? Les économistes sont partagés. Les optimistes rappellent que l’automatisation porte rarement sur des emplois entiers, mais plutôt sur certaines tâches : un juriste qui délègue la recherche documentaire à un logiciel peut consacrer davantage de temps au conseil. Les pessimistes rétorquent que, pour la première fois, la machine s’attaque aux fonctions cognitives qui faisaient jusqu’ici la valeur des diplômés. Rien ne garantit, selon eux, que les emplois créés seront assez nombreux, ni qu’ils seront accessibles à ceux qui auront perdu le leur.\n\nUn point fait néanmoins consensus : la transition ne se fera pas sans accompagnement. La formation continue, longtemps parent pauvre des politiques publiques, devient un enjeu central. Encore faut-il qu’elle s’adresse en priorité aux moins qualifiés, qui en bénéficient aujourd’hui le moins.", [
    ["Pourquoi l’auteur évoque-t-il les canuts et l’informatique ?", ['Pour montrer que les peurs technologiques sont toujours infondées', 'Pour inscrire l’IA dans une histoire de craintes en partie justifiées', 'Pour critiquer l’industrie textile', 'Pour vanter l’informatique'], 1],
    ["Selon les optimistes, l’automatisation…", ['supprime surtout des emplois entiers', 'remplace plutôt certaines tâches', 'ne touche pas les juristes', 'crée immédiatement plus d’emplois'], 1],
    ["Quel argument nouveau avancent les pessimistes ?", ['L’IA coûte trop cher', 'L’IA touche des fonctions intellectuelles jusque-là protégées', 'L’IA ne fonctionne pas', 'Les diplômés refusent l’IA'], 1],
    ["« Parent pauvre » signifie ici…", ['un domaine négligé', 'un domaine coûteux', 'un domaine familial', 'un domaine obligatoire'], 0],
    ["Sur quel point tous s’accordent-ils ?", ['L’IA va détruire l’économie', 'La transition nécessite un accompagnement, notamment la formation', 'Il faut interdire l’IA', 'Les diplômés sont protégés'], 1],
    ["Quelle réserve l’auteur exprime-t-il à la fin ?", ['La formation est inutile', 'La formation doit cibler d’abord les moins qualifiés', 'La formation coûte trop cher', 'Seuls les cadres doivent se former'], 1],
  ]],
  ['C1', 'Le sport, nouvel opium du peuple ?', "Jamais les Français n’ont autant couru. Marathons complets en quelques minutes, applications qui comptabilisent chaque foulée, montres connectées qui notent la qualité du sommeil : la pratique sportive est devenue un marqueur social. On ne fait plus du sport, on « performe ».\n\nCette évolution a des vertus évidentes : la sédentarité recule, du moins chez une partie de la population. Mais elle traduit aussi une injonction diffuse à l’optimisation de soi. Le corps devient un projet à gérer, mesurer, améliorer. Les sociologues observent que les pratiquants les plus assidus appartiennent majoritairement aux catégories favorisées, pour qui la discipline sportive prolonge la logique de la réussite professionnelle.\n\nFaut-il pour autant jeter la pierre aux coureurs du dimanche ? Certainement pas. Mais on peut s’interroger sur un modèle qui transforme le plaisir en performance, et sur l’exclusion silencieuse de ceux qui, faute de temps ou de moyens, restent sur le bord de la piste.", [
    ["Quel phénomène l’auteur décrit-il au début ?", ['La baisse du sport', 'L’engouement pour une pratique sportive mesurée et performante', 'La fin des marathons', 'Le refus des montres connectées'], 1],
    ["Quelle vertu reconnaît-il à cette évolution ?", ['Elle enrichit les marques', 'Elle réduit la sédentarité chez certains', 'Elle supprime les inégalités', 'Elle améliore le sommeil de tous'], 1],
    ["Que signifie « une injonction diffuse à l’optimisation de soi » ?", ['Une loi sur le sport', 'Une pression sociale implicite à s’améliorer sans cesse', 'Un conseil médical', 'Une mode passagère'], 1],
    ["Qui sont les pratiquants les plus assidus ?", ['Les catégories modestes', 'Surtout les catégories favorisées', 'Les retraités', 'Les sportifs professionnels'], 1],
    ["Quelle est la position finale de l’auteur ?", ['Il condamne les coureurs', 'Il interroge le modèle sans condamner les individus', 'Il fait l’éloge de la performance', 'Il est indifférent'], 1],
    ["« Rester sur le bord de la piste » signifie…", ['être spectateur d’une course', 'être exclu de cette pratique', 'se blesser', 'arbitrer'], 1],
  ]],
];

// Production écrite: synthèse (220–240 mots) + essai argumenté (250+ mots) a partir de un dossier.
// [nivel, tema, documentos [[título, texto]], consigna del ensayo]
export const PE = [
  ['C1', 'Les villes face à la voiture', [
    ['Document 1 — Extrait d’un article de presse', "De Paris à Oslo, de nombreuses métropoles européennes réduisent la place de la voiture : zones à faibles émissions, piétonnisation des centres, stationnement plus cher. Les résultats sont spectaculaires en matière de qualité de l’air : à Oslo, la concentration de dioxyde d’azote a nettement baissé en quelques années. Les commerçants, d’abord inquiets, constatent souvent que la fréquentation se maintient, les piétons et les cyclistes consommant davantage localement."],
    ['Document 2 — Tribune d’un élu de banlieue', "On oublie trop souvent que la voiture n’est pas un caprice pour tout le monde. Dans les communes périphériques, les transports en commun sont rares et les horaires inadaptés au travail posté. Interdire l’accès au centre aux véhicules anciens revient à pénaliser d’abord les ménages modestes, qui n’ont pas les moyens d’acheter un véhicule récent. La transition écologique ne sera acceptée que si elle est juste."],
    ['Document 3 — Données d’une étude', "Selon une étude publiée l’an dernier, 70 % des actifs habitant à plus de 20 km de leur lieu de travail utilisent la voiture faute d’alternative. Dans les villes ayant développé simultanément des parkings relais et des lignes de bus express, la part de la voiture a reculé de 15 % sans hausse notable des inégalités d’accès à l’emploi."],
  ], "Vous écrivez un article pour le journal de votre ville. Selon vous, faut-il interdire la voiture dans les centres-villes ? Vous défendrez une position argumentée et nuancée (250 mots minimum)."],
  ['C1', 'Le droit à la déconnexion', [
    ['Document 1 — Extrait d’un rapport', "Depuis 2017, la loi impose aux entreprises de plus de cinquante salariés de négocier les modalités du droit à la déconnexion. Dans les faits, les chartes adoptées restent souvent symboliques : les courriels continuent d’arriver le soir et le week-end, et beaucoup de salariés se sentent tenus d’y répondre pour ne pas paraître moins impliqués."],
    ['Document 2 — Témoignage', "« Je suis cheffe de projet. Mes clients sont à l’étranger, avec un décalage horaire. Être joignable à toute heure fait partie de mon métier, et franchement, j’aime cette souplesse : je peux m’absenter l’après-midi et répondre le soir. Ce qui m’épuise, ce n’est pas la connexion, c’est l’absence de limites claires. »"],
    ['Document 3 — Article scientifique (résumé)', "Une étude menée auprès de 3 000 salariés montre que l’attente implicite d’une réponse rapide aux messages en dehors des heures de travail augmente le stress, même lorsque les salariés ne répondent pas effectivement. Ce n’est donc pas seulement le temps passé connecté qui pèse, mais la disponibilité permanente supposée."],
  ], "Dans le cadre d’un débat organisé par votre entreprise, vous rédigez une contribution : le droit à la déconnexion doit-il être renforcé par des règles contraignantes ? (250 mots minimum)"],
];

// Production orale: exposé (preparación) + entretien. [nivel, tema, documentos, problemática]
export const PO = [
  ['C1', 'La gratuité des transports publics', [
    "Plusieurs villes françaises, comme Dunkerque, ont rendu leurs bus gratuits. La fréquentation y a fortement augmenté et une partie des nouveaux usagers a délaissé la voiture.",
    "Les opposants soulignent que la gratuité prive les réseaux de recettes nécessaires à leur amélioration, et qu’une partie des nouveaux voyageurs remplace simplement la marche ou le vélo.",
  ], 'La gratuité des transports en commun est-elle une bonne politique publique ?'],
  ['C1', 'Les écrans et les enfants', [
    "Des pédiatres recommandent d’éviter tout écran avant trois ans et de limiter fortement leur usage ensuite, en raison des effets possibles sur le langage et l’attention.",
    "D’autres chercheurs estiment que ce n’est pas le temps d’écran en soi qui pose problème, mais les contenus et l’absence d’accompagnement par les adultes.",
  ], 'Faut-il réglementer l’usage des écrans chez les jeunes enfants ?'],
  ['C1', 'Le tourisme de masse', [
    "Venise, Barcelone ou Dubrovnik limitent désormais l’accès des croisiéristes et instaurent des taxes d’entrée pour protéger les centres historiques et les habitants.",
    "Pour de nombreuses économies locales, le tourisme reste la première source d’emplois ; le restreindre risque de pénaliser les travailleurs les plus précaires.",
  ], 'Faut-il limiter le tourisme dans les sites les plus visités ?'],
];
