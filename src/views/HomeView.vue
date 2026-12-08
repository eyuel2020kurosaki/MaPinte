<script setup>
import { onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import Loader from '@/components/Loader.vue'
import ErrorBanner from '@/components/ErrorBanner.vue'
import SearchBar from '@/components/SearchBar.vue'
import BreweryList from '@/components/BreweryList.vue'
import Pagination from '@/components/Pagination.vue'
import BreweryMap from '@/components/BreweryMap.vue'
import { useGeolocation } from '@/composables/useGeolocation.js'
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

// « Ma position actuelle » (US-2.3) : demande la position GPS puis met à jour le store
const { geoError, isLocating, getCurrentPosition } = useGeolocation()

// Appelé par la SearchBar après le debounce (ou immédiatement avec '' via le bouton ×)
function onSearch(query) {
  store.setSearchQuery(query)
}

function resetSearch() {
  searchQuery.value = ''
  store.setSearchQuery('')
}

// Demande la position GPS puis recharge les brasseries les plus proches ;
// en cas de refus, geoError s'affiche sous le bouton et le catalogue reste utilisable
async function locateMe() {
  const position = await getCurrentPosition()
  if (!position) return
  store.setUserLocation(position)
}

// Bouton « Favoris » (US-3.1) : affiche seulement les favoris, ou revient au catalogue.
// setFilters remet la page à 1 et recharge l'API quand on quitte le mode favoris.
function toggleFavoritesOnly() {
  store.setFilters({ favoritesOnly: !filters.value.favoritesOnly })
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
      <button type="button" class="home__locate" :disabled="isLocating" @click="locateMe">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          <circle cx="12" cy="12" r="7" />
        </svg>
        {{ isLocating ? 'Localisation…' : 'Ma position actuelle' }}
      </button>
      <!-- Filtre Favoris : bouton bascule (aria-pressed), avec le nombre de favoris -->
      <button
        type="button"
        class="home__favorites"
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
    <p v-if="geoError" class="home__geo-error" role="status">{{ geoError }}</p>

    <div class="home__layout">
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
            class="empty-state__reset"
            @click="resetSearch"
          >
            Effacer la recherche
          </button>
        </div>

        <template v-else>
          <p class="catalogue__count" role="status">
            <strong>{{ sortedBreweries.length }}</strong>
            {{ sortedBreweries.length > 1 ? 'brasseries trouvées' : 'brasserie trouvée' }}
          </p>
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
        <BreweryMap :breweries="sortedBreweries" :user-location="userLocation" />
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

/* Bouton Favoris : contour sombre, fond sombre quand le filtre est actif */
.home__favorites {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 16px;
  border: 1px solid #0b1527;
  border-radius: 10px;
  background: #ffffff;
  color: #0b1527;
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 600;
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

.home__favorites:focus-visible {
  outline: 3px solid #b8860b;
  outline-offset: 2px;
}

.home__locate {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 16px;
  border: none;
  border-radius: 10px;
  background: #0b1527;
  color: #ffffff;
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
}

.home__locate:hover {
  background: #1e2a44;
}

.home__locate:disabled {
  opacity: 0.7;
  cursor: progress;
}

.home__locate:focus-visible {
  outline: 3px solid #b8860b;
  outline-offset: 2px;
}

.home__locate svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

/* Message discret si la géolocalisation est refusée ou indisponible (US-2.3) */
.home__geo-error {
  margin: 8px 0 0;
  color: #64748b;
  font-size: 0.875rem;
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

@media (max-width: 1024px) {
  .home__layout {
    grid-template-columns: 1fr;
  }

  .home__map {
    position: static;
    height: 400px;
  }
}

.catalogue {
  min-width: 0;
}

/* Maquette : « 245 brasseries trouvées », nombre en gras, police monospace */
.catalogue__count {
  margin: 0 0 20px;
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
