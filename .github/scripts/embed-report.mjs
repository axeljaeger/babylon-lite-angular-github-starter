// Prepares the Sonda report, so that it also works in the Artifacts tab of a pull request.
// Usage: node embed-report.mjs <report file>
import { readFileSync, writeFileSync } from 'node:fs';

const SCRIPT = `<script>
// The sandbox of GitHub blocks fetch() for data URLs, which Sonda uses to unpack its data
const originalFetch = window.fetch;
window.fetch = (url, ...rest) => {
  const [, data] = /^data:application\\/octet-stream;base64,(.*)$/s.exec(url) ?? [];
  if (!data) return originalFetch(url, ...rest);
  return Promise.resolve(new Response(Uint8Array.from(atob(data), (char) => char.charCodeAt(0))));
};
// Keeps links like "#/treemap" inside the report
const base = document.createElement('base');
base.href = location.href;
document.head.append(base);
</script>`;

const [file] = process.argv.slice(2);
const html = readFileSync(file, 'utf8');
if (!html.includes('<head>')) throw new Error(`No <head> found in ${file}`);
writeFileSync(
  file,
  html.replace('<head>', () => `<head>${SCRIPT}`),
);
