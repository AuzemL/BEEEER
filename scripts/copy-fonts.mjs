import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dest = path.join(root, 'fonts');
await mkdir(dest, { recursive: true });

const files = [
  ['@fontsource/fraunces/files/fraunces-latin-500-normal.woff2', 'fraunces-latin-500-normal.woff2'],
  ['@fontsource/fraunces/files/fraunces-latin-600-normal.woff2', 'fraunces-latin-600-normal.woff2'],
  [
    '@fontsource/source-sans-3/files/source-sans-3-latin-400-normal.woff2',
    'source-sans-3-latin-400-normal.woff2',
  ],
  [
    '@fontsource/source-sans-3/files/source-sans-3-latin-600-normal.woff2',
    'source-sans-3-latin-600-normal.woff2',
  ],
];

for (const [from, name] of files) {
  await copyFile(path.join(root, 'node_modules', from), path.join(dest, name));
  console.log(name);
}

await copyFile(
  path.join(root, 'node_modules/@fontsource/fraunces/LICENSE'),
  path.join(dest, 'OFL-fraunces.txt'),
);
await copyFile(
  path.join(root, 'node_modules/@fontsource/source-sans-3/LICENSE'),
  path.join(dest, 'OFL-source-sans-3.txt'),
);
