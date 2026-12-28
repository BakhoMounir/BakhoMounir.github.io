import fs from 'node:fs';
import path from 'node:path';

const distDir = path.join(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  console.error('dist/ directory not found. Run npm run build first.');
  process.exit(1);
}

const htmlFiles = [];
function collectHtml(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectHtml(full);
    else if (entry.name.endsWith('.html')) htmlFiles.push(full);
  }
}
collectHtml(distDir);

const broken = [];
const hrefRegex = /href="([^"]+)"/g;

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  let match;
  while ((match = hrefRegex.exec(html)) !== null) {
    const href = match[1];
    if (
      !href ||
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('#') ||
      href.startsWith('tel:')
    ) {
      continue;
    }
    const cleanPath = href.split('#')[0].split('?')[0];
    if (!cleanPath || cleanPath === '/') continue;

    const target = path.join(distDir, cleanPath.replace(/^\//, ''));
    const exists =
      fs.existsSync(target) ||
      fs.existsSync(`${target}.html`) ||
      fs.existsSync(path.join(target, 'index.html'));

    if (!exists) {
      broken.push({ from: path.relative(distDir, file), href });
    }
  }
}

if (broken.length > 0) {
  console.error(`Broken internal links detected (${broken.length}):`);
  for (const b of broken) console.error(`  - ${b.from} -> ${b.href}`);
  process.exit(1);
}

console.log(`Internal link validation PASSED across ${htmlFiles.length} HTML pages.`);
