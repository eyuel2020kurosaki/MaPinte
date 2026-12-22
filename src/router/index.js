import {
  createRouter,
  createWebHistory,
  isNavigationFailure,
  NavigationFailureType,
  START_LOCATION,
} from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { couvrirEcran, decouvrirEcran } from '../composables/useRideau.js'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  // Nouvelle page : on repart du haut.
  // Bouton Précédent : on retrouve sa place, si la liste est encore en mémoire (pas après F5).
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { top: 0 }
  },
  routes: [
    {
      // Page d'accueil : catalogue des brasseries
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: 'Catalogue des brasseries' },
    },
    {
      // Fiche détaillée d'une brasserie (id transmis en prop au composant)
      // Le titre est remplacé par le nom de la brasserie une fois chargée (BreweryDetailView)
      path: '/brewery/:id',
      name: 'brewery-detail',
      component: () => import('../views/BreweryDetailView.vue'),
      props: true,
      meta: { title: 'Brasserie' },
    },
    {
      // Lien « À propos » de la Navbar
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
      meta: { title: 'À propos' },
    },
    {
      // Route catch-all pour les URLs inconnues (404)
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
      meta: { title: 'Page introuvable' },
    },
  ],
})

// Changement de page (US-4.1) : la bière couvre l'écran, la page change derrière, la bière repart.
// Le retour en haut (scrollBehavior) se fait donc sans qu'on le voie.
router.beforeResolve(async (to, from) => {
  if (from !== START_LOCATION) await couvrirEcran()
})

router.afterEach((to, from, echec) => {
  // Titre de l'onglet à chaque changement de page, sinon il garde celui de la page précédente
  // (ex. le nom d'une brasserie après le retour au catalogue)
  if (!echec) document.title = to.meta.title ? `${to.meta.title} · MaPinte` : 'MaPinte'

  // Un autre clic a pris le relais : le rideau reste en place pour lui
  if (!isNavigationFailure(echec, NavigationFailureType.cancelled)) decouvrirEcran()
})

export default router
