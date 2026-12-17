import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { getBreweries, searchBreweries } from '../services/breweryService.js'
import { calculateDistanceKm } from '../composables/useGeolocation.js'

const PER_PAGE = 12
const FAVORITES_STORAGE_KEY = 'mapinte:favorites'

/**
 * Charge la liste des favoris persistée dans localStorage sans faire planter l'app
 * si le stockage est indisponible ou contient du JSON invalide.
 */
function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function getBreweryId(breweryOrId) {
  return typeof breweryOrId === 'object' ? breweryOrId?.id : breweryOrId
}

/**
 * Filtre une brasserie côté client selon les critères actifs (utilisé pour les favoris
 * ou lorsqu'une recherche textuelle est combinée à des filtres).
 */
function matchesFilters(brewery, activeFilters) {
  const query = activeFilters.query.trim().toLowerCase()
  if (query) {
    const haystack = [brewery.name, brewery.city, brewery.country]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    if (!haystack.includes(query)) return false
  }
  if (activeFilters.type && brewery.brewery_type !== activeFilters.type) return false
  if (
    activeFilters.country &&
    brewery.country?.toLowerCase() !== activeFilters.country.trim().toLowerCase()
  ) {
    return false
  }
  if (
    activeFilters.city &&
    !brewery.city?.toLowerCase().includes(activeFilters.city.trim().toLowerCase())
  ) {
    return false
  }
  return true
}

export const useBreweryStore = defineStore('brewery', () => {
  // --- State ---
  const breweries = ref([])
  const favorites = ref(loadFavorites())
  const filters = ref({
    query: '',
    type: '',
    country: '',
    city: '',
    favoritesOnly: false,
  })
  // Valeurs attendues : 'default' | 'name-asc' | 'name-desc' | 'distance'
  const sortBy = ref('default')
  const currentPage = ref(1)
  const userLocation = ref(null)
  const isLoading = ref(false)
  const error = ref(null)

  // Numéro de la dernière requête : ignore les réponses arrivées dans le désordre
  let lastRequestId = 0

  // --- Synchronisation automatique de favorites avec localStorage ---
  watch(
    favorites,
    (newFavorites) => {
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(newFavorites))
      } catch {
        // Ignore les erreurs de quota ou de navigation privée
      }
    },
    { deep: true },
  )

  /**
   * Construit dynamiquement l'objet params pour Axios en omettant les filtres vides.
   */
  function buildApiParams() {
    const params = {
      page: currentPage.value,
      per_page: PER_PAGE,
    }

    const type = filters.value.type.trim()
    const country = filters.value.country.trim()
    const city = filters.value.city.trim()

    if (type) params.by_type = type
    if (country) params.by_country = country
    if (city) params.by_city = city
    if (userLocation.value) {
      params.by_dist = `${userLocation.value.lat},${userLocation.value.lng}`
    }

    return params
  }

  // --- Getters ---
  const sortedBreweries = computed(() => {
    const query = filters.value.query.trim()
    let list = filters.value.favoritesOnly ? [...favorites.value] : [...breweries.value]

    // Pour les favoris (locaux) ou une recherche /search (qui n'accepte pas by_type/by_country/by_city),
    // on applique les filtres complémentaires côté client.
    if (filters.value.favoritesOnly) {
      list = list.filter((brewery) => matchesFilters(brewery, filters.value))
    } else if (query && (filters.value.type || filters.value.country || filters.value.city)) {
      list = list.filter((brewery) => matchesFilters(brewery, { ...filters.value, query: '' }))
    }

    const mode = sortBy.value
    if (mode === 'name-asc' || mode === 'az' || mode === 'name_asc') {
      return list.sort((a, b) =>
        (a.name || '').localeCompare(b.name || '', 'fr', { sensitivity: 'base' }),
      )
    }

    if (mode === 'name-desc' || mode === 'za' || mode === 'name_desc') {
      return list.sort((a, b) =>
        (b.name || '').localeCompare(a.name || '', 'fr', { sensitivity: 'base' }),
      )
    }

    if ((mode === 'distance' || mode === 'dist' || mode === 'distance-asc') && userLocation.value) {
      const { lat, lng } = userLocation.value
      return list.sort((a, b) => {
        const distA = calculateDistanceKm(lat, lng, a.latitude, a.longitude) ?? Infinity
        const distB = calculateDistanceKm(lat, lng, b.latitude, b.longitude) ?? Infinity
        return distA - distB
      })
    }

    return list
  })

  const hasNextPage = computed(() =>
    filters.value.favoritesOnly ? false : breweries.value.length === PER_PAGE,
  )
  const isEmpty = computed(
    () => !isLoading.value && !error.value && sortedBreweries.value.length === 0,
  )
  const favoritesCount = computed(() => favorites.value.length)
  const activeFiltersCount = computed(
    () =>
      [
        filters.value.type.trim(),
        filters.value.country.trim(),
        filters.value.city.trim(),
        filters.value.favoritesOnly,
      ].filter(Boolean).length,
  )

  // --- Actions ---
  async function fetchBreweries() {
    const requestId = ++lastRequestId
    isLoading.value = true
    error.value = null

    try {
      const query = filters.value.query.trim()
      const results = query
        ? await searchBreweries(query, { page: currentPage.value, per_page: PER_PAGE })
        : await getBreweries(buildApiParams())

      if (requestId === lastRequestId) {
        breweries.value = results
      }
    } catch {
      if (requestId !== lastRequestId) return
      error.value = 'Impossible de charger les brasseries. Vérifiez votre connexion.'
      breweries.value = []
    } finally {
      if (requestId === lastRequestId) {
        isLoading.value = false
      }
    }
  }

  function isFavorite(breweryOrId) {
    const id = getBreweryId(breweryOrId)
    if (!id) return false
    return favorites.value.some((item) => getBreweryId(item) === id)
  }

  function toggleFavorite(breweryOrId) {
    const id = getBreweryId(breweryOrId)
    if (!id) return

    const existingIndex = favorites.value.findIndex((item) => getBreweryId(item) === id)
    if (existingIndex !== -1) {
      favorites.value.splice(existingIndex, 1)
      return
    }

    const breweryObject =
      typeof breweryOrId === 'object'
        ? breweryOrId
        : breweries.value.find((item) => item.id === id) || { id }
    favorites.value.push(breweryObject)
  }

  function setFilters(partialFilters) {
    filters.value = { ...filters.value, ...partialFilters }
    currentPage.value = 1
    if (filters.value.favoritesOnly) return Promise.resolve()
    return fetchBreweries()
  }

  function setSortBy(newSortBy) {
    sortBy.value = newSortBy
  }

  function resetFilters() {
    filters.value = {
      query: '',
      type: '',
      country: '',
      city: '',
      favoritesOnly: false,
    }
    sortBy.value = 'default'
    currentPage.value = 1
    return fetchBreweries()
  }

  function setSearchQuery(query) {
    filters.value.query = query
    currentPage.value = 1
    if (filters.value.favoritesOnly) return Promise.resolve()
    return fetchBreweries()
  }

  function setPage(page) {
    currentPage.value = page
    return fetchBreweries()
  }

  function setUserLocation(coords) {
    userLocation.value = coords
    currentPage.value = 1
    return fetchBreweries()
  }

  return {
    breweries,
    favorites,
    filters,
    sortBy,
    currentPage,
    userLocation,
    isLoading,
    error,
    sortedBreweries,
    hasNextPage,
    isEmpty,
    favoritesCount,
    activeFiltersCount,
    buildApiParams,
    fetchBreweries,
    isFavorite,
    toggleFavorite,
    setFilters,
    setSortBy,
    resetFilters,
    setSearchQuery,
    setPage,
    setUserLocation,
  }
})
