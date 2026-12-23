<script setup>
import { RouterView } from 'vue-router'
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
import RideauBiere from '@/components/RideauBiere.vue'
</script>

<template>
  <div class="app">
    <Navbar />
    <!-- La page change derrière le rideau de bière (router/index.js) ; ce fondu sert quand il est coupé -->
    <RouterView v-slot="{ Component }">
      <Transition name="page">
        <component :is="Component" />
      </Transition>
    </RouterView>
    <Footer />
    <RideauBiere />
  </div>
</template>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family:
    system-ui,
    -apple-system,
    'Segoe UI',
    Roboto,
    sans-serif;
  color: #0f172a;
  background: #ffffff;
}

/* Contour visible au clavier, le même pour tous les liens, boutons et champs (US-4.1) */
:focus-visible {
  outline: 2px solid #0b1527;
  outline-offset: 2px;
}

/* Titre principal : même taille et même couleur sur toutes les pages (US-4.1) */
h1 {
  margin: 0;
  font-size: 1.75rem;
  line-height: 1.2;
  color: #0b1527;
}

.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow-x: clip; /* la bière de l'accueil va d'un bord à l'autre de l'écran */
}

/* Changement de page : fondu de la nouvelle page, l'ancienne est retirée tout de suite */
.page-enter-active {
  transition: opacity 200ms ease;
}

.page-enter-from {
  opacity: 0;
}

/* !important : les pages À propos et 404 ont leur propre display (flex) */
.page-leave-active {
  display: none !important;
}
</style>
