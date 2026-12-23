import api from './api.js'

/**
 * Récupère une liste paginée/filtrée de brasseries depuis l'API Open Brewery DB.
 * @param {Object} [params={}] - Paramètres de requête (page, per_page, by_type, by_country, by_city, by_dist, etc.)
 * @returns {Promise<Array>} Liste des brasseries
 */
export async function getBreweries(params = {}) {
  const response = await api.get('/', { params })
  return response.data
}

/**
 * Recherche des brasseries par mot-clé.
 * @param {string} query - Terme de recherche
 * @param {Object} [params={}] - Paramètres de requête complémentaires (page, per_page, etc.)
 * @returns {Promise<Array>} Liste des brasseries correspondantes
 */
export async function searchBreweries(query, params = {}) {
  const response = await api.get('/search', {
    params: { ...params, query },
  })
  return response.data
}

/**
 * Récupère une brasserie par son identifiant.
 * @param {string} id - Identifiant de la brasserie (ex. route.params.id)
 * @returns {Promise<Object>} La brasserie
 */
export async function getBreweryById(id) {
  const response = await api.get(`/${encodeURIComponent(id)}`)
  return response.data
}

/**
 * Récupère les métadonnées du catalogue (notamment `total`) selon les filtres actifs.
 * @param {Object} [params={}] - Paramètres de filtrage (by_type, by_country, by_city, etc.)
 * @returns {Promise<{ total: number }>} Métadonnées renvoyées par GET /breweries/meta
 */
export async function getBreweryMeta(params = {}) {
  const response = await api.get('/meta', { params })
  return response.data
}
