<!-- eslint-disable vue/multi-word-component-names -- nom imposé par le planning (Navbar.vue) -->
<script setup>
// RouterLink : liens internes, ajoute une classe quand la page est active
import { RouterLink } from 'vue-router'
// ref : variable réactive (US-3.3, menu mobile)
import { ref } from 'vue'
import BoutonAnimations from '@/components/BoutonAnimations.vue'

// Vrai quand le menu burger est ouvert sur mobile
const menuOuvert = ref(false)

// Ouvre le menu s'il est fermé, le ferme s'il est ouvert
function basculerMenu() {
  menuOuvert.value = !menuOuvert.value
}

// Ferme le menu (quand on clique sur un lien)
function fermerMenu() {
  menuOuvert.value = false
}
</script>

<template>
  <!-- <header> + <nav> : balises sémantiques pour la navigation -->
  <header class="navbar">
    <nav class="navbar__inner" aria-label="Navigation principale">
      <!-- Logo texte : ramène à l'accueil -->
      <RouterLink to="/" class="navbar__brand bouton-biere">MAPINTE</RouterLink>

      <BoutonAnimations />

      <!-- Bouton burger : visible seulement sur mobile (US-3.3) -->
      <!-- aria-label : le texte lu par le lecteur d'écran change selon l'état du menu (US-4.1) -->
      <button
        type="button"
        class="navbar__burger"
        :aria-expanded="menuOuvert"
        aria-controls="navbar-liens"
        :aria-label="menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'"
        @click="basculerMenu"
      >
        <!-- Les 3 traits du burger -->
        <span class="navbar__burger-trait"></span>
        <span class="navbar__burger-trait"></span>
        <span class="navbar__burger-trait"></span>
      </button>

      <!-- Liens à droite ; la classe is-active surligne la page en cours -->
      <!-- Sur mobile, la classe navbar__links--ouvert affiche le menu -->
      <ul id="navbar-liens" class="navbar__links" :class="{ 'navbar__links--ouvert': menuOuvert }">
        <li>
          <RouterLink
            to="/"
            class="navbar__link bouton-biere"
            exact-active-class="is-active"
            @click="fermerMenu"
          >
            Catalogue
          </RouterLink>
        </li>
        <li>
          <RouterLink
            to="/about"
            class="navbar__link bouton-biere"
            active-class="is-active"
            @click="fermerMenu"
          >
            À propos
          </RouterLink>
        </li>
        <li class="navbar__ecume mousse mousse--pendue" aria-hidden="true"></li>
      </ul>
    </nav>
    <!-- La barre est la mousse du verre : elle pend au-dessus de la page -->
    <span class="mousse mousse--pendue" aria-hidden="true"></span>
  </header>
</template>

<style scoped>
/* Barre collée en haut de l'écran pendant le défilement */
.navbar {
  --mousse-h: 42px;
  --creme: #fff5dc; /* couleur de la mousse */
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--creme);
}

/* Contenu centré : logo à gauche, liens à droite (space-between) */
.navbar__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1200px;
  height: 56px;
  margin: 0 auto;
  padding: 0 16px;
}

/* Logo texte MAPINTE en gras et espacé */
.navbar__brand {
  padding: 6px 8px;
  margin-left: -8px;
  border-radius: 4px;
  font-weight: 800;
  font-size: 15px;
  letter-spacing: 0.08em;
  color: #0f172a;
  text-decoration: none;
}

/* Liste de liens horizontale, sans puces */
.navbar__links {
  display: flex;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Lien : petit bouton rectangulaire */
.navbar__link {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
  text-decoration: none;
}

/* Lien de la page en cours : fond sombre */
.navbar__link.is-active {
  background: #0f172a;
  color: #ffffff;
}

/* Bouton burger : caché sur grand écran */
.navbar__burger {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  width: 44px;
  height: 44px;
  padding: 0 11px;
  border: none;
  background: transparent;
  cursor: pointer;
}

/* Un trait du burger */
.navbar__burger-trait {
  display: block;
  height: 2px;
  background: #0f172a;
  transition:
    opacity 150ms ease,
    transform 450ms var(--rebond);
}

/* Menu ouvert : les 3 traits forment une croix (6 px = 4 px d'écart + 2 px d'épaisseur) */
.navbar__burger[aria-expanded='true'] .navbar__burger-trait:nth-child(1) {
  transform: translateY(6px) rotate(45deg);
}

.navbar__burger[aria-expanded='true'] .navbar__burger-trait:nth-child(2) {
  opacity: 0;
}

.navbar__burger[aria-expanded='true'] .navbar__burger-trait:nth-child(3) {
  transform: translateY(-6px) rotate(-45deg);
}

/* Mousse au bord du menu mobile */
.navbar__ecume {
  display: none;
}

/* Mobile (moins de 768 px) : burger visible, liens cachés sous la barre */
@media (max-width: 767px) {
  /* Le menu coule de derrière la barre : elle a donc son propre fond */
  .navbar__inner {
    position: relative;
    background: var(--creme);
  }

  .navbar__burger {
    display: flex;
  }

  /* Fermé : remonté derrière la barre, et caché pour que le clavier ne l'atteigne pas */
  .navbar__links {
    visibility: hidden;
    position: absolute;
    top: 56px;
    left: 0;
    right: 0;
    z-index: -1;
    flex-direction: column;
    padding: 44px 16px 36px;
    background:
      linear-gradient(transparent calc(100% - 30px), var(--creme)),
      var(--bulles) 0 0 / 180px,
      linear-gradient(#f5b52e, #dd9216);
    translate: 0 calc(-100% - 60px);
    transition:
      translate 420ms cubic-bezier(0.6, 0, 0.8, 0.4),
      visibility 0s 420ms;
  }

  .navbar__links--ouvert {
    visibility: visible;
    translate: 0 0;
    transition: translate 600ms cubic-bezier(0.3, 1.25, 0.5, 1);
  }

  .navbar__ecume {
    --mousse-h: 50px;
    display: block;
  }

  /* Ouvert : les liens tombent l'un après l'autre */
  .navbar__links--ouvert li:not(.navbar__ecume) {
    animation: lien-tombe 560ms 200ms backwards;
  }

  .navbar__links--ouvert li:nth-child(2) {
    animation-delay: 320ms;
  }

  @keyframes lien-tombe {
    from {
      opacity: 0;
      translate: 0 -110px;
      rotate: -4deg;
      animation-timing-function: ease-in;
    }
    60% {
      opacity: 1;
      translate: 0 10px;
      rotate: 1deg;
    }
  }

  /* Liens plus grands pour le doigt */
  .navbar__link {
    display: block;
    padding: 12px;
    color: var(--encre);
    font-size: 15px;
  }
}
</style>
