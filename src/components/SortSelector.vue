<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useBreweryStore } from '@/stores/useBreweryStore.js'

const store = useBreweryStore()
const { sortBy, userLocation } = storeToRefs(store)

// Valeurs reconnues par le getter sortedBreweries du store
const SORT_OPTIONS = [
  { value: 'default', label: 'Pertinence' },
  { value: 'name-asc', label: 'Nom A-Z' },
  { value: 'name-desc', label: 'Nom Z-A' },
  { value: 'distance', label: 'Distance' },
]

// Lecture depuis le store, écriture via setSortBy (tri côté client, sans rechargement)
const selected = computed({
  get: () => sortBy.value,
  set: (value) => store.setSortBy(value),
})

// Le tri par distance n'est possible qu'une fois la position de l'utilisateur connue
function optionLabel(option) {
  return option.value === 'distance' && !userLocation.value
    ? `${option.label} (position requise)`
    : option.label
}
</script>

<template>
  <label class="sort-selector">
    <span class="sort-selector__label">Trier par :</span>
    <select v-model="selected" class="sort-selector__select">
      <option
        v-for="option in SORT_OPTIONS"
        :key="option.value"
        :value="option.value"
        :disabled="option.value === 'distance' && !userLocation"
      >
        {{ optionLabel(option) }}
      </option>
    </select>
  </label>
</template>

<style scoped>
/* Maquette : « TRIER PAR : Nom A-Z », police monospace */
.sort-selector {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #0b1527;
  font-family: ui-monospace, 'SFMono-Regular', 'JetBrains Mono', Menlo, Consolas, monospace;
  font-size: 0.75rem;
}

.sort-selector__label {
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
}

.sort-selector__select {
  height: 32px;
  padding: 0 8px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #f1f5f9;
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.sort-selector__select:focus-visible {
  outline: 3px solid #b8860b;
  outline-offset: 2px;
}
</style>
