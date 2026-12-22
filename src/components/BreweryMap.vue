<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Marqueur dessiné pour MaPinte : une goutte de bière avec sa mousse
import marqueur from '@/assets/images/marqueur.svg'
import { attenteRideau } from '@/composables/useRideau.js'

const props = defineProps({
  // Brasseries à afficher (format Open Brewery DB : latitude / longitude en string)
  breweries: {
    type: Array,
    default: () => [],
  },
  // Position de l'utilisateur { lat, lng } (cf. useGeolocation), ou null
  userLocation: {
    type: Object,
    default: null,
  },
})

// Centre par défaut (Suisse) tant qu'aucune brasserie / position n'est connue
const DEFAULT_CENTER = [46.8, 8.2]
const DEFAULT_ZOOM = 7

const breweryIcon = L.icon({
  iconUrl: marqueur,
  iconSize: [34, 46],
  iconAnchor: [17, 45],
  popupAnchor: [0, -40],
  className: 'marqueur',
})

const router = useRouter()

const mapContainer = ref(null)
let map = null
let breweriesLayer = null
let userMarker = null
let resizeObserver = null

// Échappe le texte venant de l'API avant de l'injecter dans le HTML du popup
function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

// Infobulle : nom, type, ville / pays et lien vers la fiche (test d'acceptation US-2.3)
function popupContent(brewery) {
  const location = [brewery.city, brewery.country].filter(Boolean).map(escapeHtml).join(', ')
  const type = brewery.brewery_type ? `<br><small>${escapeHtml(brewery.brewery_type)}</small>` : ''
  const id = encodeURIComponent(brewery.id)
  return (
    `<strong>${escapeHtml(brewery.name)}</strong>${type}${location ? `<br>${location}` : ''}` +
    `<br><a href="/brewery/${id}" data-brewery-id="${id}">Voir la fiche</a>`
  )
}

// Retourne [lat, lng] ou null si la brasserie n'a pas de coordonnées valides
function getLatLng(brewery) {
  if (!brewery) return null
  const rawLat = brewery.latitude
  const rawLng = brewery.longitude
  if (rawLat == null || rawLng == null) return null
  if (String(rawLat).trim() === '' || String(rawLng).trim() === '') return null
  const lat = Number(rawLat)
  const lng = Number(rawLng)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null
  return [lat, lng]
}

// Recrée les marqueurs + popups à partir de la liste de brasseries
function updateBreweryMarkers() {
  if (!map) return
  breweriesLayer.clearLayers()
  const attente = attenteRideau()

  const points = []
  for (const brewery of props.breweries) {
    const latLng = getLatLng(brewery)
    if (!latLng) continue
    const marker = L.marker(latLng, { icon: breweryIcon, title: brewery.name })
      .bindPopup(popupContent(brewery))
      .addTo(breweriesLayer)
    // Les marqueurs tombent un par un
    marker.getElement().style.animationDelay = `${attente + points.length * 70}ms`
    points.push(latLng)
  }

  if (
    props.userLocation &&
    Number.isFinite(Number(props.userLocation.lat)) &&
    Number.isFinite(Number(props.userLocation.lng))
  ) {
    points.push([Number(props.userLocation.lat), Number(props.userLocation.lng)])
  }

  if (points.length > 0) {
    // animate: false : la carte est cadrée d'un coup, puis les marqueurs tombent. (Un zoom animé encore
    // en cours quand on quitte la page provoquait une erreur dans Leaflet.)
    map.fitBounds(points, { padding: [32, 32], maxZoom: 14, animate: false })
  }
}

// Affiche / déplace / retire le marqueur bleu de l'utilisateur
function updateUserMarker() {
  if (!map) return
  const location = props.userLocation

  if (!location) {
    userMarker?.remove()
    userMarker = null
    return
  }

  const latLng = [location.lat, location.lng]
  if (userMarker) {
    userMarker.setLatLng(latLng)
  } else {
    userMarker = L.circleMarker(latLng, {
      radius: 9,
      color: '#ffffff',
      weight: 3,
      fillColor: '#2563eb',
      fillOpacity: 1,
    })
      .bindPopup('Vous êtes ici')
      .addTo(map)
  }
}

onMounted(() => {
  map = L.map(mapContainer.value, { zoomControl: true, minZoom: 2 }).setView(
    DEFAULT_CENTER,
    DEFAULT_ZOOM,
  )

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map)

  breweriesLayer = L.layerGroup().addTo(map)

  // Leaflet mesure le conteneur à la création : si la mise en page change ensuite
  // (grille, passage mobile/desktop), il faut lui redemander la taille, sinon
  // seule une partie des tuiles s'affiche.
  resizeObserver = new ResizeObserver(() => map?.invalidateSize())
  resizeObserver.observe(mapContainer.value)

  // Lien « Voir la fiche » des infobulles : navigation SPA (sans recharger la page)
  map.on('popupopen', (event) => {
    const link = event.popup.getElement()?.querySelector('a[data-brewery-id]')
    link?.addEventListener('click', (clickEvent) => {
      clickEvent.preventDefault()
      router.push(`/brewery/${link.dataset.breweryId}`)
    })
  })

  updateUserMarker()
  updateBreweryMarkers()
})

// Appelé par le parent quand la carte redevient visible (bascule Liste / Carte sur mobile) :
// tant qu'elle est masquée (display: none), Leaflet mesure un conteneur de 0 px et
// fitBounds calcule un mauvais zoom. On redemande la taille puis on recadre les marqueurs.
function refresh() {
  if (!map) return
  map.invalidateSize()
  updateBreweryMarkers()
}

defineExpose({ refresh })

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  map?.remove()
  map = null
})

// Rafraîchit les marqueurs quand la liste de brasseries change (recherche, pagination…)
watch(() => props.breweries, updateBreweryMarkers, { deep: true })

watch(
  () => props.userLocation,
  () => {
    updateUserMarker()
    updateBreweryMarkers()
  },
  { deep: true },
)
</script>

<template>
  <div ref="mapContainer" class="brewery-map" role="region" aria-label="Carte des brasseries"></div>
</template>

<style scoped>
.brewery-map {
  width: 100%;
  height: 100%;
  min-height: 400px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  /* Leaflet donne un z-index de 1000 à ses boutons : on garde ces couches dans la carte,
     sinon elles passent par-dessus la barre du haut et le menu mobile */
  isolation: isolate;
}

/* Leaflet place les marqueurs avec transform : la chute utilise translate et scale */
.brewery-map :deep(.marqueur) {
  transform-origin: 50% 100%;
  animation: tomber 700ms backwards;
}

@keyframes tomber {
  from {
    opacity: 0;
    translate: 0 -420px;
    animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.6);
  }
  20% {
    opacity: 1;
  }
  55% {
    translate: 0 0;
    scale: 1.35 0.6;
  }
  75% {
    translate: 0 -22px;
    scale: 0.92 1.1;
  }
  90% {
    translate: 0 0;
    scale: 1.1 0.9;
  }
}
</style>
