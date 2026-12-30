// Prints the bundle size of a build as Markdown, compared to another build if there is one.
// Usage: node bundle-size.mjs <build directory> <stats file> [<build directory> <stats file> to compare with]
// The stats file is the JSON report of Sonda or the stats file of the Angular CLI.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const BAR_LENGTH = 20;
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

function getPackageName(path) {
  const [, name] = path.match(/.*node_modules\/((?:@[^/]+\/)?[^/]+)/) ?? [];
  if (name) return `\`${name}\``;
  return path.startsWith('src/') ? 'App' : 'Other';
}

// Returns the bytes that each package contributes to the bundle, after tree-shaking and minification
function measurePackages(statsFile) {
  const stats = JSON.parse(readFileSync(statsFile, 'utf8'));
  const modules = stats.outputs
    ? Object.entries(stats.outputs)
        .filter(([name]) => name.endsWith('.js'))
        .flatMap(([, output]) => {
          // Angular optimizes the files again after measuring the modules, so scale them to the final size
          const inputs = Object.entries(output.inputs);
          const sum = inputs.reduce((total, [, input]) => total + input.bytesInOutput, 0);
          return inputs.map(([path, input]) => [path, (input.bytesInOutput / (sum || 1)) * output.bytes]);
        })
    : stats.resources
        .filter((resource) => resource.kind === 'chunk')
        .map((resource) => [resource.name, resource.uncompressed]);
  const packages = new Map();
  for (const [path, size] of modules) {
    const name = getPackageName(path);
    packages.set(name, (packages.get(name) ?? 0) + size);
  }
  return packages;
}

const formatSize = (bytes) => `${(bytes / 1000).toFixed(1)} kB`;

function formatDelta(now, before) {
  const delta = now - before;
  if (delta === 0) return '±0';
  const sign = delta > 0 ? '+' : '−';
  const color = delta > 0 ? '🔴' : '🟢';
  const size = Math.abs(delta) < 1000 ? `${Math.abs(delta)} B` : formatSize(Math.abs(delta));
  const relative = before > 0 ? (Math.abs(delta) / before) * 100 : 0;
  const percent = relative >= 0.05 ? ` (${sign}${relative.toFixed(1)} %)` : '';
  return `${color} ${sign}${size}${percent}`;
}

const [directory, statsFile, baseDirectory, baseStatsFile] = process.argv.slice(2);
const sizes = measure(directory);
const base = baseDirectory && existsSync(join(baseDirectory, 'index.html')) ? measure(baseDirectory) : null;
const packages = measurePackages(statsFile);
const basePackages = baseStatsFile && existsSync(baseStatsFile) ? measurePackages(baseStatsFile) : null;

const packageNames = [...new Set([...packages.keys(), ...(basePackages?.keys() ?? [])])].sort(
  (a, b) => (packages.get(b) ?? 0) - (packages.get(a) ?? 0),
);

// Draws all packages as one bar of colored squares. Packages too small for a square are combined.
function formatBar() {
  const total = [...packages.values()].reduce((sum, size) => sum + size, 0);
  const colors = ['🟦', '🟪', '🟧', '🟨', '🟫'];
  const parts = packageNames
    .slice(0, colors.length)
    .map((name, index) => ({ name, color: colors[index], share: (packages.get(name) ?? 0) / total }))
    .filter(({ share }) => Math.round(share * BAR_LENGTH) > 0);
  const rest = 1 - parts.reduce((sum, { share }) => sum + share, 0);
  if (rest > 0.005) parts.push({ name: 'Rest', color: '⬜', share: rest });
  const squares = parts.map(({ share }) => Math.max(1, Math.round(share * BAR_LENGTH)));
  squares[0] += BAR_LENGTH - squares.reduce((sum, count) => sum + count, 0);
  return [
    `${parts.map(({ color }, index) => color.repeat(squares[index])).join('')}<br>`,
    parts.map(({ name, color, share }) => `${color} ${name} ${Math.round(share * 100)} %`).join(' · '),
  ];
}

const formatCell = (now, before) =>
  before === undefined ? formatSize(now) : `${formatSize(now)} ${formatDelta(now, before)}`;

const lines = ['| | Size | Gzip |', '| :-- | :-- | :-- |'];
for (const [group, label] of [
  ['initial', 'Initial load'],
  ['lazy', 'On demand'],
  ['total', '**Total**'],
]) {
  const cells = ['raw', 'gzip'].map((unit) => formatCell(sizes[group][unit], base?.[group][unit]));
  lines.push(`| ${[label, ...cells].join(' | ')} |`);
}
if (!base) lines.push('', 'The target branch could not be built, so there is no comparison.');

const rows = packageNames.map((name) => {
  const size = Math.round(packages.get(name) ?? 0);
  const baseSize = basePackages ? Math.round(basePackages.get(name) ?? 0) : undefined;
  return { changed: baseSize !== undefined && size !== baseSize, text: `| ${name} | ${formatCell(size, baseSize)} |` };
});
const changed = basePackages ? `, ${rows.filter((row) => row.changed).length} changed` : '';
lines.push(
  '',
  ...formatBar(),
  '',
  `<details><summary>${rows.length} packages${changed}</summary>`,
  '',
  '| Package | Size |',
  '| :-- | :-- |',
  ...rows.map((row) => row.text),
  '',
  '</details>',
);
console.log(lines.join('\n'));
