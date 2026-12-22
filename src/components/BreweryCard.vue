<script setup>
import { computed, ref } from 'vue'
import BiereLiquide from '@/components/BiereLiquide.vue'
import CategoryBadge from '@/components/CategoryBadge.vue'
// Bouton cœur pour ajouter/retirer des favoris (US-3.1)
import FavoriteButton from '@/components/FavoriteButton.vue'
import { badgeToneOf } from '@/utils/breweryTypes.js'
import { breweryImageOf } from '@/utils/breweryImages.js'

const props = defineProps({
  // Objet brasserie tel que renvoyé par l'API Open Brewery DB
  brewery: {
    type: Object,
    required: true,
  },
  // Distance en km depuis la position de l'utilisateur (optionnelle, affichée en haut à droite)
  distance: {
    type: Number,
    default: null,
  },
})

// Photo choisie selon le type (micro, brewpub, regional…), image générique sinon (US-4.1)
const image = computed(() => breweryImageOf(props.brewery.brewery_type))

// Passe à true si la photo ne se charge pas : on garde alors seulement le fond coloré
const imageFailed = ref(false)

// Couleur de fond du visuel, assortie au badge (visible tant que la photo n'est pas chargée)
const badgeTone = computed(() => badgeToneOf(props.brewery.brewery_type))

// « Ville, Pays » en ignorant les champs vides
const location = computed(() =>
  [props.brewery.city, props.brewery.country].filter(Boolean).join(', '),
)

// L'API ne fournit pas de description : on affiche l'adresse postale à la place
const address = computed(() => {
  const street = props.brewery.address_1 || props.brewery.street
  const postal = [props.brewery.postal_code, props.brewery.city].filter(Boolean).join(' ')
  return [street, postal].filter(Boolean).join(', ')
})

const formattedDistance = computed(() =>
  props.distance === null ? '' : `${props.distance.toFixed(1)} km`,
)
</script>

<template>
  <article class="brewery-card">
    <!-- Bière qui remplit la carte au survol ; ce cadre coupe ce qui dépasse, pas la carte (cœur) -->
    <div class="brewery-card__verre"><BiereLiquide /></div>

    <header class="brewery-card__top">
      <CategoryBadge :type="brewery.brewery_type" />
      <!-- À droite : distance (si connue) puis bouton favori -->
      <div class="brewery-card__actions">
        <span v-if="formattedDistance" class="brewery-card__distance">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 11 22 2l-9 19-2-8-8-2Z" />
          </svg>
          {{ formattedDistance }}
        </span>
        <FavoriteButton :brewery="brewery" />
      </div>
    </header>

    <!-- Photo d'illustration du type : alt vide car le badge donne déjà cette information -->
    <div class="brewery-card__visual" :class="`brewery-card__visual--${badgeTone}`">
      <img
        v-if="!imageFailed"
        class="brewery-card__photo"
        :src="image"
        alt=""
        width="800"
        height="450"
        loading="lazy"
        decoding="async"
        @error="imageFailed = true"
      />
    </div>

    <div class="brewery-card__body">
      <h3 class="brewery-card__name">{{ brewery.name }}</h3>

      <p v-if="location" class="brewery-card__location">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        {{ location }}
      </p>

      <p v-if="address" class="brewery-card__address">{{ address }}</p>
    </div>

    <RouterLink
      :to="{ name: 'brewery-detail', params: { id: brewery.id } }"
      class="brewery-card__cta bouton-biere"
      :aria-label="`Voir la fiche de ${brewery.name}`"
    >
      Voir
    </RouterLink>
  </article>
</template>

<style scoped>
.brewery-card {
  --card-ink: #0b1527;
  --card-muted: #475569;
  font-family:
    system-ui,
    -apple-system,
    'Segoe UI',
    Roboto,
    sans-serif;
  --card-mono: ui-monospace, 'SFMono-Regular', 'JetBrains Mono', Menlo, Consolas, monospace;
  --card-shadow-up: 0 6px 12px rgba(15, 23, 42, 0.1), 0 20px 40px rgba(15, 23, 42, 0.18);

  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
  height: 100%;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #ffffff;
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.06),
    0 4px 16px rgba(15, 23, 42, 0.04);
  transition:
    box-shadow 300ms ease,
    translate 500ms var(--rebond),
    scale 500ms var(--rebond);
}

/* Pas encore servie : v-servir pose data-servi quand la carte entre dans l'écran
   (à l'impression, toutes les cartes restent visibles) */
@media screen {
  [data-animations='oui'] .brewery-card:not([data-servi]) {
    opacity: 0;
  }
}

.brewery-card[data-servi=''] {
  animation: servir 750ms var(--retard) ease-out backwards;
}

/* Verre vide : la bière attend sous la carte */
.brewery-card__verre {
  --mousse-h: 78px;
  --biere-fond: #cf8114; /* fond clair : le texte de la carte reste lisible */
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  border-radius: 11px;
}

.brewery-card__verre .biere {
  --biere-etat: paused; /* verre vide : ses bulles sont arrêtées */
  visibility: hidden;
  opacity: var(--biere-cachee);
  translate: 0 105%;
  transition:
    translate 700ms var(--verse),
    opacity 200ms ease,
    visibility 0s 700ms;
}

/* Remplie : au clavier (bouton Voir ou cœur) puis, plus bas, à la souris */
.brewery-card:has(:focus-visible) {
  --card-muted: var(--encre);
  z-index: 1;
  translate: 0 var(--carte-monte);
  scale: var(--carte-zoom);
  box-shadow: var(--card-shadow-up);
}

.brewery-card:has(:focus-visible) .biere {
  --biere-etat: running;
  visibility: visible;
  opacity: 1;
  translate: 0 0;
  transition-delay: 0s;
}

.brewery-card:has(:focus-visible) .brewery-card__photo {
  scale: var(--photo-zoom);
}

/* Pas au doigt : la carte resterait remplie après avoir touché l'écran */
@media (hover: hover) {
  .brewery-card:hover {
    --card-muted: var(--encre);
    z-index: 1;
    translate: 0 var(--carte-monte);
    scale: var(--carte-zoom);
    box-shadow: var(--card-shadow-up);
  }

  .brewery-card:hover .biere {
    --biere-etat: running;
    visibility: visible;
    opacity: 1;
    translate: 0 0;
    transition-delay: 0s;
  }

  .brewery-card:hover .brewery-card__photo {
    scale: var(--photo-zoom);
  }

  /* Bande invisible sous la carte soulevée : sans elle, la carte tremble quand la souris
     est posée tout en bas (la carte monte, quitte la souris, redescend…) */
  .brewery-card:hover::before {
    content: '';
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    height: 18px;
  }
}

.brewery-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

/* Distance et cœur alignés côte à côte, à droite du badge */
.brewery-card__actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.brewery-card__distance {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--card-mono);
  font-size: 0.8125rem;
  color: var(--card-muted);
}

.brewery-card__distance svg {
  width: 14px;
  height: 14px;
  fill: none;
  stroke: #b8860b;
  stroke-width: 2;
  stroke-linejoin: round;
}

/* Cadre 16:9 : la hauteur est réservée avant le chargement de la photo, la page ne saute pas */
.brewery-card__visual {
  aspect-ratio: 16 / 9;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
}

/* La photo est servie comme un verre : la bière monte devant, puis s'éclaircit */
.brewery-card__visual::after {
  --mousse-h: 46px;
  content: '';
  position: absolute;
  inset: 0;
  background:
    var(--mousse) 0 0 / auto var(--mousse-h) repeat-x,
    var(--bulles) 0 0 / 150px,
    linear-gradient(#f3b02a, #c9780f) 0 calc(var(--mousse-h) * 0.6) / 100% 100% no-repeat;
  opacity: 0;
}

[data-servi=''] .brewery-card__visual::after {
  animation: photo-biere 1.3s calc(var(--retard) + 250ms) both;
}

[data-servi=''] .brewery-card__photo {
  animation: photo-visible 1.3s calc(var(--retard) + 250ms) backwards;
}

@keyframes photo-biere {
  from {
    opacity: 1;
    translate: 0 105%;
    animation-timing-function: var(--verse);
  }
  60%,
  70% {
    opacity: 1;
    translate: 0 0;
  }
  to {
    opacity: 0;
    translate: 0 0;
  }
}

@keyframes photo-visible {
  from,
  60% {
    opacity: 0;
  }
  61% {
    opacity: 1;
  }
}

.brewery-card__photo {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: scale 700ms var(--verse);
}

/* Fond de repli : visible pendant le chargement ou si la photo ne se charge pas */
.brewery-card__visual--amber {
  background: linear-gradient(135deg, #fdf1e4, #f6d3ad);
}
.brewery-card__visual--blue {
  background: linear-gradient(135deg, #eef4fd, #c9dbf7);
}
.brewery-card__visual--indigo {
  background: linear-gradient(135deg, #f0f1fd, #cdd2f5);
}
.brewery-card__visual--grey,
.brewery-card__visual--neutral {
  background: linear-gradient(135deg, #f4f6f9, #dde3eb);
}

.brewery-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
}

.brewery-card__name {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.25;
  color: var(--card-ink);
}

.brewery-card__location {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  color: var(--card-muted);
}

.brewery-card__location svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}

.brewery-card__address {
  margin: 4px 0 0;
  font-size: 0.875rem;
  line-height: 1.45;
  color: var(--card-muted);
}

.brewery-card__cta {
  align-self: flex-start;
  margin-top: 4px;
  padding: 6px 18px;
  border-radius: 4px;
  background: var(--card-ink);
  border: 2px solid var(--card-ink);
  color: #ffffff;
  font-family: var(--card-mono);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-decoration: none;
}
</style>
