const nav = document.querySelector('nav');
const liens = nav.querySelectorAll('a');

// Pourcentage de scroll (0 à 1), écrit dans --p
function majProgression() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const p = max > 0 ? window.scrollY / max : 0;
  nav.style.setProperty('--p', Math.min(Math.max(p, 0), 1));
}

window.addEventListener('scroll', majProgression, { passive: true });
window.addEventListener('resize', majProgression);
majProgression();

// Surligne le lien de la section visible
const observateur = new IntersectionObserver(entrees => {
  entrees.forEach(entree => {
    if (entree.isIntersecting) {
      liens.forEach(lien =>
        lien.classList.toggle('active', lien.getAttribute('href') === '#' + entree.target.id)
      );
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

document.querySelectorAll('section, header.terminal').forEach(s => observateur.observe(s));