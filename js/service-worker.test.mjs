import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

test('instala los estilos y conserva la página correcta para una visita sin conexión', async () => {
  const scope = 'https://example.test/HealthyFocus/';
  const routes = new Map([
    ['index.html', 'Aplicación'],
    ['prototipo-ux.html', 'Prototipo'],
    ['manifest.json', '{}'],
    ['icon.png', 'Icono'],
    ['assets/app-test.css', 'body { color: green; }'],
    ['assets/app-test.js', 'console.log("HealthyFocus");'],
  ]);
  const manifest = { 'index.html': { file: 'assets/app-test.js', css: ['assets/app-test.css'] } };
  const entries = new Map();
  const listeners = new Map();
  let online = true;

  const getUrl = (key) => typeof key === 'string' ? key : key.href ?? key.url;
  async function fetchResource(request) {
    if (!online) throw new TypeError('Sin conexión');
    const path = new URL(getUrl(request)).pathname.slice(new URL(scope).pathname.length);
    if (path === 'asset-manifest.json') return Response.json(manifest);
    const mime = path.endsWith('.html') ? 'text/html' : 'text/plain';
    return new Response(routes.get(path), { headers: { 'content-type': mime, Vary: 'Origin' } });
  }

  const cache = {
    async addAll(requests) {
      for (const request of requests) entries.set(request.url, await fetchResource(request));
    },
    async put(key, response) {
      entries.set(getUrl(key), response);
    },
    async match(request, { ignoreVary = false } = {}) {
      const cached = entries.get(getUrl(request));
      if (cached?.headers.get('Vary') === 'Origin' && request.headers?.get('Origin') && !ignoreVary) {
        return undefined;
      }
      return cached?.clone();
    },
  };
  runInNewContext(readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), {
    URL, Request, Response,
    fetch: fetchResource,
    caches: { open: async () => cache },
    self: {
      registration: { scope },
      skipWaiting: async () => {},
      addEventListener: (type, listener) => listeners.set(type, listener),
    },
  });

  let result;
  listeners.get('install')({ waitUntil: (promise) => { result = promise; } });
  await result;

  function requestPage(path, mode = 'navigate') {
    let response;
    listeners.get('fetch')({
      request: {
        url: new URL(path, scope).href,
        method: 'GET',
        mode,
        headers: new Headers(mode === 'cors' ? { Origin: new URL(scope).origin } : {}),
      },
      respondWith: (promise) => { response = promise; },
    });
    return response;
  }
  assert.equal(await (await requestPage('prototipo-ux.html')).text(), 'Prototipo');
  online = false;
  assert.equal(await (await requestPage('')).text(), 'Aplicación');
  assert.equal(await (await requestPage('prototipo-ux.html')).text(), 'Prototipo');
  assert.match(await (await requestPage('assets/app-test.css', 'cors')).text(), /^body/);
  assert.match(await (await requestPage('assets/app-test.js', 'cors')).text(), /HealthyFocus/);
});
