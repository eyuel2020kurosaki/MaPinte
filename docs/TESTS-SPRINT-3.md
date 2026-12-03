# Documentation des tests — Sprint 3 (US-2.1, US-2.2, US-2.3)

Ce document récapitule la procédure suivie pour valider les critères d'acceptation du **Sprint 3** (v0.3.0 : vue détaillée, carte interactive & routing) sur la branche `dev` de **MaPinte**.

---

## 1. Environnement et vérifications techniques

Avant les tests manuels dans le navigateur, les vérifications suivantes ont été exécutées sur la branche `dev` à jour :

```bash
npm install     # inclut désormais leaflet
npm run lint    # oxlint + eslint : 0 erreur, 0 avertissement (24 fichiers)
npm run build   # vite build : compilation réussie
npm run dev     # serveur local sur http://localhost:5173
```

Navigateur utilisé : **Google Chrome** avec les outils de développement (`F12` → onglets **Network**, **Console** et **Sensors** pour simuler la géolocalisation).

---

## 2. Résultats des tests d'acceptation (iceScrum)

### US-2.1 : Configuration du routage et navigation SPA

| # | Test | Protocole de test | Résultat |
| --- | --- | --- | --- |
| **15** | Routes fonctionnelles sans rechargement | Naviguer entre `/`, `/about` et `/brewery/:id` (via le bouton **Voir** d'une carte dans `BreweryCard.vue`) : les vues s'affichent instantanément sans rechargement complet du navigateur (aucune nouvelle requête HTML `document` dans **Network**). | Validé |
| **16** | Gestion des URLs inconnues (404) | Saisir une URL inexistante (ex. `http://localhost:5173/nimporte-quoi`) : `NotFoundView.vue` s'affiche avec un lien fonctionnel de retour vers le catalogue (`/`). | Validé |
| **17** | État actif dans la barre de navigation | Vérifier dans `Navbar.vue` que le lien actif (**Catalogue** sur `/`, **À propos** sur `/about`) est mis en évidence via `is-active`, et qu'aucun lien n'est actif sur `/brewery/:id` ou `/nimporte-quoi`. | Validé |

---

### US-2.2 : Fiche détaillée d'une brasserie (`BreweryDetailView`)

| # | Test | Protocole de test | Résultat |
| --- | --- | --- | --- |
| **18** | Chargement des détails par ID | Ouvrir `/brewery/:id` : vérifier l'appel `GET /v1/breweries/{id}` dans **Network** et l'affichage du nom, du badge de type (`CategoryBadge.vue`), de l'adresse complète, du téléphone (`tel:`) et du site web (`target="_blank" rel="noopener noreferrer"`). | Validé |
| **19** | Gestion des données partielles et erreurs | 1. Tester une brasserie avec champ manquant (ex. **Granite City Food & Brewery** ou **Rogg**) : la mention *« Non renseigné »* s'affiche à la place de `null`.<br>2. Ouvrir `/brewery/id-inexistant-999` (erreur `404`) : `ErrorBanner.vue` affiche un message d'erreur sans bouton Réessayer, avec le lien **← Retour au catalogue** au-dessus. | Validé |
| **20** | Réutilisation des composants | Vérifier que `BreweryDetailView.vue` réutilise `CategoryBadge.vue`, `Loader.vue` (testé avec **Slow 3G**), `ErrorBanner.vue` (testé en **Offline**) et dispose du bouton **← Retour au catalogue** fonctionnel. | Validé |

---

### US-2.3 : Carte interactive et géolocalisation (« Ma position actuelle »)

| # | Test | Protocole de test | Résultat |
| --- | --- | --- | --- |
| **21** | Affichage des marqueurs sur la carte | Vérifier que la carte Leaflet (`BreweryMap.vue`) s'affiche dans le panneau de droite sur Desktop. Chaque brasserie ayant une latitude et une longitude valides apparaît sous forme de marqueur cliquable ouvrant une infobulle (nom, type, ville/pays, lien vers `/brewery/{id}`). | Validé |
| **22** | Géolocalisation de l'utilisateur | Cliquer sur **Ma position actuelle** et autoriser la géolocalisation (ou simuler Lausanne `46.5197, 6.6323` via `DevTools → Sensors`) : un marqueur bleu positionne l'utilisateur, la vue se recentre, les distances en km s'affichent sur les cartes (`calculateDistanceKm`) et l'API recharge les brasseries les plus proches via `by_dist={lat},{lng}`. | Validé |
| **23** | Refus de géolocalisation | Refuser l'accès GPS (ou sélectionner **Location unavailable** dans `DevTools → Sensors`) puis cliquer sur **Ma position actuelle** : un message informatif discret (`geoError`) s'affiche sous le bouton sans bloquer le reste de l'application. | Validé |

---

## 3. Notes utiles pour la suite

- **Géolocalisation sur PC de bureau** : sans puce GPS, Windows/Chrome estime la position par IP/Wi-Fi (ce qui peut renvoyer une autre ville/pays selon le réseau). Utiliser `DevTools → Ctrl+Shift+P → Show Sensors` pour tester précisément des coordonnées suisses (ex. Lausanne `46.5197, 6.6323`).
- **Paramètre `by_dist` de l'API** : Open Brewery DB trie uniquement les brasseries qui possèdent des coordonnées GPS renseignées dans sa base (ce qui explique que des brasseries allemandes proches de Bâle remontent en premier autour de la Suisse).
