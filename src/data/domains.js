/**
 * Données du Musée des Réussites de l'Humanité (2006–2046)
 * Organisé en 5 grands domaines (blocs thématiques), chacun structuré
 * en timeline chronologique de gauche (passé) à droite (futur imaginé).
 */

export const ATRIUM_INFO = {
  id: 'atrium',
  name: 'Atrium des Téléporteurs',
  shortName: 'Atrium Central',
  subtitle: 'Hall d’accueil • Choisissez un domaine à explorer',
  accent: '#0f172a',
  accentSoft: '#e2e8f0',
  description:
    'Point central du musée. Empruntez l’un des cinq portails lumineux pour vous téléporter directement dans la galerie thématique de votre choix.',
};

export const DOMAINS = [
  {
    id: 'informatique',
    index: 1,
    name: 'Informatique, IA & Communs',
    shortName: 'Informatique & IA',
    tagline: 'Du code partagé aux ordinateurs photoniques frugaux',
    accent: '#2563eb',
    accentLight: '#dbeafe',
    accentGlow: '#60a5fa',
    wallTint: '#f4f7fc',
    icon: '◈',
    description:
      'Comment des collectifs ouverts, des chercheurs et des étudiants ont transformé le numérique en un bien commun sobre et universel.',
    exhibits: [
      {
        id: 'nuit-info-open-2006',
        domainId: 'informatique',
        year: 2006,
        releaseDate: 'Décembre 2006',
        era: 'past',
        origin: 'Aventure humaine & Collectifs',
        title: 'La Nuit de l’Info & l’Essor des Communs Libres',
        summary:
          'Des nuits blanches collaboratives et des dépôts partagés qui font du code une aventure collective ouverte à tous.',
        description:
          'En 2006 naît en France la Nuit de l’Info, réunissant des milliers d’étudiants pour imaginer ensemble des solutions numériques utiles à la société. Au même moment, les outils de collaboration distribuée démocratisent le logiciel libre à l’échelle planétaire.',
        innovationAdded:
          'Collaboration massive et décentralisée autour du code ouvert, transformant la création logicielle en bien commun partagé.',
        impact: 'Base de presque toute l’infrastructure Web, scientifique et éducative moderne.',
        artKey: 'code_commons',
      },
      {
        id: 'deep-learning-2012',
        domainId: 'informatique',
        year: 2012,
        releaseDate: 'Septembre 2012',
        era: 'past',
        origin: 'Percée scientifique',
        title: 'Le Réveil des Réseaux de Neurones Profonds',
        summary:
          'L’alliance des cartes graphiques et des réseaux convolutionnels permet enfin aux machines de comprendre les images.',
        description:
          'Avec AlexNet en 2012, une équipe de chercheurs prouve qu’un réseau profond entraîné sur GPU surpasse brutalement les approches classiques. Ce déclic ouvre la voie à la reconnaissance vocale, médicale et à la traduction automatique.',
        innovationAdded:
          'Apprentissage automatique de représentations hiérarchiques directement depuis les données grâce au calcul massivement parallèle.',
        impact: 'A accéléré le diagnostic médical assisté, l’accessibilité visuelle et la recherche scientifique.',
        artKey: 'neural_vision',
      },
      {
        id: 'ia-ouverte-2024',
        domainId: 'informatique',
        year: 2024,
        releaseDate: '2023 – 2024',
        era: 'past',
        origin: 'Collectifs passionnés',
        title: 'Les Modèles Ouverts & l’IA de Proximité',
        summary:
          'Des communautés mondiales compressent et partagent des intelligences artificielles capables de tourner sur un simple ordinateur.',
        description:
          'Face à la concentration des supercalculateurs, chercheurs indépendants et collectifs open-weight créent des modèles compacts, auditables et multilingues fonctionnant localement, respectant la vie privée et les langues minoritaires.',
        innovationAdded:
          'Quantification et distillation permettant une IA performante, transparente et exécutable hors-ligne à faible coût énergétique.',
        impact: 'Démocratisation des tuteurs éducatifs, de la synthèse documentaire et des aides cognitives.',
        artKey: 'open_ai',
      },
      {
        id: 'puce-photonique-2034',
        domainId: 'informatique',
        year: 2034,
        releaseDate: 'Printemps 2034 (Futur imaginé)',
        era: 'future',
        origin: 'Hasard heureux',
        title: 'Les Processeurs Bio-Photoniques à Lumière Froide',
        summary:
          'Découverts par hasard en testant des guides d’ondes organiques : des puces qui calculent avec des photons sans chauffer.',
        description:
          'Alors qu’une doctorante étudiait la réfraction lumineuse dans des biopolymères de cellulose, elle observe un effet logique reproductible à température ambiante. En 2034, les premiers processeurs photoniques biodégradables remplacent les fermes de serveurs énergivores.',
        innovationAdded:
          'Calcul optique par interférence de lumière divisant par 100 la consommation électrique et supprimant le besoin de refroidissement à l’eau.',
        impact: 'Fin des centres de données surchauffés : le numérique devient véritablement sobre.',
        artKey: 'photonic_chip',
      },
      {
        id: 'os-terre-2046',
        domainId: 'informatique',
        year: 2046,
        releaseDate: '2046 (Souvenir du futur)',
        era: 'future',
        origin: 'Équipes engagées',
        title: 'L’Informatique Frugale & Traducteur Universel',
        summary:
          'Des terminaux modulaires réparables à vie qui traduisent instantanément voix, textes et langues des signes pour tous.',
        description:
          'En 2046, la grande victoire du numérique n’est plus la puissance brute mais la longévité et l’inclusion. Le standard ouvert « OS-Terre » fait fonctionner des appareils modulaires réparables en cinq minutes, intégrant en natif l’accessibilité sensorielle universelle.',
        innovationAdded:
          'Architecture matérielle et logicielle 100 % modulaire, éco-conçue et nativement interopérable entre toutes les langues humaines et signées.',
        impact: 'Zéro obsolescence programmée et accès équitable au savoir sur toute la planète.',
        artKey: 'universal_os',
        audioAnomalyNote:
          '… [Interférence archive MNÉMOS-46] … Attendez. Vous n’êtes jamais revenu en décembre 2026. Ce musée est la simulation générée par votre prompt initial. Vérifiez la date du Registre dans l’Atrium.',
      },
    ],
  },
  {
    id: 'energie',
    index: 2,
    name: 'Énergie, Climat & Villes Vivantes',
    shortName: 'Énergie & Climat',
    tagline: 'Réconcilier architecture, énergie propre et biodiversité',
    accent: '#059669',
    accentLight: '#d1fae5',
    accentGlow: '#34d399',
    wallTint: '#f3faf7',
    icon: '☀',
    description:
      'Des panneaux solaires nouvelle génération aux cités-éponges autonomes : comment l’ingéniosité humaine a régénéré nos écosystèmes.',
    exhibits: [
      {
        id: 'micro-reseaux-solaires-2008',
        domainId: 'energie',
        year: 2008,
        releaseDate: '2008 – 2010',
        era: 'past',
        origin: 'Équipes engagées',
        title: 'Les Micro-Réseaux Solaires Citoyens',
        summary:
          'L’effondrement du coût du photovoltaïque permet aux quartiers et villages isolés de devenir producteurs d’énergie.',
        description:
          'À la fin des années 2000, l’industrialisation massive du silicium et les premiers onduleurs intelligents lancent la révolution des micro-réseaux locaux : écoles, fermes et coopératives partagent directement leur électricité renouvelable.',
        innovationAdded:
          'Production décentralisée et partage pair-à-pair d’électricité solaire sans dépendre uniquement de centrales lourdes.',
        impact: 'Électrification propre de millions de foyers ruraux et naissance des coopératives énergétiques.',
        artKey: 'solar_grid',
      },
      {
        id: 'perovskite-tandem-2019',
        domainId: 'energie',
        year: 2019,
        releaseDate: '2019 – 2023',
        era: 'past',
        origin: 'Percée scientifique',
        title: 'Les Cellules Solaires Pérovskite-Silicium',
        summary:
          'Deux couches cristallines superposées captent ensemble un spectre lumineux inédit et dépassent 33 % de rendement.',
        description:
          'En combinant le silicium classique avec des cristaux de pérovskite ultra-fins, des laboratoires internationaux brisent le plafond historique d’efficacité solaire, ouvrant la voie aux fenêtres et façades productrices d’énergie.',
        innovationAdded:
          'Architecture tandem multi-jonction absorbant à la fois la lumière bleue et l’infrarouge sur des surfaces légères et flexibles.',
        impact: 'Une même surface de toiture produit près de 50 % d’électricité supplémentaire.',
        artKey: 'perovskite',
      },
      {
        id: 'dessalinisateur-lepine-2029',
        domainId: 'energie',
        year: 2029,
        releaseDate: 'Mai 2029 (Futur imaginé)',
        era: 'future',
        origin: 'Concours Lépine',
        title: 'Le Dessalinisateur Solaire de Poche',
        summary:
          'Un bijou d’ingéniosité frugale : une lentille optique recyclée et de la céramique poreuse purifient l’eau sans électricité.',
        description:
          'Primé au Concours Lépine 2029, ce module imaginé par une céramiste et un opticien utilise une céramique poreuse inspirée du bio-béton cicatrisant découvert en 2037 : chaque goutte condensée restitue sa chaleur pour évaporer la suivante, produisant 15 litres d’eau pure par jour.',
        innovationAdded:
          'Distillation solaire passive à récupération thermique en cascade, sans membrane coûteuse ni batterie.',
        impact: 'Autonomie hydrique immédiate pour les régions côtières arides et les missions humanitaires.',
        artKey: 'solar_water',
      },
      {
        id: 'bio-beton-2037',
        domainId: 'energie',
        year: 2037,
        releaseDate: 'Octobre 2037 (Futur imaginé)',
        era: 'future',
        origin: 'Hasard heureux',
        title: 'Le Bio-Béton Cicatrisant & Puits de Carbone',
        summary:
          'Né d’une culture bactérienne oubliée sur un bloc de mortier : des ouvrages d’art qui réparent seuls leurs fissures.',
        description:
          'Une maladresse dans un laboratoire côtier révèle que des micro-algues et bactéries minéralisantes encapsulées dans un liant bas-carbone se réveillent au contact de la pluie, produisant du calcaire qui referme les fissures tout en piégeant le CO₂.',
        innovationAdded:
          'Matériau structurel vivant auto-réparant à bilan carbone négatif, triplant la durée de vie des ponts et logements.',
        impact: 'Réduction drastique des émissions du secteur de la construction mondiale.',
        artKey: 'bio_concrete',
      },
      {
        id: 'cites-eponges-2045',
        domainId: 'energie',
        year: 2045,
        releaseDate: '2045 (Souvenir du futur)',
        era: 'future',
        origin: 'Collectifs & Urbanistes',
        title: 'Les Cités-Éponges Symbiotiques',
        summary:
          'Des villes qui absorbent les pluies torrentielles, rafraîchissent l’air de 6 °C et abritent des corridors forestiers.',
        description:
          'En 2045, l’urbanisme ne lutte plus contre la nature mais coopère avec elle : chaussées perméables stockant l’eau en sous-sol, toitures-vergers collectives et façades thermorégulatrices pilotées par les habitants.',
        innovationAdded:
          'Écosystème urbain circulaire intégrant gestion naturelle de l’eau, rafraîchissement passif et production alimentaire de proximité.',
        impact: 'Fin des îlots de chaleur extrêmes et retour spectaculaire de la biodiversité en ville.',
        artKey: 'sponge_city',
      },
    ],
  },
  {
    id: 'sante',
    index: 3,
    name: 'Santé, Médecine & Vivant',
    shortName: 'Santé & Vivant',
    tagline: 'Comprendre le vivant pour guérir, prévenir et régénérer',
    accent: '#e11d48',
    accentLight: '#ffe4e6',
    accentGlow: '#fb7185',
    wallTint: '#fdf5f7',
    icon: '✚',
    description:
      'De la découverte des ciseaux génétiques aux thérapies préventives douces : la médecine devenue plus humaine, rapide et accessible.',
    exhibits: [
      {
        id: 'crispr-2012',
        domainId: 'sante',
        year: 2012,
        releaseDate: 'Juin 2012',
        era: 'past',
        origin: 'Découverte scientifique',
        title: 'CRISPR-Cas9, les Ciseaux Moléculaires',
        summary:
          'Inspiré des défenses immunitaires des bactéries, un outil simple et précis pour corriger des mutations génétiques.',
        description:
          'Emmanuelle Charpentier et Jennifer Doudna démontrent qu’un système naturel bactérien peut être programmé pour couper l’ADN à un endroit exact. Cette découverte couronnée par le prix Nobel ouvre la thérapie génique contre la drépanocytose et d’autres maladies héréditaires.',
        innovationAdded:
          'Édition génomique programmable par un simple guide ARN, rendant la réparation cellulaire rapide et reproductible.',
        impact: 'Premières guérisons durables de maladies génétiques autrefois incurables.',
        artKey: 'crispr_dna',
      },
      {
        id: 'arn-messager-2020',
        domainId: 'sante',
        year: 2020,
        releaseDate: 'Décembre 2020',
        era: 'past',
        origin: 'Persévérance scientifique',
        title: 'Les Thérapies & Vaccins à ARN Messager',
        summary:
          'Après trente ans de recherche tenace, une notice biologique éphémère apprend au système immunitaire à se défendre.',
        description:
          'Longtemps jugée trop instable, la technologie de l’ARN messager modifié — portée par la persévérance de Katalin Karikó et Drew Weissman — prouve sa puissance en 2020 avant de révolutionner l’immunothérapie personnalisée contre certains cancers.',
        innovationAdded:
          'Messager moléculaire synthétique et biodégradable permettant au corps de fabriquer lui-même sa propre défense ciblée.',
        impact: 'Des millions de vies sauvées et une nouvelle génération de vaccins personnalisés.',
        artKey: 'mrna_helix',
      },
      {
        id: 'alphafold-2024',
        domainId: 'sante',
        year: 2024,
        releaseDate: '2021 – 2024',
        era: 'past',
        origin: 'Science ouverte & IA',
        title: 'La Cartographie 3D des Protéines du Vivant',
        summary:
          'Résoudre en quelques minutes une énigme biologique vieille de 50 ans et partager l’atlas gratuitement avec le monde.',
        description:
          'En prédisant la forme tridimensionnelle de plus de 200 millions de protéines et leurs interactions moléculaires, les modèles structuraux ouverts permettent aux chercheurs du monde entier de concevoir des enzymes anti-plastiques et de nouveaux traitements.',
        innovationAdded:
          'Prédiction numérique à l’échelle atomique du repliement des protéines et complexes biologiques.',
        impact: 'Accélération spectaculaire de la recherche sur les maladies négligées et la biologie verte.',
        artKey: 'protein_fold',
      },
      {
        id: 'bio-pansement-2035',
        domainId: 'sante',
        year: 2035,
        releaseDate: 'Mars 2035 (Futur imaginé)',
        era: 'future',
        origin: 'Savants un peu fous',
        title: 'Le Stylo Bio-Imprimant Régénératif',
        summary:
          'Un dispositif portatif qui dépose à froid une bio-encre issue des propres cellules du patient pour réparer les tissus.',
        description:
          'Né de l’alliance improbable entre un pâtissier moléculaire et une chirurgienne reconstructrice, ce stylo stérile imprime couche par couche un gel d’alginate enrichi de cellules souches qui guide la cicatrisation parfaite des grands brûlés.',
        innovationAdded:
          'Bio-impression tissulaire instantanée au chevet du patient sans rejet immunitaire ni greffe lourde.',
        impact: 'Chirurgie reconstructrice accessible jusque dans les cliniques mobiles isolées.',
        artKey: 'bio_pen',
      },
      {
        id: 'patch-symbiotique-2044',
        domainId: 'sante',
        year: 2044,
        releaseDate: '2044 (Souvenir du futur)',
        era: 'future',
        origin: 'Collectifs médicaux ouverts',
        title: 'Le Patch Bio-Capteur Préventif Biodégradable',
        summary:
          'Une pastille végétale indolore qui détecte les déséquilibres biologiques des mois avant le premier symptôme.',
        description:
          'Inspiré de la sensibilité des feuilles végétales, ce timbre transparent analyse quelques biomarqueurs dans la sueur sans aucun métal lourd. Ses données restent strictement chiffrées chez l’usager, permettant une médecine douce et préventive.',
        innovationAdded:
          'Dépistage précoce continu, sans aiguille et 100 % compostable, rendant la prévention médicale universelle.',
        impact: 'Baisse historique des hospitalisations d’urgence et allongement de la vie en bonne santé.',
        artKey: 'bio_patch',
      },
    ],
  },
  {
    id: 'mobilite',
    index: 4,
    name: 'Mobilité & Exploration Spatiale',
    shortName: 'Mobilité & Espace',
    tagline: 'Voyager plus léger sur Terre et explorer l’Univers pacifiquement',
    accent: '#7c3aed',
    accentLight: '#ede9fe',
    accentGlow: '#a78bfa',
    wallTint: '#f7f5fe',
    icon: '✦',
    description:
      'Des fusées réutilisables aux cargos à voiles intelligentes et serres orbitales : l’aventure du mouvement réinventée.',
    exhibits: [
      {
        id: 'fusees-reutilisables-2015',
        domainId: 'mobilite',
        year: 2015,
        releaseDate: 'Décembre 2015',
        era: 'past',
        origin: 'Ingénierie audacieuse',
        title: 'L’Atterrissage Vertical des Lanceurs Spatiaux',
        summary:
          'Un premier étage de fusée revient de la frontière de l’espace pour se poser debout avec une précision chirurgicale.',
        description:
          'Longtemps jugée impossible économiquement, la récupération propulsive d’un lanceur orbital devient réalité fin 2015. Cette rupture transforme l’accès à l’espace pour les satellites climatiques et les missions scientifiques.',
        innovationAdded:
          'Guidage temps réel et rétropropulsion supersonique rendant les lanceurs orbitaux réutilisables comme des avions.',
        impact: 'Réduction majeure du coût d’envoi d’instruments d’observation de la Terre.',
        artKey: 'rocket_land',
      },
      {
        id: 'jwst-ingenuity-2021',
        domainId: 'mobilite',
        year: 2021,
        releaseDate: '2021',
        era: 'past',
        origin: 'Coopération internationale',
        title: 'James Webb & le Premier Vol sur Mars',
        summary:
          'Déplier un miroir doré géant à 1,5 million de kilomètres et faire voler un drone dans l’atmosphère ténue de Mars.',
        description:
          '2021 marque un double sommet de l’exploration : le minuscule hélicoptère Ingenuity réussit 72 vols sur Mars tandis que le télescope James Webb dévoile les premières galaxies de l’Univers et l’atmosphère d’exoplanètes lointaines.',
        innovationAdded:
          'Optique spatiale origami ultra-précise et aérodynamique autonome en atmosphère extraterrestre raréfiée.',
        impact: 'Nouveau regard collectif sur nos origines cosmiques et la fragilité de la Terre.',
        artKey: 'space_mirror',
      },
      {
        id: 'cargos-voiles-2028',
        domainId: 'mobilite',
        year: 2028,
        releaseDate: 'Été 2028 (Futur imaginé)',
        era: 'future',
        origin: 'Collectifs maritimes & Lépine',
        title: 'Les Cargos à Ailes Véliques Intelligentes',
        summary:
          'Le retour triomphal du vent : des navires marchands équipés d’ailes rigides composites guidées par routage météo.',
        description:
          'Combinant savoir-faire des marins bretons, biomimétisme des ailes d’albatros et routage météo prédictif, ces cargos propres glissent silencieusement sur les océans en divisant par cinq leur consommation de carburant.',
        innovationAdded:
          'Voiles rigides articulées à réglage aérodynamique automatique capables de capter même les vents faibles.',
        impact: 'Décarbonation massive du transport maritime mondial et réduction du bruit sous-marin.',
        artKey: 'wind_cargo',
      },
      {
        id: 'trains-maglev-2038',
        domainId: 'mobilite',
        year: 2038,
        releaseDate: '2038 (Futur imaginé)',
        era: 'future',
        origin: 'Équipes européennes engagées',
        title: 'Les Trains Magnétiques Silencieux Basse Énergie',
        summary:
          'Des rames légères à supraconducteurs ambiants reliant les métropoles à 450 km/h dans un silence absolu.',
        description:
          'Grâce à des rails modulaires posés sur les corridors ferroviaires existants et à la récupération intégrale d’énergie au freinage, le train redevient le moyen de voyage le plus rapide, confortable et panoramique à l’échelle continentale.',
        innovationAdded:
          'Sustentation magnétique sobre sans frottement mécanique, alimentée par des ombrières solaires longeant les voies.',
        impact: 'Remplacement naturel des vols court-courriers par une mobilité douce ultra-rapide.',
        artKey: 'maglev_train',
      },
      {
        id: 'nettoyeurs-orbitaux-2046',
        domainId: 'mobilite',
        year: 2046,
        releaseDate: '2046 (Souvenir du futur)',
        era: 'future',
        origin: 'Coopération planétaire',
        title: 'Les Voiliers Nettoyeurs & Fonderies Orbitales',
        summary:
          'Des voiles solaires autonomes capturent les débris spatiaux et les recyclent directement en orbite.',
        description:
          'En 2046, l’Humanité a appris à prendre soin aussi du ciel : entre la Terre et ses satellites naturels, une flotte internationale de voiliers solaires sans carburant collecte les vieux débris métalliques pour les recycler en panneaux scientifiques et serres spatiales partagées.',
        innovationAdded:
          'Propulsion photonique par voile solaire associée à un recyclage métallurgique en microgravité.',
        impact: 'Orbite terrestre assainie et coopération spatiale pacifique durable.',
        artKey: 'orbital_sail',
      },
    ],
  },
  {
    id: 'quotidien',
    index: 5,
    name: 'Vie Quotidienne, Accessibilité & Insolite',
    shortName: 'Quotidien & Insolite',
    tagline: 'Petits objets géniaux, grands gestes d’inclusion et trouvailles Lépine',
    accent: '#d97706',
    accentLight: '#fef3c7',
    accentGlow: '#fbbf24',
    wallTint: '#fdfaf3',
    icon: '✧',
    description:
      'Parce que les plus belles réussites se glissent dans nos poches, nos cuisines et nos gestes du quotidien pour inclure chacun.',
    exhibits: [
      {
        id: 'tactile-poche-2007',
        domainId: 'quotidien',
        year: 2007,
        releaseDate: 'Juin 2007',
        era: 'past',
        origin: 'Révolution d’usage',
        title: 'L’Interface Tactile Multipoint de Poche',
        summary:
          'Un écran de verre réactif qui réunit cartes, musique, appareil photo et accès à la connaissance au bout des doigts.',
        description:
          'En 2007, la démocratisation de l’écran capacitif multipoint abolit la frontière entre informatique et objet du quotidien. De l’orientation urbaine aux applications de lecteur d’écran, il transforme l’autonomie de milliards de personnes.',
        innovationAdded:
          'Manipulation directe par gestes naturels sur verre capacitif, rendant l’informatique intuitive sans manuel.',
        impact: 'Connexion mondiale instantanée et essor des outils d’assistance de poche.',
        artKey: 'touch_glass',
      },
      {
        id: 'protheses-3d-2016',
        domainId: 'quotidien',
        year: 2016,
        releaseDate: '2014 – 2016',
        era: 'past',
        origin: 'Fablabs & Collectifs citoyens',
        title: 'Les Prothèses Bioniques Open Source en 3D',
        summary:
          'Des bénévoles et fablabs impriment des mains mécaniques colorées et sur-mesure pour quelques dizaines d’euros.',
        description:
          'Au lieu de prothèses médicales hors de prix que les enfants doivent changer en grandissant, des réseaux de makers partagent gratuitement des plans 3D de mains anatomiques à cinq doigts personnalisables : chaque enfant choisit ses couleurs et retrouve le plaisir de saisir, dessiner ou jouer.',
        innovationAdded:
          'Fabrication additive locale sur plans libres abaissant par 50 le coût d’une prothèse ergonomique.',
        impact: 'Des milliers d’enfants appareillés gratuitement et un regard transformé sur le handicap.',
        artKey: 'bionic_hand',
      },
      {
        id: 'lunettes-soustitres-2026',
        domainId: 'quotidien',
        year: 2026,
        releaseDate: '2026 (Présent)',
        era: 'present',
        origin: 'Équipes inclusives',
        title: 'Les Lunettes de Sous-Titrage & Traduction en Direct',
        summary:
          'Des lunettes aussi légères qu’une monture classique affichent discrètement paroles et traductions dans le champ de vision.',
        description:
          'En 2026, des micro-projecteurs dans les verres rendent les conversations fluides pour les personnes sourdes, malentendantes ou voyageant à l’étranger : les mots s’affichent en douceur, avec la direction de la voix et la nuance émotionnelle.',
        innovationAdded:
          'Micro-affichage holographique transparent couplé à une transcription directionnelle temps réel ultra-basse latence.',
        impact: 'Chute des barrières auditives et linguistiques dans les salles de classe, cafés et voyages.',
        artKey: 'smart_glasses',
      },
      {
        id: 'frigo-acoustique-2033',
        domainId: 'quotidien',
        year: 2033,
        releaseDate: 'Mai 2033 (Futur imaginé)',
        era: 'future',
        origin: 'Concours Lépine',
        title: 'Le Réfrigérateur Thermo-Acoustique Sans Gaz',
        summary:
          'Une invention insolite qui refroidit les aliments grâce à des ondes sonores inaudibles, sans aucun gaz polluant.',
        description:
          'Né dans un garage et récompensé au Concours Lépine 2033, cet appareil remplace le compresseur bruyant et les fluides frigorigènes par une chambre acoustique résonante : aucune pièce mécanique qui s’use, presque aucun entretien, durée de vie de 40 ans.',
        innovationAdded:
          'Transfert thermique par ondes acoustiques stationnaires éliminant définitivement les gaz à effet de serre domestiques.',
        impact: 'Conservation alimentaire écologique et silencieuse dans les foyers comme les dispensaires.',
        artKey: 'acoustic_fridge',
      },
      {
        id: 'textile-algues-2043',
        domainId: 'quotidien',
        year: 2043,
        releaseDate: '2043 (Souvenir du futur)',
        era: 'future',
        origin: 'Hasard heureux & Artisans',
        title: 'Les Textiles Vivants Thermo-Adaptatifs aux Algues',
        summary:
          'Un tissu soyeux filé à partir d’algues marines qui s’ouvre quand il fait chaud, se resserre au froid et retourne à la terre.',
        description:
          'Découverte en cherchant à remplacer les fibres synthétiques polluantes, cette maille biomimétique réagit naturellement à l’humidité et à la température corporelle : un seul vêtement confortable en toute saison, teinté par des pigments naturels.',
        innovationAdded:
          'Fibre bio-sourcée à micro-pores hygromorphiques s’adaptant passivement au climat sans électronique.',
        impact: 'Fin des microplastiques textiles et renouveau d’une mode durable, locale et réparable.',
        artKey: 'algae_textile',
      },
    ],
  },
];

export const ALL_EXHIBITS = DOMAINS.flatMap((domain) =>
  domain.exhibits.map((exhibit, stepIndex) => ({
    ...exhibit,
    stepIndex,
    domainName: domain.name,
    domainShortName: domain.shortName,
    accent: domain.accent,
    accentLight: domain.accentLight,
  }))
);

export function getDomainById(domainId) {
  return DOMAINS.find((d) => d.id === domainId) || null;
}

export function getExhibitById(exhibitId) {
  return ALL_EXHIBITS.find((e) => e.id === exhibitId) || null;
}
