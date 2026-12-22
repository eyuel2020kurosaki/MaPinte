<script setup>
import { animationsActives, basculerAnimations } from '@/composables/useAnimations.js'
</script>

<template>
  <!-- Le libellé dit ce que fait le clic ; coupé, le bouton devient doré pour qu'on le remarque -->
  <button
    type="button"
    class="bouton-animations bouton-biere"
    :class="{ 'bouton-animations--coupe': !animationsActives }"
    @click="basculerAnimations"
  >
    <!-- Pinte pleine quand les animations tournent, vide quand elles sont coupées -->
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path v-if="animationsActives" d="M6 9h12l-1.3 11H7.3Z" fill="#e39a1a" />
      <path d="M5 4h14l-2 17H7Z" fill="none" stroke="currentColor" stroke-width="2" />
    </svg>
    {{ animationsActives ? 'Couper les animations' : 'Activer les animations' }}
  </button>
</template>

<style scoped>
.bouton-animations {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  margin-left: auto;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: #0f172a;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.bouton-animations svg {
  width: 20px;
  height: 20px;
}

.bouton-animations--coupe {
  margin-right: 8px;
  border: 2px solid var(--encre);
  background: #f5b52e;
  color: var(--encre);
  font-weight: 800;
}
</style>
