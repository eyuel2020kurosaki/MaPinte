# MaPinte

**MaPinte** est une application web frontend (SPA) développée en **Vue.js 3** permettant d'explorer, rechercher, filtrer, géolocaliser et sauvegarder en favoris des brasseries artisanales et bars à bière du monde entier, à partir de l'API publique [Open Brewery DB](https://www.openbrewerydb.org/).

Projet réalisé dans le cadre du module Frontend au **CPNV** (filière informatique, classe **SI-CA2a**), mené en méthodologie Agile Scrum avec suivi des sprints et tests d'acceptation dans **iceScrum** (projet `MAPINTE`).

---

## Équipe

- **Tavee** — Architecture, API Axios, Vue Router, géolocalisation, store Pinia, cas limites et releases Git
- **Amin** — Composants métier (`BreweryCard`, images par type, `BreweryDetailView`), favoris, bascule mobile et animations
- **Eyuel** — Liste du catalogue, carte Leaflet, filtres/tri et recette finale (`npm run build` / tests)
- **Farah** — Layout (`Navbar`, `Footer`), pagination, vues secondaires, badges, responsive mobile, accessibilité et documentation

---

## Aperçu de l'application & Maquette

### Catalogue principal & Carte interactive Leaflet
![Catalogue principal de MaPinte](docs/screenshots/catalogue-desktop.jpg)

### Filtrage multi-critères, Favoris & Transition animée
| Filtres combinés & Favoris sur la carte | Transition « Rideau de bière » entre les vues |
| :---: | :---: |
| ![Filtres combinés et favoris](docs/screenshots/filtres-favoris.jpg) | ![Animation rideau de bière](docs/screenshots/transition-rideau.jpg) |

### Fiche détaillée d'une brasserie & Page À propos
| Fiche détaillée (`/brewery/:id`) | Page À propos (`/about`) & Contrôle des animations |
| :---: | :---: |
| ![Fiche détaillée d'une brasserie](docs/screenshots/fiche-detail.png) | ![Page À propos de MaPinte](docs/screenshots/a-propos.png) |

### Maquette de référence (Desktop & Mobile `375px`)
La maquette initiale (versions Desktop et Mobile côte à côte) est consultable dans [`docs/maquette.jpg`](docs/maquette.jpg).

---

## Fonctionnalités (v1.0.0)

| Fonctionnalité | Fichiers principaux | Story |
| --- | --- | --- |
| Catalogue de 24 brasseries par page + compteur du total réel (`/meta`) | `HomeView.vue`, `BreweryList.vue`, `BreweryCard.vue`, `breweryService.js` | US-1.1 / US-4.2 |
| Recherche par mot-clé avec debounce (350 ms), bouton `×` et état vide | `SearchBar.vue`, `HomeView.vue` | US-1.2 |
| Indicateur de chargement, bandeau d'erreur + `Réessayer`, pagination | `Loader.vue`, `ErrorBanner.vue`, `Pagination.vue` | US-1.3 |
| Navigation SPA (`/`, `/brewery/:id`, `/about`) et page 404 dédiée | `router/index.js`, `Navbar.vue`, `AboutView.vue`, `NotFoundView.vue` | US-2.1 |
| Fiche détaillée d'une brasserie, badge réutilisable & lien Google Maps | `BreweryDetailView.vue`, `CategoryBadge.vue` | US-2.2 |
| Carte interactive Leaflet, géolocalisation GPS & distance Haversine (km) | `BreweryMap.vue`, `useGeolocation.js` | US-2.3 |
| Store Pinia centralisé & favoris persistés dans `localStorage` | `useBreweryStore.js`, `FavoriteButton.vue` | US-3.1 |
| Filtres combinables (Type, Pays, Ville) + tri client (A-Z, Z-A, Distance) | `FilterPanel.vue`, `SortSelector.vue`, `useBreweryStore.js` | US-3.2 |
| Responsive mobile (`375px`) : menu burger, filtres repliables, `Liste \| Carte` | `Navbar.vue`, `FilterPanel.vue`, `HomeView.vue` | US-3.3 |
| Visuels par type, animations désactivables & accessibilité (`aria-*`, focus) | `breweryImages.js`, `RideauBiere.vue`, `BiereLiquide.vue`, `BoutonAnimations.vue` | US-4.1 |
| Sécurisation des cas limites (coordonnées GPS invalides, erreurs 404, `/meta`) | `BreweryMap.vue`, `BreweryDetailView.vue`, `breweryService.js` | US-4.2 |

Les protocoles et résultats des tests d'acceptation sont documentés par sprint :
- [`docs/TESTS-SPRINT-2.md`](docs/TESTS-SPRINT-2.md) — US-1.1, US-1.2, US-1.3 (Catalogue, Recherche, Pagination)
- [`docs/TESTS-SPRINT-3.md`](docs/TESTS-SPRINT-3.md) — US-2.1, US-2.2, US-2.3 (Routage SPA, Fiche détail, Carte & GPS)
- [`docs/TESTS-SPRINT-4.md`](docs/TESTS-SPRINT-4.md) — US-3.1, US-3.2, US-3.3 (Pinia, Favoris, Filtres/Tri, Responsive Mobile)
- [`docs/TESTS-SPRINT-5.md`](docs/TESTS-SPRINT-5.md) — US-4.1, US-4.2, US-4.3 (Animations, Accessibilité, Recette & Release v1.0.0)

---

## Choix techniques & Architecture

### 1. Vue.js 3 (Composition API) & Vue Router
- Utilisation de `<script setup>` sur l'ensemble des composants pour une écriture modulaire et lisible, complétée par des composables dédiés (`useGeolocation.js`, `useAnimations.js`, `useRideau.js`) et une directive personnalisée (`v-servir`).
- **Vue Router (`createWebHistory`)** assure une navigation SPA sans rechargement avec chargement différé (*lazy-loading*) des vues secondaires (`BreweryDetailView`, `AboutView`, `NotFoundView`) et restauration du défilement.

### 2. Pinia (`useBreweryStore.js`)
- **Pourquoi Pinia** : store officiel de Vue 3, léger et directement basé sur la Composition API (`ref`, `computed`, `watch`).
- **Rôle dans MaPinte** :
  - Centralise `breweries`, `totalBreweries`, `filters` (`query`, `type`, `country`, `city`, `favoritesOnly`), `sortBy`, `currentPage` et `userLocation` afin de conserver l'état complet lors des allers-retours entre le catalogue et une fiche détaillée.
  - Synchronise automatiquement `favorites` avec `localStorage` (`mapinte:favorites`) via un `watch` profond sécurisé.
  - Trie les résultats côté client via le getter `sortedBreweries` (Pertinence, Nom A-Z, Nom Z-A, Distance) sans appel API supplémentaire et protège les chargements contre les réponses arrivées dans le désordre (`lastRequestId`).

### 3. Leaflet & OpenStreetMap (`BreweryMap.vue`)
- **Pourquoi Leaflet** : bibliothèque cartographique open-source légère, sans clé API ni quota payant, utilisant les tuiles publiques OpenStreetMap.
- **Intégration technique** :
  - Validation stricte des coordonnées GPS avant ajout des marqueurs (exclusion de `null`, chaînes vides et coordonnées hors bornes `[-90, 90]` / `[-180, 180]`).
  - Infobulles HTML échappées contre les injections XSS et connectées à Vue Router pour naviguer en SPA vers `/brewery/:id`.
  - Redimensionnement dynamique via `ResizeObserver` et `map.invalidateSize()` lors du basculement mobile **Liste | Carte**.

### 4. Axios (`api.js` & `breweryService.js`)
- **Pourquoi Axios** : sérialisation propre des paramètres de requête (`params`), `timeout` global de `5000 ms` et gestion homogène des erreurs HTTP (`404`, coupures réseau).
- **Découpage** :
  - `src/services/api.js` configure l'instance commune sur `https://api.openbrewerydb.org/v1/breweries`.
  - `src/services/breweryService.js` expose `getBreweries`, `searchBreweries`, `getBreweryById` et `getBreweryMeta`, appelés en parallèle (`Promise.all`) pour afficher à la fois la page courante et le nombre total réel de brasseries.

---

## Installation et lancement

Prérequis : **Node.js** `^22.18.0` ou `>=24.12.0` et **npm**.

```bash
git clone https://github.com/eyuel2020kurosaki/MaPinte.git
cd MaPinte
npm install
npm run dev
```

Puis ouvrir `http://localhost:5173` dans le navigateur.

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Lance le serveur de développement Vite avec rechargement à chaud |
| `npm run build` | Compile la version de production dans `dist/` |
| `npm run preview` | Sert localement le build de production (`http://localhost:4173`) |
| `npm run lint` | Vérifie et corrige le code (`oxlint` + `ESLint`) |
| `npm run format` | Formate `src/` avec `Prettier` |

---

## Structure du projet

```text
MaPinte/
├── docs/
│   ├── maquette.jpg                 # Maquette de référence (Desktop & Mobile)
│   ├── screenshots/                 # Captures d'écran finales de l'application
│   │   ├── catalogue-desktop.jpg    # Vue principale du catalogue et de la carte
│   │   ├── filtres-favoris.jpg      # Filtrage combiné, favoris et marqueurs
│   │   ├── transition-rideau.jpg    # Animation de transition rideau de bière
│   │   ├── fiche-detail.png         # Fiche détaillée d'une brasserie (/brewery/:id)
│   │   └── a-propos.png             # Page À propos et contrôle des animations
│   ├── TESTS-SPRINT-2.md            # Tests d'acceptation US-1.1 à US-1.3
│   ├── TESTS-SPRINT-3.md            # Tests d'acceptation US-2.1 à US-2.3
│   ├── TESTS-SPRINT-4.md            # Tests d'acceptation US-3.1 à US-3.3
│   └── TESTS-SPRINT-5.md            # Tests d'acceptation US-4.1 à US-4.3 (v1.0.0)
└── src/
    ├── App.vue                      # Layout global (Navbar, RouterView, Footer, RideauBiere)
    ├── main.js                      # Point d'entrée (Vue, Pinia, Vue Router, directive v-servir)
    ├── assets/                      # Styles d'animations, SVG décoratifs et photos WebP par type
    ├── router/
    │   └── index.js                 # Routes : /, /brewery/:id, /about, /:pathMatch(.*)* (404)
    ├── services/
    │   ├── api.js                   # Instance Axios (baseURL Open Brewery DB + timeout 5s)
    │   └── breweryService.js        # getBreweries, searchBreweries, getBreweryById, getBreweryMeta
    ├── stores/
    │   └── useBreweryStore.js       # Store Pinia (état, filtres, tri client, favoris localStorage)
    ├── composables/
    │   ├── useGeolocation.js        # Géolocalisation navigateur + distance Haversine en km
    │   ├── useAnimations.js         # Activation/désactivation des animations (prefers-reduced-motion)
    │   └── useRideau.js             # Transition rideau entre les pages
    ├── directives/
    │   └── vServir.js               # Directive personnalisée d'apparition des cartes
    ├── utils/
    │   ├── breweryTypes.js          # Libellés français et couleurs des types de brasseries
    │   └── breweryImages.js         # Association brewery_type -> visuel WebP correspondant
    ├── views/
    │   ├── HomeView.vue             # Catalogue : recherche, filtres, tri, favoris, liste, carte, pagination
    │   ├── BreweryDetailView.vue    # Fiche détaillée d'une brasserie + favori + lien Google Maps
    │   ├── AboutView.vue            # Présentation du projet, de l'équipe et des technologies
    │   └── NotFoundView.vue         # Page 404 avec retour au catalogue
    └── components/
        ├── Navbar.vue               # Navigation Desktop + menu burger Mobile + bouton animations
        ├── Footer.vue               # Pied de page + mention prévention
        ├── SearchBar.vue            # Barre de recherche (v-model, bouton ×, debounce 350 ms)
        ├── FilterPanel.vue          # Filtres Type / Pays / Ville + GPS + Réinitialiser (repliable sur mobile)
        ├── SortSelector.vue         # Sélecteur de tri (Pertinence, Nom A-Z, Nom Z-A, Distance)
        ├── BreweryList.vue          # Grille responsive (2 colonnes Desktop, 1 colonne Mobile)
        ├── BreweryCard.vue          # Carte brasserie (photo par type, badge, favori, distance, bouton Voir)
        ├── BreweryMap.vue           # Carte interactive Leaflet + marqueur utilisateur
        ├── CategoryBadge.vue        # Badge coloré par catégorie (contraste WCAG AA)
        ├── FavoriteButton.vue       # Bouton cœur accessible (aria-pressed, stopPropagation)
        ├── Pagination.vue           # Navigation Précédent / Suivant + remontée en haut de page
        ├── Loader.vue               # Indicateur de chargement accessible (role="status")
        ├── ErrorBanner.vue          # Bandeau d'erreur (role="alert") avec bouton Réessayer
        ├── BiereLiquide.vue         # En-tête animé (mousse et bulles)
        ├── RideauBiere.vue          # Animation de transition inter-pages
        └── BoutonAnimations.vue     # Interrupteur d'animations dans la barre de navigation
```

---

## Composants principaux

| Composant | Props | Événements / Méthodes |
| --- | --- | --- |
| `BreweryCard` | `brewery` (Object, requis), `distance` (Number, km, optionnel) | — |
| `BreweryList` | `breweries` (Array, requis), `userLocation` (Object, optionnel) | — |
| `BreweryMap` | `breweries` (Array), `userLocation` (Object, optionnel) | `refresh()` exposé via `defineExpose` |
| `CategoryBadge` | `type` (String) | — |
| `FavoriteButton` | `brewery` (Object, requis) | Bascule via `useBreweryStore` |
| `SearchBar` | `v-model` (String) | `search(query)` (debounce 350 ms) |
| `FilterPanel` | — (connecté à `useBreweryStore`) | — |
| `SortSelector` | — (connecté à `useBreweryStore`) | — |
| `Pagination` | `currentPage` (Number, requis), `hasNextPage` (Boolean) | `change-page(page)` |
| `Loader` | `message` (String) | — |
| `ErrorBanner` | `message` (String), `retryable` (Boolean, défaut `true`) | `retry` |

---

## API Open Brewery DB

`src/services/api.js` pointe sur `https://api.openbrewerydb.org/v1/breweries` :

| Besoin | Endpoint / Appel Axios |
| --- | --- |
| Liste paginée & filtrée | `api.get('/', { params: { page, per_page, by_type, by_country, by_city, by_dist } })` |
| Total réel selon filtres | `api.get('/meta', { params: { by_type, by_country, by_city } })` |
| Recherche par mot-clé | `api.get('/search', { params: { query, page, per_page } })` |
| Fiche par identifiant | ``api.get(`/${encodeURIComponent(id)}`)`` |

---

## Workflow Git de l'équipe

1. **Partir de `dev` à jour** : `git switch dev && git pull`
2. **Une branche par tâche iceScrum** : `feat/...`, `fix/...` ou `docs/...`
3. **Commits conventionnels en français** : `type(portée): description`
4. **Validation avant push** : `npm run lint` et `npm run build` sans erreur
5. **Pull Request vers `dev`** (fusion sur `main` uniquement pour les versions stables validées, ex. `v1.0.0`)
