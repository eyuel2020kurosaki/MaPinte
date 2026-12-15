# Documentation des tests - Sprint 4 (US-3.1, US-3.2, US-3.3)

Ce document récapitule la procédure suivie pour valider les critères d'acceptation du **Sprint 4** (v0.4.0 : store Pinia, favoris persistants, filtrage multi-critères, tri dynamique et responsive mobile/tablette) sur la branche `dev` de **MaPinte**.

---

## 1. Environnement et vérifications techniques

Avant les tests dans le navigateur, les vérifications suivantes ont été exécutées sur la branche `dev` à jour :

```bash
npm install     # dépendances à jour (Vue 3, Vue Router, Pinia, Axios, Leaflet)
npm run lint    # oxlint + eslint : 0 erreur, 0 avertissement (28 fichiers)
npm run build   # vite build : compilation réussie
npm run dev     # serveur local sur http://localhost:5173
```

Navigateur utilisé : **Chrome / Chromium** avec les outils de développement (`F12` -> onglets **Network**, **Console**, **Application > Local Storage**, **Sensors** et mode **Responsive** aux largeurs `375px`, `768px` et `1440px`).

---

## 2. Résultats des tests d'acceptation (iceScrum)

### US-3.1 : Store Pinia, Favoris et Historique

| # | Test | Protocole de test | Résultat |
| --- | --- | --- | --- |
| **24** | Centralisation de l'état | Vérifier dans `src/stores/useBreweryStore.js` que la liste des brasseries, les filtres actifs, la page courante, les favoris et la position utilisateur sont centralisés dans Pinia. Sélectionner un filtre (ex. `Type : Micro`), ouvrir la fiche détaillée (`/brewery/:id`), puis revenir vers le catalogue (`/`) : le filtre `micro` et la liste associée sont conservés sans réinitialisation. | Validé |
| **25** | Ajout/retrait des favoris persistant | Cliquer sur le bouton cœur (`FavoriteButton.vue`) depuis une carte (`BreweryCard.vue`) ou une fiche (`BreweryDetailView.vue`) : le cœur passe à l'état rempli (`aria-pressed="true"`), le compteur du bouton **Favoris (N)** s'incrémente et la clé `mapinte:favorites` est immédiatement mise à jour dans `localStorage`. Recharger complètement la page (`F5`) : les favoris restent conservés et identiques. Un second clic retire le favori. | Validé |
| **26** | Consultation des favoris | Cliquer sur le bouton **Favoris (N)** dans `HomeView.vue` : seules les brasseries enregistrées en favoris s'affichent dans le catalogue et sur la carte (avec état vide dédié *« Aucun favori pour l'instant »* si la liste est vide). Cliquer à nouveau pour revenir au catalogue complet. | Validé |

---

### US-3.2 : Filtrage multi-critères et tri dynamique

| # | Test | Protocole de test | Résultat |
| --- | --- | --- | --- |
| **27** | Filtres combinables | Dans `FilterPanel.vue`, combiner un **Type** (`by_type`, ex. `Micro` ou `Brewpub`), un **Pays** (`by_country`) et/ou une **Ville** (`by_city`) : l'onglet **Network** confirme les paramètres envoyés à `/v1/breweries` et la mise à jour de la grille. Cliquer sur **Réinitialiser** : tous les filtres, la recherche et le tri reviennent à zéro en un clic (`resetFilters()`). | Validé |
| **28** | Tri des résultats | Dans `SortSelector.vue`, tester **Nom A-Z** (`name-asc`) puis **Nom Z-A** (`name-desc`) : la liste se réordonne instantanément côté client sans requête réseau supplémentaire. Vérifier que **Distance (position requise)** est désactivé sans position GPS, puis activer **Ma position actuelle** (ou simuler Lausanne `46.5197, 6.6323` via **Sensors**) et choisir **Distance** : les brasseries sont triées par distance croissante (`calculateDistanceKm`, ex. `143.8 km`, `144.4 km`, `147.4 km`). | Validé |

---

### US-3.3 : Optimisation Responsive Mobile & Tablette

| # | Test | Protocole de test | Résultat |
| --- | --- | --- | --- |
| **29** | Navigation mobile fonctionnelle | Passer le viewport en dessous de `768px` (ex. `375px`) : les liens de `Navbar.vue` se replient derrière le bouton burger (`.navbar__burger`, `44x44px`). Cliquer pour ouvrir le menu (**Catalogue**, **À propos** visibles), puis refermer au clic sur le burger ou sur un lien. | Validé |
| **30** | Filtres compacts et bascule Liste / Carte | Sur mobile (`375px`), vérifier que les filtres de `FilterPanel.vue` sont repliés derrière le bouton **Filtres** / **Masquer les filtres** et s'empilent proprement en colonne à l'ouverture. Vérifier le sélecteur **Liste \| Carte** (`.view-toggle`) : le clic sur **Carte** masque `.catalogue` et affiche la carte Leaflet plein écran (`353x594px`), et le clic sur **Liste** réaffiche les cartes. | Validé |
| **31** | Zéro débordement horizontal | Tester les 3 vues (`HomeView` `/`, `BreweryDetailView` `/brewery/:id`, `AboutView` `/about`) sur les 3 largeurs `375px`, `768px` et `1440px` (9 combinaisons) : `document.documentElement.scrollWidth === window.innerWidth` partout (aucune barre de défilement horizontale) et `0` erreur dans la **Console**. | Validé |

---

## 3. Notes utiles pour la suite (Sprint 5)

- **Persistance des favoris (`mapinte:favorites`)** : le store sauvegarde les objets brasseries dans `localStorage` afin d'afficher la vue **Favoris** instantanément, sans multiplier les appels API par identifiant.
- **Recherche combinée aux filtres** : l'endpoint `/v1/breweries/search` de l'API Open Brewery DB ne supportant pas `by_type`, `by_country` et `by_city`, `useBreweryStore.js` applique automatiquement les filtres complémentaires côté client sur les résultats de recherche.
- **Carte Leaflet en mode mobile** : `BreweryMap.vue` reste montée dans le DOM et déclenche `refresh()` (`map.invalidateSize()`) lors du passage vers l'onglet **Carte** afin d'éviter tout défaut de rendu des tuiles.
