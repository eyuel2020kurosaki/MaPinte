import { ref } from 'vue'

const EARTH_RADIUS_KM = 6371

const GEO_ERROR_MESSAGES = {
  1: "L'accès à la géolocalisation a été refusé.",
  2: 'Impossible de déterminer votre position actuelle.',
  3: 'La demande de géolocalisation a expiré.',
}

function toRadians(degrees) {
  return (degrees * Math.PI) / 180
}

/**
 * Calcule la distance à vol d'oiseau en kilomètres entre deux points GPS
 * via la formule de Haversine.
 * Retourne null si l'une des coordonnées est manquante ou invalide.
 *
 * @param {number|string} lat1 - Latitude du point de départ
 * @param {number|string} lng1 - Longitude du point de départ
 * @param {number|string} lat2 - Latitude du point d'arrivée
 * @param {number|string} lng2 - Longitude du point d'arrivée
 * @returns {number|null} Distance en kilomètres, ou null si coordonnées invalides
 */
export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  if (lat1 == null || lng1 == null || lat2 == null || lng2 == null) return null
  if (lat1 === '' || lng1 === '' || lat2 === '' || lng2 === '') return null

  const nLat1 = Number(lat1)
  const nLng1 = Number(lng1)
  const nLat2 = Number(lat2)
  const nLng2 = Number(lng2)

  if (
    !Number.isFinite(nLat1) ||
    !Number.isFinite(nLng1) ||
    !Number.isFinite(nLat2) ||
    !Number.isFinite(nLng2)
  ) {
    return null
  }

  const dLat = toRadians(nLat2 - nLat1)
  const dLng = toRadians(nLng2 - nLng1)

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(nLat1)) * Math.cos(toRadians(nLat2)) * Math.sin(dLng / 2) ** 2

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return EARTH_RADIUS_KM * c
}

/**
 * Composable Vue pour récupérer la position GPS de l'utilisateur
 * et calculer des distances en kilomètres.
 */
export function useGeolocation() {
  // Coordonnées de l'utilisateur : { lat, lng } ou null
  const coords = ref(null)
  // Message d'erreur lisible en cas de refus ou d'échec
  const geoError = ref(null)
  // Indique qu'une demande de géolocalisation est en cours
  const isLocating = ref(false)

  /**
   * Lance navigator.geolocation.getCurrentPosition() de façon asynchrone.
   * Met à jour coords, geoError et isLocating.
   *
   * @param {PositionOptions} [options]
   * @returns {Promise<{ lat: number, lng: number }|null>}
   */
  async function getCurrentPosition(
    options = { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
  ) {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      geoError.value = "La géolocalisation n'est pas supportée par votre navigateur."
      return null
    }

    isLocating.value = true
    geoError.value = null

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          coords.value = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
          isLocating.value = false
          resolve(coords.value)
        },
        (error) => {
          geoError.value =
            GEO_ERROR_MESSAGES[error.code] || 'Erreur lors de la récupération de votre position.'
          isLocating.value = false
          resolve(null)
        },
        options,
      )
    })
  }

  return {
    coords,
    geoError,
    isLocating,
    getCurrentPosition,
    calculateDistanceKm,
  }
}
