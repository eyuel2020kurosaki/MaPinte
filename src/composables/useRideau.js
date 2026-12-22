import { nextTick, readonly, ref } from 'vue'
import { animationsActives } from './useAnimations.js'

// Le rideau de bière qui passe devant l'écran (dessiné par RideauBiere.vue).
// null : rangé · 'arrivee' : l'écran plein se vide · 'monte' puis 'part' : changement de page
const etape = ref(null)
export const etapeRideau = readonly(etape)

let visibleA = 0 // heure à partir de laquelle on revoit la page
let couverture = null // promesse tenue quand l'écran est couvert
let ecranCouvert = () => {}

function passerA(nouvelleEtape, dureeCachee) {
  etape.value = nouvelleEtape
  visibleA = performance.now() + dureeCachee
}

// Temps à attendre pour qu'une animation ne se joue pas derrière la bière
export function attenteRideau() {
  return Math.max(0, visibleA - performance.now())
}

export function jouerArrivee() {
  passerA('arrivee', 850)
}

// Fait monter la bière ; la promesse est tenue quand on ne voit plus la page
export function couvrirEcran() {
  if (!animationsActives.value) return Promise.resolve()
  if (etape.value !== 'monte') {
    passerA('monte', 600)
    couverture = new Promise((resoudre) => {
      ecranCouvert = resoudre
      setTimeout(resoudre, 800) // onglet caché : on change de page quand même
    })
  }
  return couverture
}

// La nouvelle page est en place : la bière sort par le haut
export async function decouvrirEcran() {
  if (etape.value !== 'monte') return
  await couverture // jamais avant que l'écran soit couvert
  await nextTick()
  requestAnimationFrame(() => {
    // Animations coupées entre-temps : le rideau est déjà rangé
    if (etape.value === 'monte') passerA('part', 200)
  })
}

// Appelé à la fin de chaque animation du rideau, ou quand on coupe les animations
export function finEtape() {
  ecranCouvert()
  if (etape.value !== 'monte' || !animationsActives.value) etape.value = null
}
