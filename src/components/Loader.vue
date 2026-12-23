<!-- eslint-disable vue/multi-word-component-names -- nom imposé par le planning (Loader.vue) -->
<script setup>
import BiereLiquide from '@/components/BiereLiquide.vue'

defineProps({
  message: {
    type: String,
    default: 'Chargement des brasseries…',
  },
})
</script>

<template>
  <div class="loader" role="status" aria-live="polite">
    <!-- Une pinte qui se remplit tant que les données arrivent -->
    <div class="loader__pinte" aria-hidden="true">
      <div class="loader__interieur"><BiereLiquide /></div>
      <svg viewBox="0 0 110 140">
        <path d="M5 4h100L93 136H17Z" />
        <path class="loader__reflet" d="m22 40 5 62" />
      </svg>
    </div>
    <p class="loader__message">{{ message }}</p>
  </div>
</template>

<style scoped>
.loader {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 40px 16px;
}

.loader__pinte {
  position: relative;
  width: 132px;
  height: 168px;
}

.loader__interieur {
  --mousse-h: 44px;
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #eef2f7;
  clip-path: polygon(5% 3%, 95% 3%, 84% 97%, 16% 97%);
}

.loader__interieur .biere {
  top: 8%;
  animation: remplir 1.6s var(--verse) infinite;
}

.loader__pinte svg {
  position: absolute;
  inset: 0;
  fill: none;
  stroke: var(--encre);
  stroke-width: 4;
  stroke-linejoin: round;
}

.loader__pinte .loader__reflet {
  stroke: #ffffff;
  stroke-linecap: round;
  opacity: 0.7;
}

.loader__message {
  margin: 0;
  color: #475569;
}

/* Elle se remplit, puis se vide d'un trait et recommence */
@keyframes remplir {
  from {
    transform: translateY(105%);
  }
  75% {
    transform: none;
    animation-timing-function: ease-in;
  }
  to {
    transform: translateY(105%);
  }
}
</style>
