import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const TARGET_DIRS = ['src', 'public', 'scripts', 'test', '.github'];
const TARGET_FILES = ['package.json', 'tailwind.config.js', 'Dockerfile', 'docker-compose.yml', 'README.md'];

const SKIP_FILES = new Set([
  'scripts/check-standards.mjs',
  'package-lock.json',
  'public/assets/lucide-icons.js',
  'public/assets/asset-manifest.json',
]);

const TEXT_EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.css',
  '.html',
  '.svg',
  '.md',
  '.yml',
  '.yaml',
  '.webmanifest',
  '',
]);

async function walk(dir) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

export async function runStandardsAudit(baseDir = rootDir) {
  const candidates = [];

  for (const rel of TARGET_FILES) {
    const full = path.join(baseDir, rel);
    try {
      await fs.access(full);
      candidates.push(full);
    } catch {
      // Optional file not present.
    }
  }

  for (const dir of TARGET_DIRS) {
    candidates.push(...(await walk(path.join(baseDir, dir))));
  }

  const violations = [];
  const emDash = String.fromCharCode(0x2014);

  for (const filePath of candidates) {
    const rel = path.relative(baseDir, filePath).replaceAll(path.sep, '/');
    const ext = path.extname(rel).toLowerCase();
    if (!TEXT_EXTENSIONS.has(ext) && path.basename(rel) !== 'Dockerfile') {
      continue;
    }

    const content = await fs.readFile(filePath, 'utf8');

    if (content.includes(emDash)) {
      violations.push(`${rel}: contains forbidden em-dash character`);
    }

    if (SKIP_FILES.has(rel)) {
      continue;
    }

    if (rel === 'public/assets/styles.css') {
      if (/\bslate-/i.test(content)) {
        violations.push(`${rel}: contains forbidden slate- class`);
      }
      continue;
    }

    const isCode = rel.startsWith('src/') || rel.startsWith('public/') || rel.startsWith('scripts/');

    if (isCode) {
      if (/\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b/.test(content)) {
        violations.push(`${rel}: contains forbidden HTML sink`);
      }
      if (/\b(?:window\.)?(?:alert|confirm|prompt)\s*\(/.test(content)) {
        violations.push(`${rel}: contains forbidden blocking dialog`);
      }
      if (/location\.reload\s*\(/.test(content)) {
        violations.push(`${rel}: contains forbidden location.reload()`);
      }
    }

    if (rel.startsWith('src/') || rel.startsWith('public/') || rel === 'tailwind.config.js') {
      if (/\bslate-[0-9a-zA-Z]+/.test(content)) {
        violations.push(`${rel}: contains forbidden slate- Tailwind class`);
      }
    }

    if (rel.startsWith('public/') || rel.startsWith('src/')) {
      if (/cdn\.jsdelivr|unpkg\.com|cdnjs\.cloudflare|fonts\.googleapis|fonts\.gstatic|https?:\/\/cdn\./i.test(content)) {
        violations.push(`${rel}: contains external CDN reference`);
      }
    }

    if (ext === '.html') {
      const scriptTags = content.match(/<script\b[^>]*>/gi) || [];
      for (const tag of scriptTags) {
        if (!/\bsrc\s*=/i.test(tag)) {
          violations.push(`${rel}: contains inline <script> tag without src`);
        }
      }
      if (/\bon(?:click|change|input|submit|load|error|keydown|keyup|mouseover|drop|dragover)\s*=/i.test(content)) {
        violations.push(`${rel}: contains inline DOM event handler attribute`);
      }
    }
  }

  return violations;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  runStandardsAudit()
    .then((violations) => {
      if (violations.length > 0) {
        console.error('Standards audit failed:');
        for (const v of violations) {
          console.error(`  - ${v}`);
        }
        process.exit(1);
      }
      console.log('Standards audit passed with 0 violations.');
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
