'use strict';

document.documentElement.classList.add('js');

const stickyHeader = document.querySelector('.site-header');
const syncHeaderShadow = () => stickyHeader.classList.toggle('is-scrolled', window.scrollY > 2);
window.addEventListener('scroll', syncHeaderShadow, { passive: true });
syncHeaderShadow();
// Progressive enhancement. No requests, tracking, storage, or form submission.
const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('#navigation');

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('is-open');
}

menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(expanded));
  navigation.classList.toggle('is-open', expanded);
});

navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});

// Photo gallery. Keep the previous scene fully visible while the next fades in.
const gallery = document.querySelector('.brand-gallery');
if (gallery) {
 const photos = [...gallery.querySelectorAll('.brand-photo')];
 const reduce = matchMedia('(prefers-reduced-motion: reduce)');
 let current = 0, ready = false;
 Promise.all(photos.map(photo => photo.decode().catch(() => {}))).then(() => { ready = true; });
 const next = () => {
  const old = photos[current], index = (current + 1) % photos.length, incoming = photos[index];
  if (!incoming.complete || !incoming.naturalWidth) return;
  old.classList.remove('is-active', 'is-entering'); old.classList.add('is-previous'); old.setAttribute('aria-hidden','true');
  incoming.classList.add('is-active','is-entering'); incoming.removeAttribute('aria-hidden'); current = index;
  setTimeout(() => { old.classList.remove('is-previous'); incoming.classList.remove('is-entering'); }, 900);
 };
 setInterval(() => { if (ready && !reduce.matches && !window.technixMotionStopped && !document.hidden) next(); }, 2000);
}
