const liensNav = document.querySelectorAll('.nav [data-page]');
const canvas = document.getElementById('transition');
const ctx = canvas.getContext('2d');

const CELLULE = 36;        // taille d'un pixel de la transition, en px
const DUREE = 1100;        // durée totale de la transition, en ms
const COULEUR = '#6b2fd9';

let occupe = false;
let grille = { cols: 0, rows: 0, gigue: [] };

// Dimensionne le canvas et tire une légère variation par cellule,
// pour que la vague ait l'aspect irrégulier d'un écran pixelisé
function ajusterCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const cols = Math.ceil(window.innerWidth / CELLULE) + 1;
  const rows = Math.ceil(window.innerHeight / CELLULE) + 1;
  grille = {
    cols,
    rows,
    gigue: Array.from({ length: cols * rows }, () => (Math.random() - 0.5) * 0.06)
  };
}

// Dessine une image de la transition pour une progression p entre 0 et 1.
// Première moitié : la vague couvre l'écran de gauche à droite.
// Seconde moitié : la vague découvre l'écran, toujours de gauche à droite.
function dessiner(p) {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.fillStyle = COULEUR;

  const couverture = p < 0.5;
  const phase = couverture ? p / 0.5 : (p - 0.5) / 0.5;
  // Le front va légèrement au-delà des bords pour que la vague entre et sorte complètement
  const front = phase * 1.2 - 0.2;

  for (let c = 0; c < grille.cols; c++) {
    const xNormal = c / (grille.cols - 1);
    for (let r = 0; r < grille.rows; r++) {
      const x = xNormal + grille.gigue[c * grille.rows + r];
      const rempli = couverture ? x <= front : x >= front;
      if (rempli) {
        ctx.fillRect(c * CELLULE, r * CELLULE, CELLULE - 2, CELLULE - 2);
      }
    }
  }
}

// Lance la transition et change de page au moment où l'écran est entièrement couvert
function transition(changerPage) {
  if (occupe) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    changerPage();
    return;
  }

  occupe = true;
  canvas.style.display = 'block';
  const debut = performance.now();
  let echange = false;

  function image(maintenant) {
    const p = Math.min((maintenant - debut) / DUREE, 1);

    if (p >= 0.5 && !echange) {
      echange = true;
      changerPage();
    }

    dessiner(p);

    if (p < 1) {
      requestAnimationFrame(image);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      canvas.style.display = 'none';
      occupe = false;
    }
  }

  requestAnimationFrame(image);
}

// Affiche la page demandée sans transition (chargement initial, retour arrière)
function afficher(id) {
  const cible = document.getElementById(`page-${id}`);
  if (!cible) return false;

  document.querySelectorAll('.page').forEach(page => {
    page.classList.toggle('active', page === cible);
  });
  liensNav.forEach(lien => {
    lien.classList.toggle('active', lien.dataset.page === id);
  });

  window.scrollTo(0, 0);
  return true;
}

function pageActive() {
  const page = document.querySelector('.page.active');
  return page ? page.id.replace('page-', '') : null;
}

// Navigation avec transition, et mise à jour de l'URL (#formation, etc.)
function naviguer(id) {
  if (id === pageActive() || occupe) return;
  if (!document.getElementById(`page-${id}`)) return;

  transition(() => afficher(id));
  history.pushState(null, '', `#${id}`);
}

// Intercepte les clics sur tous les liens de navigation interne
document.addEventListener('click', event => {
  const lien = event.target.closest('[data-page]');
  if (!lien) return;
  event.preventDefault();
  naviguer(lien.dataset.page);
});

// Gère le bouton retour du navigateur
window.addEventListener('popstate', () => {
  const id = location.hash.slice(1) || 'accueil';
  afficher(id);
});

// Ajuste le canvas au redimensionnement
window.addEventListener('resize', ajusterCanvas);

// Initialisation : page demandée par l'URL, ou accueil
ajusterCanvas();
afficher(location.hash.slice(1) || 'accueil');