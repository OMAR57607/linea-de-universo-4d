// Service worker de Línea de Universo 4D: permite jugar sin conexión después de la primera visita.
// Sube el número de versión al cambiar la lista de recursos.
const CACHE = 'lu4d-v9'; // v9: fenómenos (agujero de gusano, agujero negro errante, glaciación), oleadas, estrellas y modo reto; al cambiar el nombre se descarta la caché anterior
const LOCAL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const EXTERNAL = [
    "https://cdn.tailwindcss.com",
    "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/CopyShader.js",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/LuminosityHighPassShader.js",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/EffectComposer.js",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/RenderPass.js",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/ShaderPass.js",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/UnrealBloomPass.js",
    "https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;600&display=swap"
];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE).then(async cache => {
        await cache.addAll(LOCAL);
        // Recursos de otros dominios: se guardan uno por uno; si alguno falla, la instalación continúa
        await Promise.all(EXTERNAL.map(url =>
            fetch(new Request(url, { mode: 'no-cors' })).then(res => cache.put(url, res)).catch(() => {})
        ));
    }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
    event.waitUntil(caches.keys()
        .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
        .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET') return;
    if (req.mode === 'navigate') {
        // La página: primero la red (para recibir actualizaciones) y, sin conexión, la copia guardada
        event.respondWith(fetch(req).then(res => {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put('./', copy));
            return res;
        }).catch(() => caches.match('./')));
        return;
    }
    // Lo demás (motor 3D, estilos, fuentes): primero la copia guardada; lo nuevo se guarda al vuelo
    event.respondWith(caches.match(req, { ignoreVary: true }).then(hit => hit || fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
    })));
});
