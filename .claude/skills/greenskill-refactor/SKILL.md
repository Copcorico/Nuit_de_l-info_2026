---
name: greenskill-refactor
description: Corrige de manière chirurgicale et vérifiée les structures de code énergivores identifiées par greenskill-analyser (GPU/WebGL, mémoire/VRAM, CPU, DOM, I/O, réseau), contrôle la non-régression (build/tests) et produit le bilan coût en tokens IA vs gain énergétique réel. Utiliser lorsque l'utilisateur dit « corrige la surconsommation de... », « applique les optimisations écologiques », « refactorise en mode green IT » ou invoque /greenskill-refactor.
argument-hint: "[chemin-fichier-ou-dossier]"
allowed-tools: Read, Edit, Write, Grep, Glob, Bash(node *), Bash(npm *)
---

# GreenSkill Refactor — Refactoring Éco-conçu & Bilan Tokens vs Gains

Ce skill applique les corrections d’éco-conception détectées par `/greenskill-analyser` avec une discipline stricte : **impact minimal en tokens, zéro régression fonctionnelle, mesure avant/après vérifiable**.

## Procédure en 5 étapes

1. **Mesure de référence (AVANT)**
   - Exécuter le scanner statique :
     ```bash
     node .claude/skills/greenskill-analyser/scripts/scan-green.mjs ${ARGUMENTS:-src index.html} --json
     ```
   - Si un benchmark projet existe (ex. `scripts/measure-museum-green.mjs`), l’exécuter pour enregistrer les métriques initiales (allocations GPU/géométries, VRAM démarrage, mutations DOM/min, rendus inutiles en veille, lectures I/O).

2. **Priorisation par ROI écologique**
   Traiter en priorité les anomalies dont le **gain énergétique par ligne modifiée** est maximal :
   - **P0 (Critique)** : mise en veille des boucles `requestAnimationFrame` (`visibilitychange` + pause/ralentissement quand une modale couvre l’écran), suppression des appels réseau/BDD en boucle (N+1).
   - **P1 (Élevé)** : partage des `Geometry`/`Material` Three.js, élimination des `querySelectorAll` et mutations CSS/DOM à 60 FPS, suppression des `+=` de chaînes en boucle (`StringBuilder` / `Array.join`), construction paresseuse (*lazy*) des scènes/modales cachées.
   - **P2 (Moyen)** : indexation `Map` $O(1)$ à la place de `.find()` en boucle, plafonnement `devicePixelRatio` à `1.5`, réduction `anisotropy`, encodage `image/webp`, suppression des lectures `localStorage` redondantes et polices externes superflues.

3. **Corrections chirurgicales**
   - Utiliser des éditions ciblées (ne jamais réécrire un fichier entier si seuls quelques blocs changent : cela divise par 5 à 10 le coût en tokens de sortie !).
   - Préserver strictement le comportement fonctionnel, l’accessibilité (`a11ySettings`, `reducedMotion`) et les scénarios existants.

4. **Vérification & Mesure (APRÈS)**
   - Exécuter la compilation (`npm run build` ou `npm.cmd run build`) et les tests de cohérence.
   - Relancer `scan-green.mjs` et le script de benchmark pour obtenir les mesures **APRÈS**.

5. **Bilan Coût en Tokens vs Gain Énergétique**
   - Appliquer la méthodologie de [references/token-vs-energy-model.md](references/token-vs-energy-model.md) pour rapporter :
     - Tokens réellement consommés (avec économie due au pré-scan local).
     - Énergie estimée de l’intervention IA (fourchette basse / médiane / haute en Wh).
     - Énergie économisée par session utilisateur grâce aux optimisations.
     - **Seuil de rentabilité écologique** (nombre de visites / exécutions nécessaires pour amortir le coût de l’IA).
