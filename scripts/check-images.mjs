/**
 * Verifies that every Unsplash image referenced in the seed content and
 * editor library returns HTTP 200. Run with: npm run check:images
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const files = walk('src').filter((f) => /\.(ts|tsx)$/.test(f));
const ids = new Set();
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(/['"`](?:cover: ')?(\d{10,13}-[0-9a-f]{12})['"`]/g)) ids.add(match[1]);
  for (const match of text.matchAll(/photo-(\d{10,13}-[0-9a-f]{12})/g)) ids.add(match[1]);
}

let failed = 0;
await Promise.all(
  [...ids].map(async (id) => {
    const url = `https://images.unsplash.com/photo-${id}?w=64&q=10`;
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (!res.ok) {
        failed++;
        console.error(`✗ ${res.status} ${url}`);
      }
    } catch (error) {
      failed++;
      console.error(`✗ ${url} (${error.message})`);
    }
  }),
);

console.log(`${ids.size - failed}/${ids.size} images OK`);
process.exit(failed ? 1 : 0);
