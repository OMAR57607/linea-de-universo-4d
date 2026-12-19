// Service worker de Línea de Universo 4D: permite jugar sin conexión después de la primera visita.
// Sube el número de versión al cambiar la lista de recursos.
const CACHE = 'lu4d-v21'; // v21: complementos de armas en la campaña y campo de batalla que no se recorta en teléfonos (v20: las actualizaciones llegan sin esperar a la caché de 10 minutos del servidor); al cambiar el nombre se descarta la caché anterior
// Recursos propios: se guardan todos al instalar. Three.js y el CSS de Tailwind ya no vienen de un CDN.
const LOCAL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
    'css/tailwind.css',
    'js/audio.js',
    'js/world-data.js',
    'js/scene3d.js',
    'js/minis.js',
    'js/battle-data.js',
    'js/battle.js',
    'js/voyage-data.js',
    'js/voyage-art.js',
    'js/voyage.js',
    'js/progress.js',
    'js/game.js',
    'js/teachers.js',
    'js/quiz-lab.js',
    'js/main.js',
    'vendor/three/three.min.js',
    'vendor/three/examples/js/shaders/CopyShader.js',
    'vendor/three/examples/js/shaders/LuminosityHighPassShader.js',
    'vendor/three/examples/js/postprocessing/EffectComposer.js',
    'vendor/three/examples/js/postprocessing/RenderPass.js',
    'vendor/three/examples/js/postprocessing/ShaderPass.js',
    'vendor/three/examples/js/postprocessing/UnrealBloomPass.js',
    'assets/voyage/ship-flyer.png', 'assets/voyage/ship-x1.png', 'assets/voyage/ship-capsule.png', 'assets/voyage/ship-lander.png',
    'assets/voyage/ship-probe.png', 'assets/voyage/ship-sail.png', 'assets/voyage/ship-ark.png', 'assets/voyage/ship-seed.png',
    'assets/voyage/escort-1.png', 'assets/voyage/escort-2.png', 'assets/voyage/escort-3.png', 'assets/voyage/escort-4.png',
    'assets/voyage/foe-drift.png', 'assets/voyage/foe-zig.png', 'assets/voyage/foe-dive.png', 'assets/voyage/foe-hold.png', 'assets/voyage/foe-heavy.png',
    'assets/voyage/boss-1.png', 'assets/voyage/boss-2.png', 'assets/voyage/boss-3.png', 'assets/voyage/boss-4.png',
    'assets/voyage/boss-5.png', 'assets/voyage/boss-6.png', 'assets/voyage/boss-7.png', 'assets/voyage/boss-8.png',
    'assets/voyage/icon-rate.png', 'assets/voyage/icon-guns.png', 'assets/voyage/icon-wing.png', 'assets/voyage/icon-hull.png',
    'assets/voyage/sky-1.png', 'assets/voyage/sky-2.png', 'assets/voyage/sky-3.png', 'assets/voyage/sky-4-boss.png',
    'assets/voyage/sky-5.png', 'assets/voyage/sky-6.png', 'assets/voyage/sky-7.png', 'assets/voyage/sky-8.png'];
// Lo único externo que queda son las fuentes; si no cargan, el juego usa las del sistema
const EXTERNAL = [
    "https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;600&display=swap"
];

self.addEventListener('install', event => {
    // La instalación solo espera a los recursos propios: así una red lenta o un dominio externo caído no la bloquean.
    // cache: 'reload' se salta la caché HTTP del navegador (el servidor da 10 minutos de vigencia): sin eso,
    // una versión nueva podía guardar archivos de la anterior si se había jugado hacía poco.
    event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(LOCAL.map(url => new Request(url, { cache: 'reload' })))).then(() => self.skipWaiting()));
    // Las fuentes (otro dominio) se intentan guardar aparte, sin esperar; si fallan, se guardarán al vuelo la próxima vez que carguen
    caches.open(CACHE).then(cache => Promise.all(EXTERNAL.map(url =>
        fetch(new Request(url, { mode: 'no-cors' })).then(res => cache.put(url, res)).catch(() => {})
    ))).catch(() => {});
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
        // La página: primero la red (para recibir actualizaciones) y, sin conexión, la copia guardada.
        // 'no-cache' obliga a preguntar al servidor si hay una versión nueva en vez de fiarse de la caché HTTP de 10 minutos
        const fresh = () => { try { return fetch(req, { cache: 'no-cache' }); } catch (e) { return fetch(req); } };
        event.respondWith(fresh().then(res => {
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
