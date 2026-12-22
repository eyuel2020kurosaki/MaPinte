<script setup>
import { onBeforeUnmount, ref } from 'vue'

// Modèle réactif partagé avec le composant parent via v-model
const searchQuery = defineModel({ type: String, default: '' })

// Événement émis vers le parent une fois le délai de debounce écoulé
const emit = defineEmits(['search'])

// Le champ de recherche dans la page, pour pouvoir lui redonner le focus (US-4.1)
const searchInput = ref(null)

// Référence du timer pour annuler l'envoi précédent si l'utilisateur continue de taper
let debounceTimer = null

// Déclenche la recherche après 350 ms d'inactivité pour limiter les appels réseau
function handleInput() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    emit('search', searchQuery.value.trim())
  }, 350)
}

// Vide la saisie, annule le timer en cours et relance immédiatement une recherche vide
function clearSearch() {
  clearTimeout(debounceTimer)
  searchQuery.value = ''
  emit('search', '')
  // Le bouton × disparaît : on remet le focus dans le champ pour continuer au clavier (US-4.1)
  searchInput.value.focus()
}

// Nettoie le timer si le composant est détruit avant la fin des 350 ms
onBeforeUnmount(() => {
  clearTimeout(debounceTimer)
})
</script>

<template>
  <div class="search-bar">
    <!-- Icône loupe décorative -->
    <svg
      class="search-icon"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>

    <!-- Champ de recherche lié au v-model -->
    <input
      ref="searchInput"
      v-model="searchQuery"
      type="text"
      class="search-input"
      placeholder="Rechercher une brasserie..."
      aria-label="Rechercher une brasserie"
      @input="handleInput"
    />

    <!-- Bouton × affiché uniquement lorsqu'une saisie est présente -->
    <button
      v-if="searchQuery"
      type="button"
      class="clear-btn"
      aria-label="Effacer la recherche"
      @click="clearSearch"
    >
      ×
    </button>
  </div>
</template>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  width: 100%;
  height: 44px;
  padding: 0 0.875rem;
  background-color: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  transition: background-color var(--anim-rapide) ease;
}

/* Fond blanc quand on est dans la barre */
.search-bar:focus-within {
  background-color: #ffffff;
}

/* Contour autour de toute la barre quand le champ a le focus (US-4.1) */
.search-bar:has(.search-input:focus-visible) {
  outline: 2px solid #0b1527;
  outline-offset: 2px;
}

.search-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  color: #475569;
}

.search-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-family: inherit; /* même police que le reste du site (US-4.1) */
  font-size: 0.9375rem;
  color: #0f172a;
}

.search-input::placeholder {
  color: #475569;
}

.clear-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  padding: 0;
  border: none;
  border-radius: 50%;
  background-color: transparent;
  color: #475569;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
  transition:
    background-color var(--anim-rapide) ease,
    color var(--anim-rapide) ease;
}

.clear-btn:hover {
  background-color: #e2e8f0;
  color: #0f172a;
}
</style>
