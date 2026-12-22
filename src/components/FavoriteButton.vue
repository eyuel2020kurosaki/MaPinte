<script setup>
// Bouton cœur réutilisable : ajoute / retire une brasserie des favoris.
// Utilisé dans BreweryCard.vue (liste) et BreweryDetailView.vue (fiche).
import { computed } from 'vue'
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

// Au clic : stopPropagation empêche le clic de « remonter » jusqu'à la carte
// (et donc d'ouvrir la fiche), preventDefault évite toute navigation de lien.
function onClick(event) {
  event.stopPropagation()
  event.preventDefault()
  store.toggleFavorite(props.brewery)
}
</script>

<template>
  <!-- aria-pressed indique si le bouton est « activé » (favori) ou non -->
  <button
    type="button"
    class="favorite-btn"
    :class="{ 'favorite-btn--active': isFav }"
    :aria-pressed="isFav"
    :aria-label="label"
    :title="label"
    @click="onClick"
  >
    <!-- Cœur : rempli si favori, contour sinon -->
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
      />
    </svg>
  </button>
</template>

<style scoped>
/* Zone cliquable de 36 px, sans fond : seul le cœur est visible */
.favorite-btn {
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
    background-color var(--anim-rapide) ease,
    color var(--anim-rapide) ease,
    transform var(--anim-rapide) ease;
}

.favorite-btn:hover {
  background: #f1f5f9;
}

/* fill transparent (et non none) : le cœur peut ainsi se remplir en douceur */
.favorite-btn svg {
  width: 22px;
  height: 22px;
  fill: transparent;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linejoin: round;
  transition: fill var(--anim-rapide) ease;
}

/* État favori : cœur rouge rempli */
.favorite-btn--active {
  color: #be123c;
}

.favorite-btn--active svg {
  fill: currentColor;
}

/* Petit effet « ressort » au clic */
.favorite-btn:active {
  transform: scale(0.9);
}

/* Contour visible au clavier (accessibilité) */
.favorite-btn:focus-visible {
  outline: 2px solid #0f172a;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .favorite-btn:active {
    transform: none;
  }
}
</style>
