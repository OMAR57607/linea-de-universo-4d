// Utilidades de las pruebas: servidor estático local y una página lista para jugar.
// Las pruebas no usan la red: el juego se sirve desde el repositorio y las fuentes externas se sustituyen por una hoja vacía.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

/** Sirve el repositorio en un puerto libre; no sale de la carpeta raíz */
function startServer() {
    const server = http.createServer((req, res) => {
        const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
        const file = path.normalize(path.join(ROOT, rel));
        if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('no encontrado'); return; }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        fs.createReadStream(file).pipe(res);
    });
    return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` })));
}

/**
 * Abre el juego. storage: claves de localStorage antes de cargar (por omisión, presentación y tutorial ya vistos).
 * Devuelve la página y dos listas que las pruebas revisan: errores de consola y peticiones a otros dominios.
 */
async function openGame(browser, url, { storage = {}, viewport = { width: 375, height: 667 }, fresh = false } = {}) {
    const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
    const page = await context.newPage();
    const errors = [], external = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => {
        const u = route.request().url();
        external.push(u);
        return /fonts\.googleapis\.com/.test(u) ? route.fulfill({ contentType: 'text/css', body: '' }) : route.abort();
    });
    const seed = Object.assign(fresh ? {} : { lu4d_intro_seen: '1', lu4d_tut: '1' }, storage);
    await page.addInitScript(s => { try { if (!localStorage.getItem('__seeded')) { Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); localStorage.setItem('__seeded', '1'); } } catch (e) { /* sin almacenamiento */ } }, seed);
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForFunction(() => typeof BATTLE_LEVELS !== 'undefined' && document.querySelector('[data-battle="1"]'));
    return { page, context, errors, external };
}

/** Abre una batalla y pulsa «Empezar». Devuelve cuando el estado está en juego */
async function startBattle(page, kind, diff) {
    await page.evaluate(([kind, diff]) => {
        if (diff) localStorage.setItem('lu4d_battle_diff', diff);
        closeMini(); openMini(kind, () => {});
        document.querySelector('#mini-btns button').click();
    }, [kind, diff]);
}

/** Fuerza la victoria: sin enemigos, sin jefe ni contraataque pendientes, y un golpe final al foco */
function forceWin(page, kind, T = 100) {
    return page.evaluate(([kind, T]) => {
        const g = miniState.game, S = g.state;
        const U = BATTLE_LEVELS[kind].U, strong = Object.keys(U)[4];
        S.T = T; S.boss = true; S.fspN = 9; S.fsp = null; S.hz = null; S.hzT = 999; S.waveT = 999; S.spawnT = 999; S.foes.length = 0; S.queue.length = 0; S.focusHp = 1;
        S.units.push({ k: strong, x: 0.97, hp: 9999, at: 99, age: 0, oy: 0, ph: 0 });
        for (let i = 0; i < 80 && S.mode === 'play'; i++) g.update(0.05);
        return S.mode;
    }, [kind, T]);
}

module.exports = { ROOT, chromium, startServer, openGame, startBattle, forceWin };
