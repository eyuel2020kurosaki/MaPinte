<script setup>
import { computed, onMounted, ref } from 'vue'
import Loader from '@/components/Loader.vue'
import ErrorBanner from '@/components/ErrorBanner.vue'
import SearchBar from '@/components/SearchBar.vue'
import BreweryList from '@/components/BreweryList.vue'
import Pagination from '@/components/Pagination.vue'
import BreweryMap from '@/components/BreweryMap.vue'
import { useGeolocation } from '@/composables/useGeolocation.js'
import { getBreweries, searchBreweries } from '@/services/breweryService.js'

const PER_PAGE = 12

const breweries = ref([])
const isLoading = ref(false)
const error = ref(null)

// Texte saisi dans la SearchBar (v-model) et dernier terme réellement envoyé à l'API
const searchQuery = ref('')
const activeQuery = ref('')

// Page courante, remise à 1 à chaque nouvelle recherche (utilisée par Pagination.vue, US-1.3)
const currentPage = ref(1)

// « Ma position actuelle » (US-2.3) : position GPS de l'utilisateur, erreur éventuelle
const { coords: userLocation, geoError, isLocating, getCurrentPosition } = useGeolocation()

// Numéro de la dernière requête : ignore les réponses arrivées dans le désordre
let lastRequestId = 0

async function loadBreweries() {
  const requestId = ++lastRequestId
  isLoading.value = true
  error.value = null
  try {
    const query = activeQuery.value
    const params = { page: currentPage.value, per_page: PER_PAGE }
    // Position connue et pas de recherche : brasseries triées par distance (by_dist)
    if (userLocation.value && !query) {
      params.by_dist = `${userLocation.value.lat},${userLocation.value.lng}`
    }
    const results = query ? await searchBreweries(query, params) : await getBreweries(params)
    if (requestId === lastRequestId) breweries.value = results
  } catch {
    if (requestId !== lastRequestId) return
    error.value = 'Impossible de charger les brasseries. Vérifiez votre connexion.'
    breweries.value = []
  } finally {
    if (requestId === lastRequestId) isLoading.value = false
  }
}

// Appelé par la SearchBar après le debounce (ou immédiatement avec '' via le bouton ×)
function onSearch(query) {
  activeQuery.value = query
  currentPage.value = 1
  loadBreweries()
}

function resetSearch() {
  searchQuery.value = ''
  onSearch('')
}

// Demande la position GPS puis recharge les brasseries les plus proches ;
// en cas de refus, geoError s'affiche sous le bouton et le catalogue reste utilisable
async function locateMe() {
  const position = await getCurrentPosition()
  if (!position) return
  currentPage.value = 1
  loadBreweries()
}

// Une page pleine (PER_PAGE résultats) signifie qu'il peut y avoir une page suivante
const hasNextPage = computed(() => breweries.value.length === PER_PAGE)

// Appelé par Pagination.vue (@change-page) : charge la page demandée
function onChangePage(page) {
  currentPage.value = page
  loadBreweries()
}

// Aucun résultat après un chargement réussi
const isEmpty = computed(() => !isLoading.value && !error.value && breweries.value.length === 0)

onMounted(loadBreweries)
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
    </div>
    <p v-if="geoError" class="home__geo-error" role="status">{{ geoError }}</p>

    <div class="home__layout">
      <section class="catalogue" :aria-busy="isLoading">
        <Loader v-if="isLoading" />
        <ErrorBanner v-else-if="error" :message="error" @retry="loadBreweries" />

        <div v-else-if="isEmpty" class="empty-state" role="status">
          <p class="empty-state__title">
            {{
              activeQuery
                ? 'Aucune brasserie trouvée pour cette recherche'
                : 'Aucune brasserie à afficher'
            }}
          </p>
          <p v-if="activeQuery" class="empty-state__hint">
            « {{ activeQuery }} » ne correspond à aucune brasserie. Vérifiez l'orthographe ou
            essayez un autre nom, une ville…
          </p>
          <button v-if="activeQuery" type="button" class="empty-state__reset" @click="resetSearch">
            Effacer la recherche
          </button>
        </div>

        <template v-else>
          <p class="catalogue__count" role="status">
            <strong>{{ breweries.length }}</strong>
            {{ breweries.length > 1 ? 'brasseries trouvées' : 'brasserie trouvée' }}
          </p>
          <BreweryList :breweries="breweries" :user-location="userLocation" />
          <Pagination
            :current-page="currentPage"
            :has-next-page="hasNextPage"
            @change-page="onChangePage"
          />
        </template>
      </section>

      <!-- Carte toujours montée (hors du v-if) pour ne pas recréer Leaflet à chaque chargement -->
      <aside class="home__map">
        <BreweryMap :breweries="breweries" :user-location="userLocation" />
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
