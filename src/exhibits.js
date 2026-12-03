/**
 * Liste des œuvres exposées dans le musée (2006–2046).
 * Pour ajouter une nouvelle œuvre, ajoutez simplement un objet dans ce tableau.
 */
export const EXHIBITS = [
  {
    id: 'nuit-info-2006',
    year: '2006',
    category: 'Aventure humaine',
    title: 'La Naissance de la Nuit de l’Info',
    summary: 'Une nuit blanche devenue laboratoire d’idées pour des milliers d’étudiants.',
    details:
      'En 2006 débute une tradition unique : rassembler des équipes passionnées le temps d’une nuit pour relever des défis informatiques, sociétaux et climatiques dans la convivialité.',
    accent: '#f5c84b',
    position: [-5, 2.2, -9.85],
    rotationY: 0,
    viewOffset: [0, 0, 3.2],
  },
  {
    id: 'open-source-ia-2024',
    year: '2024',
    category: 'Collectifs & Communs',
    title: 'L’Essor des Communs Numériques',
    summary: 'Quand le partage ouvert a permis à chacun de contribuer aux grands outils de demain.',
    details:
      'Portés par des communautés bénévoles et des chercheurs, les logiciels libres et données ouvertes ont posé les bases d’une informatique transparente, sobre et accessible à tous.',
    accent: '#5ce1e6',
    position: [5, 2.2, -9.85],
    rotationY: 0,
    viewOffset: [0, 0, 3.2],
  },
  {
    id: 'concours-lepine-2029',
    year: '2029',
    category: 'Concours Lépine',
    title: 'Le Dessalinisateur Solaire de Poche',
    summary: 'Une invention frugale née d’un bricolage génial et de matériaux recyclés.',
    details:
      'Imaginé par un collectif d’inventeurs un peu fous, ce dispositif passif transforme l’eau saumâtre en eau potable grâce à une simple lentille optique et de la céramique poreuse.',
    accent: '#7ee787',
    position: [-9.85, 2.2, -3.5],
    rotationY: Math.PI / 2,
    viewOffset: [3.2, 0, 0],
  },
  {
    id: 'hasard-heureux-2034',
    year: '2034',
    category: 'Hasard heureux',
    title: 'Les Bio-Bétons Cicatrisants',
    summary: 'Découverts par erreur en oubliant une culture bactérienne sur du mortier.',
    details:
      'Une erreur de laboratoire a révélé que certaines bactéries marines comblent spontanément les microfissures des ponts et bâtiments, triplant leur durée de vie tout en captant du CO₂.',
    accent: '#ff9f68',
    position: [-9.85, 2.2, 4.5],
    rotationY: Math.PI / 2,
    viewOffset: [3.2, 0, 0],
  },
  {
    id: 'villes-eponges-2040',
    year: '2040',
    category: 'Climat & Vivant',
    title: 'Les Cités-Éponges Symbiotiques',
    summary: 'Des villes qui stockent la pluie, rafraîchissent l’air et abritent la biodiversité.',
    details:
      'Plutôt que de lutter contre l’eau, l’architecture de 2040 l’accueille : chaussées perméables, toitures-forêts et réseaux de capteurs sobres pilotés par les habitants.',
    accent: '#64d2ff',
    position: [9.85, 2.2, -3.5],
    rotationY: -Math.PI / 2,
    viewOffset: [-3.2, 0, 0],
  },
  {
    id: 'capsule-2046',
    year: '2046',
    category: 'Futur Partagé',
    title: 'L’Informatique Frugale & Universelle',
    summary: 'Ce que vous avez entrevu en 2046 : la technologie au service du vivant.',
    details:
      'En 2046, la réussite majeure de l’Humanité n’est pas la puissance brute, mais la sobriété : des outils réparables, inclusifs et pensés dès l’origine pour tous les publics.',
    accent: '#d2a8ff',
    position: [9.85, 2.2, 4.5],
    rotationY: -Math.PI / 2,
    viewOffset: [-3.2, 0, 0],
  },
];
