import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const assetsDir = path.join(publicDir, 'assets');

const CSP_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join('; ');

async function loadAssetVersion() {
  try {
    const raw = await fs.readFile(path.join(assetsDir, 'asset-manifest.json'), 'utf8');
    const parsed = JSON.parse(raw);
    if (typeof parsed.version === 'string' && /^[a-f0-9]{8,}$/i.test(parsed.version)) {
      return parsed.version;
    }
  } catch {
    // Fallback before first build.
  }
  return 'dev';
}

export async function createApp() {
  const app = express();
  app.disable('x-powered-by');

  const assetVersion = await loadAssetVersion();
  const rawIndex = await fs.readFile(path.join(publicDir, 'index.html'), 'utf8');
  const indexHtml = rawIndex.replaceAll('__ASSET_HASH__', assetVersion);
  const rawSw = await fs.readFile(path.join(publicDir, 'sw.js'), 'utf8');
  const swJs = rawSw.replaceAll('__ASSET_HASH__', assetVersion);

  app.use((req, res, next) => {
    res.setHeader('Content-Security-Policy', CSP_POLICY);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  app.get('/api/health', (req, res) => {
    res.status(200).json({
      status: 'ok',
      uptime: Math.floor(process.uptime()),
      assetVersion,
    });
  });

  app.get('/sw.js', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.type('application/javascript').send(swJs);
  });

  app.use(
    `/assets/${assetVersion}`,
    express.static(assetsDir, {
      immutable: true,
      maxAge: '1y',
    })
  );

  app.use(
    express.static(publicDir, {
      index: false,
      setHeaders(res, filePath) {
        if (/\.(html|js|css|json|webmanifest)$/i.test(filePath)) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );

  app.get(['/', '/index.html'], (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.type('html').send(indexHtml);
  });

  return app;
}
