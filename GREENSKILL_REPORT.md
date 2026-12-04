# Restitution — Défi GreenSkill (Skills d’IA pour l’Éco-conception Logicielle)

Ce document présente les **skills d’IA au format Claude** conçus dans le cadre de la Nuit de l’Info 2026 pour détecter et corriger les surconsommations de ressources dans le code, leur application réelle sur notre projet open source **`Nuit_de_l-info_2026`** (ainsi qu’un cas polyglotte C#), et l’**évaluation chiffrée du coût en tokens IA face aux gains énergétiques et matériels obtenus**.

---

## 1. Architecture des Skills Claude livrés

Les compétences sont stockées sous forme de fichiers persistants dans `.claude/skills/`, directement exploitables par Claude Code (activation automatique en langage naturel ou par commande explicite) :

```text
.claude/skills/
├── greenskill-analyser/
│   ├── SKILL.md                         # Commande /greenskill-analyser + déclencheurs naturels
│   ├── references/
│   │   └── green-rules-catalog.md       # 16 règles d'éco-conception (GPU/3D, DOM, CPU, Mémoire, I/O, Polyglotte)
│   ├── scripts/
│   │   └── scan-green.mjs               # Scanner statique local zéro-dépendance (-85 à -95 % de tokens LLM)
│   └── examples/
│       └── polyglot-smells.cs           # Démonstration C# (StringBuilder en boucle + HttpClient N+1)
└── greenskill-refactor/
    ├── SKILL.md                         # Commande /greenskill-refactor + procédure de refactoring chirurgical
    ├── references/
    │   └── token-vs-energy-model.md     # Modèle transparent de conversion Tokens -> Wh & seuil de rentabilité
    └── scripts/
        └── measure-museum-green.mjs     # Benchmark reproductible avant/après sur le musée 3D
```

### Comment invoquer les skills dans Claude
- **Commande explicite** :
  - `/greenskill-analyser src` — lance le pré-scan statique local puis l’audit ciblé.
  - `/greenskill-refactor src` — applique les optimisations chirurgicales, vérifie la compilation et calcule le bilan énergétique.
- **Activation automatique en langage naturel** :
  - *« réduis la consommation de `src/main.js` »*
  - *« optimise l’impact écologique de ce module »*
  - *« détecte les fuites mémoire ou surconsommations GPU dans le projet »*

### Conception « Frugal-First » du skill lui-même
Un paradoxe classique de l’IA pour le Green IT est de consommer énormément de tokens (donc d’énergie en datacenter) pour lire un dépôt entier. Nos skills résolvent ce paradoxe par une **architecture hybride** :
1. **`scan-green.mjs`** s’exécute localement en ~30 ms (Node.js pur, zéro dépendance) pour localiser précisément les lignes suspectes (`GS-*`).
2. Le LLM ne charge ensuite que les extraits pertinents (±20 lignes) et produit uniquement des **diffs chirurgicaux** au lieu de réécrire les fichiers complets.

---

## 2. Cas d’application #1 — Projet Open Source `Nuit_de_l-info_2026` (Sujet national)

### 2.1. Anomalies détectées AVANT optimisation (`scan-green.mjs`)

Exécution de `node .claude/skills/greenskill-analyser/scripts/scan-green.mjs src index.html` sur la version initiale du musée 3D (`9 fichiers`, `6 657 lignes`) :

- **20 anomalies réelles détectées** : **1 CRITIQUE**, **9 ÉLEVÉES**, **6 MOYENNES**, **4 FAIBLES**.
- **Économie immédiate de tokens à l’analyse** : **~3 650 tokens** estimés grâce au pré-scan local, contre **~71 032 tokens** pour une lecture complète naïve (**−95 %**).

| Règle | Sévérité | Fichier(s) | Problème détecté | Correction appliquée par `/greenskill-refactor` |
|---|---|---|---|---|
| **GS-3D-01** | CRITIQUE | `src/main.js` | Boucle `requestAnimationFrame` active à 60 FPS en continu, même onglet masqué ou modale opaque ouverte | Écoute de `visibilitychange` (arrêt complet du RAF quand `document.hidden`) + suspension du rendu 3D lorsque l’écran d’accueil ou une modale couvre la scène (`isSceneCovered()` + `requestRender()`). |
| **GS-3D-02** | ÉLEVÉE (×7) | `src/scene/museumBuilder.js` | **739 géométries Three.js** recréées individuellement dans les fabriques (`createBench`, `createPlanter`, `createTeleporterPortal`, `createWallFresco`) et boucles des 5 blocs / 25 œuvres | Registre mutualisé `sharedGeometries` + matériaux partagés (`soil`, `trunk`, `ceilingWhite`, `hitboxInvisible`) ramenant le total à **36 buffers GPU partagés (−95,1 %)**. |
| **GS-3D-03** | ÉLEVÉE | `src/scene/museumBuilder.js`, `src/scene/textures.js` | Construction synchrone des **6 salles** + **6 canvas de sol** au démarrage (`175,7 Mo` VRAM alloués avant même de quitter l’écran d’accueil) | Construction paresseuse par salle (`roomBuilders` + `ensureRoomBuilt`) ne bâtissant que l’Atrium au démarrage (**16,7 Mo VRAM, −90,5 %**) + partage d’un canvas de sol unique (`BASE_FLOOR_CANVAS`). |
| **GS-DOM-01** | ÉLEVÉE | `src/main.js` | `querySelectorAll('.hud-tl-chip')` exécuté à 60 FPS pendant la marche | Cache mémoire `hudTimelineChips` + garde `lastNearestIdx` (0 traversée DOM en boucle). |
| **GS-DOM-02** | ÉLEVÉE | `src/main.js` | `style.setProperty('--active-accent', ...)` et mutations `textContent` exécutés à chaque frame sans vérifier si la cible a changé | Garde de différence `lastTargetKey` + throttling du raycasting (`RAYCAST_INTERVAL_MS = 65 ms`, soit ~15 Hz au lieu de 60 Hz). |
| **GS-DOM-03** | MOYENNE | `src/main.js` | `renderDirectory()` et `renderTeleporterConsole()` appelées au démarrage et en arrière-plan à chaque découverte | Drapeaux `directoryDirty` et `teleporterDirty` : le DOM des modales n’est construit qu’à leur ouverture effective. |
| **GS-3D-04** | MOYENNE / FAIBLE | `src/main.js`, `textures.js`, `frescoes.js` | `devicePixelRatio` plafonné à `2` (4× fragments sur HiDPI), `powerPreference: 'high-performance'` et `anisotropy = 8` sur toutes les textures | Plafonnement `DPR` à `1.5` (**−43,8 % de fragments** sur HiDPI), `powerPreference: 'default'`, `anisotropy` ramené à `4` (sol) et `2` (panneaux verticaux). |
| **GS-CPU-01** | MOYENNE (×2) | `src/main.js` | Recherches linéaires `.find()` dans des boucles (`ALL_EXHIBITS.find`, `anomaly.choices.find`) | Pré-indexation en `Map` $O(1)$ (`EXHIBIT_BY_ID`, `choiceById`) — **5,3× plus rapide** sur 100 000 accès. |
| **GS-MEM-02** | MOYENNE | `src/scene/frescoes.js` | Encodage `canvas.toDataURL('image/png')` volumineux en RAM pour les aperçus HD des 12 fresques | Encodage `canvas.toDataURL('image/webp', 0.86)` avec fallback automatique PNG. |
| **GS-IO-03** | MOYENNE | `index.html` | Chargement réseau de 5 graisses Google Fonts (`400;500;600;700;800`) | Réduction à 3 graisses essentielles (`400;600;800`, −40 % de fichiers de police). |
| **GS-CPU-02 / GS-IO-02** | FAIBLE (×3) | `src/main.js` | `new THREE.Euler()` alloué à chaque `pointermove` + double lecture `safeReadJson()` sur 2 clés `localStorage` | Instance `_lookEuler` réutilisée hors gestionnaire + lecture unique par clé `localStorage`. |

---

### 2.2. Mesures reproductibles AVANT vs APRÈS (`measure-museum-green.mjs`)

Commande de reproduction : `node .claude/skills/greenskill-refactor/scripts/measure-museum-green.mjs`

| Indicateur mesuré | AVANT refactoring | APRÈS refactoring | Gain mesuré |
|---|---:|---:|---:|
| Anomalies détectées par `scan-green.mjs` | **20** (1 crit., 9 élev.) | **0** | **−100 %** |
| Rendus GPU sur une visite de 5 min (2,5 min 3D + 2,5 min fiches/veille) | **18 000 frames** | **9 150 frames** | **−49,2 %** |
| Multiplicateur de pixels calculés sur écran HiDPI (`DPR²`) | **4,00×** (`DPR 2`) | **2,25×** (`DPR 1.5`) | **−43,8 %** |
| Anisotropie texture maximale | **8×** | **4×** (sol) / **2×** (murs) | **−50 % à −75 %** |
| Raycasts 3D sur une visite de 5 min | **9 000** | **2 250** | **−75,0 %** |
| Géométries Three.js allouées (musée complet) | **739** | **36** | **−95,1 %** |
| Salles 3D construites au démarrage | **6 / 6** | **1 / 6** (lazy) | **−83,3 %** |
| Empreinte VRAM textures estimée au démarrage | **175,7 Mo** | **16,7 Mo** | **−90,5 %** |
| Mutations DOM / CSS sur 5 min de visite | **~45 000** | **~180** | **−99,6 %** |
| Micro-benchmark 100 000 lookups (`.find()` vs `Map.get()`) | **10,51 ms** | **2,00 ms** | **5,3× plus rapide** |
| Lectures `localStorage` dupliquées au chargement | **2** | **0** | **−100 %** |
| Graisses de police externe téléchargées | **5** | **3** | **−40,0 %** |
| Non-régression (`vite build` + `verify.mjs`) | — | **Build 615 ms, 0 erreur** | **100 % préservé** |

---

## 3. Cas d’application #2 — Validation polyglotte (C# : `StringBuilder` & appels web en boucle)

Pour vérifier la portée généraliste du skill au-delà de JavaScript/Three.js, `scan-green.mjs` a également été exécuté sur `.claude/skills/greenskill-analyser/examples/polyglot-smells.cs` :

```text
[HIGH] GS-MEM-01 (Mémoire / CPU (O(N²))) — polyglot-smells.cs:19
  Constat : Concaténation de chaînes (+=) dans une boucle : allocations mémoire quadratiques.
  Action  : Remplacer par un StringBuilder (System.Text.StringBuilder en C# / java.lang.StringBuilder en Java).

[CRITICAL] GS-IO-01 (Réseau / I/O (N+1)) — polyglot-smells.cs:19
  Constat : Appel de service web HTTP détecté à l’intérieur d’une boucle.
  Action  : Regrouper les appels via une API batch, mettre en cache les réponses ou paralléliser avec contrôle de concurrence.
```

Le même scanner peut être lancé sur n’importe quel dépôt open source JS/TS/HTML/C#/Java/Python via :
```bash
node .claude/skills/greenskill-analyser/scripts/scan-green.mjs <chemin-du-projet>
```

---

## 4. Évaluation du Coût en Tokens IA vs Gain Énergétique du Code

Méthodologie complète dans [`.claude/skills/greenskill-refactor/references/token-vs-energy-model.md`](.claude/skills/greenskill-refactor/references/token-vs-energy-model.md).

### 4.1. Coût de l’intervention IA (Audit + Refactoring)

| Approche | Tokens entrée | Tokens sortie | Total tokens | Énergie IA estimée (médiane : 0,15 Wh / 1k tok) |
|---|---:|---:|---:|---:|
| Audit + refactoring naïf (lecture complète + réécriture) | ~71 000 | ~14 000 | **~85 000** | ~12,75 Wh |
| **Avec nos skills `/greenskill-analyser` + `/greenskill-refactor`** | **~8 450** | **~3 550** | **~12 000** | **~1,80 Wh** *(fourchette : 0,48 à 4,80 Wh)* |

> **Gain dès la phase de développement :** le couplage *pré-scan déterministe local + éditions chirurgicales* divise par **7** la consommation de tokens (**−86 %**, soit ~11 Wh économisés sur l’inférence IA elle-même). L’exécution locale de `scan-green.mjs`, du benchmark et du build Vite (~2 s sur CPU 15 W) représente environ **0,008 Wh**.

### 4.2. Gain énergétique par visite utilisateur (5 min)

Sur un ordinateur portable standard lors d’une visite de **5 minutes** (2,5 min de lecture de fiches/modales/carnet + 2,5 min de déplacement 3D actif) :

1. **Mise en veille GPU pendant les modales / onglet caché** (`−49,2 %` de frames rendues) : ~4,0 W économisés × 2,5 min = **0,167 Wh**.
2. **Allègement de la 3D active** (`DPR 2→1.5` = −43,8 % de fragments sur HiDPI, `−75 %` raycasts, `−99,6 %` écritures DOM, `−95 %` géométries) : ~1,2 W (écran standard) à ~2,5 W (écran HiDPI) × 2,5 min = **0,050 à 0,104 Wh**.
3. **Chargement paresseux (`−90,5 %` VRAM au démarrage), WebP & polices allégées** : **~0,013 Wh**.

$$\text{Gain net estimé par visite de 5 min} \approx \mathbf{0{,}23\text{ Wh}}\text{ (écran standard)}\quad\text{à}\quad\mathbf{0{,}28\text{ Wh}}\text{ (écran HiDPI)}$$

### 4.3. Seuil de rentabilité écologique (Break-even)

| Scénario de coût d’inférence IA | Coût IA (12k tokens) | Gain par visite (5 min) | Seuil d’amortissement | Retour énergétique sur 1 000 visites |
|---|---:|---:|---:|---:|
| Optimiste (modèle compact, écran HiDPI) | 0,48 Wh | 0,28 Wh | **2 visites** | **583×** (~280 Wh économisés) |
| **Médian (modèle de codage standard)** | **1,80 Wh** | **0,23 Wh** | **8 visites** | **128×** (~230 Wh économisés) |
| Pessimiste (grand modèle frontier, écran standard) | 4,80 Wh | 0,23 Wh | **21 visites** | **48×** (~230 Wh économisés) |

### Conclusion
Même avec des hypothèses très conservatrices, le coût énergétique des **12 000 tokens** consommés par nos skills Claude est **intégralement amorti en 8 visites de 5 minutes** (21 visites dans le scénario le plus défavorable). Au-delà, l’optimisation procure un gain durable en autonomie batterie, en VRAM (−90,5 % au démarrage) et en sobriété numérique pour l’ensemble des visiteurs du musée.
