# local-suite-template

Starter template for building new Local Suite self-hosted tools sharing `local-suite-ui`.

## Stack

- Node.js 20 + Express with strict CSP (`script-src 'self'`, zero CDN)
- Shared design system from `local-suite-ui` (Tailwind preset, `base.css`, local `Newsreader` + `DM Sans` + `JetBrains Mono`)
- Local vendored Lucide SVG icons, PWA manifest/service worker, SHA-256 asset cache busting
- Light mode by default, solid header bar, 3-column Home grid, `Ctrl+K` command palette
- Multi-stage non-root `Dockerfile`, `docker-compose.yml` (Watchtower ready), multi-arch GHCR CI/CD

## Updating `local-suite-ui`

`package.json` installs `local-suite-ui` via its public GitHub release tarball URL (works cleanly in Docker `npm ci` without installing `git` or configuring SSH keys).

To update to a new design system release (for example `v1.1.0`), update the tag in `package.json`:

```json
"local-suite-ui": "https://github.com/local-suite/local-suite-ui/archive/refs/tags/v1.1.0.tar.gz"
```

Then run `npm install` to regenerate `package-lock.json`, rebuild assets, and push.

## Customizing for a new app

1. Click **Use this template** on GitHub (or clone this folder).
2. Update the app name, port (`3030`), and image name in `package.json`, `public/index.html`, `public/manifest.webmanifest`, `public/sw.js`, `src/server.js`, `Dockerfile`, and `docker-compose.yml`.
3. Update the accent color tokens in `src/styles/input.css`, `public/icons/icon.svg`, `public/assets/theme-init.js`, and `public/assets/app.js`.
4. Define your tools in `public/assets/registry.js` and implement their views/API routes.

## Scripts

```bash
npm run build:assets
npm run check:standards
npm test
npm run dev
```
