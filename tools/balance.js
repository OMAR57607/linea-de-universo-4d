// Simulación de equilibrio de la batalla: un bot juega N partidas por nivel y dificultad y se cuentan las victorias.
// Uso: node tools/balance.js [partidas] [niveles separados por coma]   p. ej.  node tools/balance.js 20 battle,battle3
// El bot es sencillo (no esquiva fenómenos), así que sirve para comparar ajustes entre sí, no para predecir a una persona.
// Con 20 partidas el margen de error ronda las ±4 victorias.
const { chromium, startServer, openGame } = require('../tests/helpers');

const RUNS = Number(process.argv[2]) || 20;
const KINDS = (process.argv[3] || 'battle,battle2,battle3,battle4').split(',');
// Aciertos del bot en las preguntas: 50 % en fácil, 70 % en normal y reto
const STRATS = { facil: { know: 0.5 }, normal: { know: 0.7 }, reto: { know: 0.7, final: true, wait: true } };

/** Una partida completa dentro de la página, a pasos fijos de 0.05 s (hasta 15 minutos de juego) */
function playOne([kind, diff, strat]) {
    localStorage.setItem('lu4d_battle_diff', diff);
    closeMini(); openMini(kind, () => {});
    document.querySelector('#mini-btns button').click();
    const g = miniState.game, B = () => [...document.querySelectorAll('#mini-btns button')];
    const click = i => { const e = B()[i]; if (e && !e.disabled) { e.click(); return true; } return false; };
    const bank = BATTLE_QS.concat(BATTLE_QS2, BATTLE_QS3, BATTLE_QS4, ...Object.values(QUIZ_BANK));
    const FUSE = [60, 110, 170, 240, 120];
    let n = 0;
    while (g.state.mode !== 'over' && n++ < 18000) {
        g.update(0.05);
        const S = g.state;
        if (S.mode === 'quiz') {
            const os = B();
            if (os.length === 1) os[0].click();
            else { const q = bank.find(x => x.q === document.getElementById('mini-goal').textContent); os[Math.random() < strat.know ? q.ok : (q.ok + 1) % 3].click(); }
            continue;
        }
        if (S.mode !== 'play' || n % 10) continue;
        if (S.foes.length >= 3) click(6);                                   // pregunta cuando hay varios enemigos
        if (S.foes.length >= 2 || S.units.length >= 2) click(7);            // movimiento especial en cuanto sirve de algo
        const threat = S.foes.reduce((a, f) => a + (f.x < 0.6 ? 1 : 0.3), 0), mine = S.units.length;
        if (S.tier < 4 && mine >= threat) { click(5); if (S.energy < FUSE[S.tier] + 20) continue; }   // mejora cuando no va perdiendo
        if (strat.final && S.tier === 4 && mine >= threat + 2) { if (click(5)) continue; if (S.energy < 140) continue; }
        if (strat.wait && S.hz && S.hz.k === 'rogue' && S.hz.phase === 'on' && S.hz.x > -0.03 && S.hz.x < 0.3) continue;   // no despliega con el agujero negro encima
        for (const i of [4, 3, 2, 1, 0]) if (click(i)) break;               // la unidad más fuerte disponible
    }
    const S = g.state;
    return { won: S.focusHp <= 0 && S.mode === 'over', T: Math.round(S.T) };
}

(async () => {
    const { server, url } = await startServer();
    const browser = await chromium.launch();
    const rows = await Promise.all(KINDS.map(async kind => {
        const { page, context, errors } = await openGame(browser, url);
        const row = { nivel: kind };
        for (const diff of Object.keys(STRATS)) {
            let wins = 0, time = 0;
            for (let i = 0; i < RUNS; i++) { const r = await page.evaluate(playOne, [kind, diff, STRATS[diff]]); if (r.won) { wins++; time += r.T; } }
            row[diff] = `${wins}/${RUNS}` + (wins ? ` (${Math.round(time / wins)} s)` : '');
        }
        if (errors.length) row.errores = errors.length;
        await context.close();
        return row;
    }));
    console.table(rows);
    await browser.close(); server.close();
})();
