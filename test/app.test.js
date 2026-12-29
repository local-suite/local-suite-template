import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { runStandardsAudit } from '../scripts/check-standards.mjs';

test('server serves strict CSP, versioned stylesheet, and all 3 local fonts', async () => {
  const app = await createApp();
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, 'ok');
    assert.match(healthRes.headers.get('content-security-policy') || '', /script-src 'self'/);

    const indexRes = await fetch(`${baseUrl}/`);
    assert.equal(indexRes.status, 200);
    const html = await indexRes.text();
    const cssMatch = html.match(/href="(\/assets\/[a-f0-9]+\/styles\.css)"/);
    assert.ok(cssMatch, 'Expected versioned stylesheet link in index.html');

    const cssRes = await fetch(`${baseUrl}${cssMatch[1]}`);
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.headers.get('cache-control') || '', /immutable/i);
    const css = await cssRes.text();

    const basePrefix = cssMatch[1].replace(/\/styles\.css$/, '');
    for (const font of [
      'newsreader-latin-opsz-normal.woff2',
      'dm-sans-latin-opsz-normal.woff2',
      'jetbrains-mono-latin-wght-normal.woff2',
    ]) {
      assert.ok(css.includes(font), `Expected compiled CSS to reference ${font}`);
      const fontRes = await fetch(`${baseUrl}${basePrefix}/fonts/${font}`);
      assert.equal(fontRes.status, 200, `Expected 200 for font ${font}`);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('repository passes static security and style standards audit', async () => {
  const violations = await runStandardsAudit();
  assert.deepEqual(violations, []);
});
