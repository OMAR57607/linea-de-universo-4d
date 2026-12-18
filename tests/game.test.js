// Pruebas del juego en un navegador sin interfaz (Chromium, mediante Playwright).
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium, startServer, openGame, startBattle, forceWin } = require('./helpers');

const KINDS = ['battle', 'battle2', 'battle3', 'battle4'];
let browser, server, url;
before(async () => { ({ server, url } = await startServer()); browser = await chromium.launch(); });
after(async () => { await browser.close(); server.close(); });

/** Abre el juego, ejecuta la prueba y comprueba al final que no hubo errores de consola */
async function withGame(opts, fn) {
    const g = await openGame(browser, url, opts);
    try { await fn(g.page, g); assert.deepEqual(g.errors, [], 'errores de consola'); }
    finally { await g.context.close(); }
}

test('carga sin errores y sin depender de otros dominios (salvo las fuentes)', () => withGame({}, async (page, g) => {
    assert.equal(await page.locator('[data-battle]').count(), 4);
    assert.equal(await page.evaluate(() => typeof THREE), 'object');
    assert.deepEqual(g.external.filter(u => !/fonts\.(googleapis|gstatic)\.com/.test(u)), []);
    // El CSS compilado de Tailwind está aplicado: una utilidad con valor arbitrario resuelve su color
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('btn-battle')).backgroundColor), 'rgb(255, 209, 102)');
}));

test('bancos de preguntas: tres opciones, respuesta válida, tema y textos únicos', () => withGame({}, async page => {
    const bad = await page.evaluate(() => {
        const out = [], seen = new Set();
        [BATTLE_QS, BATTLE_QS2, BATTLE_QS3, BATTLE_QS4].forEach((bank, b) => bank.forEach((q, i) => {
            const id = `banco ${b + 1}, pregunta ${i + 1}`;
            if (!q.q || !q.why || !q.t) out.push(id + ': falta texto, explicación o tema');
            if (!Array.isArray(q.opts) || q.opts.length !== 3) out.push(id + ': no tiene tres opciones');
            if (!(q.ok >= 0 && q.ok < 3)) out.push(id + ': respuesta fuera de rango');
            if (seen.has(q.q)) out.push(id + ': texto repetido');
            if (q.hz && !BATTLE_HAZARDS[q.hz]) out.push(id + ': fenómeno desconocido ' + q.hz);
            seen.add(q.q);
        }));
        Object.values(BATTLE_LEVELS).forEach(L => { if (L.QS.length < 10) out.push(L.short + ': menos de 10 preguntas'); (L.hazards || []).forEach(h => { if (!L.QS.some(q => q.hz === h)) out.push(L.short + ': sin pregunta sobre ' + h); }); });
        return out;
    });
    assert.deepEqual(bad, []);
}));

for (const kind of KINDS) {
    test(`${kind}: una partida con pulsaciones al azar no produce errores ni valores inválidos`, () => withGame({}, async page => {
        await startBattle(page, kind, 'normal');
        const r = await page.evaluate(() => {
            const g = miniState.game, B = () => [...document.querySelectorAll('#mini-btns button')];
            for (let i = 0; i < 2400 && g.state.mode !== 'over'; i++) {
                g.update(0.05);
                const S = g.state;
                if (S.mode === 'quiz') { const b = B(); b[Math.floor(Math.random() * b.length)].click(); continue; }
                if (i % 7 === 0) { const b = B().filter(e => !e.disabled); if (b.length) b[Math.floor(Math.random() * b.length)].click(); }
            }
            const S = g.state, c = document.querySelector('#mini canvas');
            g.draw(c.getContext('2d'));
            return { mode: S.mode, bad: S.units.concat(S.foes).some(o => !Number.isFinite(o.hp) || !Number.isFinite(o.x)), finite: [S.energy, S.starHp, S.focusHp, S.T].every(Number.isFinite) };
        });
        assert.equal(r.bad, false); assert.equal(r.finite, true);
    }));
}

test('fenómenos: cada uno avisa, actúa y termina sin dejar rastro', () => withGame({}, async page => {
    for (const kind of KINDS) {
        const hazards = await page.evaluate(k => BATTLE_LEVELS[k].hazards, kind);
        for (const hz of hazards) {
            await startBattle(page, kind, 'normal');
            const r = await page.evaluate(([kind, hz]) => {
                const g = miniState.game, S = g.state, L = BATTLE_LEVELS[kind], ks = Object.keys(L.U);
                S.spawnT = 999; S.waveT = 999; S.hzT = 0; S.hzN = L.hazards.indexOf(hz);
                for (let i = 0; i < 4; i++) S.units.push({ k: ks[i], x: 0.44 + i * 0.012, hp: 9999, at: 0, age: 0, oy: 0, ph: i });
                ['calor', 'ruido', 'rayo'].forEach((k, i) => S.foes.push({ k, x: 0.52 + i * 0.01, hp: 9999, at: 0, oy: 0, ph: i }));
                g.update(0.05); const warned = S.hz && S.hz.k === hz && S.hz.phase === 'warn';
                for (let i = 0; i < 90; i++) g.update(0.05);
                const on = S.hz && S.hz.phase === 'on', cue = S.cue;
                g.draw(document.querySelector('#mini canvas').getContext('2d'));
                for (let i = 0; i < 400 && S.hz; i++) { S.units.forEach(u => { u.hp = 9999; u.age = 0; }); S.foes.forEach(f => { f.hp = 9999; }); S.starHp = 700; S.focusHp = 900; g.update(0.05); }
                return { warned, on, cue, ended: !S.hz, echoes: S.units.concat(S.foes).filter(o => o.echo).length, bad: S.units.concat(S.foes).some(o => !Number.isFinite(o.hp) || !Number.isFinite(o.x)), seen: lu4dStore.get(PROGRESS.SEEN, []).includes(hz) };
            }, [kind, hz]);
            assert.deepEqual(r, { warned: true, on: true, cue: hz, ended: true, echoes: 0, bad: false, seen: true }, `${kind} / ${hz}`);
        }
    }
}));

test('movimiento especial de la base y contraataque del foco', () => withGame({}, async page => {
    for (const kind of KINDS) {
        await startBattle(page, kind, 'normal');
        const r = await page.evaluate(kind => {
            const g = miniState.game, S = g.state, L = BATTLE_LEVELS[kind], ks = Object.keys(L.U), B = () => [...document.querySelectorAll('#mini-btns button')];
            S.spawnT = 999; S.waveT = 999; S.hzT = 999;
            const offAtStart = B()[7].disabled;
            S.units.push({ k: ks[0], x: 0.3, hp: L.U[ks[0]].hp, at: 0, age: 0, oy: 0, ph: 0 });
            S.foes.push({ k: 'ruido', x: 0.5, hp: 130, at: 0, oy: 0, ph: 0 });
            S.spcd = 0; g.update(0.05); B()[7].click();
            const used = S.spcd > 30 && (S.shieldT > 0 || S.boostT > 0 || S.foes[0].hp < 130);
            S.focusHp *= 0.6; g.update(0.05); const warned = !!S.fsp; const x0 = S.units[0].x;
            for (let i = 0; i < 70; i++) g.update(0.05);
            return { offAtStart, used, warned, fired: !S.fsp && S.fspN === 1, pushed: !S.units[0] || S.units[0].x < x0 + 0.2 };
        }, kind);
        assert.deepEqual(r, { offAtStart: true, used: true, warned: true, fired: true, pushed: true }, kind);
    }
}));

test('preguntas: la siguiente trata del fenómeno reciente y la respuesta queda en el informe', () => withGame({}, async page => {
    await startBattle(page, 'battle', 'normal');
    const r = await page.evaluate(() => {
        const g = miniState.game, S = g.state, B = () => [...document.querySelectorAll('#mini-btns button')];
        S.spawnT = 999; S.waveT = 999; S.hzT = 999; S.cue = 'magnetar'; S.qcd = 0; g.update(0.05);
        B()[6].click();
        const q = document.getElementById('mini-goal').textContent, Q = BATTLE_QS.find(x => x.q === q);
        B()[(Q.ok + 1) % 3].click();   // respuesta equivocada a propósito
        const log = lu4dStore.get(PROGRESS.ANSWERS, []);
        return { linked: Q.hz === 'magnetar', saved: log.length === 1 && log[0].q === q && log[0].ok === 0, text: q };
    });
    assert.equal(r.linked, true); assert.equal(r.saved, true);
    await page.evaluate(() => { closeMini(); openProgress(); });
    const body = await page.locator('#progress-body').innerText();
    assert.ok(body.includes(r.text), 'la pregunta fallada aparece en el informe');
    assert.ok(body.includes('Respuesta correcta'));
    assert.match(await page.evaluate(() => progressText()), /PREGUNTAS FALLADAS/);
}));

test('victoria: guarda el mejor tiempo de la dificultad, las estrellas, la partida y el primer logro', () => withGame({}, async page => {
    await startBattle(page, 'battle2', 'facil');
    assert.equal(await forceWin(page, 'battle2', 95), 'over');
    const r = await page.evaluate(() => ({ best: localStorage.getItem('lu4d_battle2_facil'), stars: localStorage.getItem('lu4d_battle2_stars'), games: lu4dStore.get(PROGRESS.GAMES, []), ach: lu4dStore.get(PROGRESS.ACH, []) }));
    assert.equal(r.best, '95'); assert.ok(Number(r.stars) >= 1);
    assert.equal(r.games.length, 1); assert.equal(r.games[0].won, true);
    assert.ok(r.ach.includes('first'));
}));

test('tutorial del nivel 1: cuatro pasos y no vuelve a salir', () => withGame({ fresh: true, storage: { lu4d_intro_seen: '1' } }, async page => {
    await startBattle(page, 'battle');
    const r = await page.evaluate(() => {
        const g = miniState.game, S = g.state, B = () => [...document.querySelectorAll('#mini-btns button')], steps = [S.tut];
        const run = n => { for (let i = 0; i < n; i++) g.update(0.05); };
        run(40); const quiet = S.foes.length === 0 && B()[0].classList.contains('tut-hot');
        B()[0].click(); run(2); steps.push(S.tut);
        S.energy = 100; run(2); B()[5].click(); run(2); steps.push(S.tut);
        B()[6].click(); B()[0].click(); B()[0].click(); run(2); steps.push(S.tut);
        B()[7].click(); run(2); steps.push(S.tut);
        return { steps, quiet, flag: lu4dStore.get('lu4d_tut', 0) };
    });
    assert.deepEqual(r.steps, [0, 1, 2, 3, null]); assert.equal(r.quiet, true); assert.equal(r.flag, 1);
}));

test('reto del día: mismo nivel y condición para una fecha, y no toca los mejores tiempos', () => withGame({}, async page => {
    const spec = await page.evaluate(() => { const a = dailySpec('2026-12-18'), b = dailySpec('2026-12-18'); return { same: JSON.stringify(a) === JSON.stringify(b), level: a.level, mod: a.mod.id, today: dailySpec() }; });
    assert.equal(spec.same, true); assert.ok(spec.level >= 1 && spec.level <= 4);
    await page.locator('#btn-daily').click();
    await page.locator('#mini-btns button').first().click();
    const kind = KINDS[spec.today.level - 1];
    assert.equal(await forceWin(page, kind, 88), 'over');
    const r = await page.evaluate(k => ({ daily: lu4dStore.get(PROGRESS.DAILY, {}), best: ['facil', 'normal', 'reto'].map(d => localStorage.getItem(BATTLE_LEVELS[k].bestKey.replace('_best', '_' + d))), ach: lu4dStore.get(PROGRESS.ACH, []) }), kind);
    assert.equal(r.daily.T, 88); assert.equal(r.daily.streak, 1); assert.deepEqual(r.best, [null, null, null]); assert.ok(r.ach.includes('diario'));
    await page.evaluate(() => [...document.querySelectorAll('#mini-btns button')].pop().click());   // «Volver a la portada»
    assert.match(await page.locator('#btn-daily').innerText(), /1:28/);
}));

test('contraste alto: se activa desde la portada y se recuerda', () => withGame({}, async page => {
    await page.locator('#btn-contrast').click();
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('hc') && HC && lu4dStore.get('lu4d_contrast')), true);
    assert.equal(await page.locator('#btn-contrast').getAttribute('aria-pressed'), 'true');
    await startBattle(page, 'battle', 'normal');
    await page.evaluate(() => { const g = miniState.game; for (let i = 0; i < 200; i++) g.update(0.05); g.draw(document.querySelector('#mini canvas').getContext('2d')); });
}));

test('recorrido 3D: un nivel arranca y avanza varios cuadros sin errores', () => withGame({}, async page => {
    // Se arranca sin pasar por el cuestionario previo, que tiene su propia ventana
    const r = await page.evaluate(() => { currentLevel = 1; chosenBranch = 'balanced'; startNewGame(); for (let i = 0; i < 120; i++) stepFrame(1); return { w: currentW, state: gameState }; });
    assert.equal(r.state, 'PLAYING'); assert.ok(Number.isFinite(r.w));
}));

test('ventanas de ayuda: guía científica, guía docente y progreso abren con contenido', () => withGame({}, async page => {
    await page.locator('#btn-open-guide').click();
    assert.ok((await page.locator('#guide-list').innerText()).includes('Magnetares'));
    await page.keyboard.press('Escape');
    await page.locator('[data-open-teachers]:visible').first().click();
    const teachers = await page.locator('#teachers-body').innerText();
    assert.ok(teachers.includes('Movimientos especiales') && teachers.includes('Informe del alumno'));
    await page.keyboard.press('Escape');
    await page.locator('#btn-open-progress').click();
    assert.ok((await page.locator('#progress-body').innerText()).includes('Logros (0 de 10)'));
}));

test('sin conexión: tras la primera visita el juego vuelve a cargar desde la caché', async () => {
    const context = await browser.newContext({ viewport: { width: 375, height: 667 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ contentType: 'text/css', body: '' }));
    await page.addInitScript(() => { try { localStorage.setItem('lu4d_intro_seen', '1'); } catch (e) { /* sin almacenamiento */ } });
    try {
        await page.goto(url, { waitUntil: 'load' });
        // El juego solo registra el service worker en su sitio público; aquí se registra a mano para probarlo
        await page.evaluate(() => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => true));
        await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 15000 });
        await context.setOffline(true);
        await page.reload({ waitUntil: 'load' });
        await page.waitForFunction(() => typeof BATTLE_LEVELS !== 'undefined' && document.querySelector('[data-battle="1"]'));
        assert.equal(await page.evaluate(() => typeof THREE), 'object');
        assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('btn-battle')).backgroundColor), 'rgb(255, 209, 102)');
        assert.deepEqual(errors, []);
    } finally { await context.close(); }
});
