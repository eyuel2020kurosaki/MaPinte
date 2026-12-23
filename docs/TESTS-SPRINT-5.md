# Documentation des tests — Sprint 5 (US-4.1, US-4.2, US-4.3)

Ce document récapitule la procédure suivie pour valider les critères d'acceptation du **Sprint 5** (**Release v1.0.0** : finitions visuelles, animations, accessibilité, cas limites, compteur total `/meta`, build de production et documentation finale) de **MaPinte**.

---

## 1. Environnement et vérifications techniques

Avant la recette finale et la préparation de la release `v1.0.0`, les vérifications suivantes ont été exécutées :

```bash
npm install     # installation propre des dépendances
npm run lint    # oxlint + eslint : 0 erreur, 0 avertissement (35 fichiers)
npm run build   # vite build : compilation de production réussie dans dist/
npm run preview # vérification de la version compilée sur http://localhost:4173
```

Navigateurs et outils utilisés : **Google Chrome / Chromium** (`F12` → onglets **Network**, **Console**, **Accessibility**, **Sensors** et mode **Responsive** aux largeurs `375px`, `768px` et `1440px`).

---

## 2. Résultats des tests d'acceptation (iceScrum)

### US-4.1 : Finitions visuelles et animations

| # | Test | Protocole de test | Résultat |
| --- | --- | --- | --- |
| **32** | Transitions fluides | Vérifier l'apparition progressive des cartes (`v-servir`), l'en-tête animé (`BiereLiquide.vue`), le survol des cartes et boutons, l'ouverture du menu mobile et la transition rideau entre les pages (`RideauBiere.vue`), ainsi que le bouton **Couper / Activer les animations** (`BoutonAnimations.vue`) et le respect de `prefers-reduced-motion`. | Validé |
| **33** | Accessibilité de base validée | Vérifier que chaque champ ou bouton icône possède un `<label>` ou `aria-label` explicite (`SearchBar`, `FilterPanel`, `SortSelector`, `FavoriteButton`, menu burger), que les contrastes respectent WCAG AA (`CategoryBadge`) et que toute la navigation (barre, recherche, filtres, cartes, retour) fonctionne au clavier (`Tab` / `Entrée`) avec un contour `:focus-visible` net. | Validé |
| **39** | Affichage des images | Parcourir plusieurs pages et types de brasseries sur Desktop (`1440px`) et Mobile (`375px`) : chaque carte affiche l'image WebP correspondant à son `brewery_type` (`micro.webp`, `brewpub.webp`, `regional.webp` ou `default.webp` via `breweryImages.js`), sans icône d'image cassée ni déformation (`aspect-ratio` + `object-fit: cover`). | Validé |

---

### US-4.2 : Recette finale, correction des bugs et Build de production

| # | Test | Protocole de test | Résultat |
| --- | --- | --- | --- |
| **34** | Build de production sans erreur | Exécuter `npm run lint` puis `npm run build` : le dossier `dist/` est généré sans erreur ni avertissement. Lancer `npm run preview` et naviguer dans l'application compilée (catalogue, filtres, carte, fiche détail, page 404). | Validé |
| **35** | Cas limites vérifiés | Tester successivement sans aucune erreur dans la **Console** : recherche sans résultat (`jorat`), brasseries sans coordonnées GPS (filtrées proprement par `getLatLng()` avant ajout sur Leaflet), refus de géolocalisation (`Location unavailable`), accès direct à `/brewery/{id}` (valide et ID `404`), perte de connexion réseau (`Offline` + bouton **Réessayer**) et absence de `console.log` dans `src/`. | Validé |
| **40** | Compteur total | Vérifier au chargement initial que le compteur au-dessus de la liste affiche le total réel renvoyé par `GET /v1/breweries/meta` (ex. `12 828 brasseries trouvées`, avec `24` cartes par page) et se met à jour selon les filtres actifs (ex. `Type : Micro` + `Pays : France` → `3 brasseries trouvées`). Vérifier qu'en cas d'échec de `/meta`, l'affichage des cartes reste fonctionnel grâce au repli sur la liste courante. | Validé |

---

### US-4.3 : Documentation finale (`README.md`) et préparation de la démo

| # | Test | Protocole de test | Résultat |
| --- | --- | --- | --- |
| **36** | Documentation exhaustive à la racine | Vérifier que `README.md` contient la présentation du projet, la répartition des rôles de l'équipe, la maquette et les captures d'écran finales de l'application (`docs/screenshots/`), la liste complète des fonctionnalités, les choix techniques (**Pinia**, **Leaflet**, **Axios**, **Vue Router**), l'arborescence et les commandes d'installation/lancement. | Validé |
| **37** | Livraison Git propre (`v1.0.0`) | Fusionner `dev` vers `main` sans conflit une fois tous les tests au vert, publier le tag/release **`v1.0.0`**, nettoyer les branches temporaires obsolètes et tester un clonage frais (`git clone` + `npm install` + `npm run dev`). | Prêt pour release |
| **38** | Soutenance prête | Répartir et chronométrer la démonstration finale (5 à 10 minutes) entre les 4 membres de l'équipe (**Tavee**, **Amin**, **Eyuel**, **Farah**) en conditions réelles. | Prêt pour démo |
