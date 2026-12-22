<script setup>
import BreweryCard from '@/components/BreweryCard.vue'
import { calculateDistanceKm } from '@/composables/useGeolocation.js'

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
})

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
  <!-- TransitionGroup : les cartes apparaissent en douceur et glissent à leur place lors d'un tri -->
  <TransitionGroup tag="ul" name="carte" appear class="brewery-list" role="list">
    <li v-for="brewery in breweries" :key="brewery.id" class="brewery-list__item">
      <BreweryCard :brewery="brewery" :distance="distanceTo(brewery)" />
    </li>
  </TransitionGroup>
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

/* Apparition : fondu et légère montée */
.carte-enter-active {
  transition:
    opacity var(--anim-normale) var(--anim-courbe),
    transform var(--anim-normale) var(--anim-courbe);
}

/* Une carte sur deux arrive juste après sa voisine */
.carte-enter-active:nth-child(even) {
  transition-delay: var(--anim-decalage);
}

.carte-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

/* Tri : chaque carte glisse vers sa nouvelle place */
.carte-move {
  transition: transform var(--anim-normale) var(--anim-courbe);
}

/* Favori retiré : la carte disparaît tout de suite et les autres prennent sa place */
.carte-leave-active {
  display: none;
}

@media (max-width: 640px) {
  .brewery-list {
    grid-template-columns: 1fr;
  }
}
</style>
