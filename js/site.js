import { formatCountdown, formatTasting, resolveTasting } from './tasting.js';

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function setMenu(open) {
  if (!menuButton || !navigation) return;
  navigation.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Fermer' : 'Menu';
  document.body.classList.toggle('nav-open', open);
}

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
  });
  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
      setMenu(false);
      menuButton.focus();
    }
  });
}

const gate = document.querySelector('#age-gate');
let verified = false;
try {
  verified = sessionStorage.getItem('age_verified') === 'true';
} catch {
  verified = false;
}
if (gate && !verified) {
  gate.showModal();
  gate.addEventListener('cancel', (event) => event.preventDefault());
  gate.querySelector('[data-age-yes]')?.addEventListener('click', () => {
    try {
      sessionStorage.setItem('age_verified', 'true');
    } catch {
      /* La session peut être bloquée : on ferme quand même la fenêtre. */
    }
    gate.close();
    document.querySelector('.brand')?.focus();
  });
}

const tastingText = document.querySelector('#next-tasting');
const countdown = document.querySelector('#tasting-countdown');

function paintTasting(now = new Date()) {
  if (!tastingText) return;
  const { start, end, override } = resolveTasting(now);
  const rule = override ? 'Date exceptionnelle.' : 'Premier vendredi du mois.';
  tastingText.textContent = `${formatTasting(start)}. ${rule}`;
  tastingText.dateTime = start.toISOString();
  if (countdown) countdown.textContent = formatCountdown(now, start, end);
}

if (tastingText) {
  paintTasting();
  const timer = window.setInterval(() => paintTasting(), 60_000);
  window.addEventListener('pagehide', () => window.clearInterval(timer));
}

const request = document.querySelector('#request');
if (request) {
  const selected = new URLSearchParams(window.location.search).get('demande');
  const known = [...request.options].some((option) => option.value === selected);
  if (selected && known) request.value = selected;
}

document.querySelectorAll('[data-map]').forEach((block) => {
  const button = block.querySelector('button');
  button?.addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.title = 'Google Maps : 551 Route de Cap de Lelane, 40260 Taller';
    frame.src =
      'https://maps.google.com/maps?q=551%20Route%20de%20Cap%20de%20Lelane%2C%2040260%20Taller%2C%20France&z=15&hl=fr&output=embed';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    frame.setAttribute('allowfullscreen', '');
    button.replaceWith(frame);
  });
});

document.querySelector('#load-reviews')?.addEventListener('click', (event) => {
  const button = event.currentTarget;
  const slot = document.querySelector('#reviews-slot');
  if (!slot || button.disabled) return;
  button.disabled = true;
  button.textContent = 'Chargement des avis…';
  slot.hidden = false;
  const widget = document.createElement('div');
  widget.className = 'elfsight-app-7e79bb42-20c6-4d3b-a261-4e1c4ee854e3';
  widget.dataset.elfsightAppLazy = '';
  slot.append(widget);
  const script = document.createElement('script');
  script.src = 'https://static.elfsight.com/platform/platform.js';
  script.async = true;
  document.body.append(script);
});

const form = document.querySelector('.enquiry-form');
form?.addEventListener('submit', () => {
  const button = form.querySelector('[type="submit"]');
  if (!button) return;
  button.disabled = true;
  button.textContent = 'Envoi en cours…';
});
