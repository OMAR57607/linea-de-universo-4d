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
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#screen-start h1')).color), 'rgb(238, 241, 246)');
    // Portada: los cuatro modos de juego van antes que la lista de niveles, y la batalla es la tarjeta destacada
    const cover = await page.evaluate(() => {
        const cards = [...document.querySelectorAll('#screen-start .mode-card')], list = document.getElementById('level-list');
        return {
            ids: cards.map(c => c.id),
            before: cards.every(c => c.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING),
            main: getComputedStyle(document.getElementById('btn-battle')).backgroundColor,
            label: document.getElementById('battle-next-label').textContent,
            tall: cards.every(c => c.getBoundingClientRect().height >= 48)
        };
    });
    assert.deepEqual(cover, { ids: ['btn-battle', 'btn-voyage', 'btn-start-game', 'btn-daily'], before: true, main: 'rgb(255, 209, 102)', label: 'Nivel 1 ▸', tall: true });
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

test('antimateria (nivel 1): se aniquila el par más adelantado, da energía y sin par no pasa nada', () => withGame({}, async page => {
    await startBattle(page, 'battle', 'normal');
    const r = await page.evaluate(() => {
        const g = miniState.game, S = g.state, L = BATTLE_LEVELS.battle, A = BATTLE_HAZARDS.anti;
        S.spawnT = 999; S.waveT = 999; S.hzT = 0; S.hzN = L.hazards.indexOf('anti'); S.energy = 0;
        // Aturdidos para que no se muevan ni peleen: lo único que puede pasarles es la aniquilación
        const unit = (k, x) => S.units.push({ k, x, hp: L.U[k].hp, at: 0, age: 0, oy: 0, ph: 0, stun: 99 });
        const foe = (k, x) => S.foes.push({ k, x, hp: 9999, at: 0, oy: 0, ph: 0, stun: 99 });
        unit('Si', 0.10); unit('H', 0.30); foe('turb', 0.80); foe('calor', 0.95);
        let jump = 0;
        for (let i = 0; i < 300 && S.units.length === 2; i++) { const e = S.energy; g.update(0.05); jump = S.energy - e; }
        const first = { units: S.units.map(u => u.k), foes: S.foes.map(f => f.k), on: !!S.hz && S.hz.k === 'anti' && S.hz.phase === 'on', gained: jump >= A.gain && jump < A.gain + 2 };
        g.draw(document.querySelector('#mini canvas').getContext('2d'));   // el trazo de la aniquilación se pinta sin errores
        S.foes.length = 0;                                                  // sin enemigos no hay par: tu unidad sigue ahí
        for (let i = 0; i < 300 && S.hz; i++) { S.units.forEach(u => { u.stun = 99; }); g.update(0.05); }
        return { first, alone: S.units.map(u => u.k), ended: !S.hz, info: /Dirac/.test(A.info) && /1932/.test(A.info) && /LICENCIA DEL JUEGO/.test(A.info), tag: A.tag };
    });
    assert.deepEqual(r, { first: { units: ['Si'], foes: ['calor'], on: true, gained: true }, alone: ['Si'], ended: true, info: true, tag: 'hecho' });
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

test('batalla en un teléfono pequeño: con el pie crecido y un aviso largo, el carril sigue a la vista', () => withGame({ viewport: { width: 360, height: 640 } }, async page => {
    await page.click('#btn-battle');
    await page.click('#mini-btns button');                               // Empezar batalla
    const r = await page.evaluate(() => {
        const g = miniState.game;
        for (let i = 0; i < 20; i++) g.update(0.05);
        miniState.api.msg('LICENCIA DEL JUEGO · El agujero negro cambió de bando a una unidad. En la realidad no ocurre: un agujero negro traga, desvía o despedaza la materia, pero no la convierte en su contrario. '.repeat(2), true);
        g.draw(document.querySelector('#mini canvas').getContext('2d'));
        const stage = document.querySelector('#mini .mini-stage').clientHeight, msg = document.getElementById('mini-msg');
        return { mode: g.state.mode, lane: g.laneY, stage, canvas: miniState.api.H, msgH: msg.clientHeight, line: parseFloat(getComputedStyle(msg).lineHeight) };
    });
    assert.equal(r.mode, 'play');
    assert.ok(r.stage < r.canvas, 'el pie crecido recorta el lienzo (es el caso que se prueba)');
    assert.ok(r.lane < r.stage - 40, `el carril (${Math.round(r.lane)} px) queda tapado: solo se ven ${r.stage} px del campo`);
    assert.ok(r.msgH <= r.line * 4 + 1, 'un aviso largo ocupa como mucho cuatro líneas');
}));

test('campaña: datos completos (ocho capítulos con narración, etiqueta, nave y dos preguntas válidas)', () => withGame({}, async page => {
    const bad = await page.evaluate(() => {
        const out = [], seen = new Set(BATTLE_QS.concat(BATTLE_QS2, BATTLE_QS3, BATTLE_QS4).map(q => q.q));
        if (VOYAGE_CHAPTERS.length !== 8) out.push('no hay ocho capítulos');
        VOYAGE_CHAPTERS.forEach((ch, i) => {
            const id = `capítulo ${i + 1}`;
            if (!VOYAGE_TAGS[ch.tag]) out.push(id + ': etiqueta desconocida');
            if (!ch.note.startsWith(VOYAGE_TAGS[ch.tag].n)) out.push(id + ': la nota no empieza por su etiqueta');
            if (!VOYAGE_SHIPS[ch.ship]) out.push(id + ': nave sin figura');
            if (!BATTLE_MUSIC[ch.music]) out.push(id + ': música desconocida');
            if (ch.story.length < 120 || !ch.title || !ch.year || !ch.hud || !ch.hazardMsg) out.push(id + ': falta texto');
            if (ch.hazard && !['wind', 'shock', 'well', 'dust'].includes(ch.hazard)) out.push(id + ': mecánica desconocida');
            Object.keys(ch.mix).forEach(k => { if (!VOYAGE_FOES[k]) out.push(id + ': obstáculo desconocido ' + k); });
            if (ch.dur < 60) out.push(id + ': capítulo demasiado corto');
            if (!Array.isArray(ch.beats) || ch.beats.length !== 2 || ch.beats.some(b => b.length < 30 || b.length > 96)) out.push(id + ': faltan los dos hitos (o no caben en dos líneas)');
            if (ch.tag !== 'hecho' && !ch.beats.every(b => b.startsWith('Dato real:'))) out.push(id + ': fuera de la historia, cada hito debe avisar de que es un dato real');
            if (ch.QS.length < 2) out.push(id + ': menos de dos preguntas');
            ch.QS.forEach(q => {
                if (!q.q || !q.why || !q.t || q.opts.length !== 3 || !(q.ok >= 0 && q.ok < 3)) out.push(id + ': pregunta incompleta');
                if (seen.has(q.q)) out.push(id + ': pregunta repetida'); seen.add(q.q);
                if (PROGRESS.find(q.q) !== q) out.push(id + ': el informe no encuentra la pregunta');
            });
        });
        // Ideas de época: una por capítulo, con autor, explicación, efecto en el juego y precio creciente (la primera, gratis)
        if (VOYAGE_IDEAS.length !== VOYAGE_CHAPTERS.length || new Set(VOYAGE_IDEAS.map(d => d.id)).size !== VOYAGE_IDEAS.length) out.push('ideas: tiene que haber una por capítulo, sin repetir');
        VOYAGE_IDEAS.forEach((d, i) => {
            if (!VOYAGE_TAGS[d.tag] || !d.n || d.n.length > 24 || !/\d{4}/.test(d.who) || d.text.length < 150 || d.fx.length < 30) out.push(`idea ${i + 1}: incompleta`);
            if (i ? d.cost <= VOYAGE_IDEAS[i - 1].cost : d.cost !== 0) out.push(`idea ${i + 1}: precio fuera de orden`);
        });
        // Complementos de armas: uno por capítulo, con concepto real, etiqueta, efecto y precio creciente; cada uno tiene su efecto en el motor
        if (VOYAGE_WEAPONS.length !== VOYAGE_CHAPTERS.length || new Set(VOYAGE_WEAPONS.map(d => d.id)).size !== VOYAGE_WEAPONS.length) out.push('armas: tiene que haber una por capítulo, sin repetir');
        VOYAGE_WEAPONS.forEach((d, i) => {
            if (!VOYAGE_TAGS[d.tag] || !d.n || d.n.length > 22 || !/\d{4}/.test(d.text) || d.text.length < 150 || d.fx.length < 30) out.push(`arma ${i + 1}: incompleta`);
            if (i && d.cost <= VOYAGE_WEAPONS[i - 1].cost) out.push(`arma ${i + 1}: precio fuera de orden`);
            if (d.tag !== 'hecho' && !/HIPÓTESIS|FICCIÓN/.test(d.text)) out.push(`arma ${i + 1}: no avisa de qué parte no está comprobada`);
        });
        // Los cinco primeros capítulos son historia, el sexto hipótesis y los dos últimos ficción
        if (VOYAGE_CHAPTERS.map(c => c.tag).join() !== 'hecho,hecho,hecho,hecho,hecho,hipotesis,ficcion,ficcion') out.push('orden de etiquetas inesperado');
        return out;
    });
    assert.deepEqual(bad, []);
}));

test('campaña: se entra desde la portada, el mando es solo táctil (arrastrar), la nave dispara sola y no hay botones debajo', () => withGame({}, async page => {
    await page.click('#btn-voyage');
    assert.match(await page.textContent('#mini-goal'), /Registro recuperado/);
    assert.equal(await page.locator('#mini-btns button', { hasText: 'Disparo' }).count(), 0, 'ya no hay que elegir el tipo de disparo');
    await page.click('#mini-btns button');                               // Empezar → ficha del capítulo 1
    assert.match(await page.textContent('#mini-kicker'), /Capítulo 1 de 8 · 1903 · HECHO/);
    assert.match(await page.textContent('#mini-msg'), /^HECHO/);
    await page.click('#mini-btns button');                               // Despegar
    assert.equal(await page.locator('#mini-btns button').count(), 0, 'en vuelo no queda ningún botón bajo el campo');
    assert.match(await page.textContent('#mini-msg'), /la nave dispara sola|dispara sola/);
    // El campo ocupa casi todo el alto y el botón PULSO, dibujado sobre él, queda a la vista y mide lo que pide un dedo
    const lay = await page.evaluate(() => { const st = document.querySelector('#mini .mini-stage').getBoundingClientRect(), c = miniState.game.pulseBox(); return { top: st.top, h: st.height, vh: innerHeight, c }; });
    assert.ok(lay.h > lay.vh * 0.7, `el campo solo mide ${Math.round(lay.h)} de ${lay.vh} px de alto`);
    assert.ok(lay.c.w >= 44 && lay.c.h >= 44, 'el botón PULSO mide menos de 44 px');
    assert.ok(lay.c.x >= 0 && lay.c.y >= 0 && lay.c.y + lay.c.h <= lay.h, 'el botón PULSO queda fuera del campo');
    // Sin tocar nada ya dispara
    const idle = await page.evaluate(() => { const g = miniState.game; for (let i = 0; i < 20; i++) g.update(0.05); return { fired: g.state.fired, x: g.player.x, y: g.player.y }; });
    assert.ok(idle.fired >= 3, 'la nave debe disparar sola');
    // Arrastre real con el puntero sobre el lienzo: la nave repite el movimiento
    const box = await page.locator('#mini-canvas').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 90, box.y + box.height * 0.5 - 70, { steps: 4 });
    const moved = await page.evaluate(() => { const g = miniState.game; g.state.wind = g.state.windTo = 0; g.state.windT = 99; for (let i = 0; i < 20; i++) g.update(0.05); return { x: g.player.x, y: g.player.y, moved: g.state.moved }; });
    await page.mouse.up();
    assert.ok(moved.x < idle.x - 10 && moved.y < idle.y - 10, 'arrastrar debe mover la nave');
    assert.equal(moved.moved, true);
    const rest = await page.evaluate(() => { const g = miniState.game, x = g.player.x; for (let i = 0; i < 10; i++) g.update(0.05); return Math.abs(g.player.x - x); });
    assert.ok(rest < 1, 'al levantar el dedo la nave se queda donde está');
    // El teclado sigue sirviendo en un ordenador
    await page.keyboard.down('ArrowRight');
    assert.equal(await page.evaluate(() => miniState.game.input.right), true);
    await page.keyboard.up('ArrowRight');
    assert.equal(await page.evaluate(() => miniState.game.input.right), false);
}));

test('campaña: cada capítulo activa su mecánica, termina con su obstáculo final y hace una pregunta que queda en el informe', () => withGame({}, async page => {
    const r = await page.evaluate(() => {
        closeMini(); startVoyage();
        const g = miniState.game, S = g.state, P = g.player, B = () => [...document.querySelectorAll('#mini-btns button')];
        const out = { chapters: [], hazards: new Set() };
        B()[0].click();
        for (let ci = 0; ci < VOYAGE_CHAPTERS.length; ci++) {
            if (S.mode !== 'story' || S.ci !== ci) { out.stuck = `capítulo ${ci + 1}: ${S.mode}`; break; }
            B()[0].click();   // Despegar
            let sawBoss = false, n = 0, healed = 0, hp0 = 0;
            while (S.mode === 'play' && n++ < 6000) {
                if (S.beat > healed) { healed = S.beat; if (P.hp > hp0) out.repaired = (out.repaired || 0) + 1; }
                P.hp = hp0 = P.max * 0.5;                                    // piloto de prueba: no puede caer
                const t = S.boss || S.foes.filter(f => f.y > 0).sort((a, b) => b.y - a.y)[0], dx = (t ? t.x : 50) - P.x;
                g.input.left = dx < -2; g.input.right = dx > 2;
                if (S.boss) { sawBoss = true; if (S.boss.age > 4) S.boss.hp = Math.min(S.boss.hp, 20); }
                S.haz.forEach(h => out.hazards.add(h.k)); if (Math.abs(S.wind) > 5) out.hazards.add('wind');
                g.update(0.05);
            }
            if (S.mode !== 'quiz') { out.stuck = `capítulo ${ci + 1}: acabó en ${S.mode}`; break; }
            const Q = VOYAGE_QS.find(q => q.q === document.getElementById('mini-goal').textContent);
            B()[Q.ok].click();                                               // respuesta correcta
            out.chapters.push({ sawBoss, t: Math.round(S.t), pulse: S.pulse, beat: S.beat });
            B()[0].click();                                                  // siguiente capítulo o final
        }
        out.mode = S.mode; out.hazards = [...out.hazards].sort();
        out.save = JSON.parse(localStorage.getItem('lu4d_voyage'));
        out.answers = JSON.parse(localStorage.getItem('lu4d_answers') || '[]').filter(a => a.k === 'voyage');
        out.ach = JSON.parse(localStorage.getItem('lu4d_ach') || '[]');
        out.topics = progressData().topics.map(t => t.t);
        return out;
    });
    assert.equal(r.stuck, undefined);
    assert.equal(r.mode, 'end');
    assert.equal(r.chapters.length, 8);
    r.chapters.forEach((c, i) => { assert.ok(c.sawBoss, `capítulo ${i + 1} sin obstáculo final`); assert.ok(c.t >= 60, `capítulo ${i + 1} demasiado corto`); assert.equal(c.beat, 2, `capítulo ${i + 1}: no pasó por sus dos hitos`); });
    assert.equal(r.repaired, 16, 'cada hito repara parte del casco');
    assert.deepEqual(r.hazards, ['dust', 'shock', 'well', 'wind']);
    assert.equal(r.save.done, 1); assert.equal(r.save.max, 8); assert.equal(r.save.ch, 0);
    assert.equal(r.answers.length, 8); assert.ok(r.answers.every(a => a.ok === 1));
    assert.ok(r.ach.includes('vuelo') && r.ach.includes('cronista'));
    assert.ok(r.topics.includes('Historia del vuelo y del espacio'));
    assert.equal(r.chapters[7].pulse, 3, 'los aciertos dan pulsos, con tope de tres');
    // El final ofrece volver a la portada, y la portada refleja el avance
    assert.match(await page.textContent('#mini-title'), /Fin del registro/);
    await page.click('#mini-btns button');
    assert.match(await page.textContent('#voyage-status'), /completada/);
}));

test('campaña: al caer se reintenta con ayuda, las mejoras se compran con energía y el avance se recuerda', () => withGame({ storage: { lu4d_voyage: JSON.stringify({ ch: 2, max: 2, up: { rate: 0, guns: 0, wing: 0, hull: 0 }, energy: 100, pulse: 1, done: 0 }) } }, async page => {
    assert.match(await page.textContent('#voyage-status'), /capítulo 3 de 8/);
    await page.click('#btn-voyage');
    assert.match(await page.textContent('#mini-btns button'), /Continuar · capítulo 3/);
    await page.click('#mini-btns button');
    // Taller: con 100 de energía alcanza para Cadencia (50) y no para Escolta (90) después. El segundo botón es la idea de la época y el tercero, el arsenal
    const shop = await page.evaluate(() => { const b = [...document.querySelectorAll('#mini-btns button')]; b[3].click(); const a = [...document.querySelectorAll('#mini-btns button')]; return { labels: a.map(e => e.textContent), disabled: a.map(e => e.disabled), save: JSON.parse(localStorage.getItem('lu4d_voyage')) }; });
    assert.equal(shop.save.up.rate, 1); assert.equal(shop.save.energy, 50);
    assert.match(shop.labels[1], /^Idea: La ecuación del cohete · 80/);
    assert.match(shop.labels[2], /^Arma: ninguna · 1 disponible$/);
    assert.match(shop.labels[3], /Cadencia 2 · 90/);
    assert.deepEqual(shop.disabled, [false, false, false, true, true, true, true]);
    await page.click('#mini-btns button');                               // Despegar
    const over = await page.evaluate(() => {
        const g = miniState.game, S = g.state, P = g.player;
        const max0 = P.max; S.energy += 30; P.inv = 0; P.hp = 1; S.bolts.push({ x: P.x, y: P.y, vx: 0, vy: 0, r: 2, d: 9 });
        g.update(0.05);
        const mode = S.mode, saved = JSON.parse(localStorage.getItem('lu4d_voyage')).energy;
        document.querySelector('#mini-btns button').click();             // Reintentar el capítulo
        return { mode, saved, again: S.mode, ci: S.ci, max0, max1: P.max, hp: P.hp };
    });
    assert.equal(over.mode, 'over');
    assert.equal(over.saved, 80, 'la energía recogida se conserva al caer');
    assert.equal(over.again, 'play'); assert.equal(over.ci, 2);
    assert.equal(over.max1, over.max0 + 25, 'el reintento refuerza el casco');
    // El pulso borra los disparos enemigos y gasta una carga; al salir se retiran los atajos de teclado
    // Se lanza tocando el botón PULSO dibujado sobre el campo (un toque real con el puntero); sin cargas, tocar no hace nada
    const chip = await page.evaluate(() => { const g = miniState.game, S = g.state; for (let i = 0; i < 5; i++) S.bolts.push({ x: 10, y: 10, vx: 0, vy: 0, r: 1, d: 9 }); return g.pulseBox(); });
    const cv = await page.locator('#mini-canvas').boundingBox();
    await page.mouse.click(cv.x + chip.x + chip.w / 2, cv.y + chip.y + chip.h / 2);
    assert.deepEqual(await page.evaluate(() => ({ bolts: miniState.game.state.bolts.length, pulse: miniState.game.state.pulse })), { bolts: 0, pulse: 0 });
    await page.mouse.click(cv.x + chip.x + chip.w / 2, cv.y + chip.y + chip.h / 2);
    assert.equal(await page.evaluate(() => miniState.game.state.pulse), 0);
    await page.click('#mini-skip');
    assert.equal(await page.evaluate(() => miniState), null);
    await page.keyboard.press('ArrowLeft');                              // no debe fallar sin campaña abierta
}));

test('campaña: las ideas de cada época se leen, se adoptan con energía, cambian el vuelo y quedan en el informe', () => withGame({ storage: { lu4d_voyage: JSON.stringify({ ch: 2, max: 2, up: { rate: 0, guns: 0, wing: 0, hull: 0 }, energy: 100, pulse: 1, done: 0 }) } }, async page => {
    await page.click('#btn-voyage');
    await page.click('#mini-btns button');                               // Continuar → ficha del capítulo 3
    await page.click('#mini-btns button:nth-child(2)');                  // Idea de la época
    assert.match(await page.textContent('#mini-kicker'), /Idea de 1957–1961 · HECHO/);
    assert.match(await page.textContent('#mini-title'), /La ecuación del cohete/);
    assert.match(await page.textContent('#mini-goal'), /Tsiolkovski · 1903/);
    assert.match(await page.textContent('#mini-msg'), /En el juego \(metáfora\).*Cuesta 80 de energía; tienes 100/);
    await page.click('#mini-btns button');                               // Adoptar · 80
    assert.deepEqual(await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lu4d_voyage')); return { ideas: s.ideas, energy: s.energy }; }), { ideas: ['etapas'], energy: 20 });
    assert.match(await page.textContent('#mini-btns button'), /Idea adoptada ✓/);
    assert.equal(await page.locator('#mini-btns button').first().isDisabled(), true);
    // Se repasan las de capítulos anteriores: la de 1947 no alcanza (60) y la de 1903 es gratis
    await page.click('#mini-btns button:has-text("Anterior")');
    assert.match(await page.textContent('#mini-title'), /La onda de choque/);
    assert.equal(await page.locator('#mini-btns button').first().isDisabled(), true, 'con 20 de energía no alcanza para una idea de 60');
    await page.click('#mini-btns button:has-text("Anterior")');
    assert.match(await page.textContent('#mini-goal'), /Wright/);
    await page.click('#mini-btns button:has-text("Adoptar · gratis")');
    await page.click('#mini-btns button:has-text("Volver a la ficha")');
    assert.match(await page.textContent('#mini-kicker'), /Capítulo 3 de 8/);
    assert.match(await page.textContent('#mini-btns button:nth-child(2)'), /adoptada ✓/);
    await page.click('#mini-btns button');                               // Despegar
    // «La ecuación del cohete»: el primer golpe mortal suelta una etapa; el segundo ya derriba la nave
    const flight = await page.evaluate(() => {
        const g = miniState.game, S = g.state, P = g.player, out = {};
        const lethal = () => { P.inv = 0; P.hp = 1; S.bolts.push({ x: P.x, y: P.y, vx: 0, vy: 0, r: 2, d: 9 }); g.update(0.05); };
        lethal(); out.first = S.mode; out.hp = P.hp; out.max = P.max; out.msg = document.getElementById('mini-msg').textContent;
        lethal(); out.second = S.mode;
        return out;
    });
    assert.equal(flight.first, 'play'); assert.equal(flight.hp, Math.round(flight.max * 0.4));
    assert.match(flight.msg, /Etapa soltada/);
    assert.equal(flight.second, 'over');
    assert.equal(await page.evaluate(() => progressData().voyage.ideas.length), 2);
    // Un avance guardado antes de que existieran las ideas, o con datos raros, se lee sin fallar
    assert.deepEqual(await page.evaluate(() => { localStorage.setItem('lu4d_voyage', JSON.stringify({ ch: 1, ideas: ['luz', 'inventada', 7] })); return voyageLoad().ideas; }), ['luz']);
}));

test('campaña: cada idea adoptada cambia lo que promete (viento, onda, energía, luz, reparación y respiro)', () => withGame({ storage: { lu4d_voyage: JSON.stringify({ ch: 0, max: 7, up: { rate: 0, guns: 0, wing: 0, hull: 0 }, energy: 0, pulse: 1, done: 0, ideas: ['ejes', 'choque', 'etapas', 'prioridad', 'asistencia', 'luz', 'giro', 'tiempo'] }) } }, async page => {
    await page.click('#btn-voyage');
    const r = await page.evaluate(() => {
        const g = miniState.game, S = g.state, P = g.player, B = () => [...document.querySelectorAll('#mini-btns button')];
        const out = {};
        B()[0].click(); B()[0].click();                                  // Empezar → Despegar (capítulo 1, con viento)
        const still = () => { S.acc = -99; S.foes.length = S.bolts.length = S.haz.length = 0; };
        // Viento: con «Control en tres ejes» empuja la mitad
        still(); S.wind = S.windTo = 16; S.windT = 99; P.x = 50; g.update(0.05); out.wind = +(P.x - 50).toFixed(3);
        S.wind = S.windTo = 0;
        // Luz y onda de choque: un disparo atraviesa el primer obstáculo, daña al segundo, y la onda alcanza al que está pegado
        still(); S.shots.length = 0; P.x = 50; P.cool = 99;
        const foe = (x, y) => { const f = { k: 'drift', x, y, x0: x, hp: 500, max: 500, age: 0, ph: 0, cool: 0, hitT: 0 }; S.foes.push(f); return f; };
        const a = foe(50, 60), b = foe(50, 40), near = foe(57, 60), far = foe(85, 60);
        S.shots.push({ x: 50, y: 70, vx: 0, vy: -125, d: 10, p: 1 });
        for (let i = 0; i < 12; i++) { P.cool = 99; g.update(0.033); }
        out.hits = [a, b, near, far].map(f => 500 - f.hp); out.shots = S.shots.length;
        // Energía: un obstáculo deshecho deja 1 más que su valor
        still(); const e0 = S.energy, one = foe(20, 30); one.hp = 1; S.shots.push({ x: 20, y: 34, vx: 0, vy: -125, d: 10, p: 0 }); P.cool = 99; g.update(0.033);
        out.energy = S.energy - e0;
        // Reparación y respiro tras un golpe
        still(); P.hp = P.max - 50; P.inv = 0; for (let i = 0; i < 20; i++) { P.cool = 99; g.update(0.05); } out.regen = +(P.hp - (P.max - 50)).toFixed(2);
        P.inv = 0; S.bolts.push({ x: P.x, y: P.y, vx: 0, vy: 0, r: 2, d: 9 }); P.cool = 99; g.update(0.001); out.inv = +P.inv.toFixed(1);
        return out;
    });
    assert.equal(r.wind, 0.4, 'el viento (16 u/s) debe empujar la mitad');
    assert.deepEqual(r.hits, [10, 10, 4, 0], 'atraviesa uno, daña al siguiente y la onda solo alcanza al pegado');
    assert.equal(r.shots, 0);
    assert.equal(r.energy, 2, 'una ráfaga deja 1; con asistencia gravitatoria, 2');
    assert.ok(Math.abs(r.regen - 0.8) < 0.05, `en un segundo repara 0.8, no ${r.regen}`);
    assert.equal(r.inv, 1.6);
}));

test('campaña: el arsenal desbloquea un arma por capítulo, se compra con energía, se equipa una sola y se recuerda', () => withGame({ storage: { lu4d_voyage: JSON.stringify({ ch: 2, max: 2, up: { rate: 0, guns: 0, wing: 0, hull: 0 }, energy: 150, pulse: 1, done: 0 }) } }, async page => {
    await page.click('#btn-voyage');
    await page.click('#mini-btns button');                               // Continuar → ficha del capítulo 3
    await page.click('#mini-btns button:nth-child(3)');                  // Arma: ninguna · nueva → arma de la época (capítulo 3)
    assert.match(await page.textContent('#mini-kicker'), /Arsenal · 3 de 8 · 1957–1961 · HECHO/);
    assert.match(await page.textContent('#mini-title'), /Satélite en órbita/);
    assert.match(await page.textContent('#mini-goal'), /Newton/);
    assert.match(await page.textContent('#mini-msg'), /En el juego \(metáfora\).*Cuesta 90 de energía; tienes 150.*capítulo 4/);
    await page.click('#mini-btns button');                               // Comprar y equipar · 90
    assert.deepEqual(await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lu4d_voyage')); return { arms: s.arms, arm: s.arm, energy: s.energy }; }), { arms: ['orbita'], arm: 'orbita', energy: 60 });
    assert.match(await page.textContent('#mini-btns button'), /Quitar el arma/);
    // Se repasan las anteriores: la de 1947 (70) no alcanza con 60; la de 1903 (40) sí, y al comprarla pasa a ser la equipada
    await page.click('#mini-btns button:has-text("Anterior")');
    assert.match(await page.textContent('#mini-title'), /Estampido sónico/);
    assert.equal(await page.locator('#mini-btns button').first().isDisabled(), true);
    await page.click('#mini-btns button:has-text("Anterior")');
    await page.click('#mini-btns button:has-text("Comprar y equipar · 40")');
    await page.click('#mini-btns button:has-text("Siguiente")');
    await page.click('#mini-btns button:has-text("Siguiente")');      // vuelta al satélite, ya comprado: se equipa gratis
    assert.match(await page.textContent('#mini-btns button'), /^Equipar$/);
    await page.click('#mini-btns button');
    assert.deepEqual(await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('lu4d_voyage')); return { arms: s.arms, arm: s.arm, energy: s.energy }; }), { arms: ['orbita', 'helice'], arm: 'orbita', energy: 20 });
    // Solo se ven las de los capítulos alcanzados: después del tercero se vuelve al primero
    await page.click('#mini-btns button:has-text("Siguiente")');
    assert.match(await page.textContent('#mini-title'), /Hélices/);
    await page.click('#mini-btns button:has-text("Volver a la ficha")');
    assert.match(await page.textContent('#mini-btns button:nth-child(3)'), /^Arma: Satélite en órbita$/);
    // En vuelo el satélite gira, para los disparos enemigos y su indicador aparece en el campo
    await page.click('#mini-btns button');                               // Despegar
    const r = await page.evaluate(() => {
        const g = miniState.game, S = g.state, P = g.player;
        S.acc = -99; S.bolts.length = 0;
        g.update(0.05); const a0 = S.orbA;
        const o = { x: P.x + Math.cos(S.orbA) * 8, y: P.y + Math.sin(S.orbA) * 6 };
        S.bolts.push({ x: o.x, y: o.y, vx: 0, vy: 0, r: 1.15, d: 9 });
        g.update(0.001);
        const ctx = document.querySelector('#mini canvas').getContext('2d'), texts = [], real = ctx.fillText;
        ctx.fillText = function (t, ...a) { texts.push(String(t)); return real.call(this, t, ...a); };
        try { g.draw(ctx); } finally { ctx.fillText = real; }
        return { arm: S.arm, turned: S.orbA > a0 && a0 > 0, bolts: S.bolts.length, label: texts.includes('SATÉLITE EN ÓRBITA') };
    });
    assert.deepEqual(r, { arm: 'orbita', turned: true, bolts: 0, label: true });
    assert.match(await page.evaluate(() => { openProgress(); return document.getElementById('progress-body').innerText; }), /Complementos de armas: 2 de 8 \(equipado: Satélite en órbita\)/);
    // Un avance antiguo o con datos raros se lee sin fallar: no se puede equipar un arma que no se compró
    assert.deepEqual(await page.evaluate(() => { localStorage.setItem('lu4d_voyage', JSON.stringify({ ch: 1, arms: ['laser', 'inventada', 3], arm: 'agujero' })); const v = voyageLoad(); return { arms: v.arms, arm: v.arm }; }), { arms: ['laser'], arm: '' });
    assert.deepEqual(await page.evaluate(() => { localStorage.setItem('lu4d_voyage', JSON.stringify({ ch: 1 })); const v = voyageLoad(); return { arms: v.arms, arm: v.arm }; }), { arms: [], arm: '' });
}));

test('campaña: cada arma hace lo que promete (abanico, cono, rayo, guiado, aniquilación, escudo y mota)', () => withGame({ storage: { lu4d_voyage: JSON.stringify({ ch: 0, max: 7, energy: 0, pulse: 1, arms: ['helice', 'sonico', 'orbita', 'laser', 'rumbo', 'antimateria', 'escudo', 'agujero'], arm: 'helice' }) } }, async page => {
    await page.click('#btn-voyage');
    const r = await page.evaluate(() => {
        const g = miniState.game, S = g.state, P = g.player, B = () => [...document.querySelectorAll('#mini-btns button')];
        const out = {}, ctx = document.querySelector('#mini canvas').getContext('2d');
        const fly = arm => {   // equipa el arma y despega en el capítulo 1 con el campo vacío
            closeMini(); const s = JSON.parse(localStorage.getItem('lu4d_voyage')); s.arm = arm; localStorage.setItem('lu4d_voyage', JSON.stringify(s)); startVoyage();
            const G = miniState.game; B()[0].click(); B()[0].click();
            G.state.acc = -99; G.state.wind = G.state.windTo = 0; G.state.windT = 99; G.player.x = 50; G.player.cool = 99; G.state.armCool = 0.01;   // sin esperar la recarga inicial
            return G;
        };
        const foe = (G, x, y, hp = 500) => { const f = { k: 'drift', x, y, x0: x, hp, max: hp, age: 0, ph: 0, cool: 0, hitT: 0 }; G.state.foes.push(f); return f; };
        const step = (G, n, dt = 0.033) => { for (let i = 0; i < n; i++) { G.player.cool = 99; G.player.hp = G.player.max; G.state.acc = -99; G.update(dt); G.draw(ctx); } };
        // Hélices: dos disparos en diagonal, uno a cada lado
        let G = fly('helice'); foe(G, 50, 10); step(G, 1);
        out.helice = G.state.shots.map(b => Math.sign(b.vx)).sort();
        // Estampido sónico: daña una vez al que tiene delante y no al que queda a un lado
        G = fly('sonico'); const front = foe(G, 50, G.player.y - 30), side = foe(G, 95, G.player.y - 3); step(G, 20);
        out.sonico = [500 - front.hp, 500 - side.hp];
        // Rayo láser: daña todo lo que hay en su columna, a cualquier altura, y nada fuera de ella
        G = fly('laser'); const l1 = foe(G, 50, 10), l2 = foe(G, 50.5, 30), l3 = foe(G, 70, 30); step(G, 1);
        out.laser = [l1, l2, l3].map(f => 500 - f.hp);
        // Corrección de rumbo: el disparo sale recto y acaba alcanzando a un obstáculo que está a un lado
        G = fly('rumbo'); const aside = foe(G, 72, G.player.y - 40); step(G, 60);
        out.rumbo = 500 - aside.hp;
        // Antimateria: al tocar uno, daña también al vecino, pero no al lejano
        G = fly('antimateria'); const hitA = foe(G, 50, G.player.y - 20), nextA = foe(G, 57, G.player.y - 22), farA = foe(G, 90, 10); step(G, 20);
        out.anti = [500 - hitA.hp, 500 - nextA.hp, 500 - farA.hp];
        // Escudo: acumula tres cargas como mucho y cada una devuelve un disparo como propio
        G = fly('escudo'); step(G, 200, 0.05); out.shield = G.state.shield;
        G.state.shots.length = 0; G.state.bolts.push({ x: G.player.x, y: G.player.y - 6, vx: 0, vy: 30, r: 1.15, d: 9 }); step(G, 1);
        out.reflect = { shield: G.state.shield, bolts: G.state.bolts.length, back: G.state.shots.filter(b => b.vy < 0).length, hp: G.player.hp === G.player.max };
        // Microagujero negro: sube, se para, atrae al que pasa cerca y lo deshace; se come los disparos enemigos
        G = fly('agujero'); const nearM = foe(G, 60, G.player.y - 34, 60); step(G, 1);
        const m = G.state.motes[0]; step(G, 40);
        G.state.bolts.push({ x: m.x + 2, y: m.y, vx: 0, vy: 0, r: 1.15, d: 9 }); const pulled = Math.abs(nearM.x - 60) > 1 || nearM.hp <= 0; step(G, 40);
        out.agujero = { pulled, gone: nearM.hp <= 0, bolts: G.state.bolts.length, fades: (step(G, 100), G.state.motes.length) };
        // Sin nada delante, las armas ofensivas esperan y no gastan su disparo
        G = fly('laser'); step(G, 40); out.waits = { beam: G.state.beam, cool: G.state.armCool };
        return out;
    });
    assert.deepEqual(r.helice, [-1, 1]);
    assert.deepEqual(r.sonico, [16, 0], 'el cono daña una vez al de delante y no al de un lado');
    assert.deepEqual(r.laser, [22, 22, 0]);
    assert.ok(r.rumbo >= 14, 'el disparo guiado debe alcanzar al obstáculo apartado');
    assert.ok(r.anti[0] >= 40 && r.anti[1] >= 30 && r.anti[2] === 0, `aniquilación: ${r.anti}`);
    assert.equal(r.shield, 3);
    assert.deepEqual(r.reflect, { shield: 2, bolts: 0, back: 1, hp: true });
    assert.deepEqual(r.agujero, { pulled: true, gone: true, bolts: 0, fades: 0 });
    assert.deepEqual(r.waits, { beam: null, cool: 0 });
}));

/** Vuela unos segundos en el capítulo abierto y cuenta cuántas imágenes pinta un cuadro (sprites de nave, obstáculos y jefe) */
function flyAndCountImages(page) {
    return page.evaluate(() => {
        const g = miniState.game, S = g.state, ctx = document.querySelector('#mini canvas').getContext('2d');
        for (let i = 0; i < 400 && S.foes.length < 3; i++) { g.player.hp = g.player.max; g.update(0.033); }
        S.foes[0].hitT = 0.1;                                            // un obstáculo recién golpeado: se pinta con su silueta blanca
        let images = 0; const real = ctx.drawImage;
        ctx.drawImage = function (...a) { images++; return real.apply(this, a); };
        try { g.draw(ctx); } finally { ctx.drawImage = real; }
        return { mode: S.mode, foes: S.foes.length, images };
    });
}

test('campaña: los sprites, los iconos y los fondos cargan y sustituyen al dibujo por código', () => withGame({}, async page => {
    await page.click('#btn-voyage');
    await page.waitForFunction(() => VOYAGE_ART.count() === VOYAGE_ART.names.length);
    assert.deepEqual(await page.evaluate(() => VOYAGE_CHAPTERS.map((ch, i) => !!VOYAGE_ART.get('ship-' + ch.ship) && !!VOYAGE_ART.get('boss-' + (i + 1)) && !!VOYAGE_ART_SHIPS[ch.ship])), Array(8).fill(true));
    assert.deepEqual(await page.evaluate(() => Object.keys(VOYAGE_FOES).map(k => !!VOYAGE_ART.get('foe-' + k) && VOYAGE_ART_FOES[k] > 0)), Array(5).fill(true));
    // Escoltas: cada capítulo tiene la suya (una por cada par de épocas) y su imagen existe
    assert.deepEqual(await page.evaluate(() => VOYAGE_CHAPTERS.map((ch, i) => !!VOYAGE_ART.get('escort-' + VOYAGE_ART_ESCORTS.byChapter[i]))), Array(8).fill(true));
    assert.deepEqual(await page.evaluate(() => VOYAGE_ART_ESCORTS.byChapter), [1, 1, 2, 2, 3, 3, 4, 4]);
    await page.click('#mini-btns button');                               // Empezar → ficha: las cuatro mejoras llevan su icono
    assert.equal(await page.locator('#mini-btns img.px-icon').count(), 4);
    await page.click('#mini-btns button');                               // Despegar
    const out = await flyAndCountImages(page);
    assert.equal(out.mode, 'play');
    assert.ok(out.images >= 2 + out.foes, `se pintaron ${out.images} imágenes con ${out.foes} obstáculos a la vista (más la nave y el fondo)`);
    // Capítulo de 1969: no tiene fondo propio (cielo negro y Luna por código); el de la tormenta solar entra con el obstáculo final
    const storm = await page.evaluate(() => {
        closeMini(); localStorage.setItem('lu4d_voyage', JSON.stringify({ ch: 3, max: 3 })); startVoyage();
        const B = () => [...document.querySelectorAll('#mini-btns button')]; B()[0].click(); B()[0].click();
        const g = miniState.game, S = g.state, ctx = document.querySelector('#mini canvas').getContext('2d');
        const count = () => { let n = 0; const real = ctx.drawImage; ctx.drawImage = function (...a) { if (a[0].naturalWidth === 180) n++; return real.apply(this, a); }; try { g.draw(ctx); } finally { ctx.drawImage = real; } return n; };
        g.update(0.05); const before = count();
        S.t = 999; for (let i = 0; i < 40; i++) { g.player.hp = g.player.max; g.update(0.05); }
        return { ci: S.ci, before, boss: !!S.boss, after: count() };
    });
    assert.deepEqual(storm, { ci: 3, before: 0, boss: true, after: 1 });
    // Con la mejora «Escolta» al máximo vuelan dos naves de apoyo, con el sprite de escolta de la época y no con el de la nave
    const escorts = await page.evaluate(() => {
        closeMini(); localStorage.setItem('lu4d_voyage', JSON.stringify({ ch: 4, max: 4, up: { rate: 0, guns: 0, wing: 2, hull: 0 } })); startVoyage();
        const B = () => [...document.querySelectorAll('#mini-btns button')]; B()[0].click(); B()[0].click();
        const g = miniState.game, ctx = document.querySelector('#mini canvas').getContext('2d'), art = VOYAGE_ART.get('escort-3');
        g.update(0.05);
        let n = 0; const real = ctx.drawImage; ctx.drawImage = function (...a) { if (a[0] === art.img) n++; return real.apply(this, a); };
        try { g.draw(ctx); } finally { ctx.drawImage = real; }
        return { ci: g.state.ci, n };
    });
    assert.deepEqual(escorts, { ci: 4, n: 2 });
}));

test('campaña: si las imágenes no cargan, sigue con el dibujo por código', () => withGame({}, async page => {
    await page.route(/assets\/voyage\//, r => r.fulfill({ status: 200, contentType: 'image/png', body: 'archivo roto' }));
    await page.click('#btn-voyage');
    await page.click('#mini-btns button'); await page.click('#mini-btns button');
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => VOYAGE_ART.count()), 0);
    const out = await flyAndCountImages(page);
    assert.equal(out.mode, 'play');
    assert.equal(out.images, 0);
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
    const progress = await page.locator('#progress-body').innerText();
    assert.ok(progress.includes('Logros (0 de 12)') && progress.includes('Campaña «Del primer vuelo a las estrellas»: sin empezar'));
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
        await page.evaluate(() => { setupOffline(); return navigator.serviceWorker.ready.then(() => true); });
        await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 15000 });
        // Versión nueva al mando: a media partida no se recarga; en la portada, sí (una vez)
        const stale = () => page.evaluate(() => { navigator.serviceWorker.dispatchEvent(new Event('controllerchange')); });
        await page.evaluate(() => { window.__sameLoad = true; startVoyage(); });
        await stale(); await page.waitForTimeout(400);
        assert.equal(await page.evaluate(() => window.__sameLoad === true), true, 'con un juego abierto la página no se recarga');
        await page.evaluate(() => closeMini());
        await stale();
        await page.waitForFunction(() => window.__sameLoad !== true && typeof BATTLE_LEVELS !== 'undefined', null, { timeout: 15000 });
        await context.setOffline(true);
        await page.reload({ waitUntil: 'load' });
        await page.waitForFunction(() => typeof BATTLE_LEVELS !== 'undefined' && document.querySelector('[data-battle="1"]'));
        assert.equal(await page.evaluate(() => typeof THREE), 'object');
        assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#screen-start h1')).color), 'rgb(238, 241, 246)');   // el CSS de Tailwind llega desde la caché
        assert.deepEqual(errors, []);
    } finally { await context.close(); }
});
