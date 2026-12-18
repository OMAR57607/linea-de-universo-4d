// Pruebas de datos y de archivos: no necesitan navegador.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { ROOT } = require('./helpers');

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('el service worker solo lista archivos locales que existen', () => {
    const sw = read('sw.js');
    const local = JSON.parse(sw.match(/const LOCAL = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
    local.filter(f => f !== './').forEach(f => assert.ok(fs.existsSync(path.join(ROOT, f)), `falta ${f}`));
    assert.match(sw, /const CACHE = 'lu4d-v\d+'/);
});

test('todo script y hoja de estilos de index.html está en la caché del service worker', () => {
    const html = read('index.html'), sw = read('sw.js');
    const refs = [...html.matchAll(/<script src="([^"]+)"|<link rel="stylesheet" href="([^"]+)"/g)].map(m => m[1] || m[2]).filter(u => !/^https?:/.test(u));
    assert.ok(refs.length > 5);
    refs.forEach(u => { assert.ok(fs.existsSync(path.join(ROOT, u)), `no existe ${u}`); assert.ok(sw.includes(`'${u}'`), `sw.js no guarda ${u}`); });
});

test('index.html no carga código de otros dominios', () => {
    const html = read('index.html');
    const scripts = [...html.matchAll(/<script[^>]+src="(https?:[^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(scripts, []);
});

test('los sprites, iconos y fondos de la campaña existen, son PNG ligeros, están en la caché y en la tabla de la herramienta', () => {
    const names = JSON.parse(read('js/voyage-art.js').match(/const NAMES = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
    const sw = read('sw.js'), table = JSON.parse(read('tools/sprites.json'));
    assert.equal(names.length, 37);   // 21 sprites, 4 escoltas, 4 iconos de mejoras y 8 fondos
    assert.deepEqual(Object.keys(table).sort(), names.slice().sort(), 'tools/sprites.json y js/voyage-art.js no nombran los mismos sprites');
    names.forEach(n => {
        const file = `assets/voyage/${n}.png`, bytes = fs.readFileSync(path.join(ROOT, file));
        assert.equal(bytes.subarray(1, 4).toString('latin1'), 'PNG', `${file} no es un PNG`);
        const tope = n.startsWith('sky-') ? 80000 : 20000;   // un fondo cubre toda la pantalla: se le deja más
        assert.ok(bytes.length < tope, `${file} pesa demasiado (${bytes.length} bytes)`);
        assert.ok(sw.includes(`'${file}'`), `sw.js no guarda ${file}`);
    });
});

test('el manifiesto apunta a iconos que existen', () => {
    const m = JSON.parse(read('manifest.webmanifest'));
    m.icons.forEach(i => assert.ok(fs.existsSync(path.join(ROOT, i.src)), `falta ${i.src}`));
});

test('la política de seguridad de contenido no permite scripts en línea ni de otros dominios', () => {
    const html = read('index.html');
    const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
    assert.match(csp, /script-src 'self'(;|$)/);
    assert.equal(/<script(?![^>]*\bsrc=)[^>]*>/.test(html), false, 'no debe haber <script> en línea');
    assert.equal(/\son(click|load|error|input|change|submit)="/.test(html), false, 'no debe haber manejadores en línea');
});
