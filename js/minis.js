// Línea de Universo 4D · js/minis.js
// Motor de minijuegos 2D (abrir, cerrar, bucle, utilidades de dibujo) y los minijuegos del recorrido.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

/**
 * MINIJUEGOS 2D (lienzo propio, independiente del motor 3D)
 * Cada minijuego recibe una "api" para mostrar objetivo, mensajes y botones, y avisa con api.win() al completarse.
 */
let miniState = null;
let pendingMini = null;   // Minijuego en espera (p. ej. hasta elegir camino a los 29 años)
function closeMini() {
    if (!miniState) return;
    cancelAnimationFrame(miniState.raf);
    if (miniState.game.destroy) miniState.game.destroy();   // p. ej. la campaña retira sus atajos de teclado
    sfx.stopMusic();   // la música de la batalla termina al salir
    document.getElementById('mini').classList.add('hidden');
    miniState = null;
}
/** Completa el minijuego actual sin jugarlo (botón "Saltar" y pruebas automáticas) */
function miniFinish() { if (miniState) miniState.api.win('', true); }

function openMini(kind, onDone) {
    closeMini();
    const def = MINIS[kind];
    const $ = id => document.getElementById(id);
    const root = $('mini'), cv = $('mini-canvas'), ctx = cv.getContext('2d');
    $('mini-kicker').textContent = def.kicker;
    $('mini-title').textContent = def.title;
    $('mini-goal').textContent = '';
    $('mini-msg').textContent = '';
    $('mini-btns').innerHTML = '';
    $('mini-skip').removeAttribute('aria-label');   // la campaña le pone uno propio mientras muestra el enlace abreviado
    root.classList.remove('hidden');
    root.dataset.layout = def.layout || '';   // disposición propia del minijuego (la campaña reduce la cabecera para dar alto al lienzo)
    // Altura reservada para los botones (modo batalla): se aplica antes de medir el lienzo
    $('mini-btns').style.minHeight = def.footMin ? def.footMin + 'px' : '';
    cv.style.width = cv.style.height = '';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = cv.getBoundingClientRect();
    const W = Math.max(200, rect.width), H = Math.max(200, rect.height);
    cv.width = W * dpr; cv.height = H * dpr;
    // Lienzo de tamaño fijo: si el pie crece (p. ej. con una pregunta), se recorta en vez de deformarse
    if (def.fixedCanvas) { cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
    let finished = false;
    const done = () => { closeMini(); onDone(); };
    const api = {
        W, H,
        goal: t => { $('mini-goal').textContent = t; },
        msg: (t, bad) => { const el = $('mini-msg'); el.textContent = t; el.style.color = bad ? '#ff9d85' : '#eef1f6'; },
        buttons: list => {
            const box = $('mini-btns'); box.innerHTML = '';
            // Devuelve los botones creados: el modo batalla los actualiza (costo, espera, bloqueo)
            return list.map(b => {
                const e = document.createElement('button');
                e.className = 'mini-btn' + (b.primary ? ' primary' : '');
                e.textContent = b.label; e.onclick = b.fn; box.appendChild(e);
                return e;
            });
        },
        // Cambia a otro minijuego conservando el mismo regreso (niveles del modo batalla)
        switchTo: k => openMini(k, onDone),
        close: done,
        win: (text, skipped) => {
            if (finished) return;
            finished = true;
            if (skipped) { done(); return; }
            api.msg(text);
            api.buttons([{ label: 'Continuar', primary: true, fn: done }]);
            sfx.playChord([523.25, 659.25, 783.99]);
        }
    };
    const game = def.create(api);
    $('mini-skip').textContent = def.skipLabel || 'Saltar este minijuego';
    $('mini-skip').onclick = () => api.win('', true);
    const pt = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    // El último argumento es el identificador del puntero: la campaña lo usa para distinguir un dedo de otro
    cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ } const p = pt(e); if (game.down) game.down(p.x, p.y, e.pointerId); };
    cv.onpointermove = e => { const p = pt(e); if (game.move) game.move(p.x, p.y, e.buttons > 0 || e.pointerType === 'touch', e.pointerId); };
    cv.onpointerup = e => { const p = pt(e); if (game.up) game.up(p.x, p.y, e.pointerId); };
    cv.onpointercancel = e => { if (game.cancel) game.cancel(e.pointerId); };   // el sistema interrumpe el gesto (p. ej. una llamada)
    let last = performance.now();
    const loop = now => {
        if (!miniState) return;
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        if (game.update) game.update(dt);
        game.draw(ctx);
        miniState.raf = requestAnimationFrame(loop);
    };
    miniState = { api, game, raf: 0 };
    miniState.raf = requestAnimationFrame(loop);
}

/** Utilidades de dibujo */
function mDot(ctx, x, y, r, color, alpha = 1) {
    const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha * 0.45; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 7); ctx.fill();
    ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
}
function mText(ctx, t, x, y, size, color, align = 'center', weight = 600) {
    ctx.font = `${weight} ${size}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
    ctx.fillText(t, x, y);
}

/** Rótulos secundarios en mono, como en el resto de la interfaz */
function mMono(ctx, t, x, y, size, color, align = 'center', weight = 400) {
    if (HC) { size = Math.max(11, size + 1); weight = Math.max(600, weight); if (color === '#94a3b8' || color === '#cbd5e1') color = '#ffffff'; }   // contraste alto: rótulos más grandes y claros
    ctx.font = `${weight} ${size}px "IBM Plex Mono", ui-monospace, monospace`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
    ctx.fillText(t, x, y);
}
/** Traza un rectángulo de esquinas redondeadas (con alternativa para navegadores sin roundRect) */
function mRound(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

const MINIS = {
    /* ---------- 1. FÁBRICA DE ESTRELLAS: fusión nuclear paso a paso ---------- */
    fusion: {
        kicker: 'Minijuego · así trabaja una estrella',
        title: 'Fábrica de estrellas',
        create(api) {
            const E = { H: { c: '#8fd8ff', r: 17 }, He: { c: '#ffd166', r: 20 }, Be: { c: '#ff9d85', r: 22 }, C: { c: '#eef1f6', r: 23 }, O: { c: '#5cc8ff', r: 25 }, Si: { c: '#b8c0d0', r: 27 }, Fe: { c: '#ff5a3c', r: 31 } };
            // Cadena simplificada de la fusión estelar. El berilio es inestable de verdad: por eso el carbono necesita tres helios casi a la vez.
            const RULES = { 'H+H': 'He', 'He+He': 'Be', 'Be+He': 'C', 'C+He': 'O', 'O+O': 'Si', 'Si+Si': 'Fe' };
            const ORDER = ['H', 'He', 'C', 'O', 'Si', 'Fe'];
            const GOALS = [
                'Arrastra un hidrógeno (H) sobre otro para fusionarlos.',
                'Junta dos helios (He) y, rápido, agrega un tercero: el berilio (Be) se deshace en segundos.',
                'Arrastra un helio (He) sobre el carbono (C).',
                'Junta dos oxígenos (O).',
                'Junta dos silicios (Si) para fabricar hierro.',
                'Hierro: fin del camino.'
            ];
            const NEED = [{ H: 4 }, { He: 3 }, { He: 1, C: 1 }, { O: 2 }, { Si: 2 }];
            const TOP = 58;
            let phase = 0, parts = [], rings = [], sparks = [], drag = null, t = 0, boomT = -1;
            const count = el => parts.filter(p => p.el === el).length;
            const spawn = (el, x, y) => {
                const r = E[el].r;
                const p = { el, x: x != null ? x : r + 8 + Math.random() * (api.W - 2 * r - 16), y: y != null ? y : TOP + r + 8 + Math.random() * (api.H - TOP - 2 * r - 16),
                    vx: (Math.random() - 0.5) * 26, vy: (Math.random() - 0.5) * 26, life: el === 'Be' ? 5 : 0 };
                parts.push(p); return p;
            };
            const supply = () => {
                if (phase >= 5) return;
                const need = Object.assign({}, NEED[phase]);
                if (phase === 1 && count('Be')) need.He = 1;
                for (const el in need) while (count(el) < need[el]) spawn(el);
            };
            const fuse = (a, b) => {
                const out = RULES[[a.el, b.el].sort().join('+')];
                if (!out) return false;
                parts = parts.filter(p => p !== a && p !== b);
                const n = spawn(out, b.x, b.y); n.vx = n.vy = 0;
                rings.push({ x: b.x, y: b.y, r: 10, c: E[out].c });
                sfx.playTone(300 + ORDER.indexOf(out) * 90 + (out === 'Be' ? 200 : 0), 0.25, 'triangle', 0.13);
                const idx = ORDER.indexOf(out);
                if (idx > phase) { phase = idx; api.goal(GOALS[phase]); }
                if (out === 'Be') api.msg('¡Berilio! Agrega otro helio antes de que se deshaga.');
                else if (out === 'Fe') { api.msg('¡Hierro! Fusionarlo ya no da energía…'); boomT = 0; }
                else api.msg(`+ energía. Fabricaste ${{ He: 'helio', C: 'carbono', O: 'oxígeno', Si: 'silicio' }[out]}.`);
                return true;
            };
            api.goal(GOALS[0]);
            supply();
            return {
                get parts() { return parts; }, get phase() { return phase; },
                down(x, y) {
                    let best = null, bd = 1e9;
                    parts.forEach(p => { const d = Math.hypot(p.x - x, p.y - y); if (d < E[p.el].r + 14 && d < bd) { bd = d; best = p; } });
                    if (best && phase < 5) drag = best;
                },
                move(x, y) { if (drag) { drag.x = x; drag.y = Math.max(TOP + 10, y); drag.vx = drag.vy = 0; } },
                up() {
                    if (!drag) return;
                    const a = drag; drag = null;
                    const b = parts.find(p => p !== a && Math.hypot(p.x - a.x, p.y - a.y) < E[p.el].r + E[a.el].r + 4);
                    if (b && !fuse(a, b)) api.msg('Esos dos no se fusionan en este paso. Lee la pista de arriba.', true);
                },
                update(dt) {
                    t += dt;
                    parts.forEach(p => {
                        if (p === drag) return;
                        const r = E[p.el].r;
                        p.x += p.vx * dt; p.y += p.vy * dt;
                        if (p.x < r || p.x > api.W - r) { p.vx *= -1; p.x = Math.max(r, Math.min(api.W - r, p.x)); }
                        if (p.y < TOP + r || p.y > api.H - r) { p.vy *= -1; p.y = Math.max(TOP + r, Math.min(api.H - r, p.y)); }
                    });
                    parts.slice().forEach(p => {
                        if (p.el !== 'Be') return;
                        p.life -= dt;
                        if (p.life <= 0) {
                            parts = parts.filter(q => q !== p); if (drag === p) drag = null;
                            spawn('He', p.x - 16, p.y); spawn('He', p.x + 16, p.y);
                            api.msg('El berilio se deshizo. Otra vez: necesitas tres helios seguidos.', true);
                        }
                    });
                    supply();
                    rings = rings.filter(r => (r.r += 160 * dt) < 90);
                    if (boomT >= 0) {
                        boomT += dt;
                        if (boomT > 1.3 && !sparks.length) {
                            const fe = parts.find(p => p.el === 'Fe') || { x: api.W / 2, y: api.H / 2 };
                            const cols = Object.values(E).map(e => e.c);
                            for (let i = 0; i < 150; i++) { const a = Math.random() * 7, v = 60 + Math.random() * 320; sparks.push({ x: fe.x, y: fe.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: cols[i % cols.length] }); }
                            parts = [];
                            sfx.playChord([196, 261.63, 392], 1.0);
                        }
                        sparks.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; });
                        if (boomT > 3.4) api.win('El hierro no da energía al fusionarse: la estrella se apaga, colapsa y estalla como supernova. Esa explosión repartió los átomos que hoy forman tu cuerpo.');
                    }
                },
                draw(ctx) {
                    // Cadena de elementos conseguidos
                    const step = Math.min(58, (api.W - 30) / ORDER.length);
                    const x0 = api.W / 2 - step * (ORDER.length - 1) / 2;
                    ORDER.forEach((el, i) => {
                        const x = x0 + i * step, on = i <= phase;
                        if (i) mText(ctx, '→', x - step / 2, 28, 12, on ? '#94a3b8' : '#334155');
                        ctx.globalAlpha = on ? 1 : 0.28;
                        ctx.fillStyle = E[el].c; ctx.beginPath(); ctx.arc(x, 28, 13, 0, 7); ctx.fill();
                        mText(ctx, el, x, 29, 11, '#05060c', 'center', 800);
                        ctx.globalAlpha = 1;
                    });
                    rings.forEach(r => { ctx.strokeStyle = r.c; ctx.globalAlpha = 1 - r.r / 90; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; });
                    parts.forEach(p => {
                        const e = E[p.el], shake = p.el === 'Be' ? Math.sin(t * 40) * 1.5 : 0;
                        mDot(ctx, p.x + shake, p.y, e.r, e.c);
                        mText(ctx, p.el, p.x + shake, p.y + 1, e.r * 0.8, '#05060c', 'center', 800);
                        if (p.el === 'Be') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, e.r + 5, -Math.PI / 2, -Math.PI / 2 + (p.life / 5) * Math.PI * 2); ctx.stroke(); }
                    });
                    if (boomT > 0 && boomT < 1.3) { const fe = parts.find(p => p.el === 'Fe'); if (fe) mDot(ctx, fe.x, fe.y, 31 + boomT * 30, '#ffffff', 0.5); }
                    sparks.forEach(s => mDot(ctx, s.x, s.y, 3, s.c, Math.max(0, 1 - (boomT - 1.3) / 2.1)));
                }
            };
        }
    },

    /* ---------- 2. HONDA GRAVITACIONAL: gravedad de Newton + reloj relativista ---------- */
    sling: {
        kicker: 'Minijuego · gravedad y tiempo',
        title: 'Honda gravitacional',
        create(api) {
            const s = Math.min(api.W, api.H) / 400;
            const GM = 2600 * s * s * s, RS = 15 * s, C = 14 * s, VMAX = 6.5 * s, GR = 30 * s;
            const bh = { x: api.W / 2, y: api.H * 0.47 }, start = { x: api.W / 2, y: api.H * 0.86 }, goal = { x: api.W / 2, y: api.H * 0.11 };
            const stars = Array.from({ length: 70 }, () => ({ x: Math.random() * api.W, y: Math.random() * api.H, a: 0.2 + Math.random() * 0.6 }));
            let mode = 'aim', ship = null, aim = null, trail = [], far = 0, mine = 0, frames = 0, fails = 0, cool = 0, acc = 0, lastR = 0;
            const half = o => { const dx = o.x - bh.x, dy = o.y - bh.y, r = Math.hypot(dx, dy), a = -GM / (r * r * r); o.vx += a * dx * 0.5; o.vy += a * dy * 0.5; o.x += o.vx * 0.5; o.y += o.vy * 0.5; return r; };
            const outcome = (o, r, f) => r < RS * 1.05 ? 'horizon' : Math.hypot(o.x - goal.x, o.y - goal.y) < GR ? 'win'
                : (o.x < -60 || o.x > api.W + 60 || o.y < -60 || o.y > api.H + 60) ? 'out' : f > 700 ? 'orbit' : null;
            const sim = (vx, vy, maxF, cb) => {
                const o = { x: start.x, y: start.y, vx, vy };
                for (let f = 0; f < maxF; f++) { half(o); const r = half(o); if (cb) cb(o, f); const res = outcome(o, r, f); if (res) return res; }
                return null;
            };
            const velFrom = (x, y) => { let vx = (x - start.x) * 0.045, vy = (y - start.y) * 0.045; const v = Math.hypot(vx, vy); if (v > VMAX) { vx *= VMAX / v; vy *= VMAX / v; } return { vx, vy }; };
            const reset = () => { mode = 'aim'; ship = null; aim = null; trail = []; far = 0; mine = 0; frames = 0; };
            api.goal('Arrastra desde tu nave para apuntar y suelta para lanzar. Llega a la META rodeando el agujero negro.');
            api.msg('La línea punteada muestra el inicio de tu ruta.');
            return {
                start, velFrom, trySim: (vx, vy) => sim(vx, vy, 720), get mode() { return mode; },
                down(x, y) { if (mode === 'aim') aim = { x, y }; },
                move(x, y, pressed) { if (mode === 'aim' && aim && pressed) aim = { x, y }; },
                up(x, y) {
                    if (mode !== 'aim' || !aim) return;
                    const v = velFrom(aim.x, aim.y);
                    if (Math.hypot(v.vx, v.vy) < 1.2 * s) { aim = null; api.msg('Arrastra más lejos para darle impulso.', true); return; }
                    ship = { x: start.x, y: start.y, vx: v.vx, vy: v.vy }; mode = 'fly'; aim = null;
                    api.msg('En vuelo… mira cómo tu reloj se atrasa cerca del agujero negro.');
                    sfx.playTone(520, 0.2, 'sine', 0.12);
                },
                update(dt) {
                    if (mode === 'wait') { cool -= dt; if (cool <= 0) reset(); return; }
                    if (mode !== 'fly') return;
                    acc += dt * 60;
                    while (acc >= 1 && mode === 'fly') {
                        acc -= 1; frames++;
                        half(ship); const r = half(ship); lastR = r;
                        const v = Math.hypot(ship.vx, ship.vy);
                        const rate = Math.sqrt(Math.max(0, 1 - RS / r)) * Math.sqrt(Math.max(0, 1 - (v / C) * (v / C)));
                        far += 1 / 40; mine += rate / 40;
                        if (frames % 2 === 0) trail.push({ x: ship.x, y: ship.y });
                        const res = outcome(ship, r, frames);
                        if (res === 'win') {
                            mode = 'done';
                            api.win(`¡Llegaste! El reloj lejano marcó ${far.toFixed(1)} años y el tuyo ${mine.toFixed(1)}. Envejeciste ${(far - mine).toFixed(1)} años menos por ir rápido y pasar cerca del agujero negro.`);
                        } else if (res) {
                            fails++; mode = 'wait'; cool = 1.4;
                            const why = { horizon: 'Cruzaste el horizonte: de ahí no sale ni la luz.', out: 'Te fuiste de largo.', orbit: 'Te quedaste dando vueltas.' }[res];
                            api.msg(why + (fails >= 2 ? ' Pista: apunta hacia un lado del agujero negro, no directo a él.' : ' Intenta otra vez.'), true);
                            sfx.playTone(160, 0.3, 'sawtooth', 0.1);
                        }
                    }
                },
                draw(ctx) {
                    stars.forEach(st => { ctx.globalAlpha = st.a; ctx.fillStyle = '#c9ecff'; ctx.fillRect(st.x, st.y, 1.5, 1.5); }); ctx.globalAlpha = 1;
                    // Meta
                    ctx.setLineDash([6, 5]); ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(goal.x, goal.y, GR, 0, 7); ctx.stroke(); ctx.setLineDash([]);
                    mText(ctx, 'META', goal.x, goal.y, 12, '#6ee7b7', 'center', 800);
                    // Agujero negro con disco
                    const g = ctx.createRadialGradient(bh.x, bh.y, RS, bh.x, bh.y, RS * 4.2);
                    g.addColorStop(0, 'rgba(255,209,102,.95)'); g.addColorStop(0.35, 'rgba(255,90,60,.55)'); g.addColorStop(1, 'rgba(255,90,60,0)');
                    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bh.x, bh.y, RS * 4.2, 0, 7); ctx.fill();
                    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(bh.x, bh.y, RS, 0, 7); ctx.fill();
                    // Vista previa de la ruta
                    if (mode === 'aim' && aim) {
                        const v = velFrom(aim.x, aim.y);
                        sim(v.vx, v.vy, 110, (o, f) => { if (f % 6 === 0) { ctx.globalAlpha = 1 - f / 120; ctx.fillStyle = '#eef1f6'; ctx.beginPath(); ctx.arc(o.x, o.y, 2.2, 0, 7); ctx.fill(); } });
                        ctx.globalAlpha = 1; ctx.strokeStyle = '#5cc8ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(aim.x, aim.y); ctx.stroke();
                    }
                    if (trail.length > 1) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.beginPath(); trail.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); }
                    const sp = ship || start;
                    mDot(ctx, sp.x, sp.y, 7, '#ffffff');
                    if (mode === 'aim' && !aim) mText(ctx, 'tu nave: arrastra desde aquí', start.x, start.y + 24, 12, '#8fd8ff');
                    // Relojes
                    mMono(ctx, `Reloj lejano  ${far.toFixed(1)} años`, 16, api.H - 34, 12.5, '#8fd8ff', 'left', 600);
                    mMono(ctx, `Tu reloj      ${mine.toFixed(1)} años`, 16, api.H - 14, 12.5, '#ffd166', 'left', 600);
                }
            };
        }
    },

    /* ---------- 3. LA NAVE DE TESEO (filosofía) ---------- */
    theseus: {
        kicker: 'Nivel 4 · filosofía, no física',
        title: 'La nave de Teseo',
        create(api) {
            const sc = Math.min(api.W / 250, api.H / 330), cx = api.W / 2, cy = api.H / 2 - 10 * sc;
            const raw = [[0, -98]];
            for (let i = 0; i < 8; i++) raw.push([Math.cos(i * Math.PI / 4) * 20, -98 + Math.sin(i * Math.PI / 4) * 20]);
            [-20, 0, 20].forEach(x => [-58, -33, -8, 17].forEach(y => raw.push([x, y])));
            [[45, -52], [62, -28], [72, -2]].forEach(([x, y]) => { raw.push([x, y]); raw.push([-x, y]); });
            [[14, 46], [17, 76], [20, 106]].forEach(([x, y]) => { raw.push([x, y]); raw.push([-x, y]); });
            const atoms = raw.map(([x, y]) => ({ x: cx + x * sc, y: cy + y * sc, orig: true, t: 1 }));
            let fly = [], asked = false, tt = 0;
            const left = () => atoms.filter(a => a.orig).length;
            const swap = (x, y) => {
                atoms.forEach(a => {
                    if (!a.orig || Math.hypot(a.x - x, a.y - y) > 20 * sc) return;
                    a.orig = false; a.t = 0;
                    const ang = Math.random() * 7; fly.push({ x: a.x, y: a.y, vx: Math.cos(ang) * 120, vy: Math.sin(ang) * 120, life: 1 });
                    sfx.playTone(500 + Math.random() * 300, 0.08, 'sine', 0.06);
                });
                api.goal(`Pasa el dedo sobre tu cuerpo para renovar tus átomos. Átomos originales: ${Math.round(left() / atoms.length * 100)}%`);
                if (left() === 0 && !asked) {
                    asked = true;
                    api.msg('Ya no queda ni un átomo original. ¿Sigues siendo tú?');
                    const answer = label => () => api.win(`Elegiste «${label}». No hay respuesta correcta: es la paradoja de la nave de Teseo, que se discute desde hace más de 2 000 años. Tu cuerpo sí renueva la mayoría de sus átomos a lo largo de la vida; lo que continúa es la forma, y con ella tus recuerdos.`);
                    api.buttons([{ label: 'Sí, sigo siendo yo', fn: answer('Sí, sigo siendo yo') }, { label: 'No, soy alguien nuevo', fn: answer('No, soy alguien nuevo') }, { label: 'No estoy seguro', fn: answer('No estoy seguro') }]);
                }
            };
            api.goal('Pasa el dedo sobre tu cuerpo para renovar tus átomos. Átomos originales: 100%');
            api.msg('Dorado = átomo original. Azul = átomo nuevo.');
            return {
                get atoms() { return atoms; },
                down(x, y) { swap(x, y); }, move(x, y, pressed) { if (pressed) swap(x, y); },
                update(dt) { tt += dt; atoms.forEach(a => { a.t = Math.min(1, a.t + dt * 3); }); fly = fly.filter(f => { f.x += f.vx * dt; f.y += f.vy * dt; return (f.life -= dt) > 0; }); },
                draw(ctx) {
                    fly.forEach(f => mDot(ctx, f.x, f.y, 5 * sc, '#ffd166', f.life));
                    atoms.forEach(a => mDot(ctx, a.x, a.y, (7 + (a.orig ? Math.sin(tt * 3 + a.x) * 0.6 : 0)) * sc * (0.4 + 0.6 * a.t), a.orig ? '#ffd166' : '#5cc8ff'));
                }
            };
        }
    },

    /* ---------- 4. CUERDAS (hipótesis sin confirmar) ---------- */
    strings: {
        kicker: 'Nivel 4 · hipótesis sin comprobar',
        title: 'Cuerdas que vibran',
        create(api) {
            const targets = [2, 4, 3];
            let n = 1, ti = 0, hold = 0, t = 0, flash = 0;
            const setButtons = () => api.buttons([{ label: '− menos ondas', fn: () => { n = Math.max(1, n - 1); sfx.playTone(180 + n * 60, 0.15, 'triangle', 0.1); } }, { label: '+ más ondas', fn: () => { n = Math.min(6, n + 1); sfx.playTone(180 + n * 60, 0.15, 'triangle', 0.1); } }]);
            api.goal('Haz que tu cuerda vibre igual que la del objetivo. Vibración 1 de 3.');
            api.msg('En la teoría, cada forma de vibrar sería una partícula distinta.');
            setButtons();
            const wave = (ctx, y0, k, amp, phase, color, dash) => {
                const x0 = api.W * 0.08, x1 = api.W * 0.92;
                ctx.setLineDash(dash || []); ctx.strokeStyle = color; ctx.lineWidth = dash ? 2 : 3.5; ctx.beginPath();
                for (let i = 0; i <= 120; i++) { const u = i / 120, x = x0 + (x1 - x0) * u, y = y0 + Math.sin(k * Math.PI * u) * amp * phase; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
                ctx.stroke(); ctx.setLineDash([]);
                mDot(ctx, x0, y0, 4, '#eef1f6'); mDot(ctx, x1, y0, 4, '#eef1f6');
            };
            return {
                get n() { return n; }, get ti() { return ti; },
                update(dt) {
                    t += dt; flash = Math.max(0, flash - dt);
                    if (ti >= targets.length) return;
                    hold = n === targets[ti] ? hold + dt : 0;
                    if (hold > 0.9) {
                        ti++; hold = 0; flash = 0.6; sfx.playChord([392, 523.25], 0.3);
                        if (ti >= targets.length) api.win('La teoría de cuerdas propone que todas las partículas son cuerdas diminutas que vibran de formas distintas. Es una idea matemática elegante, pero hasta hoy nadie ha logrado comprobarla con un experimento. Las vibraciones de este juego son solo un ejemplo.');
                        else { api.goal(`Haz que tu cuerda vibre igual que la del objetivo. Vibración ${ti + 1} de 3.`); api.msg('¡Coinciden! Ahora la siguiente.'); }
                    }
                },
                draw(ctx) {
                    const amp = Math.min(46, api.H * 0.11), target = targets[Math.min(ti, targets.length - 1)];
                    mMono(ctx, 'OBJETIVO', api.W * 0.08, api.H * 0.14, 11, '#94a3b8', 'left');
                    wave(ctx, api.H * 0.3, target, amp, 1, '#94a3b8', [7, 6]); wave(ctx, api.H * 0.3, target, amp, -1, '#94a3b8', [7, 6]);
                    mMono(ctx, `TU CUERDA · ${n} ${n === 1 ? 'ONDA' : 'ONDAS'}`, api.W * 0.08, api.H * 0.52, 11, '#ffd166', 'left');
                    wave(ctx, api.H * 0.68, n, amp, Math.cos(t * 7), n === target || flash ? '#34d399' : '#ffd166');
                }
            };
        }
    },

    /* ---------- 5. MULTIVERSO (interpretación) ---------- */
    multiverse: {
        kicker: 'Nivel 4 · interpretación en debate',
        title: 'Muchos mundos',
        create(api) {
            let depth = 0, path = [], grow = 1, endT = -1;
            const pos = (d, i) => ({ x: api.W * 0.05 + (i + 0.5) / Math.pow(2, d) * api.W * 0.9, y: api.H * 0.9 - d * api.H * 0.2 });
            api.goal('Toca la pantalla para medir la partícula. Hazlo 4 veces.');
            api.msg('Antes de medir, la partícula está en dos estados a la vez.');
            return {
                get depth() { return depth; },
                down() {
                    if (depth >= 4) return;
                    path.push(Math.random() < 0.5 ? 0 : 1); depth++; grow = 0;
                    sfx.playTone(330 + depth * 110, 0.2, 'triangle', 0.12);
                    api.msg(`Medición ${depth}: según esta idea, el universo se divide. Ya hay ${Math.pow(2, depth)} ramas y tú solo ves una (la dorada).`);
                    if (depth === 4) endT = 0;
                },
                update(dt) {
                    grow = Math.min(1, grow + dt * 2.5);
                    if (endT >= 0 && (endT += dt) > 1.6) api.win('Interpretación de «muchos mundos»: cada medición cuántica dividiría el universo en ramas, y cada versión de ti vería un resultado distinto. Otra interpretación dice que no hay ramas: el resultado simplemente se decide al medir. Ningún experimento ha podido distinguir entre las dos.');
                },
                draw(ctx) {
                    let mineIdx = 0;
                    const mineAt = [0];
                    path.forEach(b => { mineIdx = mineIdx * 2 + b; mineAt.push(mineIdx); });
                    for (let d = 1; d <= depth; d++) {
                        const g = d === depth ? grow : 1;
                        for (let i = 0; i < Math.pow(2, d); i++) {
                            const a = pos(d - 1, i >> 1), b = pos(d, i), mine = mineAt[d] === i;
                            const x = a.x + (b.x - a.x) * g, y = a.y + (b.y - a.y) * g;
                            ctx.strokeStyle = mine ? '#ffd166' : 'rgba(92,200,255,.45)'; ctx.lineWidth = mine ? 3.5 : 1.5;
                            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(x, y); ctx.stroke();
                            mDot(ctx, x, y, mine ? 6 : 3.5, mine ? '#ffd166' : '#5cc8ff');
                        }
                    }
                    const root = pos(0, 0); mDot(ctx, root.x, root.y, 7, depth ? '#ffd166' : '#eef1f6');
                    mText(ctx, depth ? `${Math.pow(2, depth)} ramas` : 'una partícula, dos estados', api.W / 2, api.H * 0.97, 12, '#94a3b8');
                }
            };
        }
    }
};

/* ---------- 6. NEURONAS: aprender es conectar (regla de Hebb y poda) ---------- */
MINIS.neurons = {
    kicker: 'Minijuego · tu cerebro aprende',
    title: 'Conecta neuronas',
    create(api) {
        const COLS = 3, ROWS = 4, TOP = 30;
        const nodes = [];
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
            nodes.push({ c, r, x: api.W * (0.2 + 0.3 * c) + (Math.random() - 0.5) * 26, y: TOP + (api.H - TOP - 40) * (0.1 + 0.8 * r / (ROWS - 1)) + (Math.random() - 0.5) * 22 });
        }
        const ROUNDS = [{ a: 0, b: 11, t: 'Ves una pelota (A) y la atrapas (B).' }, { a: 2, b: 9, t: 'Oyes tu nombre (A) y volteas (B).' }, { a: 1, b: 10, t: 'Hueles comida (A) y te da hambre (B).' }];
        let links = [], round = 0, drag = null, pulse = null, wait = 0, t = 0;
        const adjacent = (i, j) => i !== j && Math.abs(nodes[i].c - nodes[j].c) <= 1 && Math.abs(nodes[i].r - nodes[j].r) <= 1;
        const linkOf = (i, j) => links.find(l => (l.a === i && l.b === j) || (l.a === j && l.b === i));
        const near = (x, y) => { let best = -1, bd = 34; nodes.forEach((n, i) => { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = i; } }); return best; };
        const path = () => {
            const { a, b } = ROUNDS[round], prev = { [a]: -1 }, q = [a];
            while (q.length) { const u = q.shift(); if (u === b) break; links.forEach(l => { const v = l.a === u ? l.b : l.b === u ? l.a : -1; if (v >= 0 && !(v in prev)) { prev[v] = u; q.push(v); } }); }
            if (!(b in prev)) return null;
            const p = []; for (let u = b; u !== -1; u = prev[u]) p.unshift(u); return p;
        };
        const setGoal = () => api.goal(`${ROUNDS[round].t} Arrastra de una neurona a su vecina para conectarlas. Aprendizaje ${round + 1} de 3.`);
        const tryFire = () => { const p = path(); if (p) { pulse = { p, s: 0 }; api.msg('¡La señal encontró un camino!'); sfx.playTone(660, 0.2, 'sine', 0.12); } };
        setGoal();
        api.msg('A es lo que sientes. B es lo que haces.');
        return {
            get nodes() { return nodes; }, get round() { return round; }, get pair() { return ROUNDS[Math.min(round, 2)]; }, adjacent, get busy() { return !!pulse || wait > 0; },
            down(x, y) { if (pulse || wait > 0) return; const i = near(x, y); if (i >= 0) drag = { from: i, x, y }; },
            move(x, y) { if (drag) { drag.x = x; drag.y = y; } },
            up(x, y) {
                if (!drag) return;
                const from = drag.from, to = near(x, y); drag = null;
                if (to < 0 || to === from) return;
                if (!adjacent(from, to)) { api.msg('Solo puedes conectar neuronas vecinas.', true); return; }
                if (!linkOf(from, to)) { links.push({ a: from, b: to, w: 1 }); sfx.playTone(420, 0.1, 'triangle', 0.09); }
                tryFire();
            },
            update(dt) {
                t += dt;
                if (wait > 0) { wait -= dt; if (wait <= 0 && round < 3) { setGoal(); tryFire(); if (pulse) api.msg('¡Ya sabías hacerlo! Usaste conexiones que ya tenías.'); } return; }
                if (!pulse) return;
                pulse.s += dt * 4;
                if (pulse.s >= pulse.p.length - 1) {
                    // Lo usado se refuerza; lo no usado se debilita y se poda
                    const used = new Set(); for (let i = 0; i < pulse.p.length - 1; i++) used.add(linkOf(pulse.p[i], pulse.p[i + 1]));
                    links.forEach(l => { l.w = used.has(l) ? Math.min(4, l.w + 1.5) : l.w - 0.6; });
                    const before = links.length; links = links.filter(l => l.w > 0.2);
                    pulse = null; round++;
                    if (round >= 3) { api.win('Aprender es conectar neuronas. Las conexiones que usas se vuelven gruesas y rápidas; las que no usas se podan. Por eso practicar funciona.'); return; }
                    api.msg(before > links.length ? 'Las conexiones usadas se reforzaron y las que no usaste se podaron.' : 'Las conexiones que usaste se hicieron más gruesas.');
                    wait = 1.1;
                }
            },
            draw(ctx) {
                links.forEach(l => { const a = nodes[l.a], b = nodes[l.b]; ctx.strokeStyle = l.w > 2 ? '#ffd166' : '#5cc8ff'; ctx.globalAlpha = Math.min(1, 0.35 + l.w * 0.25); ctx.lineWidth = 1.5 + l.w * 2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.globalAlpha = 1; });
                if (drag) { const a = nodes[drag.from]; ctx.setLineDash([5, 5]); ctx.strokeStyle = '#eef1f6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(drag.x, drag.y); ctx.stroke(); ctx.setLineDash([]); }
                const pr = ROUNDS[Math.min(round, 2)];
                nodes.forEach((n, i) => {
                    const isA = i === pr.a, isB = i === pr.b;
                    mDot(ctx, n.x, n.y, isA || isB ? 17 + Math.sin(t * 5) * 1.5 : 12, isA ? '#5cc8ff' : isB ? '#ffd166' : '#64748b');
                    if (isA || isB) mText(ctx, isA ? 'A' : 'B', n.x, n.y + 1, 15, '#05060c', 'center', 800);
                });
                if (pulse) { const i = Math.min(pulse.p.length - 2, Math.floor(pulse.s)), f = pulse.s - i, a = nodes[pulse.p[i]], b = nodes[pulse.p[i + 1]]; mDot(ctx, a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, 9, '#ffffff'); }
            }
        };
    }
};

/* ---------- 7. ORDENA LA HISTORIA de la Tierra y la vida ---------- */
MINIS.order = {
    kicker: 'Minijuego · 4 600 millones de años',
    title: 'Ordena la historia',
    create(api) {
        const ROUNDS = [[0, 4, 8], [1, 2, 3, 5], [6, 7, 9]];
        const CH = Math.min(70, (api.H - 70) / 4 - 10), X = 16, CW = api.W - 32;
        const slotY = i => 38 + i * (CH + 10);
        let r = 0, cards = [], drag = null, revealed = false, moved = false, shake = 0, tries = 0;
        const deal = () => {
            revealed = false; tries = 0;
            let ids = ROUNDS[r].slice();
            do { ids.sort(() => Math.random() - 0.5); } while (ids.every((v, i) => v === ROUNDS[r][i]));
            cards = ids.map((id, i) => ({ id, ev: TL_EARTH[id], y: slotY(i) }));
            api.goal(`Arrastra las tarjetas: lo más antiguo va arriba. Ronda ${r + 1} de 3.`);
            api.msg('Cuando termines, pulsa «Comprobar».');
            api.buttons([{ label: 'Comprobar', primary: true, fn: check }]);
        };
        const check = () => {
            if (cards.every((c, i) => i === 0 || cards[i - 1].id < c.id)) {
                revealed = true; sfx.playChord([523.25, 659.25], 0.3);
                api.msg('¡Correcto! Toca una tarjeta para leer más.');
                api.buttons([{ label: r === 2 ? 'Terminar' : 'Siguiente ronda', primary: true, fn: () => { r++; if (r > 2) { api.buttons([]); api.win('Ordenaste 4 600 millones de años de historia. La vida fue microscópica casi todo ese tiempo, y nuestra especie llegó al final.'); } else deal(); } }]);
            } else {
                // Respuesta visible: las tarjetas fuera de lugar se marcan en rojo y tiemblan; el mensaje cuenta cuántas van bien
                const sorted = cards.slice().sort((a, b) => a.id - b.id);
                let ok = 0;
                cards.forEach((c, i) => { c.bad = c.id !== sorted[i].id; if (!c.bad) ok++; });
                shake = 0.5; tries++;
                api.msg(`Todavía no: ${ok} de ${cards.length} ${ok === 1 ? 'está' : 'están'} en su lugar. Mueve las rojas.` + (tries >= 2 ? ` Pista: lo más antiguo es «${sorted[0].ev.label}».` : ''), true);
                sfx.playTone(180, 0.2, 'sawtooth', 0.09);
            }
        };
        deal();
        return {
            get cards() { return cards.map((c, i) => ({ id: c.id, y: slotY(i) + CH / 2 })); }, get round() { return r; }, get revealed() { return revealed; }, slotCenter: i => slotY(i) + CH / 2, midX: api.W / 2,
            down(x, y) { const i = cards.findIndex((c, k) => y >= slotY(k) && y <= slotY(k) + CH); if (i >= 0) { drag = { c: cards[i], dy: y - slotY(i) }; moved = false; } },
            move(x, y) {
                if (!drag || revealed) return;
                moved = true; drag.c.y = y - drag.dy;
                const from = cards.indexOf(drag.c), to = Math.max(0, Math.min(cards.length - 1, Math.round((drag.c.y - 38) / (CH + 10))));
                if (to !== from) { cards.splice(from, 1); cards.splice(to, 0, drag.c); cards.forEach(c => { c.bad = false; }); sfx.playTone(300, 0.05, 'triangle', 0.05); }
            },
            up() { if (drag && revealed && !moved) api.msg(`${drag.c.ev.when}. ${drag.c.ev.msg}`); drag = null; },
            update(dt) { shake = Math.max(0, shake - dt); cards.forEach((c, i) => { if (!drag || drag.c !== c) c.y += (slotY(i) - c.y) * Math.min(1, dt * 14); }); },
            draw(ctx) {
                mMono(ctx, '↑ MÁS ANTIGUO', api.W / 2, 18, 11, '#94a3b8');
                mMono(ctx, '↓ MÁS RECIENTE', api.W / 2, slotY(cards.length) + 8, 11, '#94a3b8');
                cards.slice().sort((a, b) => (drag && drag.c === a) - (drag && drag.c === b)).forEach(c => {
                    const hot = drag && drag.c === c;
                    const dx = c.bad && shake > 0 ? Math.sin(shake * 60) * 5 : 0;
                    ctx.save(); ctx.translate(dx, 0);
                    // Tarjeta plana de esquinas redondeadas; la que se arrastra se resalta en ámbar
                    ctx.fillStyle = c.bad ? '#2a1414' : hot ? '#131826' : '#0b0e17'; ctx.strokeStyle = revealed ? '#34d399' : c.bad ? '#ff5a3c' : hot ? '#ffd166' : '#1c2233'; ctx.lineWidth = hot || c.bad ? 2 : 1.2;
                    mRound(ctx, X, c.y, CW, CH, 14); ctx.fill(); ctx.stroke();
                    // El color del evento va en un punto, no en una franja lateral
                    ctx.fillStyle = '#' + c.ev.color.toString(16).padStart(6, '0'); ctx.beginPath(); ctx.arc(X + 20, c.y + CH / 2, 5, 0, 7); ctx.fill();
                    mText(ctx, c.ev.label, X + 38, c.y + CH / 2 - (revealed ? 9 : 0), 16, '#eef1f6', 'left', 700);
                    if (revealed) mMono(ctx, c.ev.when, X + 38, c.y + CH / 2 + 12, 11.5, '#6ee7b7', 'left');
                    else mText(ctx, '⋮⋮', X + CW - 20, c.y + CH / 2, 16, '#94a3b8');
                    ctx.restore();
                });
            }
        };
    }
};

/* ---------- 8. MANTÉN EL ORDEN: un ser vivo como sistema abierto ---------- */
MINIS.balance = {
    kicker: 'Minijuego · la vida contra el desorden',
    title: 'Mantén el orden',
    create(api) {
        const T = 25;
        let order, energy, heat, time, cool = 0, tt = 0;
        const dots = Array.from({ length: 25 }, (_, i) => ({ gx: i % 5, gy: (i / 5) | 0, a: Math.random() * 7, s: 0.5 + Math.random() }));
        const reset = () => { order = 70; energy = 50; heat = 20; time = 0; };
        reset();
        api.goal(`Mantén tu orden arriba de cero durante ${T} segundos.`);
        api.msg('Reparar cuesta energía y produce calor. Si el calor sube mucho, te desordenas más rápido.');
        api.buttons([
            { label: 'Comer', fn: () => { energy = Math.min(100, energy + 25); sfx.playTone(392, 0.1, 'triangle', 0.09); } },
            { label: 'Reparar', primary: true, fn: () => { if (energy < 15) { api.msg('Sin energía: primero come.', true); return; } energy -= 15; order = Math.min(100, order + 14); heat = Math.min(100, heat + 18); sfx.playTone(587, 0.1, 'triangle', 0.09); } },
            { label: 'Soltar calor', fn: () => { heat = Math.max(0, heat - 30); sfx.playTone(262, 0.1, 'sine', 0.09); } }
        ]);
        return {
            get state() { return { order, energy, heat, time }; },
            update(dt) {
                tt += dt;
                if (cool > 0) { cool -= dt; if (cool <= 0) { reset(); api.msg('Otra vez: come, repara y suelta calor a tiempo.'); } return; }
                if (time >= T) return;
                time += dt; heat = Math.min(100, heat + 1.5 * dt);
                order -= (4 + (heat > 70 ? 6 : 0)) * dt;
                if (order <= 0) { order = 0; cool = 1.8; api.msg('El desorden ganó esta vez.', true); sfx.playTone(150, 0.4, 'sawtooth', 0.1); }
                else if (time >= T) api.win('Un ser vivo no rompe las leyes de la física: gasta energía para mantenerse ordenado y expulsa el desorden como calor. Por eso necesitas comer, y por eso tu cuerpo está tibio.');
            },
            draw(ctx) {
                // Tiempo
                ctx.fillStyle = '#1c2233'; mRound(ctx, 16, 14, api.W - 32, 4, 2); ctx.fill();
                ctx.fillStyle = '#eef1f6'; mRound(ctx, 16, 14, (api.W - 32) * Math.min(1, time / T), 4, 2); ctx.fill();
                mMono(ctx, `${Math.max(0, T - time).toFixed(0)} s`, api.W - 16, 32, 11.5, '#94a3b8', 'right');
                // Tu cuerpo: una retícula ordenada que se desacomoda cuando baja el orden
                const cx = api.W / 2, cy = api.H * 0.3, sp = Math.min(26, api.W / 12), mess = (100 - order) / 100;
                dots.forEach(d => {
                    const jx = Math.cos(d.a + tt * d.s) * mess * 44, jy = Math.sin(d.a * 1.7 + tt * d.s) * mess * 44;
                    mDot(ctx, cx + (d.gx - 2) * sp + jx, cy + (d.gy - 2) * sp + jy, 6, heat > 70 ? '#ff7a5c' : '#5cc8ff');
                });
                // Barras
                const bars = [['Orden', order, '#5cc8ff'], ['Energía', energy, '#ffd166'], ['Calor', heat, '#ff5a3c']];
                const bw = Math.min(70, (api.W - 80) / 3), bh = api.H * 0.3, by = api.H * 0.93 - 20;
                bars.forEach(([name, v, col], i) => {
                    const x = api.W / 2 + (i - 1) * (bw + 20) - bw / 2;
                    ctx.fillStyle = '#131826'; mRound(ctx, x, by - bh, bw, bh, 8); ctx.fill();
                    // El relleno se recorta a la pista para conservar las esquinas redondeadas
                    ctx.save(); mRound(ctx, x, by - bh, bw, bh, 8); ctx.clip();
                    ctx.fillStyle = col; ctx.fillRect(x, by - bh * v / 100, bw, bh * v / 100); ctx.restore();
                    if (name === 'Calor') { ctx.strokeStyle = '#eef1f6'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x - 4, by - bh * 0.7); ctx.lineTo(x + bw + 4, by - bh * 0.7); ctx.stroke(); ctx.setLineDash([]); mMono(ctx, 'PELIGRO', x + bw / 2, by - bh * 0.7 - 9, 9.5, '#eef1f6'); }
                    mText(ctx, name, x + bw / 2, by + 14, 13, '#eef1f6');
                });
            }
        };
    }
};

/* ---------- 9. MEMORAMA de recuerdos ---------- */
MINIS.memory = {
    kicker: 'Minijuego · tu pasado sigue ahí',
    title: 'Memorama de recuerdos',
    create(api) {
        const WORDS = ['Primer paso', 'Bicicleta', 'Mejor amigo', 'Graduación', 'Primer amor', 'Un viaje'];
        const COLS = 3, ROWS = 4, G = 10, CW = (api.W - 32 - G * (COLS - 1)) / COLS, CH = Math.min(110, (api.H - 24 - G * (ROWS - 1)) / ROWS);
        const y0 = (api.H - (CH * ROWS + G * (ROWS - 1))) / 2;
        const deck = WORDS.concat(WORDS).sort(() => Math.random() - 0.5).map((w, i) => ({ w, i, x: 16 + (i % COLS) * (CW + G), y: y0 + ((i / COLS) | 0) * (CH + G), open: false, done: false }));
        let first = null, lock = 0, back = null, found = 0;
        api.goal('Encuentra las 6 parejas de recuerdos. Toca dos tarjetas para voltearlas.');
        api.msg('Parejas: 0 de 6');
        return {
            get deck() { return deck.map(c => ({ w: c.w, x: c.x + CW / 2, y: c.y + CH / 2, done: c.done })); }, get busy() { return lock > 0; },
            down(x, y) {
                if (lock > 0) return;
                const c = deck.find(k => !k.open && !k.done && x >= k.x && x <= k.x + CW && y >= k.y && y <= k.y + CH);
                if (!c) return;
                c.open = true; sfx.playTone(440, 0.08, 'triangle', 0.08);
                if (!first) { first = c; return; }
                if (first.w === c.w) {
                    first.done = c.done = true; first = null; found++;
                    api.msg(`Parejas: ${found} de 6`); sfx.playChord([523.25, 659.25], 0.25);
                    if (found === 6) api.win('Recordar es volver a tu pasado sin moverte. En relatividad, dos personas que se mueven distinto no coinciden en qué pasa «ahora»; por eso algunos piensan que tu pasado sigue existiendo, igual que el presente. Es una idea en debate, no un hecho.');
                } else { back = [first, c]; first = null; lock = 0.8; }
            },
            update(dt) { if (lock > 0 && (lock -= dt) <= 0 && back) { back.forEach(c => { c.open = false; }); back = null; } },
            draw(ctx) {
                deck.forEach(c => {
                    const up = c.open || c.done;
                    ctx.fillStyle = c.done ? 'rgba(52,211,153,.16)' : up ? '#131826' : '#0b0e17';
                    ctx.strokeStyle = c.done ? '#34d399' : up ? '#ffd166' : '#1c2233'; ctx.lineWidth = 1.5;
                    mRound(ctx, c.x, c.y, CW, CH, 12); ctx.fill(); ctx.stroke();
                    if (!up) { mMono(ctx, '?', c.x + CW / 2, c.y + CH / 2, 22, '#94a3b8', 'center', 600); return; }
                    const parts = c.w.split(' ');
                    if (parts.length === 1) mText(ctx, c.w, c.x + CW / 2, c.y + CH / 2, 14, '#eef1f6', 'center', 700);
                    else { mText(ctx, parts[0], c.x + CW / 2, c.y + CH / 2 - 9, 14, '#eef1f6', 'center', 700); mText(ctx, parts.slice(1).join(' '), c.x + CW / 2, c.y + CH / 2 + 9, 14, '#eef1f6', 'center', 700); }
                });
            }
        };
    }
};
