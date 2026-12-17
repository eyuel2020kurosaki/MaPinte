<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <main class="not-found">
    <p class="not-found__code">404</p>
    <h1 class="not-found__title">Page introuvable</h1>
    <p class="not-found__text">
      Cette page n'existe pas ou a été déplacée. Retournez au catalogue pour trouver votre prochaine
      brasserie.
    </p>

    <!-- Bouton de retour à l'accueil -->
    <RouterLink to="/" class="not-found__back">← Retour à l'accueil</RouterLink>
  </main>
</template>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  max-width: 560px;
  margin: 0 auto;
  padding: 80px 16px;
  text-align: center;
}

.not-found__code {
  margin: 0;
  font-family: ui-monospace, 'SFMono-Regular', Consolas, monospace;
  font-size: 4rem;
  font-weight: 700;
  line-height: 1;
  color: #0b1527;
}

.not-found__title {
  margin: 0;
  font-size: 1.5rem;
  color: #0b1527;
}

.not-found__text {
  margin: 0;
  color: #64748b;
}

/* Même style que le bouton de retour de la page À propos */
.not-found__back {
  margin-top: 12px;
  padding: 8px 16px;
  border-radius: 4px;
  background: #0b1527;
  color: #ffffff;
  text-decoration: none;
  font-size: 0.875rem;
}

.not-found__back:hover {
  background: #1e293b;
}

.not-found__back:focus-visible {
  outline: 3px solid #b8860b;
  outline-offset: 2px;
}
</style>
