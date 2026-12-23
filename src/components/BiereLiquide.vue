<!-- La bière : corps doré, bulles de trois tailles, mousse. Elle remplit son parent (position: relative).
     Épaisseur de la mousse : --mousse-h. Couleur du fond du verre : --biere-fond. -->
<template>
  <div class="biere" aria-hidden="true">
    <div class="biere__corps">
      <i class="biere__bulles"></i>
      <i class="biere__bulles biere__bulles--moyennes"></i>
      <i class="biere__bulles biere__bulles--grosses"></i>
    </div>
    <i class="mousse"></i>
  </div>
</template>

<style scoped>
.biere {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.biere__corps {
  position: absolute;
  inset: calc(var(--mousse-h) * 0.6) 0 0;
  overflow: hidden;
  background:
    radial-gradient(ellipse 80% 75% at 26% 8%, rgb(255 219 122 / 0.75), transparent 75%),
    linear-gradient(#f0aa22, #dd8f14 50%, var(--biere-fond, #b5660a));
}

/* Les bulles naissent dans le sombre, au fond du verre */
.biere__corps::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: 44px;
  background: linear-gradient(transparent, var(--biere-fond, #b5660a) 85%);
}

/* Un même dessin à trois échelles : plus la bulle est grosse, plus elle monte vite.
   Chaque couche avance d'un motif entier (--pas), la boucle ne se voit donc pas. */
.biere__bulles {
  --pas: 130px;
  position: absolute;
  inset: 0 -10px calc(var(--pas) * -1);
  background: var(--bulles) 0 0 / var(--pas);
  animation:
    monter 2.8s linear infinite,
    balancer 1.7s ease-in-out infinite alternate;
  animation-play-state: var(--biere-etat, running); /* paused : bière cachée, rien à calculer */
}

.biere__bulles--moyennes {
  --pas: 290px;
  background-position-x: 70px;
  animation-duration: 4s, 2.3s;
}

.biere__bulles--grosses {
  --pas: 610px;
  background-position-x: 210px;
  animation-duration: 5.6s, 3.1s;
}

@keyframes monter {
  to {
    translate: 0 calc(var(--pas) * -1);
  }
}

@keyframes balancer {
  from {
    transform: translateX(-5px);
  }
  to {
    transform: translateX(5px);
  }
}
</style>
