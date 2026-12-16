import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'images');
const iconDir = path.join(root, 'icons');

/** Crops are fractions removed from each edge before resizing. */
const jobs = [
  { file: 'terrasse.jpeg', name: 'terrasse', widths: [640, 960, 1280, 1600] },
  { file: 'bar.jpg', name: 'bar', widths: [640, 960, 1280] },
  { file: 'brassin.jpg', name: 'brassin', widths: [640, 960, 1280] },
  { file: 'houblon.jpg', name: 'houblon', widths: [480, 640] },
  { file: 'citrik.jpg', name: 'citrik', widths: [480, 800, 1200], crop: { bottom: 0.16 } },
  { file: 'carmes-derik.jpeg', name: 'carmes-derik', widths: [480, 800, 1200] },
  { file: 'chti-etiquette.jpeg', name: 'chti-etiquette', widths: [640, 960, 1400] },
  { file: 'chti-landais.jpeg', name: 'chti-landais', widths: [640, 960, 1400] },
  { file: 'harvest-sauvage.jpeg', name: 'harvest-sauvage', widths: [480, 800, 1200] },
  {
    file: 'lou-bruc.jpeg',
    name: 'lou-bruc',
    widths: [480, 800, 1200],
    crop: { left: 0.5 },
  },
  { file: 'porterik.jpeg', name: 'porterik', widths: [480, 720] },
];

await mkdir(outDir, { recursive: true });
await mkdir(iconDir, { recursive: true });

const manifest = {};

for (const job of jobs) {
  const source = path.join(root, 'images/sources', job.file);
  let pipeline = sharp(source).rotate();
  if (job.crop) {
    const meta = await pipeline.metadata();
    const left = Math.round((job.crop.left || 0) * meta.width);
    const top = Math.round((job.crop.top || 0) * meta.height);
    const right = Math.round((job.crop.right || 0) * meta.width);
    const bottom = Math.round((job.crop.bottom || 0) * meta.height);
    pipeline = pipeline.extract({
      left,
      top,
      width: meta.width - left - right,
      height: meta.height - top - bottom,
    });
  }
  const buffer = await pipeline.toBuffer();
  const base = sharp(buffer);
  const meta = await base.metadata();
  const widths = [...new Set(job.widths.filter((width) => width <= meta.width))].sort(
    (a, b) => a - b,
  );
  const used = widths.length ? widths : [meta.width];

  await Promise.all(
    used.map(async (width) => {
      const resized = sharp(buffer).resize({ width, withoutEnlargement: true });
      await resized
        .clone()
        .avif({ quality: 45, effort: 4 })
        .toFile(path.join(outDir, `${job.name}-${width}.avif`));
      await resized
        .clone()
        .webp({ quality: 72 })
        .toFile(path.join(outDir, `${job.name}-${width}.webp`));
      await resized
        .clone()
        .jpeg({ quality: 74, mozjpeg: true })
        .toFile(path.join(outDir, `${job.name}-${width}.jpg`));
    }),
  );
  const largest = await sharp(path.join(outDir, `${job.name}-${used.at(-1)}.jpg`)).metadata();
  manifest[job.name] = { widths: used, width: largest.width, height: largest.height };
  console.log(`${job.name}: ${used.join(', ')} → ${largest.width}×${largest.height}`);
}

const logo = sharp(path.join(root, 'images/sources/logo.jpg')).rotate();
const logoMeta = await logo.metadata();
for (const width of [128, 256, 512]) {
  const resized = logo.clone().resize({ width, withoutEnlargement: true });
  await resized
    .clone()
    .webp({ quality: 86 })
    .toFile(path.join(outDir, `logo-${width}.webp`));
  await resized
    .clone()
    .png()
    .toFile(path.join(outDir, `logo-${width}.png`));
}
manifest.logo = { widths: [128, 256, 512], width: logoMeta.width, height: logoMeta.height };

const icon = await logo
  .clone()
  .resize(512, 512, { fit: 'contain', background: '#ffffff' })
  .png()
  .toBuffer();
const icons = [
  ['favicon-32.png', 32],
  ['favicon-16.png', 16],
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
];
for (const [name, size] of icons) {
  await sharp(icon).resize(size, size).png().toFile(path.join(iconDir, name));
}

await writeFile(path.join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log('Wrote images/manifest.json and icons/.');
