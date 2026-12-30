// Prints a Markdown table with the bundle size of a build, compared to another build if there is one.
// Usage: node bundle-size.mjs <build directory> [<build directory to compare with>]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const EXTENSIONS = ['.js', '.css', '.wasm'];

// Follows index.html and static imports. Everything else is only loaded when it is needed.
function findInitialFiles(directory) {
  const html = readFileSync(join(directory, 'index.html'), 'utf8');
  const queue = [...html.matchAll(/(?:src|href)="([^":]+\.(?:js|css))"/g)].map(([, path]) =>
    resolve(directory, path.replace(/^\//, '')),
  );
  const initial = new Set();
  for (const file of queue) {
    if (initial.has(file) || !existsSync(file)) continue;
    initial.add(file);
    if (extname(file) !== '.js') continue;
    for (const [, path] of readFileSync(file, 'utf8').matchAll(/\b(?:from|import)\s*["'](\.[^"']+)["']/g)) {
      queue.push(resolve(dirname(file), path));
    }
  }
  return initial;
}

function measure(directory) {
  const initialFiles = findInitialFiles(directory);
  const sizes = { initial: { raw: 0, gzip: 0 }, lazy: { raw: 0, gzip: 0 }, total: { raw: 0, gzip: 0 } };
  for (const entry of readdirSync(directory, { recursive: true })) {
    if (!EXTENSIONS.includes(extname(entry))) continue;
    const file = resolve(directory, entry);
    const content = readFileSync(file);
    const raw = content.length;
    const gzip = gzipSync(content).length;
    for (const group of [initialFiles.has(file) ? 'initial' : 'lazy', 'total']) {
      sizes[group].raw += raw;
      sizes[group].gzip += gzip;
    }
  }
  return sizes;
}

const formatSize = (bytes) => `${(bytes / 1000).toFixed(1)} kB`;

function formatDelta(now, before) {
  const delta = now - before;
  if (delta === 0) return '±0';
  const sign = delta > 0 ? '+' : '−';
  const size = Math.abs(delta) < 1000 ? `${Math.abs(delta)} B` : formatSize(Math.abs(delta));
  const relative = before > 0 ? (Math.abs(delta) / before) * 100 : 0;
  const percent = relative >= 0.05 ? ` (${sign}${relative.toFixed(1)} %)` : '';
  return `${sign}${size}${percent}`;
}

const [directory, baseDirectory] = process.argv.slice(2);
const sizes = measure(directory);
const base = baseDirectory && existsSync(join(baseDirectory, 'index.html')) ? measure(baseDirectory) : null;

const lines = base
  ? ['| | Size | Change | Gzip | Change |', '| :-- | --: | --: | --: | --: |']
  : ['| | Size | Gzip |', '| :-- | --: | --: |'];
for (const [group, label] of [
  ['initial', 'Initial load'],
  ['lazy', 'Loaded on demand'],
  ['total', '**Total**'],
]) {
  const cells = [label];
  for (const unit of ['raw', 'gzip']) {
    cells.push(formatSize(sizes[group][unit]));
    if (base) cells.push(formatDelta(sizes[group][unit], base[group][unit]));
  }
  lines.push(`| ${cells.join(' | ')} |`);
}
if (!base) lines.push('', 'The target branch could not be built, so there is no comparison.');
console.log(lines.join('\n'));
