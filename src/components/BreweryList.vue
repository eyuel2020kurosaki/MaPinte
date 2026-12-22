<script setup>
import { ref, watch } from 'vue'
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

// TransitionGroup fait glisser les cartes vers leur nouvelle place (transform) ;
// ici on ajoute le saut (translate, scale, rotate), même si l'ordre n'a pas changé.
watch(
  () => props.tri,
  () => {
    if (!animationsActives.value) return
    ;[...liste.value.$el.children].forEach((carte, rang) => {
      const sens = rang % 2 ? 1 : -1
      carte.animate(
        [
          { translate: '0 0', scale: 1, rotate: '0deg', easing: 'ease-out' },
          {
            translate: '0 -46px',
            scale: 1.08,
            rotate: `${sens * 5}deg`,
            offset: 0.4,
            easing: 'ease-in',
          },
          { translate: '0 6px', scale: 0.96, rotate: `${sens * -1}deg`, offset: 0.8 },
          { translate: '0 0', scale: 1, rotate: '0deg' },
        ],
        { duration: 850, delay: Math.min(rang, 6) * 45 },
      )
    })
  },
  { flush: 'post' },
)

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
  <!-- TransitionGroup : lors d'un tri, les cartes glissent vers leur nouvelle place en se croisant -->
  <TransitionGroup ref="liste" tag="ul" name="carte" class="brewery-list" role="list">
    <li v-for="brewery in breweries" :key="brewery.id" class="brewery-list__item">
      <BreweryCard v-servir :brewery="brewery" :distance="distanceTo(brewery)" />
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

/* Tri : chaque carte va vers sa nouvelle place, une sur deux passe devant */
.carte-move {
  transition: transform 850ms cubic-bezier(0.5, 0, 0.2, 1);
}

.carte-move:nth-child(even) {
  position: relative;
  z-index: 1;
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
