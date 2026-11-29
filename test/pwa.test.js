'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

function pngSize(file) {
  const buffer = fs.readFileSync(file);
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

test('PWA manifest uses JSON and ships installable icons', () => {
  assert.equal(manifest.name, 'Soulframe Eternium Garden');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some((icon) => icon.sizes === '192x192' && icon.purpose === 'any'));
  assert.ok(manifest.icons.some((icon) => icon.sizes === '512x512' && icon.purpose === 'any'));
  assert.ok(manifest.icons.some((icon) => icon.sizes === '512x512' && icon.purpose === 'maskable'));
  for (const icon of manifest.icons) {
    const file = path.join(root, icon.src.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(file), `missing icon ${icon.src}`);
    const size = pngSize(file);
    assert.equal(size.width, Number(icon.sizes.split('x')[0]));
    assert.equal(size.height, Number(icon.sizes.split('x')[1]));
  }
  assert.ok(fs.existsSync(path.join(root, 'assets/img/pwa/apple-touch-icon.png')));
  assert.deepEqual(pngSize(path.join(root, 'assets/img/pwa/apple-touch-icon.png')), { width: 180, height: 180 });
});

test('index exposes the manifest, icons, and service-worker registration', () => {
  assert.ok(html.includes('rel="manifest" href="./manifest.json"'));
  assert.ok(html.includes('rel="apple-touch-icon"'));
  assert.ok(html.includes('assets/js/pwa.js'));
  assert.ok(html.includes('id="pwa-update"'));
  assert.ok(html.includes('id="pwa-refresh"'));
  assert.ok(html.includes('id="pwa-later"'));
  assert.ok(fs.existsSync(path.join(root, 'assets/js/pwa.js')));
  const pwa = fs.readFileSync(path.join(root, 'assets/js/pwa.js'), 'utf8');
  assert.ok(pwa.includes("register('./sw.js', { updateViaCache: 'none' })"));
  assert.ok(pwa.includes("'updatefound'"));
  assert.ok(pwa.includes("'controllerchange'"));
});

test('service worker precaches the shell without the large archive table', () => {
  assert.ok(sw.includes("const CACHE_VERSION = 'sf-eg-v0.3.0'"));
  assert.ok(sw.includes("addEventListener('install'"));
  assert.ok(sw.includes("addEventListener('fetch'"));
  assert.ok(sw.includes("addEventListener('message'"));
  assert.ok(sw.includes("assets/js/app.js"));
  assert.ok(!sw.includes("'./assets/data/archive.js'"), 'large archive data must not be precached');
});
