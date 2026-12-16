import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import prettier from 'prettier';
import beers from '../src/beers.json' with { type: 'json' };
import manifest from '../images/manifest.json' with { type: 'json' };

const root = path.resolve(import.meta.dirname, '..');
const site = 'https://auzeml.github.io/BEEEER';
const check = process.argv.includes('--check');
const price = '3,50\u00a0€ l’unité · 15\u00a0€ les six';
const services = ['Une location de tireuse', 'Une autre demande'];
const nav = [
  ['produits.html', 'Les bières'],
  ['service.html', 'La brasserie'],
  ['commandes.html', 'Commander'],
  ['contact.html', 'Contact'],
  ['FAQ.html', 'FAQ'],
  ['Avis.html', 'Avis'],
];

const pages = [
  {
    file: 'index.html',
    title: 'Auzem’Beers & Sons — Brasserie à Taller',
    description:
      'Bières artisanales brassées par Éric Auzémery à Taller, dans les Landes. Dégustation le premier vendredi du mois, de 18 h à 21 h.',
    image: 'images/terrasse-1280.jpg',
    canonical: `${site}/`,
    robots: 'index,follow',
    schema: true,
    geo: true,
  },
  {
    file: 'produits.html',
    title: 'Les bières — Auzem’Beers & Sons',
    description:
      'Les huit bières d’Auzem’Beers & Sons : 3,50 € l’unité ou 15 € le pack de six. Notes de dégustation et photos du catalogue.',
    image: 'images/citrik-800.jpg',
  },
  {
    file: 'service.html',
    title: 'La brasserie — Auzem’Beers & Sons',
    description:
      'Dégustations à Taller le premier vendredi du mois, de 18 h à 21 h. Location de tireuse : 80 € le week-end, à confirmer.',
    image: 'images/bar-960.jpg',
  },
  {
    file: 'commandes.html',
    title: 'Commander — Auzem’Beers & Sons',
    description:
      'Envoyez une demande de bières ou de location de tireuse. Aucun paiement en ligne : la brasserie confirme par e-mail.',
    image: 'images/brassin-960.jpg',
  },
  {
    file: 'contact.html',
    title: 'Contact — Auzem’Beers & Sons',
    description:
      'Adresse de la brasserie à Taller, e-mail et Instagram. Aucun numéro de téléphone n’est publié pour le moment.',
    image: 'images/terrasse-1280.jpg',
  },
  {
    file: 'FAQ.html',
    title: 'Questions fréquentes — Auzem’Beers & Sons',
    description:
      'Adresse, dégustations, demandes, conservation et location de tireuse : les réponses pratiques de la brasserie.',
    image: 'images/logo-512.png',
  },
  {
    file: 'Avis.html',
    title: 'Avis — Auzem’Beers & Sons',
    description:
      'Les avis des visiteurs se lisent sur Google. Ce site n’invente pas de témoignages.',
    image: 'images/bar-960.jpg',
  },
  {
    file: 'compte.html',
    title: 'Espace client — Auzem’Beers & Sons',
    description:
      'Pas d’espace client pour le moment : aucune commande n’est affichée et aucun mot de passe n’est demandé.',
    image: 'images/logo-512.png',
    robots: 'noindex,follow',
    sitemap: false,
  },
  {
    file: 'mentions.html',
    title: 'Mentions légales — Auzem’Beers & Sons',
    description:
      'Brouillon des mentions légales, de l’avertissement alcool et de l’information sur le formulaire. À faire relire.',
    image: 'images/logo-512.png',
  },
  {
    file: 'merci.html',
    title: 'Demande envoyée — Auzem’Beers & Sons',
    description:
      'Page affichée après un envoi FormSubmit. La demande n’est pas une commande confirmée.',
    image: 'images/logo-512.png',
    robots: 'noindex,follow',
    sitemap: false,
  },
  {
    file: '404.html',
    title: 'Page introuvable — Auzem’Beers & Sons',
    description: 'Cette adresse ne correspond à aucune page d’Auzem’Beers & Sons.',
    image: 'images/logo-512.png',
    robots: 'noindex,follow',
    sitemap: false,
  },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function picture(name, { alt, sizes, priority = false }) {
  const item = manifest[name];
  if (!item) throw new Error(`Image inconnue : ${name}`);
  const srcset = (extension) =>
    item.widths.map((width) => `images/${name}-${width}.${extension} ${width}w`).join(', ');
  const largest = item.widths.at(-1);
  const loading = priority
    ? 'fetchpriority="high" decoding="async"'
    : 'loading="lazy" decoding="async"';
  return `<picture>
    <source type="image/avif" srcset="${srcset('avif')}" sizes="${sizes}">
    <source type="image/webp" srcset="${srcset('webp')}" sizes="${sizes}">
    <img src="images/${name}-${largest}.jpg" alt="${escapeHtml(alt)}" width="${item.width}" height="${item.height}" sizes="${escapeHtml(sizes)}" ${loading}>
  </picture>`;
}

function visual(beer, sizes) {
  if (!beer.image) {
    return '<div class="beer-visual is-missing"><p>Photo à venir</p></div>';
  }
  return `<div class="beer-visual">${picture(beer.image, { alt: beer.alt, sizes })}</div>`;
}

function metaLine(beer) {
  return [beer.style, beer.abv, beer.volume].filter(Boolean).join(' · ');
}

function enquiryHref(name) {
  return `commandes.html?demande=${encodeURIComponent(name)}`;
}

function teaser(id) {
  const beer = beers.find((item) => item.id === id);
  if (!beer) throw new Error(`Bière inconnue : ${id}`);
  const meta = metaLine(beer);
  return `<article class="beer">
    ${visual(beer, '(min-width: 800px) 40vw, 100vw')}
    <div class="beer-copy">
      <h3>${escapeHtml(beer.name)}</h3>
      ${meta ? `<p class="meta">${escapeHtml(meta)}</p>` : ''}
      <p>${escapeHtml(beer.summary)}</p>
      <p class="price">${price}</p>
      <a class="text-link" href="${enquiryHref(beer.name)}">Se renseigner</a>
    </div>
  </article>`;
}

function beerArticle(beer) {
  const meta = metaLine(beer);
  const extras = (beer.extra || [])
    .map(
      (item) => `<figure class="beer-extra">
        ${picture(item.image, { alt: item.alt, sizes: '(min-width: 800px) 40vw, 100vw' })}
        <figcaption>Autre photo</figcaption>
      </figure>`,
    )
    .join('');
  return `<article class="beer" id="${beer.id}">
    ${visual(beer, '(min-width: 800px) 46vw, 100vw')}
    ${extras}
    <div class="beer-copy">
      <h3>${escapeHtml(beer.name)}</h3>
      ${meta ? `<p class="meta">${escapeHtml(meta)}</p>` : ''}
      <p>${escapeHtml(beer.summary)}</p>
      <p>${escapeHtml(beer.notes)}</p>
      <p class="price">${price}</p>
      <p class="placeholder"><span class="placeholder-label">À compléter</span> ${escapeHtml(beer.placeholder)}</p>
      <a class="text-link" href="${enquiryHref(beer.name)}">Se renseigner</a>
    </div>
  </article>`;
}

function beerOptions() {
  const choices = [
    '<option value="">Choisir une bière ou un service</option>',
    ...beers.map((beer) => `<option>${escapeHtml(beer.name)}</option>`),
    ...services.map((service) => `<option>${escapeHtml(service)}</option>`),
  ];
  return choices.join('');
}

function expand(html) {
  return html
    .replace(/\{\{img\s+([^}]+)\}\}/g, (_, raw) => {
      const name = raw.trim().split(/\s+/)[0];
      const alt = raw.match(/alt="([^"]*)"/)?.[1] ?? '';
      const sizes = raw.match(/sizes="([^"]*)"/)?.[1] ?? '100vw';
      return picture(name, { alt, sizes, priority: /\bpriority\b/.test(raw) });
    })
    .replace(/<!--\s*featured:\s*([a-z0-9-\s]+)\s*-->/g, (_, ids) =>
      ids.trim().split(/\s+/).map(teaser).join('\n'),
    )
    .replace('<!-- beers -->', beers.map(beerArticle).join('\n'))
    .replace('<!-- beer-options -->', beerOptions());
}

function navigation(current) {
  return nav
    .map(([href, label]) => {
      const currentAttr = href === current ? ' aria-current="page"' : '';
      return `<a href="${href}"${currentAttr}>${label}</a>`;
    })
    .join('');
}

function schemaBlock() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Brewery',
    name: 'Auzem’Beers & Sons',
    description:
      'Brasserie artisanale d’Éric Auzémery à Taller, dans les Landes. Dégustation le premier vendredi du mois, de 18 h à 21 h.',
    url: `${site}/`,
    image: `${site}/images/terrasse-1280.jpg`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '551 Route de Cap de Lelane',
      postalCode: '40260',
      addressLocality: 'Taller',
      addressRegion: 'Landes',
      addressCountry: 'FR',
    },
    founder: { '@type': 'Person', name: 'Éric Auzémery' },
    sameAs: ['https://www.instagram.com/ericauzemery/'],
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

function documentFor(page, body) {
  const canonical = page.canonical || `${site}/${page.file}`;
  const robots = page.robots || 'index,follow';
  const image = `${site}/${page.image}`;
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  <meta name="robots" content="${robots}">
  <meta name="theme-color" content="#1b332b">
  <link rel="canonical" href="${canonical}">
  ${page.geo ? '<meta name="geo.region" content="FR-40">\n  <meta name="geo.placename" content="Taller">' : ''}
  <meta property="og:type" content="website">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:site_name" content="Auzem’Beers &amp; Sons">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${image}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(page.title)}">
  <meta name="twitter:description" content="${escapeHtml(page.description)}">
  <meta name="twitter:image" content="${image}">
  <link rel="icon" href="icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="icon" href="icons/favicon-16.png" type="image/png" sizes="16x16">
  <link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
  <link rel="manifest" href="site.webmanifest">
  <link rel="preload" href="fonts/source-sans-3-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="fonts/fraunces-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="css/site.css">
  <script>document.documentElement.classList.add("js")</script>
  ${page.schema ? schemaBlock() : ''}
</head>
<body>
  <a class="skip" href="#main">Aller au contenu</a>
  <header class="site-header">
    <p class="ribbon">Brasserie artisanale · Taller · 18&nbsp;ans et plus</p>
    <div class="bar wrap">
      <a class="brand" href="index.html">
        <picture>
          <source srcset="images/logo-128.webp" type="image/webp">
          <img src="images/logo-128.png" alt="" width="128" height="128">
        </picture>
        <span>Auzem’Beers &amp; Sons</span>
      </a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="navigation">Menu</button>
      <nav id="navigation" class="nav-links" aria-label="Navigation principale">
        ${navigation(page.file)}
      </nav>
    </div>
  </header>
  ${body}
  <footer class="footer">
    <div class="wrap footer-grid">
      <div>
        <a class="brand" href="index.html">Auzem’Beers &amp; Sons</a>
        <address>551 Route de Cap de Lelane<br>40260 Taller, Landes</address>
      </div>
      <nav class="footer-links" aria-label="Pied de page">
        <a href="index.html">Accueil</a>
        ${nav.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}
        <a href="compte.html">Espace client</a>
        <a href="mentions.html">Mentions légales</a>
        <a href="https://www.instagram.com/ericauzemery/" target="_blank" rel="noopener noreferrer">Instagram<span class="sr-only"> (nouvelle fenêtre)</span></a>
      </nav>
    </div>
    <div class="wrap">
      <p class="legal">© 2026 Auzem’Beers &amp; Sons. L’abus d’alcool est dangereux pour la santé. À consommer avec modération. Vente interdite aux moins de 18&nbsp;ans. <a href="mentions.html">Mentions à faire relire</a>.</p>
    </div>
  </footer>
  <dialog class="age-gate" id="age-gate" aria-labelledby="age-title">
    <p class="eyebrow">Auzem’Beers &amp; Sons</p>
    <h2 id="age-title">Vous avez 18&nbsp;ans ou plus&nbsp;?</h2>
    <p>Ce site présente des bières. En France, la vente d’alcool est interdite aux moins de 18&nbsp;ans.</p>
    <div class="age-actions">
      <button class="button" type="button" data-age-yes>Oui, j’ai 18&nbsp;ans ou plus</button>
      <a href="https://www.google.com/">Non, quitter le site</a>
    </div>
  </dialog>
  <script type="module" src="js/site.js"></script>
</body>
</html>`;
}

async function emit(relative, contents) {
  const target = path.join(root, relative);
  if (check) {
    const current = await readFile(target, 'utf8').catch(() => '');
    if (current !== contents) {
      console.error(`Fichier obsolète : ${relative}`);
      process.exitCode = 1;
    }
    return;
  }
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, contents);
}

const prettierOptions = { parser: 'html', printWidth: 100, singleQuote: true };

for (const page of pages) {
  const raw = await readFile(path.join(root, 'src/content', page.file), 'utf8');
  const html = documentFor(page, expand(raw.trim()));
  const formatted = await prettier.format(html, prettierOptions);
  await emit(page.file, formatted);
}

await emit('css/site.css', await readFile(path.join(root, 'src/css/site.css'), 'utf8'));
await emit('js/site.js', await readFile(path.join(root, 'src/js/site.js'), 'utf8'));
await emit('js/tasting.js', await readFile(path.join(root, 'src/js/tasting.js'), 'utf8'));

const today = '2026-12-16';
const urls = pages
  .filter((page) => page.sitemap !== false)
  .map((page) => {
    const loc = page.canonical || `${site}/${page.file}`;
    return `  <url><loc>${loc}</loc><lastmod>${today}</lastmod></url>`;
  })
  .join('\n');
await emit(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);
await emit('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
await emit(
  'site.webmanifest',
  `${JSON.stringify(
    {
      name: 'Auzem’Beers & Sons',
      short_name: 'Auzem’Beers',
      lang: 'fr',
      start_url: '/BEEEER/',
      scope: '/BEEEER/',
      display: 'browser',
      background_color: '#f3efe4',
      theme_color: '#1b332b',
      icons: [
        { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  )}\n`,
);

if (!check) {
  await copyFile(path.join(root, 'src/css/site.css'), path.join(root, 'css/site.css'));
}

if (process.exitCode) {
  console.error('Relancez npm run render avant de committer.');
} else {
  console.log(check ? 'Rendu à jour.' : `Pages générées : ${pages.length}`);
}
