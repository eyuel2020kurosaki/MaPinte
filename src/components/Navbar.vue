<!-- eslint-disable vue/multi-word-component-names -- nom imposé par le planning (Navbar.vue) -->
<script setup>
// RouterLink : liens internes, ajoute une classe quand la page est active
import { RouterLink } from 'vue-router'
// ref : variable réactive (US-3.3, menu mobile)
import { ref } from 'vue'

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
      <RouterLink to="/" class="navbar__brand">MAPINTE</RouterLink>

      <!-- Bouton burger : visible seulement sur mobile (US-3.3) -->
      <button
        type="button"
        class="navbar__burger"
        :aria-expanded="menuOuvert"
        aria-controls="navbar-liens"
        aria-label="Ouvrir le menu"
        @click="basculerMenu"
      >
        <!-- Les 3 traits du burger -->
        <span class="navbar__burger-trait"></span>
        <span class="navbar__burger-trait"></span>
        <span class="navbar__burger-trait"></span>
      </button>

      <!-- Liens à droite ; la classe is-active surligne la page en cours -->
      <!-- Sur mobile, la classe navbar__links--ouvert affiche le menu -->
      <ul
        id="navbar-liens"
        class="navbar__links"
        :class="{ 'navbar__links--ouvert': menuOuvert }"
      >
        <li>
          <RouterLink to="/" class="navbar__link" exact-active-class="is-active" @click="fermerMenu">
            Catalogue
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/about" class="navbar__link" active-class="is-active" @click="fermerMenu">
            À propos
          </RouterLink>
        </li>
      </ul>
    </nav>
  </header>
</template>

<style scoped>
/* Barre collée en haut de l'écran pendant le défilement */
.navbar {
  position: sticky;
  top: 0;
  z-index: 10;
  background: #ffffff;
  border-bottom: 1px solid rgb(0 0 0 / 0.08);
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
  border-radius: 2px;
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
  text-decoration: none;
}

/* Survol : fond gris clair */
.navbar__link:hover {
  background: #f1f5f9;
}

/* Lien de la page en cours : fond sombre */
.navbar__link.is-active {
  background: #0f172a;
  color: #ffffff;
}

.navbar__link:focus-visible,
.navbar__brand:focus-visible {
  outline: 2px solid #0f172a;
  outline-offset: 2px;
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
    opacity var(--anim-rapide) ease,
    transform var(--anim-normale) var(--anim-courbe);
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

.navbar__burger:focus-visible {
  outline: 2px solid #0f172a;
  outline-offset: 2px;
}

/* Mobile (moins de 768 px) : burger visible, liens cachés sous la barre */
@media (max-width: 767px) {
  .navbar__inner {
    position: relative;
  }

  .navbar__burger {
    display: flex;
  }

  /* Menu caché par défaut, sous la barre, en colonne */
  .navbar__links {
    display: none;
    position: absolute;
    top: 56px;
    left: 0;
    right: 0;
    flex-direction: column;
    padding: 8px 16px 16px;
    background: #ffffff;
    border-bottom: 1px solid rgb(0 0 0 / 0.08);
  }

  /* Menu ouvert : il apparaît en glissant depuis la barre */
  .navbar__links--ouvert {
    display: flex;
    animation: anim-ouverture var(--anim-normale) var(--anim-courbe);
  }

  /* Liens plus grands pour le doigt */
  .navbar__link {
    display: block;
    padding: 12px;
  }
}
</style>
