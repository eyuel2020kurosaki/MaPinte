<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import BiereLiquide from '@/components/BiereLiquide.vue'
import Loader from '@/components/Loader.vue'
import ErrorBanner from '@/components/ErrorBanner.vue'
import SearchBar from '@/components/SearchBar.vue'
import BreweryList from '@/components/BreweryList.vue'
import Pagination from '@/components/Pagination.vue'
import BreweryMap from '@/components/BreweryMap.vue'
import FilterPanel from '@/components/FilterPanel.vue'
import SortSelector from '@/components/SortSelector.vue'
import { useBreweryStore } from '@/stores/useBreweryStore.js'

const store = useBreweryStore()
const {
  breweries,
  sortedBreweries,
  totalCount,
  filters,
  sortBy,
  currentPage,
  userLocation,
  isLoading,
  error,
  hasNextPage,
  isEmpty,
  favoritesCount,
} = storeToRefs(store)

// Texte affiché dans la SearchBar (synchronisé avec filters.query)
const searchQuery = ref(filters.value.query)

watch(
  () => filters.value.query,
  (newQuery) => {
    searchQuery.value = newQuery
  },
)

// Appelé par la SearchBar après le debounce (ou immédiatement avec '' via le bouton ×)
function onSearch(query) {
  store.setSearchQuery(query)
}

function resetSearch() {
  searchQuery.value = ''
  store.setSearchQuery('')
}

// Bouton « Favoris » (US-3.1) : affiche seulement les favoris, ou revient au catalogue.
// setFilters remet la page à 1 et recharge l'API quand on quitte le mode favoris.
function toggleFavoritesOnly() {
  store.setFilters({ favoritesOnly: !filters.value.favoritesOnly })
}

// Mobile (< 768 px) : on affiche soit la liste, soit la carte (US-3.3)
const mobileView = ref('list')
const mapRef = ref(null)

function showView(view) {
  mobileView.value = view
  // La carte était masquée (display: none) : Leaflet doit recalculer sa taille
  // une fois qu'elle est de nouveau visible, sinon les tuiles s'affichent mal.
  if (view === 'map') {
    nextTick(() => mapRef.value?.refresh())
  }
}

// Appelé par Pagination.vue (@change-page) : charge la page demandée
function onChangePage(page) {
  store.setPage(page)
}

onMounted(() => {
  if (breweries.value.length === 0 || error.value) {
    store.fetchBreweries()
  }
})
</script>

<template>
  <main class="home">
    <!-- Haut de page : une bière vue de près, avec le titre et la barre d'outils posés dessus -->
    <div class="home__tete">
      <div class="home__biere"><BiereLiquide /></div>
      <h1>Bienvenue sur Mapinte</h1>

      <div class="home__toolbar">
        <SearchBar v-model="searchQuery" class="home__search" @search="onSearch" />
        <!-- Filtres Type / Pays / Ville, « Ma position actuelle » et « Réinitialiser » (US-3.2) -->
        <FilterPanel class="home__filters" />
        <!-- Filtre Favoris : bouton bascule (aria-pressed), avec le nombre de favoris -->
        <button
          type="button"
          class="home__favorites bouton-biere"
          :class="{ 'home__favorites--active': filters.favoritesOnly }"
          :aria-pressed="filters.favoritesOnly"
          @click="toggleFavoritesOnly"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
            />
          </svg>
          Favoris ({{ favoritesCount }})
        </button>
      </div>
    </div>

    <!-- Bascule Liste / Carte, visible uniquement sur mobile (US-3.3) -->
    <div class="view-toggle" role="group" aria-label="Mode d'affichage">
      <button
        type="button"
        class="view-toggle__btn bouton-biere"
        :class="{ 'view-toggle__btn--active': mobileView === 'list' }"
        :aria-pressed="mobileView === 'list'"
        @click="showView('list')"
      >
        Liste
      </button>
      <button
        type="button"
        class="view-toggle__btn bouton-biere"
        :class="{ 'view-toggle__btn--active': mobileView === 'map' }"
        :aria-pressed="mobileView === 'map'"
        @click="showView('map')"
      >
        Carte
      </button>
    </div>

    <div class="home__layout" :class="`home__layout--${mobileView}`">
      <section class="catalogue" :aria-busy="isLoading">
        <Loader v-if="isLoading" />
        <ErrorBanner v-else-if="error" :message="error" @retry="store.fetchBreweries()" />

        <div v-else-if="isEmpty" class="empty-state" role="status">
          <!-- Mode favoris sans aucun favori : message dédié -->
          <p v-if="filters.favoritesOnly && favoritesCount === 0" class="empty-state__title">
            Aucun favori pour l'instant
          </p>
          <p v-if="filters.favoritesOnly && favoritesCount === 0" class="empty-state__hint">
            Cliquez sur le cœur d'une brasserie pour l'ajouter à vos favoris.
          </p>
          <p v-else class="empty-state__title">
            {{
              filters.query
                ? 'Aucune brasserie trouvée pour cette recherche'
                : 'Aucune brasserie à afficher'
            }}
          </p>
          <p v-if="filters.query" class="empty-state__hint">
            « {{ filters.query }} » ne correspond à aucune brasserie. Vérifiez l'orthographe ou
            essayez un autre nom, une ville…
          </p>
          <button
            v-if="filters.query"
            type="button"
            class="empty-state__reset bouton-biere"
            @click="resetSearch"
          >
            Effacer la recherche
          </button>
        </div>

        <template v-else>
          <div class="catalogue__header">
            <p class="catalogue__count" role="status">
              <strong>{{ totalCount.toLocaleString('fr-FR') }}</strong>
              {{ totalCount > 1 ? 'brasseries trouvées' : 'brasserie trouvée' }}
            </p>
            <SortSelector />
          </div>
          <BreweryList :breweries="sortedBreweries" :user-location="userLocation" :tri="sortBy" />
          <Pagination
            :current-page="currentPage"
            :has-next-page="hasNextPage"
            @change-page="onChangePage"
          />
        </template>
      </section>

      <!-- Carte toujours montée (hors du v-if) pour ne pas recréer Leaflet à chaque chargement -->
      <aside class="home__map">
        <BreweryMap ref="mapRef" :breweries="sortedBreweries" :user-location="userLocation" />
      </aside>
    </div>
  </main>
</template>

<style scoped>
/* Même largeur et mêmes marges que les autres pages (US-4.1) */
.home {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px 32px;
}

.home__tete {
  position: relative;
  isolation: isolate;
  z-index: 1; /* les filtres ouverts passent devant la liste */
  padding: 56px 0 24px;
}

.home__tete h1 {
  font-size: clamp(1.5rem, 3vw, 2.5rem);
  color: var(--encre);
}

/* La bière va d'un bord à l'autre de l'écran ; sa mousse est celle de la barre du haut */
.home__biere {
  --mousse-h: 0px;
  position: absolute;
  inset: 0 calc(50% - 50vw) -30px;
  z-index: -1;
  overflow: hidden;
}

.home__biere .biere {
  bottom: 30px;
}

/* Bord du bas : une vague qui ondule */
.home__biere::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: -600px;
  right: 0;
  height: 31px;
  background: var(--vague) 0 0 / 600px 31px repeat-x;
  animation: onduler 9s linear infinite;
}

@keyframes onduler {
  to {
    transform: translateX(600px);
  }
}

.home__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  margin-top: 16px;
}

.home__search {
  flex: 1 1 280px;
  max-width: 480px;
}

/* Bouton Favoris : contour sombre, fond sombre quand le filtre est actif */
.home__favorites {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 16px;
  border: 1px solid #0b1527;
  border-radius: 4px;
  background: #ffffff;
  color: #0b1527;
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
}

.home__favorites svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}

.home__favorites--active {
  background: #0b1527;
  color: #ffffff;
}

/* Cœur rempli quand on affiche les favoris */
.home__favorites--active svg {
  fill: currentColor;
}

.home__filters {
  flex: 1 1 auto;
}

/* Maquette : liste à gauche, carte collante à droite ; carte sous la liste en dessous de 1024 px */
.home__layout {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: 24px;
  align-items: start;
  margin-top: 48px;
}

.home__map {
  position: sticky;
  top: 96px;
  height: 600px;
}

/* Breakpoints : desktop > 1024 px (liste + carte côte à côte),
   tablette 768–1024 px (carte sous la liste), mobile < 768 px (bascule Liste / Carte) */
@media (max-width: 1024px) {
  .home__layout {
    grid-template-columns: 1fr;
  }

  .home__map {
    position: static;
    height: 400px;
  }
}

/* Bascule Liste / Carte : masquée sur tablette et desktop */
.view-toggle {
  display: none;
}

@media (max-width: 767px) {
  /* Les filtres s'ouvrent sous toute la barre d'outils (FilterPanel.vue) */
  .home__toolbar {
    position: relative;
  }

  .home__search {
    flex-basis: 100%;
    max-width: none;
  }

  /* « Filtres » et « Favoris » côte à côte : la barre d'outils reste basse */
  .home__filters,
  .home__favorites {
    flex: 1 1 40%;
    justify-content: center;
  }

  .view-toggle {
    display: flex;
    gap: 4px;
    margin-top: 44px;
    padding: 4px;
    border-radius: 4px;
    background: #f1f5f9;
  }

  .view-toggle__btn {
    flex: 1;
    min-height: 44px;
    padding: 8px 12px;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: #475569;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }

  .view-toggle__btn--active {
    background: #0f172a;
    color: #fff;
  }

  .home__layout {
    margin-top: 16px;
  }

  /* Un seul panneau visible à la fois */
  .home__layout--list .home__map,
  .home__layout--map .catalogue {
    display: none;
  }

  .home__map {
    height: calc(100vh - 220px);
    /* dvh : hauteur réellement visible sur mobile (barre d'adresse comprise) */
    height: calc(100dvh - 220px);
    min-height: 360px;
  }
}

.catalogue {
  min-width: 0;
}

/* Maquette : compteur à gauche, « Trier par » à droite */
.catalogue__header {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin: 0 0 20px;
}

/* Maquette : « 245 brasseries trouvées », nombre en gras, police monospace */
.catalogue__count {
  margin: 0;
  color: #0b1527;
  font-family: ui-monospace, 'SFMono-Regular', 'JetBrains Mono', Menlo, Consolas, monospace;
  font-size: 0.8125rem;
}

.catalogue__count strong {
  font-weight: 700;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 48px 16px;
  text-align: center;
}

.empty-state__title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: #0f172a;
}

.empty-state__hint {
  margin: 0;
  color: #475569;
}

.empty-state__reset {
  margin-top: 8px;
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  background: #0f172a;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
</style>
