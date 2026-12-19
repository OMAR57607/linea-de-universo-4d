// Línea de Universo 4D · js/progress.js
// Niveles y portada de la batalla, almacenamiento local, informe del alumno, logros, reto del día y contraste alto.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

/**
 * NIVELES: progreso, menú y pantalla de nivel completado
 */
function loadLevels() {
    try { levelsDone = JSON.parse(localStorage.getItem('lu4d_levels') || '{}') || {}; } catch (e) { levelsDone = {}; }
}
function markLevelDone(n) {
    levelsDone[n] = true;
    try { localStorage.setItem('lu4d_levels', JSON.stringify(levelsDone)); } catch (e) { /* sin almacenamiento */ }
    renderLevelList();
}
function startLevel(n) {
    const go = () => { currentLevel = n; chosenBranch = 'balanced'; startNewGame(); };
    if (needPre(n)) openQuiz('pre', go, n); else go();
}
/** Modo batalla: niveles en orden, su mejor tiempo guardado y el siguiente sin ganar */
const BATTLE_KINDS = ['battle', 'battle2', 'battle3', 'battle4'];

/** Almacenamiento local en JSON, tolerante a fallos (modo privado, cuota llena o datos dañados) */
const lu4dStore = {
    get(k, fallback) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? fallback : v; } catch (e) { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* sin almacenamiento */ } }
};

/**
 * Registro de lo jugado, para el informe del alumno. Todo queda en este dispositivo: nada se envía a ningún servidor.
 * Respuestas: { k: nivel, q: texto de la pregunta, ok: 1 acierto · 0 fallo · -1 «No lo sé», d: fecha }. Partidas: resultado de cada batalla.
 */
const PROGRESS = {
    ANSWERS: 'lu4d_answers', GAMES: 'lu4d_games', ACH: 'lu4d_ach', SEEN: 'lu4d_seen_hz', DAILY: 'lu4d_daily', NAME: 'lu4d_student', MAX_ANSWERS: 300, MAX_GAMES: 60,
    push(key, rec, max) { const a = lu4dStore.get(key, []); a.push(rec); lu4dStore.set(key, a.slice(-max)); },
    answer(kind, Q, ok) { this.push(this.ANSWERS, { k: kind, q: Q.q, ok, d: Date.now() }, this.MAX_ANSWERS); },
    game(rec) { this.push(this.GAMES, Object.assign({ d: Date.now() }, rec), this.MAX_GAMES); },
    sawHazard(k) { const a = lu4dStore.get(this.SEEN, []); if (!a.includes(k)) { a.push(k); lu4dStore.set(this.SEEN, a); } },
    /** Busca una pregunta por su texto en todos los bancos (para recuperar la respuesta correcta, la explicación y el tema) */
    find(q) {
        const all = BATTLE_QS.concat(BATTLE_QS2, BATTLE_QS3, BATTLE_QS4, VOYAGE_QS, ...Object.values(QUIZ_BANK));
        return all.find(x => x.q === q) || null;
    }
};

/** Logros: se revisan al terminar cada batalla ganada. check recibe el resultado de la partida */
const ACHIEVEMENTS = [
    { id: 'first',   n: 'Primera victoria',   d: 'Gana una batalla.',                                          check: r => r.won },
    { id: 'stars3',  n: 'Tres estrellas',     d: 'Gana un nivel con tres estrellas.',                          check: r => r.won && r.stars === 3 },
    { id: 'all',     n: 'Cuatro de cuatro',   d: 'Gana los cuatro niveles.',                                   check: () => [1, 2, 3, 4].every(battleWon) },
    { id: 'reto',    n: 'A prueba de reto',   d: 'Gana un nivel en dificultad reto.',                          check: r => r.won && r.diff === 'reto' },
    { id: 'firme',   n: 'Defensa firme',      d: 'Gana con la base al 90 % o más.',                            check: r => r.won && r.base >= 0.9 },
    { id: 'sabio',   n: 'Pleno de aciertos',  d: 'Gana acertando todas las preguntas (mínimo 4).',             check: r => r.won && r.asked >= 4 && r.right === r.asked },
    { id: 'veloz',   n: 'Contra reloj',       d: 'Gana un nivel en menos de 2 minutos.',                       check: r => r.won && r.T < 120 },
    { id: 'testigo', n: 'Testigo del cosmos', d: 'Presencia los seis fenómenos de la batalla.',                check: () => Object.keys(BATTLE_HAZARDS).every(k => lu4dStore.get(PROGRESS.SEEN, []).includes(k)) },
    { id: 'diario',  n: 'Reto del día',       d: 'Completa un reto del día.',                                  check: r => r.won && r.daily },
    { id: 'racha',   n: 'Tres días seguidos', d: 'Completa el reto del día tres días seguidos.',               check: r => r.won && r.daily && (lu4dStore.get(PROGRESS.DAILY, {}).streak || 0) >= 3 },
    { id: 'vuelo',   n: 'Doce segundos',      d: 'Completa el primer capítulo de la campaña.',                 check: r => !!r.voyage && r.ch >= 1 },
    { id: 'cronista', n: 'Fin del registro',  d: 'Completa los ocho capítulos de la campaña.',                 check: r => !!r.voyage && !!r.done }
];
/** Concede los logros que la partida haya cumplido; devuelve los nuevos */
function grantAchievements(result) {
    const have = lu4dStore.get(PROGRESS.ACH, []);
    const fresh = ACHIEVEMENTS.filter(a => !have.includes(a.id) && a.check(result));
    if (fresh.length) lu4dStore.set(PROGRESS.ACH, have.concat(fresh.map(a => a.id)));
    return fresh;
}

/**
 * Reto del día: un nivel y una condición especial que dependen solo de la fecha (los mismos para todos ese día).
 * Se juega con las reglas de «normal» más la condición; no cambia los mejores tiempos ni las estrellas.
 */
const DAILY_MODS = [
    { id: 'doble',   n: 'fenómenos dobles', tip: 'Los fenómenos llegan el doble de seguido.',            d: { hz: [13, 12] } },
    { id: 'austero', n: 'energía escasa',   tip: 'Tu base produce un 20 % menos de energía.',            d: { income: 0.8 } },
    { id: 'oleadas', n: 'oleadas rápidas',  tip: 'Las oleadas llegan cada 32 segundos.',                 d: { wave: [32, 32] } },
    { id: 'fragil',  n: 'base frágil',      tip: 'Tu base empieza con un 30 % menos de vida.',           d: { base: 0.7 } },
    { id: 'prisa',   n: 'sin pausa',        tip: 'Los enemigos salen un 15 % más seguido.',              d: { pace: 0.85 } }
];
const dayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
function dailySpec(key = dayKey()) {
    const h = Math.imul(Number(key.replace(/-/g, '')), 0x9E3779B1) >>> 0;   // mezcla determinista de la fecha
    return { key, level: (h >>> 4) % 4 + 1, mod: DAILY_MODS[(h >>> 12) % DAILY_MODS.length] };
}
/** Anota el reto del día ganado y actualiza la racha de días seguidos */
function saveDaily(spec, T) {
    const prev = lu4dStore.get(PROGRESS.DAILY, {});
    if (prev.last === spec.key) { if (T < prev.T) lu4dStore.set(PROGRESS.DAILY, Object.assign(prev, { T })); return; }
    const y = new Date(); y.setDate(y.getDate() - 1);
    lu4dStore.set(PROGRESS.DAILY, { last: spec.key, T, streak: prev.last === dayKey(y) ? (prev.streak || 0) + 1 : 1 });
}
let pendingDaily = null;   // lo fija startDaily() y lo recoge la batalla al crearse
function startDaily() { const spec = dailySpec(); pendingDaily = spec; startBattle(spec.level); }

/** Contraste alto: textos y bordes más claros, fondo de batalla liso y marcas de bando que no dependen del color */
let HC = lu4dStore.get('lu4d_contrast', null);
if (HC == null) { try { HC = matchMedia('(prefers-contrast: more)').matches; } catch (e) { HC = false; } }
function applyContrast(on) {
    if (on != null) { HC = !!on; lu4dStore.set('lu4d_contrast', HC); }
    document.documentElement.classList.toggle('hc', HC);
    const b = document.getElementById('btn-contrast');
    if (b) { b.textContent = `Contraste alto: ${HC ? 'sí' : 'no'}`; b.setAttribute('aria-pressed', HC ? 'true' : 'false'); }
}

/** Nivel ganado en alguna dificultad (la clave sin dificultad es de versiones anteriores) */
function battleBest(n) {
    try { return +localStorage.getItem(BATTLE_LEVELS[BATTLE_KINDS[n - 1]].bestKey) || 0; } catch (e) { return 0; }
}
/** Mejores tiempos del nivel n por dificultad: { facil, normal, reto }, 0 si no se ha ganado en ella */
function battleTimes(n) {
    const t = {};
    Object.keys(BATTLE_DIFFS).forEach(d => { t[d] = battleExtra(n, d) || (d === 'normal' ? battleBest(n) : 0); });
    return t;
}
/** Estrellas (0 a 3) o mejor tiempo de una dificultad guardados para el nivel n */
function battleExtra(n, what) {
    try { return +localStorage.getItem(BATTLE_LEVELS[BATTLE_KINDS[n - 1]].bestKey.replace('_best', '_' + what)) || 0; } catch (e) { return 0; }
}
const battleWon = n => Object.values(battleTimes(n)).some(Boolean);
const nextBattleLevel = () => [1, 2, 3, 4].find(n => !battleWon(n)) || 1;
/** Abre la batalla del nivel n; al terminar o salir vuelve a la portada con el avance actualizado */
function startBattle(n) {
    sfx.init();
    openMini(BATTLE_KINDS[n - 1], () => { renderLevelList(); document.getElementById('btn-battle').focus(); });
}
function renderLevelList() {
    const box = document.getElementById('level-list');
    if (!box) return;
    const nextUp = nextBattleLevel(), fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    const label = document.getElementById('battle-next-label');
    if (label) label.textContent = `Nivel ${nextUp} ▸`;
    box.innerHTML = [1, 2, 3, 4].map(n => {
        const L = LEVELS[n], B = BATTLE_LEVELS[BATTLE_KINDS[n - 1]], times = battleTimes(n), won = battleWon(n), hot = n === nextUp && !won;
        const stars = Math.max(won ? 1 : 0, battleExtra(n, 'stars'));
        const record = Object.keys(times).filter(d => times[d]).map(d => `${BATTLE_DIFFS[d].n.toLowerCase()} ${fmt(times[d])}`).join(' · ');
        const medal = won ? ` · <span class="text-[#ffd166]" aria-hidden="true">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span><span class="sr-only">${stars} de 3 estrellas</span>` : '';
        // Fila plana con filete inferior. Botón grande: la batalla del nivel (✓ si ya se ganó). Botón pequeño: su recorrido 3D.
        return `<div class="cover-row w-full flex items-center gap-2 py-1.5">
            <button data-battle="${n}" class="min-w-0 flex-1 min-h-[48px] flex items-center gap-3.5 text-left transition">
                <span class="shrink-0 w-6 font-mono text-xs ${won ? 'text-emerald-300' : (hot ? 'text-[#ffd166]' : 'text-slate-400')}">${won ? '✓<span class="sr-only"> batalla ganada</span>' : '0' + n}</span>
                <span class="min-w-0 flex-1"><span class="cover-row-title flex items-center gap-2 flex-wrap text-[17px] font-bold leading-tight text-[#eef1f6]">${L.title}${n === 4 ? '<span class="guide-tag tag-hypo font-mono">Hipótesis</span>' : ''}</span><span class="block text-[12.5px] leading-snug text-slate-400 mt-0.5">${B.title}${medal}${won ? `<span class="block font-mono text-[11px] text-slate-400"><span class="sr-only">Mejores tiempos: </span>${record}</span>` : ''}</span></span>
            </button>
            <button data-level="${n}" class="shrink-0 min-h-[44px] pl-2 font-mono text-[11px] text-[#8fd8ff] hover:text-white text-right transition" aria-label="Recorrido 3D del nivel ${n}, ${L.title}: ${L.min} minutos${levelsDone[n] ? ', completado' : ''}">${levelsDone[n] ? '✓ ' : ''}3D · ${L.min} min</button>
        </div>`;
    }).join('');
    document.getElementById('daily-slot').innerHTML = dailyRowHtml(fmt);
    const voyage = document.getElementById('voyage-status');
    if (voyage) { const v = voyageLoad(); voyage.textContent = v.ch > 0 ? `capítulo ${v.ch + 1} de ${VOYAGE_CHAPTERS.length}` : v.done ? 'completada ✓' : `${VOYAGE_CHAPTERS.length} capítulos`; }
    box.querySelectorAll('[data-battle]').forEach(b => b.addEventListener('click', () => startBattle(Number(b.dataset.battle))));
    document.getElementById('btn-daily').addEventListener('click', startDaily);
    box.querySelectorAll('[data-level]').forEach(b => b.addEventListener('click', () => startLevel(Number(b.dataset.level))));
}
/** Fila del reto del día en la portada: nivel y condición de hoy, si ya se hizo y la racha */
function dailyRowHtml(fmt) {
    const spec = dailySpec(), rec = lu4dStore.get(PROGRESS.DAILY, {}), done = rec.last === spec.key;
    const status = done ? `hecho en ${fmt(rec.T)}${rec.streak > 1 ? ` · racha de ${rec.streak} días` : ''}` : 'pendiente';
    // Tarjeta de modo, junto a «Recorrido 3D»: comparte estilo con los demás modos de la portada
    return `<button id="btn-daily" class="mode-card mode-half" aria-label="Reto del día: nivel ${spec.level}, ${spec.mod.n}, ${status}">
            <span class="mode-ico text-[21px] leading-none ${done ? 'text-emerald-300' : 'text-[#ffd166]'}" aria-hidden="true">${done ? '✓' : '★'}</span>
            <span class="min-w-0">
                <span class="mode-name block text-[15px]">Reto del día</span>
                <span class="mode-sub font-mono">nivel ${spec.level} · ${spec.mod.n}${done ? ` · ${fmt(rec.T)}` : ''}${done && rec.streak > 1 ? ` · racha ${rec.streak}` : ''}</span>
            </span>
        </button>`;
}

// ---------- Progreso e informe ----------
const escHtml = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Reúne lo guardado en este dispositivo en un solo objeto, listo para pintarse o copiarse como texto */
function progressData() {
    const answers = lu4dStore.get(PROGRESS.ANSWERS, []), games = lu4dStore.get(PROGRESS.GAMES, []);
    const topics = {}, missed = {};
    answers.forEach(a => {
        const Q = PROGRESS.find(a.q), t = (Q && Q.t) || 'Recorrido 3D';
        topics[t] = topics[t] || { t, right: 0, total: 0 };
        topics[t].total++; if (a.ok === 1) topics[t].right++;
        if (a.ok !== 1 && Q) { missed[a.q] = missed[a.q] || { Q, n: 0 }; missed[a.q].n++; }
    });
    const pct = (r, n) => (n ? Math.round(100 * r / n) : 0);
    return {
        name: lu4dStore.get(PROGRESS.NAME, ''),
        games: games.length, wins: games.filter(g => g.won).length,
        answered: answers.length, right: answers.filter(a => a.ok === 1).length, pct,
        topics: Object.values(topics).sort((a, b) => a.right / a.total - b.right / b.total),
        missed: Object.values(missed).sort((a, b) => b.n - a.n).slice(0, 12),
        levels: [1, 2, 3, 4].map(n => ({ n, title: LEVELS[n].title, times: battleTimes(n), stars: Math.max(battleWon(n) ? 1 : 0, battleExtra(n, 'stars')) })),
        voyage: voyageLoad(),
        ach: lu4dStore.get(PROGRESS.ACH, []),
        daily: lu4dStore.get(PROGRESS.DAILY, {})
    };
}
const fmtClock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
/** Un tema se marca «a reforzar» con al menos dos respuestas y menos del 60 % de aciertos */
const isWeak = t => t.total >= 2 && t.right / t.total < 0.6;
function renderProgress() {
    const d = progressData(), body = document.getElementById('progress-body');
    const times = L => Object.keys(L.times).filter(k => L.times[k]).map(k => `${BATTLE_DIFFS[k].n.toLowerCase()} ${fmtClock(L.times[k])}`).join(' · ') || 'sin ganar';
    body.innerHTML = `
        <p class="no-print mt-2"><label for="progress-name" class="font-mono text-[11px] uppercase tracking-[0.1em] text-slate-400">Nombre o equipo (opcional)</label><br>
        <input id="progress-name" type="text" maxlength="60" autocomplete="off" class="mt-1 w-full min-h-[44px] px-3 rounded-[10px] bg-[#0b0e17] border border-[#1c2233] text-[#eef1f6]"></p>
        <p class="mt-2"><b id="progress-name-print"></b> Informe del ${new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}. Estos datos no salen de este dispositivo.</p>
        <h3>Resumen</h3>
        <p>Batallas jugadas: <b>${d.games}</b> (ganadas: <b>${d.wins}</b>). Preguntas respondidas: <b>${d.answered}</b>; aciertos: <b>${d.right}</b>${d.answered ? ` (${d.pct(d.right, d.answered)} %)` : ''}.</p>
        <table><thead><tr><th>Nivel</th><th>Mejor tiempo</th><th>Estrellas</th></tr></thead><tbody>
        ${d.levels.map(L => `<tr><td>${L.n}. ${escHtml(L.title)}</td><td>${times(L)}</td><td>${L.stars} de 3</td></tr>`).join('')}
        </tbody></table>
        <p>Campaña «${escHtml(VOYAGE_FRAME.title)}»: ${d.voyage.done ? `completada${d.voyage.done > 1 ? ` ${d.voyage.done} veces` : ''}` : d.voyage.max ? `capítulo ${Math.min(VOYAGE_CHAPTERS.length, d.voyage.max + 1)} de ${VOYAGE_CHAPTERS.length} alcanzado` : 'sin empezar'}. Ideas de época adoptadas: ${d.voyage.ideas.length} de ${VOYAGE_IDEAS.length}. Complementos de armas: ${d.voyage.arms.length} de ${VOYAGE_WEAPONS.length}${d.voyage.arm ? ` (equipado: ${escHtml(VOYAGE_WEAPONS.find(w => w.id === d.voyage.arm).n)})` : ''}.</p>
        <h3>Temas</h3>
        ${d.topics.length ? `<table><thead><tr><th>Tema</th><th>Aciertos</th><th></th></tr></thead><tbody>
        ${d.topics.map(t => `<tr><td>${escHtml(t.t)}</td><td>${t.right} de ${t.total} (${d.pct(t.right, t.total)} %)</td><td>${isWeak(t) ? '<span class="weak">a reforzar</span>' : ''}</td></tr>`).join('')}
        </tbody></table>` : '<p>Todavía no hay respuestas. Usa el botón «Pregunta» durante una batalla.</p>'}
        <h3>Preguntas falladas</h3>
        ${d.missed.length ? d.missed.map(m => `<div class="miss"><b>${escHtml(m.Q.q)}</b>${m.n > 1 ? ` <span class="muted">(${m.n} veces)</span>` : ''}<br>Respuesta correcta: ${escHtml(m.Q.opts[m.Q.ok])}.<br><span class="muted">${escHtml(m.Q.why)}</span></div>`).join('') : '<p>Ninguna por ahora.</p>'}
        <h3>Logros (${d.ach.length} de ${ACHIEVEMENTS.length})</h3>
        <div class="ach">${ACHIEVEMENTS.map(a => `<div>${d.ach.includes(a.id) ? '<b>✓ ' + a.n + '</b>' : '○ ' + a.n}<br><span class="muted">${a.d}</span></div>`).join('')}</div>
        <h3>Reto del día</h3>
        <p>${d.daily.last ? `Último reto completado: ${d.daily.last} en ${fmtClock(d.daily.T)}. Racha: ${d.daily.streak} día${d.daily.streak === 1 ? '' : 's'}.` : 'Aún no has completado ninguno. Está en la portada, bajo los botones de jugar.'}</p>`;
    const input = document.getElementById('progress-name'), shown = document.getElementById('progress-name-print');
    const sync = () => { shown.textContent = input.value.trim() ? input.value.trim() + ' · ' : ''; };
    input.value = d.name; sync();
    input.addEventListener('input', () => { lu4dStore.set(PROGRESS.NAME, input.value.trim().slice(0, 60)); sync(); });
}
/** El mismo informe en texto plano, para pegarlo en un mensaje o en una hoja de cálculo */
function progressText() {
    const d = progressData(), L = [];
    L.push(`Línea de Universo 4D · Informe${d.name ? ' de ' + d.name : ''} · ${new Date().toLocaleDateString('es-MX')}`);
    L.push(`Batallas: ${d.games} (ganadas ${d.wins}). Preguntas: ${d.answered}; aciertos: ${d.right}${d.answered ? ` (${d.pct(d.right, d.answered)} %)` : ''}.`);
    d.levels.forEach(v => L.push(`Nivel ${v.n} (${v.title}): ${v.stars} de 3 estrellas`));
    L.push(`Campaña: ${d.voyage.done ? 'completada' : d.voyage.max ? `capítulo ${Math.min(VOYAGE_CHAPTERS.length, d.voyage.max + 1)} de ${VOYAGE_CHAPTERS.length}` : 'sin empezar'} · ideas adoptadas: ${d.voyage.ideas.length} de ${VOYAGE_IDEAS.length} · armas: ${d.voyage.arms.length} de ${VOYAGE_WEAPONS.length}`);
    if (d.topics.length) { L.push('', 'TEMAS'); d.topics.forEach(t => L.push(`- ${t.t}: ${t.right} de ${t.total}${isWeak(t) ? ' (a reforzar)' : ''}`)); }
    if (d.missed.length) { L.push('', 'PREGUNTAS FALLADAS'); d.missed.forEach(m => L.push(`- ${m.Q.q} → ${m.Q.opts[m.Q.ok]}`)); }
    L.push('', `Logros: ${d.ach.length} de ${ACHIEVEMENTS.length}`);
    return L.join('\n');
}
let progressReturnFocus = null;
function openProgress() {
    progressReturnFocus = document.activeElement;
    renderProgress();
    document.getElementById('modal-progress').classList.remove('hidden');
    document.getElementById('progress-body').scrollTop = 0;
    document.getElementById('btn-close-progress').focus();
}
function closeProgress() {
    document.getElementById('modal-progress').classList.add('hidden');
    if (progressReturnFocus && progressReturnFocus.focus) progressReturnFocus.focus();
}
function initProgress() {
    const modal = document.getElementById('modal-progress');
    document.getElementById('btn-open-progress').addEventListener('click', openProgress);
    document.getElementById('btn-close-progress').addEventListener('click', closeProgress);
    modal.addEventListener('click', e => { if (e.target === modal) closeProgress(); });
    modal.addEventListener('keydown', e => { if (e.key === 'Escape') closeProgress(); });
    document.getElementById('btn-progress-print').addEventListener('click', () => window.print());
    document.getElementById('btn-progress-copy').addEventListener('click', () => copyText(progressText(), 'Informe copiado'));
    document.getElementById('btn-progress-clear').addEventListener('click', () => {
        if (!confirm('¿Borrar las respuestas y partidas del informe? Los mejores tiempos, las estrellas y los logros se conservan.')) return;
        lu4dStore.del(PROGRESS.ANSWERS); lu4dStore.del(PROGRESS.GAMES);
        renderProgress();
    });
    document.getElementById('btn-contrast').addEventListener('click', () => applyContrast(!HC));
    document.getElementById('btn-voyage').addEventListener('click', startVoyage);
    applyContrast();
}
