<script setup>
import { watch } from 'vue'
import BiereLiquide from '@/components/BiereLiquide.vue'
import { animationsActives } from '@/composables/useAnimations.js'
import { etapeRideau, finEtape, jouerArrivee } from '@/composables/useRideau.js'

// Au premier affichage et à chaque fois qu'on remet les animations : l'écran plein se vide
watch(animationsActives, (actives) => (actives ? jouerArrivee() : finEtape()), { immediate: true })
</script>

<template>
  <div v-if="etapeRideau" class="rideau" aria-hidden="true">
    <div
      class="rideau__biere"
      :class="`rideau__biere--${etapeRideau}`"
      @animationend.self="finEtape"
    >
      <BiereLiquide />
    </div>
  </div>
</template>

<style scoped>
/* Calque par-dessus tout, qui laisse passer les clics */
.rideau {
  position: fixed;
  inset: 0;
  z-index: 2000;
  overflow: hidden;
  pointer-events: none;
}

/* Plus haut que l'écran : la mousse dépasse en haut, la vague dépasse en bas */
.rideau__biere {
  --mousse-h: clamp(90px, 20vh, 170px);
  position: absolute;
  inset: calc(var(--mousse-h) * -1) -6% -40px;
}

.rideau__biere::after {
  content: '';
  position: absolute;
  inset: calc(100% - 1px) 0 auto;
  height: 40px;
  background: var(--vague) 0 0 / 600px 40px repeat-x;
}

.rideau__biere--arrivee {
  animation: vider 1.4s both;
}

.rideau__biere--monte {
  animation: monter 0.42s cubic-bezier(0.4, 0.1, 0.7, 0.85) both;
}

.rideau__biere--part {
  animation: sortir 0.42s cubic-bezier(0.3, 0.15, 0.6, 0.9) both;
}

/* L'écran est plein, la bière ballotte, puis le niveau descend */
@keyframes vider {
  from {
    transform: translateY(var(--mousse-h));
  }
  26% {
    transform: translateY(calc(var(--mousse-h) * 0.7)) rotate(-1deg);
    animation-timing-function: cubic-bezier(0.55, 0, 0.45, 1);
  }
  70% {
    transform: translateY(62%) rotate(1.6deg);
  }
  to {
    transform: translateY(100%);
  }
}

@keyframes monter {
  from {
    transform: translateY(100%);
  }
}

@keyframes sortir {
  to {
    transform: translateY(calc(-100% - 40px));
  }
}
</style>
