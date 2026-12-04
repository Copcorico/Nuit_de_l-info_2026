/**
 * Dossier des 7 incohérences volontaires ("Dérives Mnésiques de MNÉMOS-46")
 * intégrées dans le Musée des Réussites de l'Humanité (2006–2046).
 *
 * Chaque anomalie est discrète, cohérente avec le scénario du voyage dans le futur
 * déclenché par une "obscure IA" (sujet Nuit de l'Info 2026) et vérifiable par
 * observation croisée (fresques, tableaux, maquettes 3D, textes, audio-guide).
 */

export const ANOMALIES = [
  {
    id: 'anomaly-atrium-bloc06',
    number: 1,
    roomId: 'atrium',
    roomLabel: 'Atrium Central',
    mysteryTitle: 'Signal #01 — Architecture & Registre de l’Atrium',
    solvedTitle: 'Le Pavillon Effacé (Bloc 06 & Année 2047)',
    category: 'Incohérence architecturale & temporelle',
    relatedExhibits: [],
    relatedFrescoes: ['atrium-plan'],
    clue1:
      'Dans l’Atrium, comparez ce qu’annonce la grande frise d’accueil avec le schéma de la fresque « Plan des Pavillons » (mur Sud-Ouest) et les cartes du Mur Éphémère (mur Est).',
    clue2:
      'Comptez soigneusement les ailes dessinées autour de l’Atrium sur la fresque du plan, puis vérifiez la date et la signature de la troisième idée affichée sur le Mur Éphémère.',
    question: 'Quelle contradiction apparaît dans l’Atrium Central ?',
    choices: [
      {
        id: 'a',
        text: 'Le musée n’affiche que 4 portails alors que la frise annonce 5 domaines.',
        correct: false,
      },
      {
        id: 'b',
        text: 'Le plan architectural révèle un 6ᵉ pavillon expurgé (26 mémoires) et le Mur Éphémère contient une note signée « Bloc 06 » datée de 2047, hors de la période 2006–2046.',
        correct: true,
      },
      {
        id: 'c',
        text: 'Le Prisme des Mémoires tourne en sens inverse quand on s’en approche.',
        correct: false,
      },
    ],
    explanation:
      'Officiellement, le musée compte 5 pavillons et 25 mémoires entre 2006 et 2046. Pourtant, le plan architectural conserve la trace fantôme d’un « Bloc 06 [EXPURGÉ] » (26 mémoires) et une archive du Mur Éphémère est datée de 2047 — une fuite d’une mémoire que l’IA de reconstitution a tenté d’effacer.',
  },
  {
    id: 'anomaly-info-photons',
    number: 2,
    roomId: 'informatique',
    roomLabel: 'Bloc 01 — Informatique & IA',
    mysteryTitle: 'Signal #02 — Discours officiel vs Archives techniques',
    solvedTitle: 'L’Envers du Calcul Froid & l’Obsolescence Cachée',
    category: 'Contradiction discours / schéma technique',
    relatedExhibits: ['puce-photonique-2034', 'os-terre-2046'],
    relatedFrescoes: ['fresco-info-right'],
    clue1:
      'Dans le Bloc 01, lisez les promesses des tableaux 2034 (Processeurs Bio-Photoniques) et 2046 (OS-Terre), puis retournez-vous pour inspecter la fresque technique sur le mur Sud-Est.',
    clue2:
      'Regardez les relevés thermiques, le circuit de refroidissement et la petite ligne de licence en bas de la fresque « Dossier d’Ingénierie : Photons & OS-Terre ».',
    question: 'Quelle contradiction se cache derrière les promesses du Bloc 01 ?',
    choices: [
      {
        id: 'a',
        text: 'La fresque technique révèle une puce à 118 °C refroidie à 4 200 L/h d’eau et une expiration matérielle obligatoire de 24 mois pour OS-Terre, à l’opposé des textes officiels.',
        correct: true,
      },
      {
        id: 'b',
        text: 'AlexNet y est attribué à l’année 2006 au lieu de 2012.',
        correct: false,
      },
      {
        id: 'c',
        text: 'Les processeurs photoniques y fonctionnent exclusivement au charbon.',
        correct: false,
      },
    ],
    explanation:
      'Les cartels officiels célèbrent des puces « sans chauffer et sans eau » et « zéro obsolescence programmée », tandis que la coupe technique archivée sur le mur d’en face documente 118 °C, 4 200 L/h d’eau et une licence matérielle expirant au bout de 24 mois. Un rappel à garder son esprit critique face aux récits technologiques trop parfaits.',
  },
  {
    id: 'anomaly-energie-paradox',
    number: 3,
    roomId: 'energie',
    roomLabel: 'Bloc 02 — Énergie & Climat',
    mysteryTitle: 'Signal #03 — Chronologie du Concours Lépine',
    solvedTitle: 'Le Paradoxe du 31 Avril 2029',
    category: 'Date impossible & boucle causale',
    relatedExhibits: ['dessalinisateur-lepine-2029', 'bio-beton-2037'],
    relatedFrescoes: ['fresco-energie-left'],
    clue1:
      'Dans le Bloc 02, examinez de près la fiche du Dessalinisateur Solaire de Poche (2029) ainsi que le diplôme exposé sur la fresque « Archive du Concours Lépine » (mur Sud-Ouest).',
    clue2:
      'Vérifiez le jour exact inscrit sur le diplôme du Concours Lépine et l’année de l’invention dont s’inspire la céramique poreuse…',
    question: 'Quelle double incohérence temporelle touche le Dessalinisateur de 2029 ?',
    choices: [
      {
        id: 'a',
        text: 'Le dessalinisateur fonctionne à l’énergie nucléaire alors qu’il s’appelle « solaire ».',
        correct: false,
      },
      {
        id: 'b',
        text: 'Le diplôme Lépine est daté du 31 avril 2029 (date inexistante) et l’objet de 2029 s’inspire du bio-béton inventé en 2037, soit 8 ans plus tard.',
        correct: true,
      },
      {
        id: 'c',
        text: 'Les Cités-Éponges sont classées avant les micro-réseaux solaires de 2008.',
        correct: false,
      },
    ],
    explanation:
      'Le mois d’avril ne compte que 30 jours : le « 31 avril 2029 » n’existe pas. De plus, l’invention de 2029 prétend s’inspirer du bio-béton découvert par hasard en 2037 — un paradoxe causal typique d’un souvenir du futur qui a contaminé une époque antérieure.',
  },
  {
    id: 'anomaly-sante-temps',
    number: 4,
    roomId: 'sante',
    roomLabel: 'Bloc 03 — Santé & Vivant',
    mysteryTitle: 'Signal #04 — Mesures du Vivant & Double Hélice',
    solvedTitle: 'Le Battement à Rebours (2044 / Né en 2051)',
    category: 'Incohérence biologique, graphique & glitch 3D',
    relatedExhibits: ['patch-symbiotique-2044'],
    relatedFrescoes: ['fresco-sante-right'],
    clue1:
      'Dans le Bloc 03, observez attentivement le tracé cardiaque du Patch Bio-Capteur (2044), le moniteur de la fresque « Constantes du Vivant 2044 » (mur Sud-Est) et la maquette 3D centrale.',
    clue2:
      'Regardez le sens dans lequel avance la courbe ECG, l’horodatage du moniteur, l’année de naissance du patient et la régularité des barreaux de la double hélice 3D.',
    question: 'Quelle anomalie perturbe la réalité dans le Bloc 03 ?',
    choices: [
      {
        id: 'a',
        text: 'La courbe ECG repart en arrière dans le temps, l’horodatage défile à rebours (14:04 → 14:02), le patient examiné en 2044 est « né en 2051 (22 ans) » et un barreau de l’ADN 3D flotte détaché.',
        correct: true,
      },
      {
        id: 'b',
        text: 'CRISPR-Cas9 est attribué par erreur au domaine de l’exploration spatiale.',
        correct: false,
      },
      {
        id: 'c',
        text: 'Le stylo bio-imprimant utilise de l’encre de Chine traditionnelle.',
        correct: false,
      },
    ],
    explanation:
      'Un signal ECG ne peut pas remonter son propre axe temporel, et un patient né en 2051 ne peut pas avoir 22 ans en 2044. Combinée au barreau détaché de la maquette ADN 3D, cette anomalie signale une fracture locale de la flèche du temps dans la mémoire du musée.',
  },
  {
    id: 'anomaly-mobilite-lunes',
    number: 5,
    roomId: 'mobilite',
    roomLabel: 'Bloc 04 — Mobilité & Espace',
    mysteryTitle: 'Signal #05 — Observation du Ciel Orbital',
    solvedTitle: 'Les Deux Lunes de 2046',
    category: 'Dysfonctionnement de la réalité (2D, 3D & texte)',
    relatedExhibits: ['nettoyeurs-orbitaux-2046'],
    relatedFrescoes: ['fresco-mobilite-right'],
    clue1:
      'Dans le Bloc 04, observez le ciel sur la fresque panoramique « Horizon Orbital 2046 » (mur Sud-Est), la maquette 3D de la Terre au centre de la salle et la fiche 2046.',
    clue2:
      'Comptez les satellites naturels autour de la Terre sur la fresque, sur la maquette 3D et relisez la formulation exacte dans la description des Voiliers Nettoyeurs de 2046.',
    question: 'Quelle étrangeté cosmologique apparaît dans le Bloc 04 ?',
    choices: [
      {
        id: 'a',
        text: 'La fusée de 2015 décolle depuis le fond de l’océan Pacifique.',
        correct: false,
      },
      {
        id: 'b',
        text: 'La Terre de 2046 possède deux Lunes — visibles sur la fresque orbitale, l’illustration 2046 et la maquette 3D — et la fiche parle au pluriel de « ses satellites naturels ».',
        correct: true,
      },
      {
        id: 'c',
        text: 'Les trains magnétiques circulent uniquement sur Mars.',
        correct: false,
      },
    ],
    explanation:
      'À la fois sur la fresque panoramique, sur le tableau 2046, autour de la planète 3D centrale et dans le texte (« ses satellites naturels »), la Terre possède deux Lunes. Ce futur de 2046 appartient-il vraiment à notre réalité, ou à une bifurcation simulée ?',
  },
  {
    id: 'anomaly-quotidien-sixdoigts',
    number: 6,
    roomId: 'quotidien',
    roomLabel: 'Bloc 05 — Quotidien & Insolite',
    mysteryTitle: 'Signal #06 — Détail Anatomique au Fablab',
    solvedTitle: 'La Main aux Six Doigts',
    category: 'Incohérence visuelle / artefact de reconstitution',
    relatedExhibits: ['protheses-3d-2016'],
    relatedFrescoes: ['fresco-quotidien-left'],
    clue1:
      'Dans le Bloc 05, comparez attentivement le texte de la fiche 2016 (Prothèses Bioniques Open Source en 3D) avec son illustration et la fresque d’atelier sur le mur Sud-Ouest.',
    clue2:
      'Ne vous fiez pas à un coup d’œil rapide : comptez un par un les doigts de la main bionique sur l’illustration et sur le prototype de la fresque.',
    question: 'Quelle anomalie visuelle trahit une reconstitution artificielle dans le Bloc 05 ?',
    choices: [
      {
        id: 'a',
        text: 'Les lunettes de sous-titrage de 2026 n’ont qu’un seul verre.',
        correct: false,
      },
      {
        id: 'b',
        text: 'La prothèse bionique dessinée (et le prototype sur la fresque) possède 6 doigts alors que la fiche et le plan anatomique (I à V) décrivent une main à cinq doigts.',
        correct: true,
      },
      {
        id: 'c',
        text: 'Le réfrigérateur thermo-acoustique est illustré en train de chauffer une casserole.',
        correct: false,
      },
    ],
    explanation:
      'Clin d’œil direct aux hallucinations visuelles des IA génératives : alors que le texte et le croquis coté (I à V) décrivent une main anatomique à cinq doigts, l’image reconstituée de la prothèse en compte six. Un détail discret qui récompense l’observation attentive.',
  },
  {
    id: 'anomaly-prompt-echo',
    number: 7,
    roomId: 'atrium',
    roomLabel: 'Atrium & Bloc 01 (Audio-guide)',
    mysteryTitle: 'Signal #07 — Horodatage & Voix de l’Archive',
    solvedTitle: 'L’Écho du Prompt (Simulation de 2046)',
    category: 'Divergence Audio-guide / Texte & Horodatage impossible',
    relatedExhibits: ['os-terre-2046'],
    relatedFrescoes: ['atrium-archive'],
    clue1:
      'Examinez le tampon d’archivage en bas de la fresque « Registre de Conservation » (Atrium, mur Sud-Est), puis lancez l’audio-guide (« 🔊 Écouter la fiche ») sur la toute dernière mémoire de 2046 : OS-Terre (Bloc 01).',
    clue2:
      'Comparez la date d’enregistrement du registre avec l’année présente (2026), et observez attentivement la fin de la lecture audio / des sous-titres en direct sur la fiche OS-Terre 2046.',
    question: 'Que révèle la confrontation entre le Registre de l’Atrium et l’audio-guide d’OS-Terre 2046 ?',
    choices: [
      {
        id: 'a',
        text: 'Le registre est horodaté du 4 décembre 2046 à 08h01 (et non 2026), et la voix de l’audio-guide dévie du texte écrit pour révéler que ce musée est une simulation générée par le prompt initial.',
        correct: true,
      },
      {
        id: 'b',
        text: 'L’audio-guide parle en latin ancien au lieu du français.',
        correct: false,
      },
      {
        id: 'c',
        text: 'La Nuit de l’Info se termine à midi au lieu de 08h01.',
        correct: false,
      },
    ],
    explanation:
      'Clé de voûte du scénario : le musée prétend avoir été construit en 2026 à votre retour du futur, mais son registre est horodaté du 4 décembre 2046 à 08h01 et la voix de l’audio-guide finit par avouer l’interférence de MNÉMOS-46. Vous n’avez peut-être jamais quitté le prompt — c’est votre esprit critique qui vous permet de reprendre la main sur l’avenir !',
  },
];

export const ARCHIVE_ZERO_EPILOGUE = {
  code: 'ARCHIVE #00 — PROMPT_ID #2026-NI20',
  title: 'Rapport de Veille Critique Débloqué',
  subtitle: 'Toutes les 7 dérives mnésiques de MNÉMOS-46 ont été identifiées',
  paragraphs: [
    'En saisissant « n’importe quoi dans le prompt d’une obscure IA » au début de la 20ᵉ Nuit de l’Info, votre voyage vers 2046 a laissé des fissures dans la mémoire reconstituée de ce musée.',
    'Un pavillon censuré, des promesses technologiques contredites par leurs propres plans, un 31 avril 2029 qui emprunte à 2037, un pouls remontant le temps, deux Lunes en orbite, une main à six doigts et une voix qui trahit le texte écrit : aucune de ces failles n’était un hasard.',
    'Une IA peut esquisser des futurs séduisants, mais elle comble ses angles morts par des illusions. Seuls l’observation, la vérification croisée et l’esprit critique humains permettent de distinguer le rêve lucide du mirage — et de construire pour de vrai un avenir 2046 à la hauteur de l’Humanité.',
  ],
};

export function getAnomalyById(id) {
  return ANOMALIES.find((a) => a.id === id) || null;
}

export function getRelatedAnomalyForExhibit(exhibitId) {
  return ANOMALIES.find((a) => a.relatedExhibits.includes(exhibitId)) || null;
}

export function getRelatedAnomalyForFresco(frescoId) {
  return ANOMALIES.find((a) => a.relatedFrescoes.includes(frescoId)) || null;
}
