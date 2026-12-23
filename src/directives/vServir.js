import { attenteRideau } from '@/composables/useRideau.js'

// v-servir : pose l'attribut data-servi quand l'élément entre dans l'écran.
// Ceux qui entrent ensemble sont servis l'un après l'autre (variable CSS --retard).
const observateur = new IntersectionObserver(
  (entrees) => {
    const visibles = entrees.filter((entree) => entree.isIntersecting)
    visibles.forEach(({ target }, rang) => {
      observateur.unobserve(target)
      if ('servi' in target.dataset) return // déjà montrée par un tri
      target.style.setProperty('--retard', `${Math.min(rang, 6) * 130}ms`)
      setTimeout(() => (target.dataset.servi = ''), attenteRideau())
    })
  },
  { threshold: 0.12 },
)

export const vServir = {
  mounted: (element) => observateur.observe(element),
  unmounted: (element) => observateur.unobserve(element),
}
