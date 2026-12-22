import { readonly, ref } from 'vue'

// L'interrupteur des animations : un seul endroit pour tout le site.
// Il écrit data-animations="oui" ou "non" sur <html>, et le CSS se règle dessus.
const CLE = 'mapinte:animations'

const actives = ref(choixInitial())
appliquer()

// Choix déjà fait sur ce navigateur, sinon réglage « réduire les animations » du système
function choixInitial() {
  try {
    const choix = localStorage.getItem(CLE)
    if (choix) return choix === 'oui'
  } catch {
    // Stockage indisponible (navigation privée) : on suit le système
  }
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function appliquer() {
  document.documentElement.dataset.animations = actives.value ? 'oui' : 'non'
}

export const animationsActives = readonly(actives)

export function basculerAnimations() {
  actives.value = !actives.value
  appliquer()
  // Couper arrête aussi ce qui bouge déjà (cartes en plein tri)
  if (!actives.value) document.getAnimations().forEach((animation) => animation.cancel())
  try {
    localStorage.setItem(CLE, actives.value ? 'oui' : 'non')
  } catch {
    // Le choix vaudra seulement pour cette visite
  }
}
