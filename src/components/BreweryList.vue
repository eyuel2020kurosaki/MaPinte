<script setup>
import { onBeforeUpdate, onUpdated, ref } from 'vue'
import BreweryCard from '@/components/BreweryCard.vue'
import { animationsActives } from '@/composables/useAnimations.js'
import { calculateDistanceKm } from '@/composables/useGeolocation.js'
import { vServir } from '@/directives/vServir.js'

const props = defineProps({
  // Brasseries à afficher, telles que renvoyées par l'API Open Brewery DB
  breweries: {
    type: Array,
    required: true,
  },
  // Position de l'utilisateur { lat, lng } (« Ma position actuelle ») ; null = pas de distance
  userLocation: {
    type: Object,
    default: null,
  },
  // Tri choisi : à chaque changement, toutes les cartes sautent
  tri: {
    type: String,
    default: '',
  },
})

const liste = ref(null)
let anciennesPlaces = new Map()
let ancienTri = props.tri

const cartes = () => [...liste.value.children]

// Tri ou favori retiré : on retient la place de chaque carte avant le changement…
onBeforeUpdate(() => {
  anciennesPlaces = new Map(cartes().map((carte) => [carte, carte.getBoundingClientRect()]))
})

// … puis chaque carte saute de son ancienne place à la nouvelle.
// Un nouveau tri les fait toutes sauter, même quand l'ordre reste le même (Nom A-Z).
onUpdated(() => {
  const nouveauTri = props.tri !== ancienTri
  ancienTri = props.tri
  if (!animationsActives.value) return

  cartes().forEach((carte, rang) => {
    const avant = anciennesPlaces.get(carte)
    if (!avant) return // carte qui vient d'arriver : v-servir s'en occupe
    carte.getAnimations().forEach((animation) => animation.cancel())
    const place = carte.getBoundingClientRect()
    const dx = avant.left - place.left
    let dy = avant.top - place.top
    if (!nouveauTri && !dx && !dy) return

    // Une carte qui arrive de très loin part du bord de l'écran, sinon on ne la verrait pas voler ;
    // celle qui quitte l'écran s'attarde un peu, et les deux se croisent.
    const ecran = window.innerHeight
    const seraVisible = place.top < ecran
    const etaitVisible = avant.top < ecran
    // Visible en vol, même si v-servir ne l'a pas encore servie
    if (seraVisible || etaitVisible) carte.firstElementChild.dataset.servi = 'deja'
    if (seraVisible) dy = Math.max(-ecran / 2, Math.min(ecran / 2, dy))
    const milieu = !seraVisible && etaitVisible ? dy + ecran * 0.35 : dy / 2
    sauter(carte, { dx, dy, milieu, rang })
  })
})

function sauter(carte, { dx, dy, milieu, rang }) {
  const penche = rang % 2 ? 5 : -5
  carte.animate(
    [
      { transform: `translate(${dx}px, ${dy}px)`, easing: 'ease-out' },
      {
        transform: `translate(${dx / 2}px, ${milieu - 50}px) rotate(${penche}deg) scale(1.08)`,
        easing: 'ease-in-out',
        offset: 0.45,
      },
      { transform: 'translate(0, 8px) scale(1.02, 0.96)', offset: 0.82 },
      { transform: 'none' },
    ],
    { duration: 850, delay: Math.min(rang, 6) * 45, fill: 'backwards' },
  )
}

// Distance en km jusqu'à la brasserie, ou null si pas de position ou pas de coordonnées
function distanceTo(brewery) {
  if (!props.userLocation) return null
  return calculateDistanceKm(
    props.userLocation.lat,
    props.userLocation.lng,
    brewery.latitude,
    brewery.longitude,
  )
}
</script>

<template>
  <ul ref="liste" class="brewery-list" role="list">
    <li v-for="brewery in breweries" :key="brewery.id" class="brewery-list__item">
      <BreweryCard v-servir :brewery="brewery" :distance="distanceTo(brewery)" />
    </li>
  </ul>
</template>

<style scoped>
/* Maquette : 2 colonnes de cartes (la carte Leaflet occupera la droite au Sprint 2), 1 colonne sur mobile */
.brewery-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.brewery-list__item {
  min-width: 0;
}

@media (max-width: 640px) {
  .brewery-list {
    grid-template-columns: 1fr;
  }
}
</style>
