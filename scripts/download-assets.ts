import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const destination = resolve('public/assets');
const urls = (process.env.CC0_ASSET_URLS ?? '')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);

if (urls.length === 0) {
  console.log('No CC0 model URLs configured; the game uses its rounded procedural models.');
  console.log('Set CC0_ASSET_URLS to a comma-separated list of direct .glb URLs to download licensed assets.');
  process.exit(0);
}

await mkdir(destination, { recursive: true });

for (const [index, url] of urls.entries()) {
  const parsedUrl = new URL(url);
  if (parsedUrl.protocol !== 'https:' || !parsedUrl.pathname.toLowerCase().endsWith('.glb')) {
    throw new Error(`Asset URL must be an HTTPS direct .glb link: ${url}`);
  }
  const response = await fetch(parsedUrl);
  if (!response.ok) {
    throw new Error(`Could not download ${url}: HTTP ${response.status}`);
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length < 12 || new TextDecoder().decode(bytes.slice(0, 4)) !== 'glTF') {
    throw new Error(`Downloaded asset is not a valid GLB: ${url}`);
  }
  const filename = `${String(index + 1).padStart(2, '0')}-${parsedUrl.pathname.split('/').pop()}`;
  await writeFile(resolve(destination, filename), bytes);
  console.log(`Downloaded ${filename} (${bytes.length} bytes)`);
}
