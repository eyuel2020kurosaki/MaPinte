import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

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
    },
    {
      // Fiche détaillée d'une brasserie (id transmis en prop au composant)
      path: '/brewery/:id',
      name: 'brewery-detail',
      component: () => import('../views/BreweryDetailView.vue'),
      props: true,
    },
    {
      // Lien « À propos » de la Navbar
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
    },
    {
      // Route catch-all pour les URLs inconnues (404)
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
    },
  ],
})

export default router
