<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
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
  filters,
  currentPage,
  userLocation,
  isLoading,
  error,
  hasNextPage,
  isEmpty,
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
    <h1>Bienvenue sur Mapinte</h1>

    <div class="home__toolbar">
      <SearchBar v-model="searchQuery" class="home__search" @search="onSearch" />
      <!-- Filtres Type / Pays / Ville, « Ma position actuelle » et « Réinitialiser » (US-3.2) -->
      <FilterPanel class="home__filters" />
    </div>

    <!-- Bascule Liste / Carte, visible uniquement sur mobile (US-3.3) -->
    <div class="view-toggle" role="group" aria-label="Mode d'affichage">
      <button
        type="button"
        class="view-toggle__btn"
        :class="{ 'view-toggle__btn--active': mobileView === 'list' }"
        :aria-pressed="mobileView === 'list'"
        @click="showView('list')"
      >
        Liste
      </button>
      <button
        type="button"
        class="view-toggle__btn"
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
          <p class="empty-state__title">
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
            class="empty-state__reset"
            @click="resetSearch"
          >
            Effacer la recherche
          </button>
        </div>

        <template v-else>
          <div class="catalogue__header">
            <p class="catalogue__count" role="status">
              <strong>{{ sortedBreweries.length }}</strong>
              {{ sortedBreweries.length > 1 ? 'brasseries trouvées' : 'brasserie trouvée' }}
            </p>
            <SortSelector />
          </div>
          <BreweryList :breweries="sortedBreweries" :user-location="userLocation" />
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
.home {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 16px;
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

.home__filters {
  flex: 1 1 auto;
}

/* Maquette : liste à gauche, carte collante à droite ; carte sous la liste en dessous de 1024 px */
.home__layout {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: 24px;
  align-items: start;
  margin-top: 24px;
}

.home__map {
  position: sticky;
  top: 72px;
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
  .home {
    padding: 20px 12px;
  }

  .view-toggle {
    display: flex;
    gap: 4px;
    margin-top: 16px;
    padding: 4px;
    border-radius: 10px;
    background: #f1f5f9;
  }

  .view-toggle__btn {
    flex: 1;
    min-height: 44px;
    padding: 8px 12px;
    border: none;
    border-radius: 8px;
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

  .view-toggle__btn:focus-visible {
    outline: 3px solid #b8860b;
    outline-offset: 2px;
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
  color: #64748b;
}

.empty-state__reset {
  margin-top: 8px;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  background: #0f172a;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.empty-state__reset:hover {
  background: #1e293b;
}

.empty-state__reset:focus-visible {
  outline: 3px solid #b8860b;
  outline-offset: 2px;
}
</style>
