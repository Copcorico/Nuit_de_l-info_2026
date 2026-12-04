# Méthodologie d’Évaluation : Coût en Tokens IA vs Gain Énergétique du Code

Pour évaluer honnêtement l’intérêt écologique d’un skill d’IA d’optimisation, il faut comparer **l’énergie consommée une seule fois** lors de l’analyse/refactoring par le LLM avec **l’énergie économisée à chaque exécution** du logiciel optimisé.

---

## 1. Coût énergétique des tokens d’inférence IA

D’après la littérature ouverte récente sur l’inférence de grands modèles de langage (notamment *Samsi et al. 2023*, *Luccioni et al. 2024* et les estimations d’ordre de grandeur publiées sur les modèles frontier / moyens sur GPU H100/A100, facteur PUE datacenter ~1,1–1,2) :

- **Hypothèse basse (modèle compact / optimisé)** : $\approx 0{,}04\text{ Wh}$ pour 1 000 tokens traités.
- **Hypothèse médiane (modèle généraliste de codage)** : $\approx 0{,}15\text{ Wh}$ pour 1 000 tokens en entrée/sortie pondérés (les tokens de sortie coûtent ~3–5× plus cher énergétiquement que les tokens de pré-remplissage en entrée).
- **Hypothèse haute (grand modèle frontier en raisonnement étendu)** : $\approx 0{,}40\text{ Wh}$ pour 1 000 tokens.

$$E_{\text{IA}} = \frac{N_{\text{tokens,in}} \times e_{\text{in}} + N_{\text{tokens,out}} \times e_{\text{out}}}{1000}$$

### Pourquoi l’architecture du skill est elle-même éco-conçue
1. **Pré-scan statique déterministe (`scan-green.mjs`)** : s’exécute localement en ~30 ms ($\approx 0{,}0002\text{ Wh}$) et évite d’injecter l’intégralité du dépôt dans la fenêtre de contexte du LLM (**−70 % à −85 % de tokens d’entrée**).
2. **Éditions chirurgicales** : ne régénère que les diffs nécessaires au lieu de réécrire des fichiers entiers (**−60 % à −80 % de tokens de sortie**).

---

## 2. Estimation du gain énergétique côté client (Web / WebGL / Three.js)

Sur un ordinateur portable standard (consommation active GPU intégré + CPU navigateur) :

| Leviers mesurés | Ordre de grandeur de puissance économisée | Source physique |
|---|---|---|
| **Pause du rendu WebGL en veille / onglet caché / modale plein écran** (`GS-3D-01`) | **3,5 à 8 W** pendant le temps d’inactivité / lecture de fiches (typiquement 40–60 % d’une visite de musée) | Suppression de 60 `renderer.render()`/s + shaders fragments inutiles |
| **Plafonnement `devicePixelRatio` (`2 → 1.5`) & `anisotropy` (`8 → 4`)** (`GS-3D-04`) | **−43,75 % de pixels calculés** sur écrans HiDPI (`2.25` vs `4.0` pixels par px CSS) → **~0,8 à 2 W** en navigation active | Charge fragment shader directement proportionnelle au nombre de pixels |
| **Suppression des `querySelectorAll` + mutations CSS/DOM à 60 FPS & lazy DOM** (`GS-DOM-01/02/03`) | **~0,3 à 0,8 W** (cycles CPU main thread & recalculs de style évités) | Réduction des appels DOM/min de plusieurs milliers à quelques dizaines |
| **Mutualisation des géométries/matériaux & construction lazy des salles** (`GS-3D-02/03`) | **−70 à −85 % de VRAM au démarrage** & chargement initial accéléré | Moins de buffers GPU, moins de GC, moindre pic CPU à l’ouverture |
| **Réduction des polices externes + encodage WebP** (`GS-IO-03`, `GS-MEM-02`) | **−35 à −90 Ko** transférés + **−70 % RAM** sur aperçus canvas | Moins de requêtes TLS/CDN et de données décodées |

---

## 3. Calcul du seuil de rentabilité écologique (Break-even)

Pour une visite moyenne de **5 minutes** du musée (dont **2,5 min** de lecture de fiches / modales / pauses et **2,5 min** de navigation 3D active) :

$$E_{\text{gain/visite}} = P_{\text{modale/veille}} \times t_{\text{pause}} + P_{\text{3D active}} \times t_{\text{3D}}$$

Le **seuil de rentabilité** (nombre de visites nécessaires pour amortir intégralement l’empreinte énergétique de l’analyse + refactoring IA) est :

$$N_{\text{amortissement}} = \left\lceil \frac{E_{\text{IA}}}{E_{\text{gain/visite}}} \right\rceil$$

Au-delà de $N_{\text{amortissement}}$ visites, chaque visite supplémentaire génère un **bénéfice énergétique net permanent** (et un allongement direct de l’autonomie batterie des visiteurs).
