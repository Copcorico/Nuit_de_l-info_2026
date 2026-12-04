# Catalogue des Règles d’Éco-conception Logicielle (`GS-*`)

Référentiel utilisé par `/greenskill-analyser` et `/greenskill-refactor` pour identifier et corriger les structures énergivores, en s’appuyant sur les bonnes pratiques du **GR491**, du **Collectif Conception Numérique Responsable (115 bonnes pratiques)** et de l’optimisation **WebGL / Three.js / Polyglotte**.

---

## 1. GPU, WebGL & Boucles de Rendu (`GS-3D-*`)

| Code | Anti-pattern détecté | Impact ressources | Correction éco-conçue |
|---|---|---|---|
| **GS-3D-01** | Boucle `requestAnimationFrame` exécutant `renderer.render()` sans mise en veille lorsque l’onglet est masqué (`document.hidden`) ou qu’une modale opaque recouvre la scène | **Critique (GPU/Batterie)** : 60–144 FPS inutiles en arrière-plan (3 à 12 W consommés à vide) | Écouter `visibilitychange`, suspendre ou limiter le rendu quand l’onglet est caché, ou passer en rendu à la demande / basse fréquence lorsqu’une modale plein écran est ouverte. |
| **GS-3D-02** | Création répétée de `Geometry` / `Material` identiques dans une boucle ou fonction fabrique appelée $N$ fois | **Élevé (VRAM & CPU)** : centaines de buffers GPU et programmes shaders dupliqués | Extraire et partager les `Geometry` et `Material` statiques dans un registre mutualisé (`sharedGeometries` / `sharedMaterials`). |
| **GS-3D-03** | Pré-allocation synchrone au démarrage de toutes les salles, textures Canvas haute résolution et images pour des scènes initialement invisibles | **Élevé (RAM/VRAM & démarrage)** : dizaines de Mo de VRAM alloués avant même la visite | Construction paresseuse (*lazy loading*) par salle/pavillon ou génération de textures à l’entrée dans la salle, avec mise en cache. |
| **GS-3D-04** | `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))` et `anisotropy = 8` systématiques sur toutes les textures | **Moyen-Élevé (GPU)** : jusqu’à 4× plus de fragments calculés sur écrans HiDPI et 8× lectures texture | Plafonner le `pixelRatio` à `1.5` (ou adaptatif) et utiliser `Math.min(4, renderer.capabilities.getMaxAnisotropy())` uniquement sur les textures obliques (sol). |
| **GS-3D-05** | Raycasting (`raycaster.intersectObjects`) exécuté à chaque frame même lorsque la caméra et la scène n’ont pas bougé | **Moyen (CPU)** : calculs géométriques inutiles 60×/s | Ne lancer le raycast que si la caméra a bougé/tourné (dirty flag) ou throttler à ~15–20 Hz (toutes les 50 ms), suffisant pour l’œil humain. |

---

## 2. DOM & Rendu Navigateur (`GS-DOM-*`)

| Code | Anti-pattern détecté | Impact ressources | Correction éco-conçue |
|---|---|---|---|
| **GS-DOM-01** | `querySelector` / `querySelectorAll` appelé à l’intérieur d’une boucle `requestAnimationFrame` ou d’un événement haute fréquence (`pointermove`, `scroll`) | **Élevé (CPU)** : traversées DOM répétées 60×/s | Mettre en cache les références DOM et ne mettre à jour les classes que lorsque l’index/état a réellement changé. |
| **GS-DOM-02** | Écritures répétées dans le DOM (`style.setProperty`, `textContent`, `classList`) à chaque frame sans comparaison avec l’état précédent | **Élevé (CPU/Layout)** : recalculs de style (*style recalc*) permanents | Conserver l’état précédent (`lastTarget`, `lastNearestIdx`) et sortir immédiatement (*early return*) si rien n’a changé. |
| **GS-DOM-03** | Reconstruction complète du DOM (`innerHTML = ''` + boucle de création d’éléments) pour des modales actuellement fermées (`hidden`) | **Moyen (CPU/Mémoire)** : dizaines de nœuds DOM et images recréés dans le vide | Marquer la vue comme obsolète (`directoryDirty = true`) et ne la rendre qu’à son ouverture réelle. |

---

## 3. CPU & Complexité Algorithmique (`GS-CPU-*`)

| Code | Anti-pattern détecté | Impact ressources | Correction éco-conçue |
|---|---|---|---|
| **GS-CPU-01** | Recherche linéaire `.find()` / `.indexOf()` / `.includes()` sur un tableau à l’intérieur d’une boucle (`for`, `forEach`, `map`) | **Moyen-Élevé (CPU)** : complexité quadratique $O(N \times M)$ | Pré-indexer la collection dans un `Map` ou `Set` pour des accès en temps constant $O(1)$. |
| **GS-CPU-02** | Allocation d’objets temporaires (`new THREE.Vector3`, `new THREE.Euler`, `new RegExp`) à l’intérieur de la boucle d’animation ou d’un gestionnaire `pointermove` | **Moyen (CPU/GC)** : pression accrue sur le Garbage Collector (micro-saccades) | Réutiliser des instances pré-allouées en dehors de la boucle (object pooling). |

---

## 4. Mémoire & Encodage (`GS-MEM-*`)

| Code | Anti-pattern détecté | Impact ressources | Correction éco-conçue |
|---|---|---|---|
| **GS-MEM-01** | Concaténation répétée de chaînes (`str += ...`) dans une boucle (`for`, `while`, `foreach`) en C#, Java, JS ou Python | **Élevé (RAM/GC/CPU)** : recopie $O(N^2)$ de chaînes immuables et pics mémoire | Utiliser `StringBuilder` (C#/Java), `Array.push` + `.join('')` (JS) ou `''.join(list)` (Python). |
| **GS-MEM-02** | Encodage `canvas.toDataURL('image/png')` ou `toDataURL()` par défaut pour stocker des images en mémoire/DOM | **Moyen-Élevé (RAM/CPU)** : chaînes base64 PNG 4 à 8× plus volumineuses | Utiliser `canvas.toDataURL('image/webp', 0.86)` (avec fallback PNG si non supporté) ou `URL.createObjectURL` via `toBlob`. |
| **GS-MEM-03** | Création répétée de textures Canvas identiques (ex. textures de sol répétitives créées une fois par salle) | **Moyen (VRAM/CPU)** : redondance mémoire GPU | Partager un canvas/texture de base ou cloner léger avec libération explicite `.dispose()`. |

---

## 5. Entrées / Sorties & Réseau (`GS-IO-*`)

| Code | Anti-pattern détecté | Impact ressources | Correction éco-conçue |
|---|---|---|---|
| **GS-IO-01** | Appels réseau/service web (`fetch`, `axios`, `HttpClient.GetAsync`, requêtes SQL) exécutés séquentiellement à l’intérieur d’une boucle (N+1) | **Critique (Réseau/CPU/Serveur)** : explosion des connexions TCP/TLS, latence et consommation serveur | Regrouper via endpoint *batch*, `Promise.all` borné avec cache, ou jointure SQL unique. |
| **GS-IO-02** | Lectures / désérialisations `localStorage.getItem` + `JSON.parse` dupliquées pour une même clé | **Faible-Moyen (I/O synchrone)** : accès stockage disque/IPC synchrone redondant | Stocker le résultat dans une variable locale unique au lieu de réinvoquer la lecture dans un ternaire. |
| **GS-IO-03** | Chargement réseau de multiples graisses de polices externes (ex. Google Fonts avec 5 graisses) | **Moyen (Réseau/Énergie transfert)** : plusieurs requêtes DNS/TLS + fichiers WOFF2 sur chaque première visite | Réduire aux 2–3 graisses utiles avec `&display=swap`, ou privilégier la pile de polices système locales (0 octet réseau). |
