<script setup>
import { computed } from 'vue'
import { badgeToneOf } from '@/utils/breweryTypes.js'

const props = defineProps({
  // brewery_type renvoyé par l'API (micro, brewpub, regional…) ; null affiche « inconnu »
  type: {
    type: String,
    default: null,
  },
})

const label = computed(() => props.type || 'inconnu')
const tone = computed(() => badgeToneOf(props.type))
</script>

<template>
  <span class="category-badge" :class="`category-badge--${tone}`">{{ label }}</span>
</template>

<style scoped>
.category-badge {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: ui-monospace, 'SFMono-Regular', 'JetBrains Mono', Menlo, Consolas, monospace;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

/* Couleurs choisies pour garder un contraste ≥ 4.5:1 (WCAG AA) */
.category-badge--amber {
  background: #fde3cc;
  color: #7c3a0b;
}
.category-badge--blue {
  background: #dbe7fb;
  color: #1e3a8a;
}
.category-badge--indigo {
  background: #e0e3fa;
  color: #312e81;
}
.category-badge--grey {
  background: #e5e7eb;
  color: #374151;
}
.category-badge--neutral {
  background: #eef2f7;
  color: #0b1527;
}
</style>
