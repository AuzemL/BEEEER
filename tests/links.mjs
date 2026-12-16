import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = readdirSync(root).filter((name) => name.endsWith('.html'));
const ids = new Map();
const errors = [];

function localPath(reference) {
  const clean = reference.split('#')[0].split('?')[0];
  if (!clean || clean.startsWith('mailto:') || /^[a-z]+:/i.test(clean)) return null;
  return decodeURIComponent(clean);
}

for (const page of pages) {
  const html = readFileSync(path.join(root, page), 'utf8');
  ids.set(page, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])));
}

for (const page of pages) {
  const html = readFileSync(path.join(root, page), 'utf8');
  const refs = [
    ...html.matchAll(/\s(?:href|src)="([^"]+)"/g),
    ...html.matchAll(/srcset="([^"]+)"/g),
  ];
  for (const match of refs) {
    const raw = match[1];
    const parts = raw.includes(',') ? raw.split(',') : [raw];
    for (const part of parts) {
      const url = part.trim().split(/\s+/)[0];
      const file = localPath(url);
      if (file === null) continue;
      const target = file || page;
      if (target.endsWith('.html')) {
        if (!pages.includes(target)) errors.push(`${page}: page manquante ${target}`);
      } else if (target) {
        try {
          readFileSync(path.join(root, target));
        } catch {
          errors.push(`${page}: fichier manquant ${target}`);
        }
      }
      const hash = url.includes('#') ? decodeURIComponent(url.split('#').pop()) : '';
      if (hash) {
        const owner = target.endsWith('.html') ? target : page;
        if (!ids.get(owner)?.has(hash)) errors.push(`${page}: ancre manquante ${url}`);
      }
    }
  }
  const css = [...html.matchAll(/href="(css\/[^"]+)"/g)].map((match) => match[1]);
  for (const file of css) {
    const text = readFileSync(path.join(root, file), 'utf8');
    for (const asset of text.matchAll(/url\("(\.\.\/[^"]+)"\)/g)) {
      const relative = path.normalize(path.join(path.dirname(file), asset[1]));
      try {
        readFileSync(path.join(root, relative));
      } catch {
        errors.push(`${file}: police manquante ${relative}`);
      }
    }
  }
}

const beers = JSON.parse(readFileSync(path.join(root, 'src/beers.json'), 'utf8'));
const produits = readFileSync(path.join(root, 'produits.html'), 'utf8');
const commandes = readFileSync(path.join(root, 'commandes.html'), 'utf8');
for (const beer of beers) {
  if (!produits.includes(beer.name)) errors.push(`produits.html ne contient pas ${beer.name}`);
  if (!commandes.includes(beer.name)) errors.push(`commandes.html ne contient pas ${beer.name}`);
}
for (const extra of ['Une location de tireuse', 'Une autre demande']) {
  if (!commandes.includes(extra)) errors.push(`commandes.html ne contient pas ${extra}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Liens locaux OK sur ${pages.length} pages ; ${beers.length} bières synchronisées.`);
