<script setup>
import { RouterView } from 'vue-router'
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
</script>

<template>
  <div class="app">
    <Navbar />
    <!-- Transition ajoute les classes page-enter-… et page-leave-… à chaque changement de page -->
    <RouterView v-slot="{ Component }">
      <Transition name="page">
        <component :is="Component" />
      </Transition>
    </RouterView>
    <Footer />
  </div>
</template>

<style>
/* Animations (US-4.1) : durées et courbe partagées par tous les composants */
:root {
  --anim-rapide: 150ms; /* survol et appui */
  --anim-normale: 250ms; /* apparition d'une page, d'une carte, d'un menu */
  --anim-decalage: 60ms; /* petit retard d'une carte sur sa voisine */
  --anim-courbe: cubic-bezier(0.2, 0, 0, 1); /* accélère vite, puis ralentit en douceur */
}

/* Réglage système « réduire les animations » : ces durées tombent à zéro, tout est instantané */
@media (prefers-reduced-motion: reduce) {
  :root {
    --anim-rapide: 0s;
    --anim-normale: 0s;
    --anim-decalage: 0s;
  }
}

/* Ouverture du menu et des filtres sur mobile : fondu et petit glissement vers le bas */
@keyframes anim-ouverture {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
}

/* Contenu affiché après un chargement : simple fondu */
@keyframes anim-fondu {
  from {
    opacity: 0;
  }
}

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
}

/* Survol des boutons et des liens : la couleur change en douceur.
   :where() a une priorité nulle, chaque composant peut donc garder son propre réglage. */
:where(a, button) {
  transition:
    background-color var(--anim-rapide) ease,
    border-color var(--anim-rapide) ease,
    color var(--anim-rapide) ease,
    transform var(--anim-rapide) ease;
}

/* Appui : le bouton s'enfonce légèrement */
@media (prefers-reduced-motion: no-preference) {
  :where(a, button:enabled):active {
    transform: scale(0.97);
  }
}

/* Changement de page : la nouvelle page apparaît en fondu, l'ancienne est retirée tout de suite */
.page-enter-active {
  transition:
    opacity var(--anim-normale) var(--anim-courbe),
    transform var(--anim-normale) var(--anim-courbe);
}

.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

/* !important : les pages À propos et 404 ont leur propre display (flex) */
.page-leave-active {
  display: none !important;
}
</style>
