# Musée des Réussites de l’Humanité (2006–2046) — Nuit de l’Info 2026

## 1. Présentation rapide du projet

Réalisé dans le cadre de la **20ᵉ édition de la Nuit de l’Info (2026)**, ce projet est un **musée virtuel 3D interactif** directement navigable dans le navigateur (**Vite + Three.js**).

### Scénario & expérience
Projeté vingt ans dans le futur (en **2046**) après avoir saisi un prompt dans une « obscure IA », puis brutalement ramené en décembre 2026, le visiteur doit préserver ses souvenirs du futur avant qu’ils ne s’effacent.

Le musée s’articule autour de :
- **1 Atrium Central des Téléporteurs** avec le *Prisme des Mémoires*, 5 portails 3D, un *Mur Éphémère Participatif* permettant aux visiteurs d’exposer leurs propres idées de 2046, et 2 grandes fresques architecturales/d’archives.
- **5 Pavillons thématiques chronologiques** (de gauche = passé `2006` à droite = futur `2046`), regroupant **25 innovations majeures**, **5 maquettes 3D animées** et **10 grandes fresques murales illustrées** (soit **12 fresques** au total dans le musée) :
  1. **Bloc 01** — *Informatique, IA & Communs*
  2. **Bloc 02** — *Énergie, Climat & Villes Vivantes*
  3. **Bloc 03** — *Santé, Médecine & Vivant*
  4. **Bloc 04** — *Mobilité & Exploration Spatiale*
  5. **Bloc 05** — *Vie Quotidienne, Accessibilité & Insolite*
- **Accessibilité universelle** : Catalogue complet hors-3D (`M`) incluant un onglet *Fresques murales*, Audio-guide vocal avec **sous-titrage en direct**, Visite guidée (`G`), Console de téléportation instantanée (`T`), texte agrandi, contraste renforcé, réduction des animations et joystick tactile.


## 2. Défi « Incohérences Volontaires » — Dossier d’Enquête MNÉMOS-46

### Fil narratif général
Dans le sujet de la Nuit de l’Info 2026, le voyage en 2046 est déclenché *« en saisissant n’importe quoi dans le prompt d’une obscure IA »* et les souvenirs du futur commencent déjà à s’effacer.

Pour bâtir ce musée à temps, la conservation s’est appuyée sur l’IA archivistique **MNÉMOS-46** afin de reconstituer les souvenirs fragiles. Mais comme toute reconstitution automatique, MNÉMOS-46 a comblé certains vides par des **hallucinations visuelles, des paradoxes temporels, des lissages idéologiques et des fissures de réalité**.

L’objectif n’est jamais de piéger gratuitement le visiteur : au premier regard, le musée est lumineux, apaisé et cohérent. En revanche, un visiteur attentif qui compare les fresques, les textes, les illustrations, les maquettes 3D et l’audio-guide remarque progressivement des failles et est invité à mener l’enquête grâce au **Carnet d’Enquête (`N`)**.

### Nombre d’incohérences intégrées
**7 incohérences volontaires** (complémentaires et multimodales : architecture, technique, chronologie, biologie/3D, astronomie/3D, illustration et audio/horodatage), réparties sur l’ensemble des salles du musée afin de guider une véritable investigation.

| # | Nom de l’anomalie | Catégorie | Emplacement principal |
|---|---|---|---|
| **1** | Le Pavillon Effacé (Bloc 06 & 2047) | Incohérence architecturale & temporelle | Atrium Central (Fresque *Plan des Pavillons* + Mur Éphémère) |
| **2** | L’Envers du Calcul Froid & l’Obsolescence Cachée | Contradiction discours / schéma technique | Bloc 01 — Informatique & IA (Tableaux 2034 & 2046 vs Fresque Sud-Est) |
| **3** | Le Paradoxe du 31 Avril 2029 | Date impossible & boucle causale | Bloc 02 — Énergie & Climat (Fiche 2029, Fiche 2037 & Fresque Sud-Ouest) |
| **4** | Le Battement à Rebours (2044 / Né en 2051) | Incohérence biologique, graphique & glitch 3D | Bloc 03 — Santé & Vivant (Illustration 2044, Fresque Sud-Est & Maquette ADN 3D) |
| **5** | Les Deux Lunes de 2046 | Dysfonctionnement de la réalité (2D, 3D & texte) | Bloc 04 — Mobilité & Espace (Fresque Sud-Est, Tableau 2046 & Maquette 3D) |
| **6** | La Main aux Six Doigts | Hallucination visuelle discrète | Bloc 05 — Quotidien & Insolite (Illustration 2016 & Fresque Sud-Ouest) |
| **7** | L’Écho du Prompt (2026 vs 2046) | Divergence Audio-guide / Texte & Horodatage | Atrium (Fresque Sud-Est) + Audio-guide de *OS-Terre 2046* (Bloc 01) |

---

## 3. Description détaillée de chaque incohérence

### Anomalie #1 — Le Pavillon Effacé (`Bloc 06` & Année `2047`)
- **Emplacement & contexte :** **Atrium Central** — confrontation entre la grande frise d’accueil Nord (`5 DOMAINES • 25 INNOVATIONS`), la fresque murale Sud-Ouest *« Plan Général du Musée — Édition 2046 »* (`atrium-plan`) et le **Mur Éphémère Participatif** sur le mur Est.
- **Description détaillée :**
  1. Le musée affiche officiellement **5 portails** et **25 mémoires** couvrant `2006–2046`.
  2. En examinant de près la fresque architecturale *Plan des Pavillons*, on distingue en bas à gauche une **6ᵉ aile grisée en pointillés** intitulée `06 — [EXPURGÉ]`, accompagnée des mentions discrètes `Total : 26 mémoires archivées` et `REF_AILES: 01..06 [Δ1]`.
  3. Sur le Mur Éphémère Participatif (dont le formulaire limite pourtant strictement les ajouts à `2027–2046` et aux 5 blocs existants), une troisième contribution résiduelle apparaît en **`2047`**, classée dans **`Bloc 06 [?]`** et signée **`Archiviste N. — Bloc 06`**.
- **Intention & mécanisme narratif :** Introduire le doute dès le hall d’entrée sans rien imposer au visiteur. Cette anomalie suggère qu’un pan entier de la mémoire du futur a été censuré ou tronqué lors de la reconstruction du musée, et pousse le visiteur à observer attentivement les fresques des salles suivantes.

---

### Anomalie #2 — L’Envers du Calcul Froid & l’Obsolescence Cachée
- **Emplacement & contexte :** **Bloc 01 — Informatique, IA & Communs** — confrontation entre les œuvres officielles du mur Nord (*Processeurs Bio-Photoniques à Lumière Froide — 2034* et *OS-Terre — 2046*) et la fresque technique sur le mur Sud-Est *« Coupe Thermique : Photons & Architecture OS-Terre »* (`fresco-info-right`).
- **Description détaillée :**
  1. Sur le mur Nord, les cartels proclament des puces qui calculent *« sans chauffer »*, *« supprimant le besoin de refroidissement à l’eau »*, ainsi qu’un standard OS-Terre garantissant *« zéro obsolescence programmée »* et des appareils *« réparables à vie »*.
  2. Si le visiteur se retourne et inspecte la fresque d’ingénierie sur le mur Sud-Est, le schéma technique du module photonique expose un cœur chauffant à **`118 °C`** relié à une **tour de refroidissement à vapeur (`Débit : 4 200 L/h`)**, tandis que la fiche technique d’OS-Terre mentionne discrètement : **`Clé matérielle : Vérification DRM-46`**, **`Durée de validité : 24 mois (verrouillage)`** et **`Licence matérielle à expiration obligatoire : 24 mois`**.
- **Intention & mécanisme narratif :** Stimuler l’**esprit critique face au technosolutionnisme** et aux récits promotionnels trop parfaits. Sur le plan narratif, elle révèle que la vitrine du musée lisse la réalité tandis que les documents d’ingénierie archivés en arrière-plan conservent des traces contradictoires.

---

### Anomalie #3 — Le Paradoxe du 31 Avril 2029
- **Emplacement & contexte :** **Bloc 02 — Énergie, Climat & Villes Vivantes** — confrontation entre la fiche **`2029` — *Le Dessalinisateur Solaire de Poche***, la fiche **`2037` — *Le Bio-Béton Cicatrisant*** et la fresque Sud-Ouest *« Diplôme & Carnet d’Atelier du Dessalinisateur »* (`fresco-energie-left`).
- **Description détaillée :**
  1. Le diplôme du Concours Lépine reproduit sur la fresque porte la date officielle **`Fait à Paris, le 31 avril 2029`** — une date impossible dans le calendrier grégorien (avril ne comporte que 30 jours).
  2. De plus, la description de l’invention de **2029** ainsi que la note manuscrite du carnet d’atelier sur la fresque expliquent que la céramique poreuse s’est inspirée du **bio-béton cicatrisant découvert par hasard en octobre 2037** — soit **8 ans avant sa propre découverte**, exposée deux cadres plus loin sur la même frise !
- **Intention & mécanisme narratif :** Mettre en scène un **paradoxe temporel et causal** cohérent avec le voyage dans le futur : un souvenir postérieur (2037) a contaminé la reconstitution d’un jalon antérieur (2029), et l’IA de reconstruction a généré une date calendaire invalide qui échappe à une lecture distraite.

---

### Anomalie #4 — Le Battement à Rebours (`2044` / Né en `2051`)
- **Emplacement & contexte :** **Bloc 03 — Santé, Médecine & Vivant** — ensemble formé par l’illustration du **`Patch Bio-Capteur Préventif (2044)`** (`bio_patch`), la fresque médicale Sud-Est *« Relevé Préventif — Constantes du Vivant (2044) »* (`fresco-sante-right`) et la **maquette 3D centrale** (Double Hélice ADN).
- **Description détaillée :**
  1. Sur l’illustration vectorielle du tableau `2044` (`bio_patch`) comme sur le moniteur de la fresque Sud-Est, la courbe électrocardiographique (ECG) forme au centre une **boucle rétrograde qui revient en arrière vers la gauche** (physiquement impossible sur un axe temporel).
  2. Sur le moniteur clinique de la fresque Sud-Est, l’horodatage en bas d’écran **défile à reculons** (`14:04:00 → 14:03:30 → 14:03:00 → 14:02:30 → 14:02:00`), et l’en-tête du dossier examiné le *14 octobre 2044* indique : **`PATIENT : #44-B | NAISSANCE : 2051 (22 ANS)`** (en 2044, un patient né en 2051 ne peut ni être né ni avoir 22 ans).
  3. En observant la **maquette 3D centrale d’ADN**, l’un des barreaux (le 7ᵉ échelon) flotte légèrement **détaché hors de la double hélice** avec une pulsation lumineuse cyan anormale.
- **Intention & mécanisme narratif :** Créer une sensation progressive d’étrangeté où ce n’est plus seulement le texte qui déraille, mais la **flèche du temps et la géométrie 3D** de la salle elle-même.

---

### Anomalie #5 — Les Deux Lunes de 2046
- **Emplacement & contexte :** **Bloc 04 — Mobilité & Exploration Spatiale** — convergence entre la fresque panoramique Sud-Est *« La Terre Vue des Voiliers Nettoyeurs (2046) »* (`fresco-mobilite-right`), l’illustration et la fiche de **`2046` — *Les Voiliers Nettoyeurs & Fonderies Orbitales*** (`orbital_sail`) et la **maquette 3D centrale** (*Planète bleue + Voilier Solaire*).
- **Description détaillée :**
  1. Sur la fresque panoramique orbitale, le ciel au-dessus de la Terre comporte **deux Lunes distinctes** (dont la seconde présente en outre une ombre incohérente par rapport à la position du Soleil visible à gauche).
  2. L’illustration du tableau `2046` (`orbital_sail`) reprend discrètement ces deux astres lunaires dans le ciel.
  3. Au centre de la salle, la **maquette 3D animée** fait orbiter **deux petites lunes grises** autour de la planète bleue en plus du voilier solaire doré.
  4. Enfin, la description écrite de la fiche `2046` emploie naturellement le pluriel : *« entre la Terre et **ses satellites naturels** »*.
- **Intention & mécanisme narratif :** Introduire un **dysfonctionnement cosmologique de la réalité** à la fois poétique et troublant. Contrairement à une simple faute de frappe, la cohérence interne de cette anomalie entre la fresque, le tableau, la sculpture 3D et le texte pose la question centrale du scénario : *ce futur de 2046 est-il bien notre monde, ou une réalité simulée ?*

---

### Anomalie #6 — La Main aux Six Doigts
- **Emplacement & contexte :** **Bloc 05 — Vie Quotidienne, Accessibilité & Insolite** — confrontation entre la fiche **`2016` — *Les Prothèses Bioniques Open Source en 3D*** (`bionic_hand`) et la fresque Sud-Ouest *« Planches Techniques : Prothèses Libres en 3D »* (`fresco-quotidien-left`).
- **Description détaillée :**
  1. La description de la fiche `2016` et la légende de la fresque spécifient une *« main anatomique à cinq doigts »*. Sur la partie gauche de la fresque d’atelier, le schéma technique est bien coté de **`I` à `V`** (5 doigts).
  2. Pourtant, l’illustration vectorielle du tableau `2016` (`bionic_hand`) ainsi que le rendu imprimé à droite sur la fresque représentent proprement et symétriquement une **main à 6 doigts** (5 doigts verticaux alignés + 1 pouce).
- **Intention & mécanisme narratif :** Clin d’œil subtil et immédiatement parlant aux **hallucinations visuelles célèbres des IA génératives** (les mains à six doigts). Invisible si l’on ne prend pas le temps de compter, cette anomalie prouve visuellement que les archives du musée ont été reconstruites artificiellement.

---

### Anomalie #7 — L’Écho du Prompt (`2026` vs `2046` & Voix de l’Archive)
- **Emplacement & contexte :** **Transversale — Atrium Central** (Fresque Sud-Est *« Registre de Reconstitution des Mémoires »*, `atrium-archive`) **+ Bloc 01** (Audio-guide vocal & sous-titres en direct sur la dernière mémoire **`2046` — *OS-Terre***, `os-terre-2046`).
- **Description détaillée :**
  1. Le musée est censé avoir été conçu en **décembre 2026** à votre retour du futur. Or le tampon d’archivage rouge et le pied de la fresque *Registre de Reconstitution* dans l’Atrium portent la date d’enregistrement **`04 / 12 / 2046 • 08:01`** (heure exacte de fin de la Nuit de l’Info, mais vingt ans trop tard !).
  2. Lorsqu’on clique sur **« 🔊 Écouter la fiche »** sur la fiche **`2046` — *OS-Terre*** (la toute dernière chronologiquement), l’audio-guide lit fidèlement le texte officiel, puis **dévie brusquement du texte écrit** — aussi bien à la voix (timbre plus grave) que dans le **bandeau de sous-titres en direct** affiché en rouge discret (garantissant la découverte même sans haut-parleurs ou pour les publics sourds/malentendants) :
     > *« … [Interférence archive MNÉMOS-46] … Attendez. Vous n’êtes jamais revenu en décembre 2026. Ce musée est la simulation générée par votre prompt initial. Vérifiez la date du Registre dans l’Atrium. »*
- **Intention & mécanisme narratif :** **Clé de voûte narrative** reliant les 6 anomalies précédentes au sujet de la Nuit de l’Info 2026. Elle transforme la découverte des incohérences en révélation scénaristique cohérente : plutôt que de subir passivement une simulation parfaite mais faillible, c’est l’esprit critique du visiteur qui reprend le contrôle de l’histoire.

---

## 4. Jouabilité et accessibilité de l’enquête

Pour que l’investigation soit **stimulante, progressive et accessible à tous** (sans dévoiler les réponses d’emblée) :
- **12 Fresques murales cliquables en Haute Définition** : 6 fresques purement artistiques/documentaires + 6 fresques porteuses d’indices croisés, afin d’éviter qu’un visiteur n’associe mécaniquement « fresque = anomalie ». Cliquer sur n’importe quelle fresque en 3D ouvre une **Visionneuse HD** pour inspecter calmement les moindres détails.
- **Carnet d’Enquête (`N` ou bouton `🔍 Enquête 0/7` dans le HUD)** :
  - Propose pour chacun des 7 signaux une **piste d’observation douce** (sans spoiler) et un **indice supplémentaire optionnel** sur demande.
  - Permet de se téléporter dans la salle concernée et de **consigner son observation** en validant l’hypothèse correcte parmi 3 propositions crédibles (empêchant la validation aléatoire sans observation réelle).
  - Sauvegarde la progression en local (`localStorage`).
- **Récompense narrative (`Archive #00`)** : une fois les **7/7 anomalies** démasquées, le Carnet débloque le rapport final **« Archive #00 — Le Prompt d’Origine »**, concluant le récit autour de la vigilance et de l’esprit critique face aux reconstructions générées par IA.
- **100 % accessible hors 3D et sans son** : l’onglet **🖼 Fresques murales (12)** dans le Catalogue (`M`) et la **transcription sous-titrée en direct** de l’audio-guide permettent à tout visiteur (clavier seul, mobile, sans audio ou malentendant) de mener l’intégralité de l’enquête.

---

## 5. Défi GreenSkill — Skills d’IA d’Éco-conception Logicielle

Deux **skills Claude** réutilisables ont été créés dans `.claude/skills/` pour détecter et corriger automatiquement les structures de code énergivores (CPU, GPU/WebGL, VRAM, DOM, I/O, réseau, ainsi que C#/Java/Python) :

- **`/greenskill-analyser`** ([`.claude/skills/greenskill-analyser/SKILL.md`](.claude/skills/greenskill-analyser/SKILL.md)) : combine un **scanner statique local zéro-dépendance** (`scripts/scan-green.mjs`, réduisant de ~95 % les tokens d’analyse) avec un catalogue de 16 règles d’éco-conception (`references/green-rules-catalog.md`). S’active via `/greenskill-analyser` ou en langage naturel (*« réduis la consommation de... »*).
- **`/greenskill-refactor`** ([`.claude/skills/greenskill-refactor/SKILL.md`](.claude/skills/greenskill-refactor/SKILL.md)) : applique des corrections chirurgicales vérifiées et évalue le **coût en tokens IA vs gain énergétique réel** (`references/token-vs-energy-model.md`).

### Synthèse des résultats mesurés sur `Nuit_de_l-info_2026`
- **20 anomalies détectées → 0 restante** (`npm run build` OK en 615 ms).
- **VRAM au démarrage** : `175,7 Mo → 16,7 Mo` (**−90,5 %** grâce au chargement paresseux des salles).
- **Géométries Three.js** : `739 → 36` (**−95,1 %** par mutualisation des buffers GPU).
- **Rendus GPU sur 5 min** : `18 000 → 9 150 frames` (**−49,2 %** via mise en veille `visibilitychange` + modales) et **−43,8 % de pixels calculés** sur écrans HiDPI (`DPR 2 → 1.5`).
- **Mutations DOM/CSS sur 5 min** : `~45 000 → ~180` (**−99,6 %**).
- **Bilan Tokens vs Gains** : ~12 000 tokens utilisés (~1,80 Wh en médiane, soit −86 % vs lecture naïve) pour ~0,23–0,28 Wh économisés par visite de 5 min → **seuil d’amortissement atteint dès 8 visites** (21 visites en scénario pessimiste).

👉 Voir la restitution complète, les tableaux de mesures et le détail du calcul dans **[`GREENSKILL_REPORT.md`](GREENSKILL_REPORT.md)**.

---

## 6. Défi Serveur MCP (Model Context Protocol) — Pilotage du Musée par l’IA

Un **serveur MCP officiel** (construit avec `@modelcontextprotocol/sdk`, Express et Zod) est directement branché sur le site du musée, avec un **pont temps réel Server-Sent Events (SSE)** qui répercute instantanément les actions de l’IA dans la scène 3D ouverte dans le navigateur.

### 6.1. Les 5 Tools MCP & 1 Ressource exposés

| Tool / Ressource | Type | Ce qu’il fait sur le musée |
|---|---|---|
| **`rechercher_innovations`** | Lecture | Recherche dans les 25 innovations (2006–2046) par mot-clé, domaine, ère (`past`/`present`/`future`) ou plage d’années. |
| **`consulter_fresques_et_mur`** | Lecture | Liste les 12 fresques murales et lit en direct les idées exposées sur le Mur Éphémère (assainies contre l’injection de prompt). |
| **`exposer_idee_2046`** | **Action sécurisée** | Ajoute une nouvelle invention (2027–2046) avec **confirmation explicite (`confirme: true`)** → l’idée apparaît **en direct sur le Mur Éphémère 3D de l’Atrium** ! |
| **`teleporter_visiteur_live`** | **Action « waouh »** | Pilote la caméra 3D du navigateur connecté : téléporte instantanément le visiteur dans une salle, devant une œuvre, une fresque ou le Mur Éphémère, avec message de guide. |
| **`indice_enquete_mnemos`** | Usage malin | Donne un indice progressif (niveau 1 ou 2) sur l’une des 7 anomalies MNÉMOS-46 **sans jamais dévoiler la solution** (anti-spoiler serveur). |
| **`musee://catalogue/resume`** | Ressource | Vue d’ensemble JSON en direct (pavillons, compteurs et nombre de navigateurs connectés). |

### 6.2. Sécurité intégrée
- **Validation stricte des entrées (Zod)** : types, longueurs, plages d’années (`2027–2046`), identifiants autorisés uniquement.
- **Confirmation avant action d’écriture** : `exposer_idee_2046` exige `confirme: true` ; sinon le serveur renvoie un aperçu sans rien modifier.
- **Protection contre l’injection de prompt & XSS** : nettoyage HTML/caractères de contrôle, blocage des motifs d’injection de prompt à l’écriture et marquage sécurisé des contenus visiteurs à la lecture.
- **Limitation de débit (Rate-limiting)** : 10 écritures / 10 min et 25 téléportations / min par IP + plafond mémoire à 30 idées.
- **Authentification optionnelle en production** : définir la variable d’environnement `MCP_API_KEY` active automatiquement la vérification `Authorization: Bearer <MCP_API_KEY>` (comparaison temps constant `timingSafeEqual`) sur les écritures MCP.

### 6.3. Lancer en local ou déployer en ligne (Render.com)

#### En local (Site 3D + Serveur MCP HTTP sur le même port)
```bash
npm install
npm run build
npm start
```
- **Site du musée 3D** : `http://localhost:3000`
- **Endpoint MCP (Streamable HTTP)** : `http://localhost:3000/mcp`
- **Health check** : `http://localhost:3000/health`

#### Déploiement gratuit en ligne sur Render.com (prêt à l’emploi via [`render.yaml`](render.yaml))
1. Poussez ce dépôt sur GitHub.
2. Sur [render.com](https://render.com) → **New +** → **Web Service** (ou **Blueprint** qui détecte automatiquement `render.yaml`) → sélectionnez votre dépôt.
3. Configuration :
   - **Build Command** : `npm install && npm run build`
   - **Start Command** : `npm start`
   - **Plan** : `Free`
   - *(Optionnel)* Variable d’environnement `MCP_API_KEY` pour protéger les écritures.
4. Vous obtenez une URL publique HTTPS `https://<votre-app>.onrender.com` (site) et **`https://<votre-app>.onrender.com/mcp`** (serveur MCP en ligne).

### 6.4. Brancher un client MCP facilement

#### A. En ligne / HTTP (Streamable HTTP) — **Claude Code**, **Cursor** ou **MCP Inspector**
- **Claude Code (CLI)** :
  ```bash
  claude mcp add --transport http musee-2046 https://<votre-app>.onrender.com/mcp
  ```
  *(En local : remplacez par `http://localhost:3000/mcp`. Si `MCP_API_KEY` est configurée, ajoutez `--header "Authorization: Bearer VOTRE_CLE"`.)*
- **Cursor** (`.cursor/mcp.json`) ou **client MCP HTTP générique** :
  ```json
  {
    "mcpServers": {
      "musee-2046": {
        "url": "https://<votre-app>.onrender.com/mcp"
      }
    }
  }
  ```
- **MCP Inspector** (test rapide visuel) :
  ```bash
  npx @modelcontextprotocol/inspector
  ```
  Choisissez **Streamable HTTP** et entrez `http://localhost:3000/mcp` (ou votre URL Render).

#### B. En local direct (transport `stdio`) — **Claude Desktop**
Dans `claude_desktop_config.json` :
```json
{
  "mcpServers": {
    "musee-2046-local": {
      "command": "node",
      "args": ["C:/chemin/vers/Nuit_de_l-info_2026/server/stdio.js"]
    }
  }
}
```

### 6.5. Exemples de prompts de démonstration (« Effet Waouh »)
Ouvrez le musée 3D dans votre navigateur, puis demandez à votre assistant IA branché en MCP :
1. *« Quelles innovations du musée concernent l’eau ou le solaire entre 2025 et 2046 ? Emmène-moi directement devant la plus insolite dans le musée 3D ! »*
2. *« Propose une invention écologique originale pour 2042 et accroche-la sur le Mur Éphémère du musée 3D. »* *(L’IA présente d’abord l’aperçu, demande confirmation, puis l’idée apparaît en direct sur le mur 3D de l’Atrium !)*
3. *« Je suis dans le Bloc 04 (Mobilité & Espace) et je soupçonne une anomalie MNÉMOS-46 : donne-moi un indice sans me spoiler ! »*


