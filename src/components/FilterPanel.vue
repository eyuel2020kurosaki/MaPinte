<script setup>
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useBreweryStore } from '@/stores/useBreweryStore.js'
import { useGeolocation } from '@/composables/useGeolocation.js'

const store = useBreweryStore()
const { filters, breweries } = storeToRefs(store)

// Types acceptés par le paramètre by_type de l'API Open Brewery DB
const TYPE_OPTIONS = [
  { value: 'micro', label: 'Micro' },
  { value: 'nano', label: 'Nano' },
  { value: 'regional', label: 'Régionale' },
  { value: 'brewpub', label: 'Brewpub' },
  { value: 'large', label: 'Grande' },
  { value: 'planning', label: 'En projet' },
  { value: 'bar', label: 'Bar' },
  { value: 'contract', label: 'Contrat' },
  { value: 'proprietor', label: 'Propriétaire' },
  { value: 'closed', label: 'Fermée' },
]

// Pays présents dans l'API (valeurs au format attendu par by_country)
const COUNTRY_OPTIONS = [
  { value: 'austria', label: 'Autriche' },
  { value: 'england', label: 'Angleterre' },
  { value: 'france', label: 'France' },
  { value: 'ireland', label: 'Irlande' },
  { value: 'isle_of_man', label: 'Île de Man' },
  { value: 'poland', label: 'Pologne' },
  { value: 'portugal', label: 'Portugal' },
  { value: 'scotland', label: 'Écosse' },
  { value: 'singapore', label: 'Singapour' },
  { value: 'south_korea', label: 'Corée du Sud' },
  { value: 'united_states', label: 'États-Unis' },
]

// Villes proposées : celles des brasseries chargées (+ la ville sélectionnée pour qu'elle reste visible)
const cityOptions = computed(() => {
  const cities = new Set(breweries.value.map((brewery) => brewery.city).filter(Boolean))
  if (filters.value.city) cities.add(filters.value.city)
  return [...cities].sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }))
})

// Lecture depuis le store, écriture via setFilters (qui recharge les brasseries)
const type = computed({
  get: () => filters.value.type,
  set: (value) => store.setFilters({ type: value }),
})

// Changer de pays vide la ville, qui n'appartiendrait plus forcément au pays choisi
const country = computed({
  get: () => filters.value.country,
  set: (value) => store.setFilters({ country: value, city: '' }),
})

const city = computed({
  get: () => filters.value.city,
  set: (value) => store.setFilters({ city: value }),
})

// Vrai quand les filtres sont affichés sur mobile (US-3.3)
const filtresOuverts = ref(false)

// Affiche ou cache les filtres sur mobile
function basculerFiltres() {
  filtresOuverts.value = !filtresOuverts.value
}

// « Ma position actuelle » : demande la position GPS puis met à jour le store
const { geoError, isLocating, getCurrentPosition } = useGeolocation()

async function locateMe() {
  const position = await getCurrentPosition()
  if (position) store.setUserLocation(position)
}
</script>

<template>
  <div class="filter-panel">
    <!-- Bouton « Filtres » : visible seulement sur mobile (US-3.3) -->
    <button
      type="button"
      class="filter-panel__button bouton-biere filter-panel__toggle"
      :aria-expanded="filtresOuverts"
      aria-controls="filter-panel-controls"
      @click="basculerFiltres"
    >
      {{ filtresOuverts ? 'Masquer les filtres' : 'Filtres' }}
    </button>

    <!-- Sur mobile, la classe filter-panel__controls--ouvert affiche les filtres -->
    <div
      id="filter-panel-controls"
      class="filter-panel__controls"
      :class="{ 'filter-panel__controls--ouvert': filtresOuverts }"
      role="group"
      aria-label="Filtres"
    >
      <label class="filter-panel__field bouton-biere">
        <span class="filter-panel__label">Type :</span>
        <select v-model="type" class="filter-panel__select">
          <option value="">Tous</option>
          <option v-for="option in TYPE_OPTIONS" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>

      <label class="filter-panel__field bouton-biere">
        <span class="filter-panel__label">Pays :</span>
        <select v-model="country" class="filter-panel__select">
          <option value="">Tous</option>
          <option v-for="option in COUNTRY_OPTIONS" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>

      <label class="filter-panel__field bouton-biere">
        <span class="filter-panel__label">Ville :</span>
        <select v-model="city" class="filter-panel__select">
          <option value="">Toutes</option>
          <option v-for="option in cityOptions" :key="option" :value="option">
            {{ option }}
          </option>
        </select>
      </label>

      <button
        type="button"
        class="filter-panel__button bouton-biere filter-panel__button--primary"
        :disabled="isLocating"
        @click="locateMe"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          <circle cx="12" cy="12" r="7" />
        </svg>
        {{ isLocating ? 'Localisation…' : 'Ma position actuelle' }}
      </button>

      <button type="button" class="filter-panel__button bouton-biere" @click="store.resetFilters()">
        Réinitialiser
      </button>
      <span class="filter-panel__ecume mousse mousse--pendue" aria-hidden="true"></span>
    </div>

    <p v-if="geoError" class="filter-panel__error" role="status">{{ geoError }}</p>
  </div>
</template>

<style scoped>
.filter-panel__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

/* Maquette : « TYPE : micro » — libellé et valeur dans le même bloc, police monospace */
.filter-panel__field {
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 44px;
  padding: 0 32px 0 12px;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  background: #f1f5f9;
  color: #0b1527;
  font-family: ui-monospace, 'SFMono-Regular', 'JetBrains Mono', Menlo, Consolas, monospace;
  font-size: 0.75rem;
  cursor: pointer;
}

/* Chevron du menu déroulant */
.filter-panel__field::after {
  content: '';
  position: absolute;
  right: 12px;
  top: 50%;
  width: 6px;
  height: 6px;
  border-right: 1.5px solid #475569;
  border-bottom: 1.5px solid #475569;
  transform: translateY(-70%) rotate(45deg);
  pointer-events: none;
}

.filter-panel__field:focus-within {
  outline: 2px solid #0b1527;
  outline-offset: 2px;
}

.filter-panel__label {
  margin-right: 6px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.filter-panel__select {
  min-width: 90px;
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
  appearance: none;
  cursor: pointer;
}

.filter-panel__select:focus {
  outline: none;
}

.filter-panel__button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 16px;
  border: 1px solid #0b1527;
  border-radius: 4px;
  background: #ffffff;
  color: #0b1527;
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
}

.filter-panel__button--primary {
  background: #0b1527;
  color: #ffffff;
}

.filter-panel__button:disabled {
  opacity: 0.7;
  cursor: progress;
}

.filter-panel__button svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

/* Message discret si la géolocalisation est refusée ou indisponible */
.filter-panel__error {
  width: fit-content;
  margin: 8px 0 0;
  padding: 4px 8px;
  border-radius: 4px;
  background: #fff5dc; /* fond clair : lisible sur la bière */
  color: var(--encre);
  font-size: 0.875rem;
}

/* Bouton « Filtres » : caché sur grand écran (US-3.3) */
.filter-panel__toggle,
.filter-panel__ecume {
  display: none;
}

/* Mobile (moins de 768 px) */
@media (max-width: 767px) {
  /* Le bouton « Filtres » prend toute la largeur */
  .filter-panel__toggle {
    display: flex;
    justify-content: center;
    width: 100%;
    padding: 0 8px;
    letter-spacing: 0;
  }

  /* Fermés : cachés à la vue et au clavier. Ils s'ouvrent sous la barre
     d'outils (position: relative dans HomeView.vue), par-dessus la liste, qui ne bouge pas. */
  .filter-panel__controls {
    visibility: hidden;
    position: absolute;
    inset: calc(100% + 6px) 0 auto;
    z-index: 2;
    flex-direction: column;
    align-items: stretch;
    padding: 20px 12px 16px;
    background: #fff5dc;
    clip-path: inset(0 0 100%);
    transition:
      clip-path 380ms cubic-bezier(0.6, 0, 0.8, 0.4),
      visibility 0s 380ms;
  }

  /* Ouverts : ils coulent de sous la barre d'outils, avec un bord de mousse */
  .filter-panel__controls--ouvert {
    visibility: visible;
    clip-path: inset(0 0 -40px);
    transition: clip-path 600ms var(--verse);
  }

  .filter-panel__ecume {
    --mousse-h: 36px;
    display: block;
  }

  /* Chaque filtre et bouton prend toute la largeur */
  .filter-panel__field,
  .filter-panel__button {
    width: 100%;
    justify-content: center;
  }

  /* Le menu déroulant remplit son bloc */
  .filter-panel__select {
    flex: 1;
  }
}
</style>
