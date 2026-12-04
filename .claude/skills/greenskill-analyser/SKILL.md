---
name: greenskill-analyser
description: Détecte les structures de code provoquant une surconsommation de ressources (CPU, GPU/WebGL, mémoire/VRAM, DOM, I/O, réseau, boucles inefficaces, concaténation de chaînes en boucle, appels API en boucle) et estime l'impact écologique ainsi que le coût en tokens vs gain attendu. Utiliser dès que l'utilisateur demande « réduis la consommation de... », « optimise l'impact écologique du code », « audit green IT », « détecte les fuites mémoire / surconsommations » ou invoque /greenskill-analyser.
argument-hint: "[chemin-fichier-ou-dossier]"
allowed-tools: Read, Grep, Glob, Bash(node *)
---

# GreenSkill Analyser — Audit d'Éco-conception & Frugalité Logicielle

Ce skill apprend à l'IA à auditer un code source (Web/JS/TS, Three.js/WebGL, Canvas, DOM, C#, Java, Python…) pour détecter les **anti-patterns de surconsommation de ressources** tout en **minimisant sa propre consommation de tokens**.

## Principe de sobriété IA (Frugal-First)

Avant de lire l'ensemble des fichiers sources dans le contexte du modèle (ce qui gaspillerait des milliers de tokens), **exécuter d'abord le scanner statique déterministe local** afin de cibler uniquement les lignes critiques :

```bash
node .claude/skills/greenskill-analyser/scripts/scan-green.mjs ${ARGUMENTS:-src}
```

## Procédure d'analyse en 4 étapes

1. **Pré-scan déterministe local (coût : ~0 token LLM)**
   - Exécuter `scripts/scan-green.mjs` sur la cible (`${ARGUMENTS}` ou `src` par défaut).
   - Récupérer la liste compacte des anomalies détectées (fichier, ligne, règle `GS-*`, sévérité, extrait court).

2. **Inspection ciblée par lecture partielle**
   - Lire **uniquement les plages de lignes concernées** (±20 lignes autour de chaque alerte) au lieu de charger des fichiers entiers.
   - Croiser avec le catalogue de règles dans [references/green-rules-catalog.md](references/green-rules-catalog.md) pour confirmer les vrais positifs, écarter les faux positifs et repérer les problèmes structurels (ex. allocations synchrones au démarrage, absences de lazy-loading, boucle `requestAnimationFrame` sans pause).

3. **Classification par catégorie & sévérité**
   Classer chaque constat selon 6 axes :
   - **GPU / WebGL (`GS-3D-*`)** : boucle de rendu active en veille/onglet masqué/modale, géométries et matériaux recréés en boucle, textures surdimensionnées ou pré-allouées pour des salles invisibles, `devicePixelRatio` non plafonné, anisotropie excessive.
   - **CPU / Algorithmique (`GS-CPU-*`)** : recherches linéaires `.find()` / `.includes()` imbriquées dans une boucle ($O(N^2)$ au lieu d'un `Map`/`Set` $O(1)$), calculs invariants répétés dans une boucle de rendu.
   - **Mémoire / GC (`GS-MEM-*`)** : concaténation de chaînes `+=` dans une boucle (au lieu de `StringBuilder` en C#/Java ou `Array.join` en JS), instanciation d'objets (`new THREE.Vector3`, `new RegExp`) dans `requestAnimationFrame`, fuite de textures/canvas non libérés, encodage `toDataURL('image/png')` au lieu de WebP.
   - **DOM / Rendu navigateur (`GS-DOM-*`)** : `querySelector` / `querySelectorAll` ou mutations `style.setProperty` / `textContent` à chaque frame (60×/s) sans garde de changement d'état, re-rendus complets de modales cachées.
   - **I/O & Réseau (`GS-IO-*`)** : appels HTTP (`fetch`, `axios`, `HttpClient`) ou requêtes BDD en boucle (problème N+1), lectures/parsings `localStorage` redondants, chargement synchrone de polices/ressources externes non essentielles.

4. **Restitution structurée + Estimation Tokens vs Gains**
   Produire un rapport synthétique contenant :
   - **Tableau des anomalies détectées** (Règle, Fichier:Ligne, Ressource impactée, Sévérité, Correction recommandée).
   - **Top 3 des actions à plus fort ROI énergétique** (fort gain pour peu de lignes modifiées).
   - **Bilan sobriété de l'analyse** : estimation des tokens consommés grâce au pré-scan local vs analyse naïve complète.
   - Proposer ensuite d'exécuter `/greenskill-refactor` pour appliquer les corrections chirurgicales et mesurer les gains réels avant/après.
