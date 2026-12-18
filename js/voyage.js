// Línea de Universo 4D · js/voyage.js
// Campaña «Del primer vuelo a las estrellas»: juego vertical en el que se pilota una nave y se dispara a voluntad.
// Entre capítulo y capítulo, una narración y una pregunta. Los datos (capítulos, obstáculos, mejoras) están en js/voyage-data.js.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

const VOYAGE_KEY = 'lu4d_voyage';
/**
 * Avance guardado de la campaña (solo en este dispositivo).
 * ch: capítulo por jugar (0 a 7) · max: capítulo más avanzado al que se ha llegado · up: grado de cada mejora
 * energy: energía sin gastar · pulse: pulsos disponibles · done: veces que se ha completado
 */
function voyageLoad() {
    const s = lu4dStore.get(VOYAGE_KEY, null) || {}, N = VOYAGE_CHAPTERS.length;
    const int = (v, lo, hi, d) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, Math.floor(+v))) : d);
    const up = {};
    VOYAGE_UPGRADES.forEach(u => { up[u.id] = int(s.up && s.up[u.id], 0, u.cost.length, 0); });
    return { ch: int(s.ch, 0, N - 1, 0), max: int(s.max, 0, N, 0), up, energy: int(s.energy, 0, 9999, 0), pulse: int(s.pulse, 0, 3, 1), done: int(s.done, 0, 9999, 0) };
}
/** Abre la campaña; al salir vuelve a la portada con el avance actualizado */
function startVoyage() {
    sfx.init();
    VOYAGE_ART.load();   // sprites de la campaña: mientras llegan (o si faltan) se ve el dibujo por código
    openMini('voyage', () => { renderLevelList(); const b = document.getElementById('btn-voyage'); if (b) b.focus(); });
}

/** Figuras de las naves (vistas desde arriba, con la proa hacia arriba). r: tamaño en píxeles · t: reloj de animación */
const VOYAGE_SHIPS = (() => {
    const box = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x - w / 2, y - h / 2, w, h); };
    const oval = (ctx, x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 7); ctx.fill(); };
    const poly = (ctx, pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.closePath(); ctx.fill(); };
    const line = (ctx, pts, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.stroke(); };
    /** Llama del motor: parpadea para dar sensación de empuje */
    const flame = (ctx, y, w, len, t, c = '#ffd166') => { const k = 0.75 + 0.25 * Math.sin(t * 38); poly(ctx, [[-w, y], [w, y], [0, y + len * k]], c); poly(ctx, [[-w * 0.5, y], [w * 0.5, y], [0, y + len * k * 0.6]], '#ffffff'); };
    return {
        flame,   // a la vista del motor: las naves con sprite conservan esta llama animada
        // 1903: biplano de madera y tela, con el timón de profundidad delante y dos hélices detrás
        flyer(ctx, r, t) {
            box(ctx, 0, 0.3 * r, 2.7 * r, 0.42 * r, '#b9a57e');
            box(ctx, 0, 0, 2.7 * r, 0.42 * r, '#f1e3c4');
            [-1, -0.5, 0.5, 1].forEach(k => line(ctx, [[k * r, -0.16 * r], [k * r, 0.46 * r]], '#6b5a3c', Math.max(1, r * 0.05)));
            line(ctx, [[-0.22 * r, -1.15 * r], [-0.22 * r, 1.2 * r]], '#6b5a3c', Math.max(1, r * 0.07));
            line(ctx, [[0.22 * r, -1.15 * r], [0.22 * r, 1.2 * r]], '#6b5a3c', Math.max(1, r * 0.07));
            box(ctx, 0, -1.15 * r, 1.05 * r, 0.2 * r, '#f1e3c4');
            box(ctx, 0, 1.2 * r, 0.6 * r, 0.16 * r, '#f1e3c4');
            const a = Math.abs(Math.sin(t * 30));
            [-0.55, 0.55].forEach(k => oval(ctx, k * r, 0.62 * r, 0.34 * r * (0.3 + 0.7 * a), 0.05 * r, '#3b3220'));
        },
        // 1947: avión cohete naranja, con forma de bala y alas rectas
        x1(ctx, r, t) {
            flame(ctx, 1.15 * r, 0.2 * r, 0.9 * r, t);
            box(ctx, 0, 0.12 * r, 2.2 * r, 0.34 * r, '#e06a1c');
            box(ctx, 0, 1.0 * r, 0.95 * r, 0.2 * r, '#e06a1c');
            oval(ctx, 0, 0, 0.34 * r, 1.25 * r, '#ff8a3c');
            poly(ctx, [[-0.2 * r, -1.0 * r], [0.2 * r, -1.0 * r], [0, -1.5 * r]], '#ff8a3c');
            oval(ctx, 0, -0.55 * r, 0.14 * r, 0.26 * r, '#1c2233');
        },
        // 1961: cápsula esférica con su módulo de servicio y antenas
        capsule(ctx, r, t) {
            flame(ctx, 1.1 * r, 0.22 * r, 0.6 * r, t, '#8fd8ff');
            poly(ctx, [[-0.55 * r, 0.25 * r], [0.55 * r, 0.25 * r], [0.38 * r, 1.1 * r], [-0.38 * r, 1.1 * r]], '#8b98b5');
            line(ctx, [[-0.5 * r, -0.4 * r], [-1.2 * r, -1.1 * r]], '#cbd5e1', Math.max(1, r * 0.05));
            line(ctx, [[0.5 * r, -0.4 * r], [1.2 * r, -1.1 * r]], '#cbd5e1', Math.max(1, r * 0.05));
            oval(ctx, 0, -0.25 * r, 0.82 * r, 0.82 * r, '#dfe6f2');
            oval(ctx, 0, -0.35 * r, 0.26 * r, 0.26 * r, '#1c2233');
        },
        // 1969: nave de mando cónica, módulo de servicio y tobera
        lander(ctx, r, t) {
            flame(ctx, 1.3 * r, 0.3 * r, 0.9 * r, t);
            poly(ctx, [[-0.28 * r, 1.0 * r], [0.28 * r, 1.0 * r], [0.45 * r, 1.35 * r], [-0.45 * r, 1.35 * r]], '#6b7690');
            box(ctx, 0, 0.35 * r, 0.95 * r, 1.3 * r, '#dfe6f2');
            box(ctx, 0, 0.35 * r, 0.95 * r, 0.14 * r, '#8b98b5');
            poly(ctx, [[-0.48 * r, -0.3 * r], [0.48 * r, -0.3 * r], [0.16 * r, -1.25 * r], [-0.16 * r, -1.25 * r]], '#b8c0d0');
            oval(ctx, 0, -0.62 * r, 0.12 * r, 0.14 * r, '#1c2233');
        },
        // 1977: sonda con su gran antena, los brazos y el disco de oro
        probe(ctx, r, t) {
            line(ctx, [[0, 0], [-1.5 * r, 0.7 * r]], '#8b98b5', Math.max(1, r * 0.07));
            line(ctx, [[0, 0], [1.3 * r, 0.9 * r]], '#8b98b5', Math.max(1, r * 0.07));
            box(ctx, -1.5 * r, 0.7 * r, 0.3 * r, 0.3 * r, '#6b7690');
            box(ctx, 1.3 * r, 0.9 * r, 0.22 * r, 0.5 * r, '#6b7690');
            oval(ctx, 0, 0, 0.92 * r, 0.92 * r, '#eef1f6');
            oval(ctx, 0, 0, 0.72 * r, 0.72 * r, '#cbd5e1');
            oval(ctx, 0, 0, 0.14 * r, 0.14 * r, '#6b7690');
            oval(ctx, 0.5 * r, 0.45 * r, 0.18 * r, 0.18 * r, '#ffd166');
        },
        // Hipótesis: vela de luz, enorme y finísima, con una carga diminuta en el centro
        sail(ctx, r, t) {
            const k = 1.55 * r, g = 0.82 + 0.1 * Math.sin(t * 2.2);
            ctx.globalAlpha *= 0.55; poly(ctx, [[0, -k], [k, 0], [0, k], [-k, 0]], '#dfe6f2'); ctx.globalAlpha /= 0.55;
            ctx.globalAlpha *= g * 0.5; poly(ctx, [[0, -k], [k * 0.5, -k * 0.5], [0, 0], [-k * 0.5, -k * 0.5]], '#ffffff'); ctx.globalAlpha /= g * 0.5;
            line(ctx, [[0, -k], [0, k]], '#8b98b5', Math.max(1, r * 0.05));
            line(ctx, [[-k, 0], [k, 0]], '#8b98b5', Math.max(1, r * 0.05));
            oval(ctx, 0, 0, 0.22 * r, 0.22 * r, '#ffd166');
        },
        // Ficción: nave generacional, un casco largo con un anillo habitado que gira
        ark(ctx, r, t) {
            flame(ctx, 1.45 * r, 0.3 * r, 0.7 * r, t, '#8fd8ff');
            box(ctx, 0, 0.1 * r, 0.62 * r, 2.7 * r, '#9aa6c0');
            poly(ctx, [[-0.31 * r, -1.25 * r], [0.31 * r, -1.25 * r], [0, -1.6 * r]], '#9aa6c0');
            ctx.strokeStyle = '#dfe6f2'; ctx.lineWidth = Math.max(1.5, r * 0.16); ctx.beginPath(); ctx.ellipse(0, 0, 1.15 * r, 0.42 * r, 0, 0, 7); ctx.stroke();
            for (let i = 0; i < 6; i++) { const a = t * 0.8 + i * 1.047; oval(ctx, Math.cos(a) * 1.15 * r, Math.sin(a) * 0.42 * r, 0.07 * r, 0.07 * r, '#ffd166'); }
            [-0.7, -0.2, 0.5, 0.95].forEach(y => oval(ctx, 0, y * r, 0.08 * r, 0.08 * r, '#1c2233'));
        },
        // Ficción: una nave que ya no se fabrica, se cultiva. Cuerpo en forma de gota y filamentos que ondulan
        seed(ctx, r, t) {
            for (let i = -1; i <= 1; i++) {
                const pts = []; for (let j = 0; j <= 6; j++) pts.push([i * 0.34 * r + Math.sin(t * 3 + j * 0.9 + i) * 0.16 * r * (j / 6), 0.7 * r + j * 0.24 * r]);
                line(ctx, pts, '#c9a6ff', Math.max(1, r * 0.08));
            }
            ctx.fillStyle = '#b79cff'; ctx.beginPath(); ctx.moveTo(0, -1.45 * r);
            ctx.bezierCurveTo(1.05 * r, -0.5 * r, 0.8 * r, 0.95 * r, 0, 0.95 * r); ctx.bezierCurveTo(-0.8 * r, 0.95 * r, -1.05 * r, -0.5 * r, 0, -1.45 * r); ctx.fill();
            oval(ctx, 0, 0.1 * r, 0.42 * r * (0.9 + 0.1 * Math.sin(t * 4)), 0.5 * r, '#eef1f6');
            oval(ctx, 0, 0.1 * r, 0.16 * r, 0.2 * r, '#ffd166');
        }
    };
})();

MINIS.voyage = {
    kicker: 'Campaña', title: VOYAGE_FRAME.title,
    skipLabel: 'Salir de la campaña',
    footMin: 112, fixedCanvas: true,
    layout: 'compact flying',   // el lienzo se mide con la disposición de vuelo, que es la que más alto le deja
    create(api) {
        const W = api.W, H = api.H, CH = VOYAGE_CHAPTERS, N = CH.length;
        // Campo de juego: 100 unidades de ancho, centrado y más alto que ancho. Todo lo que se mueve usa esas unidades.
        const FW = Math.min(W, H / 1.05), X0 = (W - FW) / 2, U = FW / 100;
        const stage = document.getElementById('mini-canvas').parentElement;
        /** Alto visible del campo, en unidades: si el pie crece (un aviso de dos líneas), el campo se acorta en vez de tapar la nave */
        const viewH = () => Math.max(40, Math.min(H, stage.clientHeight || H) / U);
        let REDUCED = false, FINE = false;   // movimiento reducido y puntero fino (ratón): con él se explican las teclas
        try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches; FINE = matchMedia('(pointer: fine)').matches; } catch (e) { /* sin matchMedia */ }
        const $ = id => document.getElementById(id);
        const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
        const AUTO_KEY = 'lu4d_voyage_auto';
        const RATES = [0.26, 0.2, 0.155, 0.12];   // segundos entre disparos según el grado de «Cadencia»
        const MAX_PULSE = 3, HIT_R = 2.3;         // pulsos que se pueden guardar y radio de impacto de la nave (menor que su dibujo)

        let save = voyageLoad();
        let auto = !!lu4dStore.get(AUTO_KEY, false);   // disparo automático: para quien no pueda mantener pulsado un botón
        const keys = { up: false, down: false, left: false, right: false, fire: false };
        const nudge = { up: 0, down: 0, left: 0, right: 0 };   // empujones breves: botones activados con teclado o lector de pantalla
        let drag = null, lastPtr = 0, fireBtn = null, pulseBtn = null, padSig = '';
        const P = { x: 50, y: 90, hp: 100, max: 100, inv: 0, cool: 0, tilt: 0, wingCool: 0 };
        const S = { mode: 'title', ci: save.ch, T: 0, t: 0, help: 0, energy: save.energy, pulse: save.pulse,
                    foes: [], shots: [], bolts: [], haz: [], parts: [], floats: [], boss: null, bossDone: false, clearT: 0,
                    acc: 0, hazT: 0, hazSeen: false, wind: 0, windTo: 0, windT: 0, shake: 0, tap: false, ring: 0, fired: 0, kills: 0, musL: -1 };

        // ---------- Cabecera y botones ----------
        const root = $('mini');
        /** Cabecera. flying: disposición de vuelo (sin título y con «Salir» arriba) */
        const head = (kicker, title, flying = false) => {
            $('mini-kicker').textContent = kicker; $('mini-title').textContent = title;
            root.dataset.layout = flying ? 'compact flying' : 'compact';
            $('mini-skip').textContent = flying ? 'Salir' : MINIS.voyage.skipLabel;
            $('mini-skip').setAttribute('aria-label', MINIS.voyage.skipLabel);
        };
        const persist = () => lu4dStore.set(VOYAGE_KEY, save);
        const tagOf = ch => VOYAGE_TAGS[ch.tag];
        const wide = els => els.forEach(e => { e.style.flex = '1 1 100%'; });

        function showTitle() {
            S.mode = 'title'; sfx.stopMusic();
            head('Campaña · ocho capítulos', VOYAGE_FRAME.title);
            api.goal(VOYAGE_FRAME.intro);
            api.msg(VOYAGE_FRAME.introNote);
            titleButtons(false);
        }
        function titleButtons(confirmReset) {
            const started = save.ch > 0 || save.max > 0;
            const list = [{ label: save.ch > 0 ? `Continuar · capítulo ${save.ch + 1}` : 'Empezar', primary: true, fn: () => showStory(save.ch) }];
            if (save.max > 0) list.push({ label: 'Elegir capítulo', fn: chapterButtons });
            list.push({ label: auto ? 'Disparo: automático' : 'Disparo: manual', fn: () => { auto = !auto; lu4dStore.set(AUTO_KEY, auto); sfx.fx('select'); titleButtons(false); } });
            list.push({ label: sfx.enabled ? 'Sonido: sí' : 'Sonido: no', fn: () => { sfx.enabled = !sfx.enabled; sfx.fx('select'); titleButtons(false); } });
            list.push({ label: sfx.musicOn ? 'Música: sí' : 'Música: no', fn: () => { sfx.setMusic(!sfx.musicOn); sfx.fx('select'); titleButtons(false); } });
            if (started) list.push({ label: confirmReset ? '¿Seguro? Borra avance y mejoras' : 'Empezar de nuevo', fn: () => {
                if (!confirmReset) { titleButtons(true); return; }
                lu4dStore.del(VOYAGE_KEY); save = voyageLoad(); S.ci = 0; S.help = 0; S.energy = save.energy; S.pulse = save.pulse;
                api.msg('Avance de la campaña borrado. Tus respuestas y logros siguen en el informe.'); titleButtons(false);
            } });
            wide([api.buttons(list)[0]]);
        }
        /** Capítulos ya alcanzados: sirve para repetir uno en clase sin rehacer los anteriores */
        function chapterButtons() {
            const top = Math.min(N - 1, save.max);
            const list = CH.slice(0, top + 1).map((ch, i) => ({ label: `${i + 1} · ${ch.year}`, fn: () => showStory(i) }));
            list.push({ label: 'Volver', fn: () => titleButtons(false) });
            api.msg('Elige un capítulo de los que ya has alcanzado. Conservas tus mejoras.');
            api.buttons(list);
        }

        /** Ficha del capítulo: narración, lo comprobado y el taller de mejoras */
        function showStory(ci) {
            S.mode = 'story'; S.ci = ci; sfx.stopMusic();
            const ch = CH[ci];
            head(`Capítulo ${ci + 1} de ${N} · ${ch.year} · ${tagOf(ch).n}`, ch.title);
            api.goal(ch.story);
            api.msg(ch.note);
            storyButtons();
        }
        function storyButtons() {
            const list = [{ label: 'Despegar', primary: true, fn: startChapter }];
            VOYAGE_UPGRADES.forEach(u => {
                const lv = save.up[u.id], cost = u.cost[lv];
                list.push({ label: cost == null ? `${u.n}: al máximo` : `${u.n} ${lv + 1} · ${cost}`, fn: () => buy(u) });
            });
            const els = api.buttons(list);
            wide([els[0]]);
            VOYAGE_UPGRADES.forEach((u, i) => {
                const e = els[i + 1], cost = u.cost[save.up[u.id]];
                e.style.flex = '1 1 40%';
                e.disabled = cost == null || S.energy < cost;
                e.setAttribute('aria-label', cost == null ? `${u.n}, al máximo` : `Mejorar ${u.n} por ${cost} de energía. ${u.tip} Tienes ${Math.floor(S.energy)}.`);
            });
        }
        function buy(u) {
            const cost = u.cost[save.up[u.id]];
            if (cost == null || S.energy < cost) return;
            S.energy -= cost; save.up[u.id]++; save.energy = Math.floor(S.energy); persist();
            sfx.fx('upgrade');
            api.msg(`${u.n} mejorada. ${u.tip} Te quedan ${Math.floor(S.energy)} de energía.`);
            storyButtons();
        }

        // ---------- Mando: cruceta, disparo y pulso ----------
        /** Botón que actúa mientras se mantiene pulsado (varios dedos a la vez: cada uno captura el suyo) */
        function hold(b, k) {
            const off = () => { keys[k] = false; b.classList.remove('on'); };
            b.addEventListener('pointerdown', e => { e.preventDefault(); keys[k] = true; b.classList.add('on'); lastPtr = performance.now(); try { b.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ } });
            ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, off));
            b.addEventListener('contextmenu', e => e.preventDefault());   // la pulsación larga no abre el menú del navegador
            // Activado con teclado o lector de pantalla (un «clic» sin puntero): un empujón corto o un disparo
            b.addEventListener('click', () => { if (performance.now() - lastPtr < 500) return; if (k === 'fire') S.tap = true; else nudge[k] = 0.18; });
        }
        function buildPad() {
            api.buttons([]);
            const mk = (cls, label, aria, k) => {
                const b = document.createElement('button');
                b.className = 'mini-btn ' + cls; b.textContent = label; b.setAttribute('aria-label', aria);
                if (k) hold(b, k);
                return b;
            };
            const pad = document.createElement('div'), dir = document.createElement('div'), act = document.createElement('div');
            pad.className = 'pad'; dir.className = 'pad-dir'; act.className = 'pad-act';
            [['up', '▲', 'Subir'], ['left', '◀', 'Izquierda'], ['down', '▼', 'Bajar'], ['right', '▶', 'Derecha']].forEach(([k, s, a]) => dir.appendChild(mk('pad-' + k, s, a, k)));
            fireBtn = mk('pad-fire primary', auto ? 'Disparo automático' : 'Disparar', auto ? 'Disparo automático activado' : 'Disparar: mantén pulsado para seguir disparando', 'fire');
            pulseBtn = mk('pad-pulse', '', 'Pulso', null);
            pulseBtn.addEventListener('click', pulse);
            act.append(fireBtn, pulseBtn); pad.append(dir, act);
            $('mini-btns').appendChild(pad);
            padSig = ''; syncPad();
        }
        /** El botón del pulso solo se reescribe cuando cambia su estado */
        function syncPad() {
            if (!pulseBtn) return;
            const sig = String(S.pulse);
            if (sig === padSig) return;
            padSig = sig;
            pulseBtn.textContent = `Pulso ×${S.pulse}`;
            pulseBtn.disabled = S.pulse <= 0;
            pulseBtn.setAttribute('aria-label', S.pulse > 0 ? `Pulso: borra los disparos enemigos y daña todo lo que hay en pantalla. Quedan ${S.pulse}.` : 'Pulso agotado: se gana acertando la pregunta del capítulo.');
        }
        const KEYMAP = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ' ': 'fire' };
        const onKey = e => {
            if (S.mode !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return;
            const k = KEYMAP[e.key];
            if (k) { keys[k] = e.type === 'keydown'; e.preventDefault(); }
            else if (e.type === 'keydown' && (e.key === 'x' || e.key === 'X')) pulse();
        };
        const release = () => { Object.keys(keys).forEach(k => { keys[k] = false; }); drag = null; };
        window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey); window.addEventListener('blur', release);

        // ---------- Partida ----------
        const stats = () => ({ rate: RATES[save.up.rate], guns: 1 + save.up.guns, wings: save.up.wing, max: 100 + 25 * save.up.hull + 25 * Math.min(3, S.help) });
        function startChapter() {
            const ch = CH[S.ci], st = stats();
            S.mode = 'play'; S.t = 0; S.acc = 0.6; S.boss = null; S.bossDone = false; S.clearT = 0; S.hazSeen = false; S.hazT = 7;
            S.wind = 0; S.windTo = 0; S.windT = 2; S.shake = 0; S.ring = 0; S.fired = 0; S.kills = 0; S.musL = -1;
            S.foes.length = S.shots.length = S.bolts.length = S.haz.length = S.parts.length = S.floats.length = 0;
            P.x = 50; P.max = st.max; P.hp = st.max; P.inv = 1.2; P.cool = 0; P.tilt = 0; P.wingCool = 0;
            release();
            head(`${S.ci + 1}/${N} · ${ch.title}`, ch.title, true);
            api.goal(`${ch.hud}. Esquiva o deshaz: ${ch.foe}.`);
            api.msg(S.help ? `Casco reforzado (+${25 * Math.min(3, S.help)}) para este intento. ${ch.hazard ? '' : ch.hazardMsg}` : (ch.hazard ? (FINE ? 'Flechas o WASD para moverte, espacio para disparar y X para el pulso.' : 'Muévete con la cruceta o arrastrando el dedo. Mantén «Disparar» para disparar.') : ch.hazardMsg));
            buildPad();
            P.y = viewH() - 12;   // después de montar el mando: hasta entonces el escenario aún tiene el alto de la ficha
            sfx.fx('deploy', S.ci % 5);
        }
        const burst = (x, y, c, n, speed = 26) => {
            if (REDUCED) n = Math.ceil(n / 2);
            for (let i = 0; i < n && S.parts.length < 140; i++) { const a = Math.random() * 6.283, v = rnd(0.3, 1) * speed; S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rnd(0.25, 0.6), c, r: rnd(0.3, 0.75) }); }
        };
        const float = (text, x, y, c) => { if (S.floats.length < 12) S.floats.push({ text, x, y, t: 0, c }); };
        const shake = v => { if (!REDUCED) S.shake = Math.max(S.shake, v); };

        function hurt(d) {
            if (P.inv > 0 || S.mode !== 'play') return;
            P.hp -= d; P.inv = 0.9;
            shake(0.35); sfx.fx('base'); burst(P.x, P.y, '#ffd166', 8); float('-' + Math.round(d), P.x, P.y - 5, '#ff9d85');
            if (P.hp <= 0) gameOver();
        }
        function gain(e, x, y) {
            S.energy += e; float('+' + e, x, y, '#ffd166'); sfx.fx('pick');
        }
        function shoot() {
            const st = stats(), y = P.y - 4;
            const add = (dx, ang) => S.shots.push({ x: P.x + dx, y, vx: Math.sin(ang) * 125, vy: -Math.cos(ang) * 125, d: 10 });
            if (st.guns === 1) add(0, 0);
            else if (st.guns === 2) { add(-1.9, 0); add(1.9, 0); }
            else { add(-2.3, -0.1); add(0, 0); add(2.3, 0.1); }
            S.fired++; sfx.fx('shot', 0, P.x / 100);
        }
        /** Pulso: borra los disparos enemigos, daña todo lo que hay en pantalla y da un instante de respiro */
        function pulse() {
            if (S.mode !== 'play' || S.pulse <= 0) return;
            S.pulse--; S.bolts.length = 0; S.ring = 0.001; P.inv = Math.max(P.inv, 1.2);
            S.foes.forEach(f => damage(f, 60));
            if (S.boss) damage(S.boss, 60);
            sfx.fx('special'); shake(0.4); syncPad();
        }
        function spawnFoe(k, x) {
            const def = VOYAGE_FOES[k], hp = Math.round(def.hp * (1 + S.ci * 0.07));
            const f = { k, x: x == null ? rnd(8, 92) : x, y: -6, hp, max: hp, age: 0, ph: rnd(0, 7), cool: def.fire ? def.fire * rnd(0.5, 1) : 0, hitT: 0 };
            f.x0 = f.x;
            if (def.move === 'dive') { const a = Math.atan2(P.y - f.y, clamp(P.x + rnd(-8, 8), 5, 95) - f.x); f.vx = Math.cos(a) * def.vy; f.vy = Math.sin(a) * def.vy; }
            if (def.move === 'hold') f.ty = viewH() * rnd(0.14, 0.34);
            S.foes.push(f);
        }
        const bolt = (x, y, ang, speed) => { if (S.bolts.length < 70) S.bolts.push({ x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, r: 1.15, d: 9 }); };
        const boltSpeed = () => 29 + S.ci * 1.4;
        /** n disparos en abanico hacia la nave */
        function aimed(o, n) {
            const a = Math.atan2(P.y - o.y, P.x - o.x);
            for (let i = 0; i < n; i++) bolt(o.x, o.y, a + (i - (n - 1) / 2) * 0.24, boltSpeed());
        }
        function damage(f, d) {
            if (f.hp <= 0) return;
            f.hp -= d; f.hitT = 0.08;
            if (f.hp > 0) return;
            if (f === S.boss) {
                S.boss = null; S.bossDone = true; S.clearT = 1.8; S.bolts.length = 0;
                S.foes.forEach(o => { o.hp = 0; burst(o.x, o.y, '#ff9d85', 6); }); S.foes.length = 0;
                burst(f.x, f.y, '#ffd166', 40, 60); burst(f.x, f.y, '#ff5a3c', 30, 40);
                gain(20 + S.ci * 3, f.x, f.y); sfx.fx('boom'); shake(0.7);
                return;
            }
            const def = VOYAGE_FOES[f.k];
            S.kills++; burst(f.x, f.y, '#ff9d85', def.r > 5 ? 16 : 7); gain(def.e, f.x, f.y); sfx.fx('kill', 0, f.x / 100);
        }

        /** Mecánica propia de la época: viento, ondas de choque, pozos de gravedad o polvo relativista */
        function tickHazard(dt, FH) {
            const ch = CH[S.ci], kind = ch.hazard;
            if (kind === 'wind') {
                if ((S.windT -= dt) <= 0) { S.windTo = (Math.random() < 0.5 ? -1 : 1) * rnd(10, 19); S.windT = rnd(3.5, 6); warnHazard(ch); }
                S.wind += (S.windTo - S.wind) * Math.min(1, dt * 1.5);
            } else if (kind && !S.bossDone && (S.hazT -= dt) <= 0) {
                warnHazard(ch);
                if (kind === 'shock') { S.haz.push({ k: 'shock', y: -3, gx: rnd(22, 78), gw: 30, vy: 24, hit: false }); S.hazT = rnd(6, 8.5); sfx.fx('wave'); }
                if (kind === 'well')  { S.haz.push({ k: 'well', x: rnd(18, 82), y: -12, vy: 8, R: 27, hit: 0 }); S.hazT = rnd(8, 11); sfx.fx('rogue'); }
                if (kind === 'dust')  { const late = S.ci >= N - 1; S.haz.push({ k: 'dust', x: clamp(P.x + rnd(-13, 13), 6, 94), y: -12, vy: 230, warn: late ? 0.7 : 0.95, hit: false }); S.hazT = (late ? 2.2 : 3.3) + rnd(0, 1.2); sfx.fx('tick'); }
            }
            S.haz = S.haz.filter(h => {
                if (h.k === 'shock') {
                    h.y += h.vy * dt;
                    if (!h.hit && Math.abs(P.y - h.y) < 2.2 && Math.abs(P.x - h.gx) > h.gw / 2 - 1.5) { h.hit = true; hurt(18); }
                    return h.y < FH + 5;
                }
                if (h.k === 'well') {
                    h.y += h.vy * dt; h.hit = Math.max(0, h.hit - dt);
                    if (h.hit <= 0 && Math.hypot(P.x - h.x, P.y - h.y) < 3.6 + HIT_R * 0.5) { h.hit = 1; hurt(20); }
                    return h.y < FH + h.R;
                }
                if (h.warn > 0) { if ((h.warn -= dt) <= 0) sfx.fx('jump', 0, h.x / 100); return true; }
                h.y += h.vy * dt;
                if (!h.hit && Math.abs(P.x - h.x) < 3.4 && Math.abs(P.y - h.y) < 8) { h.hit = true; hurt(22); }
                return h.y < FH + 24;
            });
        }
        function warnHazard(ch) { if (!S.hazSeen) { S.hazSeen = true; api.msg(ch.hazardMsg, true); } }
        /** Atracción de los pozos de gravedad sobre un punto: devuelve [ax, ay] (0 fuera de su alcance) */
        function wellPull(x, y, k) {
            let ax = 0, ay = 0;
            S.haz.forEach(h => {
                if (h.k !== 'well') return;
                const dx = h.x - x, dy = h.y - y, d = Math.hypot(dx, dy);
                if (d < h.R && d > 0.5) { const f = k * (1 - d / h.R); ax += dx / d * f; ay += dy / d * f; }
            });
            return [ax, ay];
        }

        function tickPlayer(dt, FH) {
            Object.keys(nudge).forEach(k => { nudge[k] = Math.max(0, nudge[k] - dt); });
            const on = k => keys[k] || nudge[k] > 0;
            const dx = (on('right') ? 1 : 0) - (on('left') ? 1 : 0), dy = (on('down') ? 1 : 0) - (on('up') ? 1 : 0);
            if (dx || dy) { const n = Math.hypot(dx, dy); P.x += dx / n * 56 * dt; P.y += dy / n * 56 * dt; }
            else if (drag) {   // arrastre relativo: la nave repite el movimiento del dedo sin quedar tapada por él
                const tx = drag.px + drag.dx, ty = drag.py + drag.dy, d = Math.hypot(tx - P.x, ty - P.y), step = 95 * dt;
                if (d > 0.01) { P.x += (tx - P.x) / d * Math.min(d, step); P.y += (ty - P.y) / d * Math.min(d, step); }
            }
            P.x += S.wind * dt;
            const [ax, ay] = wellPull(P.x, P.y, 24);
            P.x += ax * dt; P.y += ay * dt;
            P.x = clamp(P.x, 5, 95); P.y = clamp(P.y, FH * 0.42, FH - 7);
            P.tilt += ((dx || Math.sign(S.wind) * 0.4) - P.tilt) * Math.min(1, dt * 9);
            P.inv = Math.max(0, P.inv - dt);
            // Disparo: a voluntad (botón, barra espaciadora) o automático si se eligió en la portada de la campaña
            P.cool -= dt;
            if ((keys.fire || auto || S.tap) && P.cool <= 0) { P.cool = stats().rate; shoot(); }
            S.tap = false;
            // Escoltas: disparan solas cuando hay algo delante
            const st = stats();
            if (st.wings && (P.wingCool -= dt) <= 0 && (S.foes.length || S.boss)) {
                P.wingCool = 0.55;
                for (let i = 0; i < st.wings; i++) S.shots.push({ x: P.x + (i ? 9 : -9), y: P.y, vx: 0, vy: -125, d: 7 });
            }
        }
        function tickFoes(dt, FH) {
            const ch = CH[S.ci];
            // Goteo: de menos a más durante el capítulo. Tras cada intento fallido baja un poco
            if (!S.boss && !S.bossDone && S.t < ch.dur) {
                const rate = (ch.rate[0] + (ch.rate[1] - ch.rate[0]) * S.t / ch.dur) * Math.pow(0.88, Math.min(3, S.help));
                S.acc += rate * dt;
                while (S.acc >= 1) {
                    S.acc -= 1;
                    if (S.foes.length >= 14) continue;
                    const total = Object.values(ch.mix).reduce((a, b) => a + b, 0);
                    let r = Math.random() * total, pick = Object.keys(ch.mix)[0];
                    for (const k in ch.mix) { if ((r -= ch.mix[k]) <= 0) { pick = k; break; } }
                    spawnFoe(pick);
                }
            } else if (!S.boss && !S.bossDone) {
                S.boss = { x: 50, y: -12, ty: Math.min(22, FH * 0.2), hp: ch.bossHp, max: ch.bossHp, r: 9, age: 0, cool: 2.2, pat: 0, hitT: 0 };
                api.msg(`Último obstáculo del capítulo: ${ch.boss}.`, true); sfx.fx('boss'); shake(0.4);
            }
            S.foes = S.foes.filter(f => {
                const def = VOYAGE_FOES[f.k];
                if (f.hp <= 0) return false;   // deshecho por un pulso en este mismo paso
                f.age += dt; f.hitT = Math.max(0, f.hitT - dt);
                if (def.move === 'drift') { f.y += def.vy * dt; f.x += Math.sin(f.ph) * 3 * dt; }
                else if (def.move === 'zig') { f.y += def.vy * dt; f.x = clamp(f.x0 + Math.sin(f.age * 2.1 + f.ph) * 15, 4, 96); }
                else if (def.move === 'dive') { f.x += f.vx * dt; f.y += f.vy * dt; }
                else if (def.move === 'hold') {
                    if (f.y < f.ty && f.age < 10) f.y += def.vy * dt;
                    else if (f.age >= 10) f.y += 22 * dt;   // tras un rato se marcha, para que no se acumulen
                    else f.x = clamp(f.x + Math.cos(f.age * 0.9 + f.ph) * 10 * dt, 6, 94);
                }
                else f.y += def.vy * dt;
                if (def.fire && f.y > 4 && f.y < FH * 0.6 && (f.cool -= dt) <= 0) { f.cool = def.fire; aimed(f, def.shots); }
                if (f.hp > 0 && Math.hypot(f.x - P.x, f.y - P.y) < def.r + HIT_R) { hurt(def.hit); if (def.move === 'heavy') damage(f, 40); else { f.hp = 0; burst(f.x, f.y, '#ff9d85', 6); } }
                return f.hp > 0 && f.y < FH + 9 && f.x > -12 && f.x < 112;
            });
            const B = S.boss;
            if (B) {
                B.age += dt; B.hitT = Math.max(0, B.hitT - dt);
                if (B.y < B.ty) B.y += 14 * dt;
                else {
                    B.x = 50 + Math.sin(B.age * 0.6) * 30;
                    if ((B.cool -= dt) <= 0) {
                        B.cool = Math.max(1.5, 2.5 - S.ci * 0.09) * (1 + 0.12 * Math.min(3, S.help));
                        const pat = B.pat++ % 3;
                        if (pat === 0) aimed(B, S.ci >= 4 ? 5 : 3);
                        else if (pat === 1) { const n = 9 + S.ci; for (let i = 0; i < n; i++) bolt(B.x, B.y, B.age + i * 6.283 / n, boltSpeed() * 0.8); }
                        else { spawnFoe(S.ci >= 3 ? 'dive' : 'drift', clamp(B.x - 12, 8, 92)); spawnFoe('drift', clamp(B.x + 12, 8, 92)); }
                    }
                }
                if (Math.hypot(B.x - P.x, B.y - P.y) < B.r + HIT_R) hurt(30);
            }
        }
        function tickShots(dt, FH) {
            const wells = S.haz.some(h => h.k === 'well');
            S.shots = S.shots.filter(b => {
                if (wells) { const [ax, ay] = wellPull(b.x, b.y, 170); b.vx += ax * dt; b.vy += ay * dt; }   // la gravedad curva la trayectoria
                b.x += b.vx * dt; b.y += b.vy * dt;
                if (b.y < -4 || b.y > FH + 4 || b.x < -4 || b.x > 104) return false;
                const B = S.boss;
                if (B && Math.hypot(b.x - B.x, b.y - B.y) < B.r + 0.9) { damage(B, b.d); burst(b.x, b.y, '#fff', 2, 14); return false; }
                for (const f of S.foes) {
                    if (f.hp > 0 && Math.hypot(b.x - f.x, b.y - f.y) < VOYAGE_FOES[f.k].r + 0.9) { damage(f, b.d); burst(b.x, b.y, '#fff', 2, 14); sfx.fx('hit1', 0, b.x / 100); return false; }
                }
                return true;
            });
            S.foes = S.foes.filter(f => f.hp > 0);
            S.bolts = S.bolts.filter(b => {
                b.x += b.vx * dt; b.y += b.vy * dt;
                if (Math.hypot(b.x - P.x, b.y - P.y) < b.r + HIT_R) { hurt(b.d); return false; }
                return b.y > -6 && b.y < FH + 6 && b.x > -6 && b.x < 106;
            });
        }
        function tickFx(dt) {
            S.parts = S.parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t < p.life; });
            S.floats = S.floats.filter(f => (f.t += dt) < 0.9);
            S.shake = Math.max(0, S.shake - dt);
            if (S.ring > 0) { S.ring += dt; if (S.ring > 0.6) S.ring = 0; }
        }
        function update(dt) {
            S.T += dt;
            if (S.mode !== 'play') { tickFx(dt); return; }
            const FH = viewH();
            S.t += dt;
            tickPlayer(dt, FH); tickHazard(dt, FH); tickFoes(dt, FH); tickShots(dt, FH); tickFx(dt);
            syncPad();
            if (S.mode !== 'play') return;   // la nave cayó en este mismo paso
            const L = P.hp < P.max * 0.3 ? 2 : (S.boss || S.foes.length >= 7) ? 1 : 0;
            if (L !== S.musL) { S.musL = L; sfx.music(CH[S.ci].music, L); }
            if (S.bossDone && (S.clearT -= dt) <= 0) chapterClear();
        }

        // ---------- Fin de capítulo, pregunta y final ----------
        function chapterClear() {
            const ch = CH[S.ci], Q = ch.QS[Math.floor(Math.random() * ch.QS.length)];
            S.mode = 'quiz'; release(); sfx.duck(0.35); sfx.fx('win');
            head(`Capítulo ${S.ci + 1} superado · pregunta`, ch.title);
            api.goal(Q.q);
            api.msg('Si aciertas: +40 de energía para mejoras y un pulso.');
            const answer = i => {
                const ok = i === Q.ok;
                PROGRESS.answer('voyage', Q, ok ? 1 : i < 0 ? -1 : 0);   // queda en el informe del alumno (solo en este dispositivo)
                if (ok) { S.energy += 40; S.pulse = Math.min(MAX_PULSE, S.pulse + 1); sfx.fx('right'); } else sfx.fx('wrong');
                api.goal((ok ? 'Correcto. ' : i < 0 ? '' : 'No es esa. ') + Q.why);
                api.msg(ok ? '+40 de energía y un pulso más.' : `La respuesta era: «${Q.opts[Q.ok]}».`, !ok);
                api.buttons([{ label: S.ci + 1 < N ? 'Siguiente capítulo' : 'Leer el final', primary: true, fn: advance }]);
            };
            const els = api.buttons(Q.opts.map((o, i) => ({ label: o, fn: () => answer(i) })).concat([{ label: DONT_KNOW, fn: () => answer(-1) }]));
            wide(els); els.forEach(e => { e.style.textAlign = 'left'; });
            pulseBtn = fireBtn = null;
        }
        function advance() {
            const next = S.ci + 1, done = next >= N;
            S.help = 0;
            save.max = Math.max(save.max, Math.min(N, next)); save.ch = done ? 0 : next;
            save.energy = Math.floor(S.energy); save.pulse = S.pulse;
            if (done) save.done++;
            persist();
            const fresh = grantAchievements({ voyage: true, ch: next, done });
            if (fresh.length) sfx.fx('upgrade');
            const news = fresh.length ? `Logro${fresh.length > 1 ? 's' : ''} nuevo${fresh.length > 1 ? 's' : ''}: ${fresh.map(a => a.n).join(', ')}. ` : '';
            if (done) showEnd(news); else { showStory(next); if (news) api.msg(news + CH[next].note); }
        }
        function showEnd(news) {
            S.mode = 'end'; sfx.stopMusic(); sfx.fx('win');
            head(`Epílogo · ${VOYAGE_TAGS.ficcion.n}`, 'Fin del registro');
            api.goal(VOYAGE_FRAME.outro);
            api.msg(news + VOYAGE_FRAME.outroNote);
            wide([api.buttons([{ label: 'Volver a la portada', primary: true, fn: api.close }, { label: 'Ver informe', fn: () => openProgress() }, { label: 'Jugar de nuevo', fn: showTitle }])[0]]);
        }
        function gameOver() {
            S.mode = 'over'; S.help++; release(); sfx.stopMusic(); sfx.fx('lose');
            save.energy = Math.floor(S.energy); save.pulse = S.pulse; persist();   // la energía recogida no se pierde: sirve para mejorar antes de reintentar
            burst(P.x, P.y, '#ffd166', 30, 50);
            const ch = CH[S.ci];
            head(`Capítulo ${S.ci + 1} de ${N} · ${ch.year}`, ch.title);
            api.goal('Tu nave no resistió. También la historia real avanzó a base de intentos fallidos.');
            api.msg(`Conservas la energía recogida (${Math.floor(S.energy)}). En el próximo intento el casco aguanta más y llegan menos obstáculos.`, true);
            wide([api.buttons([{ label: 'Reintentar el capítulo', primary: true, fn: startChapter }, { label: 'Mejoras', fn: () => showStory(S.ci) }, { label: 'Ver informe', fn: () => openProgress() }])[0]]);
            pulseBtn = fireBtn = null;
        }

        // ---------- Dibujo ----------
        const px = u => u * U;
        // Decorado fijo del fondo: se genera una vez
        const stars = Array.from({ length: 70 }, () => ({ x: Math.random() * 100, y: Math.random(), r: rnd(0.12, 0.42), v: rnd(0.3, 1) }));
        const clouds = Array.from({ length: 7 }, () => ({ x: Math.random() * 100, y: Math.random(), w: rnd(14, 30), v: rnd(0.5, 1) }));
        function backdrop(ctx, ch, FH) {
            const g = ctx.createLinearGradient(0, 0, 0, px(FH));
            g.addColorStop(0, ch.sky[0]); g.addColorStop(1, ch.sky[1]);
            ctx.fillStyle = HC ? '#05060c' : g; ctx.fillRect(0, 0, FW, px(FH));
            if (HC) return;   // contraste alto: fondo liso y oscuro
            const kind = ch.sky[2], t = REDUCED ? 0 : S.T, moving = S.mode === 'play' || S.mode === 'quiz' || S.mode === 'over';
            if (kind === 'clouds') {
                clouds.forEach(c => {
                    const y = ((c.y + (moving ? t * 0.05 * c.v : 0)) % 1.2 - 0.1) * FH;
                    ctx.globalAlpha = 0.16; ctx.fillStyle = '#ffffff';
                    ctx.beginPath(); ctx.ellipse(px(c.x), px(y), px(c.w), px(c.w * 0.28), 0, 0, 7); ctx.fill();
                });
                ctx.globalAlpha = 1; return;
            }
            const streak = kind === 'streaks';
            stars.forEach(s => {
                const y = ((s.y + (moving ? t * (streak ? 0.5 : 0.03) * s.v : 0)) % 1) * FH;
                ctx.globalAlpha = 0.35 + 0.5 * s.v; ctx.fillStyle = streak && s.v > 0.6 ? '#bfe0ff' : '#eef1f6';
                if (streak) ctx.fillRect(px(s.x), px(y), Math.max(1, px(s.r * 0.6)), px(2 + s.v * 5));
                else { ctx.beginPath(); ctx.arc(px(s.x), px(y), Math.max(0.6, px(s.r)), 0, 7); ctx.fill(); }
            });
            ctx.globalAlpha = 1;
            if (kind === 'limb') {   // la curva de la Tierra bajo la cápsula
                const R = px(150), cy = px(FH) + R - px(16);
                const eg = ctx.createRadialGradient(FW / 2, cy, R - px(10), FW / 2, cy, R + px(3));
                eg.addColorStop(0, '#1f5fae'); eg.addColorStop(0.75, '#5fb1ff'); eg.addColorStop(1, 'rgba(95,177,255,0)');
                ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(FW / 2, cy, R + px(3), 0, 7); ctx.fill();
            }
            if (kind === 'moon') {
                ctx.fillStyle = '#9aa0ab'; ctx.beginPath(); ctx.arc(px(78), px(18), px(11), 0, 7); ctx.fill();
                ctx.fillStyle = '#7d838f'; [[74, 15, 2.2], [82, 20, 3], [77, 23, 1.6]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(px(x), px(y), px(r), 0, 7); ctx.fill(); });
            }
        }
        function drawFoe(ctx, f, r, k, t) {
            const flash = f.hitT > 0;
            ctx.save(); ctx.translate(px(f.x), px(f.y));
            const R = px(r);
            // Con sprite: la misma figura y el mismo movimiento, pero en pixel art. El jefe tiene uno por capítulo
            const art = VOYAGE_ART.get(k === 'boss' ? 'boss-' + (S.ci + 1) : 'foe-' + k);
            if (art) {
                const spin = REDUCED ? 0 : t;
                let size = R * VOYAGE_ART_FOES[k];
                if (k === 'drift') ctx.rotate(spin * 1.6 + f.ph);
                else if (k === 'zig') ctx.rotate(spin * 2 + f.ph);
                else if (k === 'dive') ctx.rotate(Math.atan2(f.vy, f.vx) - Math.PI / 2);   // el sprite apunta hacia abajo
                else if (k === 'boss') ctx.rotate(spin * 0.5);
                else size *= 1 + 0.05 * Math.sin(spin * 6 + (f.ph || 0));                   // hold y heavy laten
                VOYAGE_ART.draw(ctx, art, size, flash);
                if (k === 'boss') { ctx.rotate(-spin * 0.5); for (let i = 0; i < 6; i++) { const a = -t * 0.9 + i * 1.047; ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); ctx.arc(Math.cos(a) * R * 1.25, Math.sin(a) * R * 1.25, R * 0.13, 0, 7); ctx.fill(); } }
            } else if (k === 'drift') {
                ctx.fillStyle = flash ? '#fff' : '#ff9d85'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
                ctx.strokeStyle = '#7a2a1a'; ctx.lineWidth = Math.max(1, R * 0.18); ctx.beginPath(); ctx.arc(0, 0, R * 0.55, t * 3 + f.ph, t * 3 + f.ph + 4); ctx.stroke();
            } else if (k === 'zig') {
                ctx.rotate(t * 2 + f.ph); ctx.fillStyle = flash ? '#fff' : '#ff5a3c'; ctx.fillRect(-R * 0.8, -R * 0.8, R * 1.6, R * 1.6);
                ctx.fillStyle = '#7a2a1a'; ctx.fillRect(-R * 0.3, -R * 0.3, R * 0.6, R * 0.6);
            } else if (k === 'dive') {
                ctx.rotate(Math.atan2(f.vy, f.vx) - Math.PI / 2); ctx.fillStyle = flash ? '#fff' : '#ffd9a0';
                ctx.beginPath(); ctx.moveTo(0, R * 1.6); ctx.lineTo(R * 0.8, -R); ctx.lineTo(-R * 0.8, -R); ctx.closePath(); ctx.fill();
            } else if (k === 'hold') {
                ctx.strokeStyle = flash ? '#fff' : '#ff5a3c'; ctx.lineWidth = Math.max(1.5, R * 0.3); ctx.beginPath(); ctx.arc(0, 0, R * 0.85, 0, 7); ctx.stroke();
                ctx.fillStyle = flash ? '#fff' : '#ffd9a0'; ctx.beginPath(); ctx.arc(0, 0, R * 0.38 * (0.8 + 0.2 * Math.sin(t * 6 + f.ph)), 0, 7); ctx.fill();
            } else {
                const hex = (rad, c) => { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.047 + (k === 'boss' ? t * 0.5 : 0); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); };
                hex(R, flash ? '#fff' : '#c2331c'); hex(R * 0.62, '#7a1d10');
                ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.arc(0, 0, R * 0.22 * (0.8 + 0.2 * Math.sin(t * 5)), 0, 7); ctx.fill();
                if (k === 'boss') for (let i = 0; i < 6; i++) { const a = -t * 0.9 + i * 1.047; ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); ctx.arc(Math.cos(a) * R * 1.25, Math.sin(a) * R * 1.25, R * 0.13, 0, 7); ctx.fill(); }
            }
            if (HC) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, R * 1.1, 0, 7); ctx.stroke(); }
            ctx.restore();
        }
        function drawShip(ctx, ch, x, y, r, tilt, alpha) {
            ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha;
            const art = VOYAGE_ART.get('ship-' + ch.ship);
            if (art) {
                // Con sprite: al ladearse se estrecha en vez de girar, para que los píxeles sigan rectos. La llama la pinta el código
                const look = VOYAGE_ART_SHIPS[ch.ship], fl = look.flame;
                ctx.scale(1 - 0.16 * Math.min(1, Math.abs(tilt)), 1);
                if (fl) VOYAGE_SHIPS.flame(ctx, fl[0] * r, fl[1] * r, fl[2] * r, S.T, fl[3]);
                VOYAGE_ART.draw(ctx, art, look.size * r, false);
            } else {
                ctx.rotate(tilt * 0.22);
                VOYAGE_SHIPS[ch.ship](ctx, r, S.T);
            }
            ctx.restore();
            if (HC) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, 7); ctx.stroke(); }
        }
        function drawHazards(ctx, FH) {
            const t = S.T;
            if (CH[S.ci].hazard === 'wind' && Math.abs(S.wind) > 2) {   // rayas que cruzan el cielo en el sentido del viento
                const dir = Math.sign(S.wind), a = Math.min(1, Math.abs(S.wind) / 14);
                ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.35 * a;
                for (let i = 0; i < 9; i++) { const y = ((i * 0.117 + 0.05) % 1) * FH, x = ((i * 37 + t * 60 * dir) % 130 + 130) % 130 - 15; ctx.beginPath(); ctx.moveTo(px(x), px(y)); ctx.lineTo(px(x + 9 * dir), px(y)); ctx.stroke(); }
                ctx.globalAlpha = 1;
                mMono(ctx, dir > 0 ? 'viento →' : '← viento', FW - 8, 40, 10, '#cbd5e1', 'right');
            }
            S.haz.forEach(h => {
                if (h.k === 'shock') {
                    const y = px(h.y), a = px(h.gx - h.gw / 2), b = px(h.gx + h.gw / 2);
                    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(0, y - 2, a, 4); ctx.fillRect(b, y - 2, FW - b, 4);
                    ctx.fillStyle = 'rgba(143,216,255,.28)'; ctx.fillRect(0, y - 7, a, 14); ctx.fillRect(b, y - 7, FW - b, 14);
                    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a, y - 6); ctx.lineTo(a, y + 6); ctx.moveTo(b, y - 6); ctx.lineTo(b, y + 6); ctx.stroke();
                } else if (h.k === 'well') {
                    const x = px(h.x), y = px(h.y);
                    ctx.strokeStyle = '#b79cff';
                    for (let i = 1; i <= 4; i++) { const rr = px(h.R * (((i + t * 0.35) % 4) / 4)); ctx.globalAlpha = HC ? 0.9 : 0.4 * (1 - rr / px(h.R)); ctx.lineWidth = HC ? 1.8 : 1.2; ctx.beginPath(); ctx.arc(x, y, Math.max(1, px(h.R) - rr), 0, 7); ctx.stroke(); }
                    ctx.globalAlpha = 1; ctx.fillStyle = '#05060c'; ctx.beginPath(); ctx.arc(x, y, px(3.6), 0, 7); ctx.fill();
                    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, px(3.6), 0, 7); ctx.stroke();
                } else if (h.warn > 0) {
                    const x = px(h.x), blink = Math.sin(t * 28) > 0;
                    ctx.strokeStyle = '#ffd166'; ctx.globalAlpha = blink ? 0.9 : 0.4; ctx.lineWidth = 1.5; ctx.setLineDash([5, 6]);
                    ctx.beginPath(); ctx.moveTo(x, 46); ctx.lineTo(x, px(FH)); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
                    mText(ctx, '!', x, 56, 15, '#ffd166', 'center', 800);
                } else {
                    const x = px(h.x), y = px(h.y);
                    const g = ctx.createLinearGradient(0, y - px(22), 0, y); g.addColorStop(0, 'rgba(191,224,255,0)'); g.addColorStop(1, '#ffffff');
                    ctx.fillStyle = g; ctx.fillRect(x - px(1.1), y - px(22), px(2.2), px(22));
                }
            });
        }
        function hud(ctx, ch) {
            const tag = tagOf(ch), bw = FW * 0.34, hp = clamp(P.hp / P.max, 0, 1);
            // Avance del capítulo: filete superior
            ctx.fillStyle = '#1c2233'; ctx.fillRect(0, 0, FW, 3);
            ctx.fillStyle = '#ffd166'; ctx.fillRect(0, 0, FW * (S.bossDone ? 1 : Math.min(1, S.t / ch.dur)), 3);
            mMono(ctx, 'CASCO', 8, 15, 10, '#94a3b8', 'left');
            ctx.fillStyle = '#1c2233'; mRound(ctx, 8, 22, bw, 6, 3); ctx.fill();
            ctx.fillStyle = hp < 0.3 ? '#ff5a3c' : '#6ee7b7'; mRound(ctx, 8, 22, Math.max(3, bw * hp), 6, 3); ctx.fill();
            mMono(ctx, `ENERGÍA ${Math.floor(S.energy)}`, FW - 8, 15, 10, '#ffd166', 'right', 600);
            mMono(ctx, `${ch.year} · ${tag.n}`, FW - 8, 27, 10, tag.c, 'right', 600);
            const B = S.boss;
            if (B) {
                mMono(ctx, ch.boss.toUpperCase(), FW / 2, 42, 10, '#ff9d85', 'center', 600);
                ctx.fillStyle = '#1c2233'; mRound(ctx, FW * 0.2, 49, FW * 0.6, 5, 2.5); ctx.fill();
                ctx.fillStyle = '#ff5a3c'; mRound(ctx, FW * 0.2, 49, Math.max(2, FW * 0.6 * clamp(B.hp / B.max, 0, 1)), 5, 2.5); ctx.fill();
            }
        }
        /** Portada, fichas y final: la nave de la época, grande, en el centro de lo que queda a la vista */
        function illustration(ctx, ch, FH) {
            const cy = px(FH) / 2, r = clamp(px(FH) * 0.17, 14, 46);
            drawShip(ctx, ch, FW / 2, cy + Math.sin(S.T * 1.4) * (REDUCED ? 0 : 3), r, Math.sin(S.T * 0.8) * 0.3, 1);
            if (S.mode === 'quiz') mMono(ctx, 'CAPÍTULO SUPERADO', FW / 2, Math.max(12, cy - r * 2.2), 11, '#6ee7b7', 'center', 600);
            if (S.mode === 'story') {
                mMono(ctx, `ENERGÍA ${Math.floor(S.energy)} · PULSOS ${S.pulse}`, FW / 2, Math.max(12, cy - r * 2.2), 11, '#ffd166', 'center', 600);
                mMono(ctx, ch.year, FW / 2, Math.min(px(FH) - 10, cy + r * 2.2), 12, tagOf(ch).c, 'center', 600);
            }
        }
        function draw(ctx) {
            const ch = CH[S.ci], FH = viewH();
            ctx.save();
            if (X0 > 0) { ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, W, H); }
            ctx.beginPath(); ctx.rect(X0, 0, FW, H); ctx.clip();
            ctx.translate(X0 + (S.shake > 0 ? rnd(-1, 1) * S.shake * 10 : 0), S.shake > 0 ? rnd(-1, 1) * S.shake * 10 : 0);
            backdrop(ctx, ch, FH);
            // Fuera del vuelo (portada, ficha, pregunta, final) se muestra la nave de la época: con el pie crecido, el campo quedaría recortado
            if (S.mode !== 'play' && S.mode !== 'over') { illustration(ctx, S.mode === 'end' ? CH[N - 1] : ch, FH); ctx.restore(); return; }
            drawHazards(ctx, FH);
            S.foes.forEach(f => drawFoe(ctx, f, VOYAGE_FOES[f.k].r, f.k, S.T));
            if (S.boss) drawFoe(ctx, S.boss, S.boss.r, 'boss', S.T);
            ctx.fillStyle = '#8fd8ff';
            S.shots.forEach(b => { ctx.fillRect(px(b.x) - 1.5, px(b.y) - px(2.2), 3, px(2.2)); });
            S.bolts.forEach(b => { mDot(ctx, px(b.x), px(b.y), Math.max(2.2, px(b.r)), '#ff5a3c'); });
            if (S.mode !== 'over') {
                const blink = P.inv > 0 && Math.sin(S.T * 40) > 0 ? 0.35 : 1, st = stats();
                for (let i = 0; i < st.wings; i++) drawShip(ctx, ch, px(P.x + (i ? 9 : -9)), px(P.y + 2), px(2.1), P.tilt, 0.85);
                drawShip(ctx, ch, px(P.x), px(P.y), px(4), P.tilt, blink);
            }
            S.parts.forEach(p => { ctx.globalAlpha = 1 - p.t / p.life; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(px(p.x), px(p.y), Math.max(1, px(p.r)), 0, 7); ctx.fill(); });
            ctx.globalAlpha = 1;
            if (S.ring > 0) { ctx.strokeStyle = '#8fd8ff'; ctx.lineWidth = 4; ctx.globalAlpha = 1 - S.ring / 0.6; ctx.beginPath(); ctx.arc(px(P.x), px(P.y), px(S.ring / 0.6 * 120), 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
            S.floats.forEach(f => { ctx.globalAlpha = 1 - f.t / 0.9; mMono(ctx, f.text, px(f.x), px(f.y) - f.t * 22, 11, f.c, 'center', 600); });
            ctx.globalAlpha = 1;
            hud(ctx, ch);
            ctx.restore();
        }

        showTitle();
        return {
            state: S, player: P, input: keys,   // a la vista de las pruebas automáticas
            update, draw,
            /** Arrastre sobre el lienzo: la nave repite el movimiento del dedo */
            down(x, y) { if (S.mode === 'play') drag = { fx: x, fy: y, px: P.x, py: P.y, dx: 0, dy: 0 }; },
            move(x, y, pressed) { if (drag && pressed) { drag.dx = (x - drag.fx) / U; drag.dy = (y - drag.fy) / U; } },
            up() { drag = null; },
            destroy() { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); window.removeEventListener('blur', release); }
        };
    }
};
