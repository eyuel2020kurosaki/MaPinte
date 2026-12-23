<script setup>
// Bouton cœur réutilisable : ajoute / retire une brasserie des favoris.
// Utilisé dans BreweryCard.vue (liste) et BreweryDetailView.vue (fiche).
import { computed, ref } from 'vue'
import { animationsActives } from '@/composables/useAnimations.js'
import { useBreweryStore } from '@/stores/useBreweryStore.js'

const props = defineProps({
  // La brasserie concernée (objet complet, pour pouvoir l'afficher dans la vue Favoris)
  brewery: {
    type: Object,
    required: true,
  },
})

// Le store Pinia contient la liste des favoris (sauvegardée dans localStorage)
const store = useBreweryStore()

// true si cette brasserie est déjà dans les favoris → cœur plein
const isFav = computed(() => store.isFavorite(props.brewery))

// Texte lu par les lecteurs d'écran, change selon l'état
const label = computed(() =>
  isFav.value
    ? `Retirer ${props.brewery.name} des favoris`
    : `Ajouter ${props.brewery.name} aux favoris`,
)

// Vrai juste après un ajout : le cœur bat et éclate en bulles (pas au chargement de la page)
const vientDetreAjoute = ref(false)

// Au clic : stopPropagation empêche le clic de « remonter » jusqu'à la carte
// (et donc d'ouvrir la fiche), preventDefault évite toute navigation de lien.
function onClick(event) {
  event.stopPropagation()
  event.preventDefault()
  store.toggleFavorite(props.brewery)
  vientDetreAjoute.value = isFav.value && animationsActives.value
}
</script>

<template>
  <!-- aria-pressed indique si le bouton est « activé » (favori) ou non -->
  <button
    type="button"
    class="favorite-btn"
    :class="{ 'favorite-btn--active': isFav, 'favorite-btn--bat': vientDetreAjoute }"
    :aria-pressed="isFav"
    :aria-label="label"
    :title="label"
    @click="onClick"
  >
    <!-- Cœur : rempli si favori, contour sinon -->
    <svg viewBox="0 0 24 24" aria-hidden="true" @animationend="vientDetreAjoute = false">
      <path
        d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
      />
    </svg>
    <!-- 14 bulles qui partent en rond ; --n donne sa direction à chacune -->
    <template v-if="vientDetreAjoute">
      <i v-for="n in 14" :key="n" class="favorite-btn__bulle" :style="{ '--n': n }"></i>
    </template>
  </button>
</template>

<style scoped>
/* Zone cliquable de 36 px, sans fond : seul le cœur est visible */
.favorite-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #475569;
  cursor: pointer;
  transition:
    background-color 200ms ease,
    color 200ms ease,
    scale 500ms var(--rebond);
}

@media (hover: hover) {
  .favorite-btn:hover {
    background: rgb(245 181 46 / 0.35);
    scale: calc(var(--bouton-survol) * var(--bouton-survol));
  }
}

.favorite-btn:active {
  scale: var(--bouton-appui);
  transition-duration: 200ms, 200ms, 80ms;
}

/* fill transparent (et non none) : le cœur peut ainsi se remplir en douceur */
.favorite-btn svg {
  width: 22px;
  height: 22px;
  fill: transparent;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linejoin: round;
  transition: fill 200ms ease;
}

/* État favori : cœur rouge rempli */
.favorite-btn--active {
  color: #be123c;
}

.favorite-btn--active svg {
  fill: currentColor;
}

/* Favori ajouté : deux battements, et des bulles qui s'échappent puis éclatent */
.favorite-btn--bat svg {
  animation: coeur-bat 900ms ease-out;
}

.favorite-btn__bulle {
  --taille: 9px;
  position: absolute;
  top: calc(50% - var(--taille) / 2);
  left: calc(50% - var(--taille) / 2);
  width: var(--taille);
  height: var(--taille);
  border: 1.5px solid #c9780f;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 30%, #ffffff 12%, #ffe29a 30%, #f0aa22);
  opacity: 0;
  pointer-events: none;
  animation: bulle-part 800ms 90ms cubic-bezier(0.15, 0.7, 0.4, 1);
}

.favorite-btn__bulle:nth-of-type(3n) {
  --taille: 15px;
  --loin: 62px;
}

.favorite-btn__bulle:nth-of-type(3n + 1) {
  --taille: 6px;
  --loin: 36px;
}

@keyframes coeur-bat {
  20% {
    transform: scale(1.9);
  }
  42% {
    transform: scale(0.75);
  }
  62% {
    transform: scale(1.45);
  }
  82% {
    transform: scale(0.92);
  }
}

@keyframes bulle-part {
  from {
    opacity: 1;
    transform: rotate(calc(var(--n) * 25.7deg)) translateY(-6px) scale(0.3);
  }
  70% {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: rotate(calc(var(--n) * 25.7deg)) translateY(calc(var(--loin, 48px) * -1)) scale(1.5);
  }
}
</style>
