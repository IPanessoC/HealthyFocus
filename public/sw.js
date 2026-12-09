const SCOPE = new URL(self.registration.scope);
const CACHE_PREFIX = `healthy-focus:${SCOPE.pathname}:`;
const CACHE_NAME = `${CACHE_PREFIX}v4`;
const LEGACY_CACHES = ['healthy-focus-v1', 'healthy-focus-v2'];
const INDEX = new URL('index.html', SCOPE);
const PROTOTYPE = new URL('prototipo-ux.html', SCOPE);
const ASSETS = new URL('assets/', SCOPE);
const INSTALL_ASSETS = [new URL('manifest.json', SCOPE), new URL('icon.png', SCOPE)];

async function prepareCache() {
  const response = await fetch(new URL('asset-manifest.json', SCOPE), { cache: 'no-store' });
  if (!response.ok) throw new Error('No se pudo cargar la lista de recursos de HealthyFocus.');
  const manifest = await response.json();
  const files = Object.values(manifest).flatMap(({ file, css = [], assets = [] }) =>
    [file, ...css, ...assets]);
  const shell = [INDEX, PROTOTYPE, ...INSTALL_ASSETS].map((url) => url.href);
  const urls = new Set([...shell, ...files.map((file) => new URL(file, SCOPE).href)]);
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll([...urls].map((url) => new Request(url, { cache: 'reload' })));
  await self.skipWaiting();
}

async function saveResponse(cache, key, response) {
  if (!response.ok) return;
  try {
    await cache.put(key, response.clone());
  } catch {
    // La respuesta de red sigue disponible si falla el almacenamiento.
  }
}

async function loadPage(request, key) {
  const cache = await caches.open(CACHE_NAME);
  const response = await fetch(request).catch(() => null);
  if (!response) return (await cache.match(key)) || Response.error();
  if (response.headers.get('content-type')?.includes('text/html')) {
    await saveResponse(cache, key, response);
  }
  return response;
}

async function loadAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  // Los recursos estáticos del mismo origen tienen el mismo contenido aunque varíe Origin.
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (!response.headers.get('content-type')?.includes('text/html')) {
    await saveResponse(cache, request, response);
  }
  return response;
}

self.addEventListener('install', (event) => {
  event.waitUntil(prepareCache());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME
      && (key.startsWith(CACHE_PREFIX) || LEGACY_CACHES.includes(key)))
      .map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== SCOPE.origin) return;

  if (request.mode === 'navigate') {
    if (url.pathname === SCOPE.pathname || url.pathname === INDEX.pathname) {
      event.respondWith(loadPage(request, INDEX.href));
    } else if (url.pathname === PROTOTYPE.pathname) {
      event.respondWith(loadPage(request, PROTOTYPE.href));
    }
  } else if (url.pathname.startsWith(ASSETS.pathname)
    || INSTALL_ASSETS.some((asset) => asset.pathname === url.pathname)) {
    event.respondWith(loadAsset(request));
  }
});
