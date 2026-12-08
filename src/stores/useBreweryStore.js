import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { getBreweries, searchBreweries } from '@/services/breweryService.js'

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

  // --- Getters ---
  const hasNextPage = computed(() => breweries.value.length === PER_PAGE)
  const isEmpty = computed(
    () => !isLoading.value && !error.value && breweries.value.length === 0,
  )
  const favoritesCount = computed(() => favorites.value.length)

  // --- Actions ---
  async function fetchBreweries() {
    const requestId = ++lastRequestId
    isLoading.value = true
    error.value = null

    try {
      const query = filters.value.query.trim()
      const params = {
        page: currentPage.value,
        per_page: PER_PAGE,
      }

      if (!query) {
        if (filters.value.type) params.by_type = filters.value.type
        if (filters.value.country) params.by_country = filters.value.country
        if (filters.value.city) params.by_city = filters.value.city
        if (userLocation.value) {
          params.by_dist = `${userLocation.value.lat},${userLocation.value.lng}`
        }
      }

      const results = query ? await searchBreweries(query, params) : await getBreweries(params)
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
    hasNextPage,
    isEmpty,
    favoritesCount,
    fetchBreweries,
    isFavorite,
    toggleFavorite,
    resetFilters,
    setSearchQuery,
    setPage,
    setUserLocation,
  }
})
