<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import Loader from '@/components/Loader.vue'
import ErrorBanner from '@/components/ErrorBanner.vue'
import CategoryBadge from '@/components/CategoryBadge.vue'
// Bouton cœur pour ajouter/retirer des favoris (US-3.1)
import FavoriteButton from '@/components/FavoriteButton.vue'
import { getBreweryById } from '@/services/breweryService.js'

// Lit l'identifiant de la brasserie dans l'URL (/brewery/:id)
const route = useRoute()

const brewery = ref(null)
const isLoading = ref(false)
const error = ref(null)
// false si la brasserie n'existe pas (inutile de réessayer)
const canRetry = ref(true)

// Numéro de la dernière requête : ignore les réponses arrivées dans le désordre
let lastRequestId = 0

// Charge la brasserie correspondant à route.params.id
async function loadBrewery() {
  const id = route.params.id
  if (!id) return

  const requestId = ++lastRequestId
  isLoading.value = true
  error.value = null
  canRetry.value = true
  brewery.value = null
  try {
    const data = await getBreweryById(id)
    if (requestId !== lastRequestId) return
    if (!data || !data.id) {
      canRetry.value = false
      error.value = 'Cette brasserie est introuvable.'
      document.title = 'Brasserie introuvable · MaPinte'
      return
    }
    brewery.value = data
    document.title = `${data.name} · MaPinte`
  } catch (err) {
    if (requestId !== lastRequestId) return
    const status = err.response?.status
    const isNotFound = status === 404 || status === 400
    canRetry.value = !isNotFound
    error.value = isNotFound
      ? 'Cette brasserie est introuvable.'
      : 'Impossible de charger la brasserie. Vérifiez votre connexion.'
    document.title = isNotFound ? 'Brasserie introuvable · MaPinte' : 'Erreur · MaPinte'
  } finally {
    if (requestId === lastRequestId) isLoading.value = false
  }
}

// Recharge si l'id change (ex. passage d'une fiche à une autre) ; immediate = au premier affichage
watch(() => route.params.id, loadBrewery, { immediate: true })

// Adresse complète sur une ligne, en ignorant les champs vides
const fullAddress = computed(() => {
  const b = brewery.value
  if (!b) return ''
  const street = b.address_1 || b.street
  const city = [b.postal_code, b.city].filter(Boolean).join(' ')
  return [street, city, b.state_province, b.country].filter(Boolean).join(', ')
})

// Lien Google Maps : coordonnées GPS si disponibles, sinon recherche par nom + adresse
const mapsUrl = computed(() => {
  const b = brewery.value
  if (!b) return ''
  const query =
    b.latitude && b.longitude ? `${b.latitude},${b.longitude}` : `${b.name} ${fullAddress.value}`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
})

// Site web sans « https:// » pour l'affichage
const websiteLabel = computed(() =>
  brewery.value?.website_url ? brewery.value.website_url.replace(/^https?:\/\/(www\.)?/, '') : '',
)
</script>

<template>
  <main class="detail">
    <RouterLink to="/" class="detail__back bouton-biere">← Retour au catalogue</RouterLink>

    <Loader v-if="isLoading" message="Chargement de la brasserie…" />
    <ErrorBanner v-else-if="error" :message="error" :retryable="canRetry" @retry="loadBrewery" />

    <article v-else-if="brewery" class="detail__card">
      <!-- Colonne gauche : informations -->
      <section class="detail__info">
        <!-- Ligne du haut : badge du type à gauche, bouton favori à droite -->
        <div class="detail__head">
          <CategoryBadge :type="brewery.brewery_type" />
          <FavoriteButton :brewery="brewery" />
        </div>
        <h1 class="detail__name">{{ brewery.name }}</h1>

        <dl class="detail__list">
          <div v-if="fullAddress" class="detail__row">
            <dt>Adresse</dt>
            <dd>{{ fullAddress }}</dd>
          </div>
          <div class="detail__row">
            <dt>Téléphone</dt>
            <dd>
              <a v-if="brewery.phone" class="bouton-biere" :href="`tel:${brewery.phone}`">{{
                brewery.phone
              }}</a>
              <span v-else class="detail__empty">Non renseigné</span>
            </dd>
          </div>
          <div class="detail__row">
            <dt>Site web</dt>
            <dd>
              <a
                v-if="brewery.website_url"
                class="bouton-biere"
                :href="brewery.website_url"
                target="_blank"
                rel="noopener noreferrer"
              >
                {{ websiteLabel }}
              </a>
              <span v-else class="detail__empty">Non renseigné</span>
            </dd>
          </div>
        </dl>
      </section>

      <!-- Colonne droite : lien Google Maps -->
      <aside class="detail__map">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        <p>
          {{ brewery.city }}<template v-if="brewery.country">, {{ brewery.country }}</template>
        </p>
        <a
          :href="mapsUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="detail__map-btn bouton-biere"
        >
          Voir sur Google Maps
        </a>
      </aside>
    </article>
  </main>
</template>

<style scoped>
/* Même largeur et mêmes marges que les autres pages (US-4.1) */
.detail {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 60px 16px 32px;
}

/* Même bouton de retour que les pages À propos et 404 (US-4.1) */
.detail__back {
  display: inline-block;
  margin-bottom: 24px;
  padding: 8px 16px;
  border-radius: 4px;
  background: #0b1527;
  color: #ffffff;
  font-size: 0.875rem;
  font-weight: 600;
  text-decoration: none;
}

/* Desktop : deux colonnes (informations à gauche, carte à droite) */
.detail__card {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 24px;
  animation: servir 750ms ease-out;
}

.detail__info,
.detail__map {
  padding: 24px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #ffffff;
}

/* Badge et cœur aux deux extrémités de la ligne */
.detail__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.detail__name {
  margin: 12px 0 24px;
}

.detail__list {
  margin: 0;
}

.detail__row {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid #e2e8f0;
}

.detail__row dt {
  color: #475569;
  font-size: 14px;
}

.detail__row dd {
  margin: 0;
  color: #0f172a;
  overflow-wrap: anywhere;
}

.detail__row a {
  color: #0f172a;
  font-weight: 600;
}

.detail__empty {
  color: #475569;
  font-style: italic;
}

.detail__map {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
  background: #f8fafc;
}

.detail__map svg {
  width: 40px;
  height: 40px;
  fill: none;
  stroke: #0f172a;
  stroke-width: 1.5;
}

.detail__map p {
  margin: 0;
  color: #475569;
}

.detail__map-btn {
  padding: 10px 16px;
  border-radius: 4px;
  background: #0f172a;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-decoration: none;
}

/* Mobile : colonnes empilées */
@media (max-width: 767px) {
  .detail__card {
    grid-template-columns: 1fr;
  }

  .detail__row {
    grid-template-columns: 1fr;
    gap: 2px;
  }
}
</style>
