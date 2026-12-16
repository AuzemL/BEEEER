import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

const names = await readdir(root);
const files = names.filter(
  (name) =>
    name.endsWith('.html') ||
    name === 'robots.txt' ||
    name === 'sitemap.xml' ||
    name === 'site.webmanifest' ||
    name === '.nojekyll',
);
await Promise.all(files.map((name) => cp(path.join(root, name), path.join(dist, name))));
for (const directory of ['css', 'js', 'fonts', 'icons']) {
  await cp(path.join(root, directory), path.join(dist, directory), { recursive: true });
}
await cp(path.join(root, 'images'), path.join(dist, 'images'), {
  recursive: true,
  filter: (source) => !source.includes(`${path.sep}sources`) && !source.endsWith('manifest.json'),
});
console.log('Dossier dist prêt pour GitHub Pages.');
