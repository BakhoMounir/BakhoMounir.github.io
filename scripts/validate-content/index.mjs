import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}

// 1. Verify both Academic CV and Technical CV PDFs exist and are non-empty
const academicCv = path.join(root, 'public', 'documents', 'Bakhom_Ramzy_Academic_CV.pdf');
const technicalCv = path.join(root, 'public', 'documents', 'Bakhom_Ramzy_Technical_CV.pdf');
check(fs.existsSync(academicCv) && fs.statSync(academicCv).size > 10000, 'Academic CV PDF is missing or invalid.');
check(fs.existsSync(technicalCv) && fs.statSync(technicalCv).size > 10000, 'Technical CV PDF is missing or invalid.');

// 1b. Verify NO private certificate scans, ZIPs, or internal briefs exist in public/ or dist/
const forbiddenFiles = ['Work_certificates.pdf', 'top_achievement_certificates.pdf', 'START_HERE.md', 'ANTIGRAVITY.md', 'Bakhom_3D_Portfolio_Antigravity.zip'];
for (const dirName of ['public', 'dist']) {
  const dirPath = path.join(root, dirName);
  if (!fs.existsSync(dirPath)) continue;
  const walk = (d) => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (forbiddenFiles.includes(ent.name)) {
        errors.push(`Forbidden private/internal file found in ${dirName}/: ${path.relative(root, full)}`);
      }
    }
  };
  walk(dirPath);
}

// 2. Verify no forbidden publication (ICHSSAI-26) in src/data/publications.ts
const pubSrc = fs.readFileSync(path.join(root, 'src', 'data', 'publications.ts'), 'utf8');
check(!pubSrc.includes('ICHSSAI'), 'Removed ICHSSAI-26 paper must not appear in publications.ts.');
check(!pubSrc.includes('cloudpilot'), 'CloudPilot (manuscript in preparation) must not appear in publications.ts.');

// 3. Verify no personal phone number exposed in src/pages or src/data
const scanDir = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(full);
    } else if (/\.(astro|ts|tsx|mdx|md)$/.test(entry.name)) {
      const content = fs.readFileSync(full, 'utf8');
      if (content.includes('102 798 0275') || content.includes('120 899 4661')) {
        errors.push(`Private phone number found in source file: ${path.relative(root, full)}`);
      }
      if (/\bTODO\b|\bFIXME\b|Lorem ipsum/i.test(content)) {
        errors.push(`Unfinished placeholder/TODO found in: ${path.relative(root, full)}`);
      }
      if (/Advanced Computer Technology|POS Installer|point-of-sale|act-intern|act-egypt|pos-terminal/i.test(content)) {
        errors.push(`Removed ACT/POS reference found in: ${path.relative(root, full)}`);
      }
    }
  }
};
scanDir(path.join(root, 'src'));

// 4. Verify dist/ excludes draft blog articles if dist exists
const distBlogDir = path.join(root, 'dist', 'blog');
if (fs.existsSync(distBlogDir)) {
  const entries = fs.readdirSync(distBlogDir);
  check(
    !entries.includes('why-int8-quantization-can-make-transformer-inference-slower'),
    'Draft article leaked into dist/blog!'
  );
  check(
    !entries.includes('detecting-data-leakage-in-rag-evaluation-benchmarks'),
    'Draft article leaked into dist/blog!'
  );
}

if (errors.length > 0) {
  console.error('Content validation FAILED:');
  for (const err of errors) console.error('  -', err);
  process.exit(1);
}

console.log('Content validation PASSED (all checks green).');
