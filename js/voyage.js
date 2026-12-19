// Línea de Universo 4D · js/voyage.js
// Campaña «Del primer vuelo a las estrellas»: juego vertical en el que se pilota una nave arrastrando el dedo; la nave dispara sola.
// Entre capítulo y capítulo, una narración y una pregunta. Los datos (capítulos, obstáculos, mejoras, ideas, armas) están en js/voyage-data.js.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

const VOYAGE_KEY = 'lu4d_voyage';
/**
 * Avance guardado de la campaña (solo en este dispositivo).
 * ch: capítulo por jugar (0 a 7) · max: capítulo más avanzado al que se ha llegado · up: grado de cada mejora
 * energy: energía sin gastar · pulse: pulsos disponibles · done: veces que se ha completado · ideas: ideas de época adoptadas (sus id)
 * arms: complementos de armas comprados (sus id) · arm: el que va equipado ('' si ninguno)
 */
function voyageLoad() {
    const s = lu4dStore.get(VOYAGE_KEY, null) || {}, N = VOYAGE_CHAPTERS.length;
    const int = (v, lo, hi, d) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, Math.floor(+v))) : d);
    const up = {};
    VOYAGE_UPGRADES.forEach(u => { up[u.id] = int(s.up && s.up[u.id], 0, u.cost.length, 0); });
    const ideas = Array.isArray(s.ideas) ? VOYAGE_IDEAS.map(d => d.id).filter(id => s.ideas.includes(id)) : [];
    const arms = Array.isArray(s.arms) ? VOYAGE_WEAPONS.map(d => d.id).filter(id => s.arms.includes(id)) : [];
    const arm = arms.includes(s.arm) ? s.arm : '';   // solo se puede llevar equipada un arma comprada
    return { ch: int(s.ch, 0, N - 1, 0), max: int(s.max, 0, N, 0), up, energy: int(s.energy, 0, 9999, 0), pulse: int(s.pulse, 0, 3, 1), done: int(s.done, 0, 9999, 0), ideas, arms, arm };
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
    fixedCanvas: true,   // sin pie reservado: en vuelo no hay botones debajo y el campo ocupa todo el alto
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
        const RATES = [0.26, 0.2, 0.155, 0.12];   // segundos entre disparos según el grado de «Cadencia»
        const MAX_PULSE = 3, HIT_R = 2.3;         // pulsos que se pueden guardar y radio de impacto de la nave (menor que su dibujo)

        let save = voyageLoad();
        const keys = { up: false, down: false, left: false, right: false };   // teclado (flechas o WASD): el mando táctil es el arrastre
        let drag = null, chipPtr = null;   // dedo que arrastra la nave y dedo que está pulsando «PULSO»
        const I = {};                      // ideas de época adoptadas: I.ejes, I.choque… (se rellena al despegar)
        const P = { x: 50, y: 90, hp: 100, max: 100, inv: 0, cool: 0, tilt: 0, wingCool: 0 };
        const S = { mode: 'title', ci: save.ch, T: 0, t: 0, help: 0, energy: save.energy, pulse: save.pulse,
                    foes: [], shots: [], bolts: [], haz: [], parts: [], floats: [], boss: null, bossDone: false, clearT: 0,
                    acc: 0, hazT: 0, hazSeen: false, wind: 0, windTo: 0, windT: 0, shake: 0, ring: 0, fired: 0, kills: 0, musL: -1,
                    beat: 0, waveT: 0, stage: false, moved: false, storm: 0,
                    arm: '', armCool: 0, cones: [], beam: null, orbA: 0, shield: 0, motes: [], blasts: [] };   // complemento de arma equipado y lo que va dejando en el campo   // storm: segundos con el obstáculo final delante (funde su fondo)   // beat: hitos alcanzados · waveT: cuenta atrás de la formación · stage: etapa de reserva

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
            list.push({ label: sfx.enabled ? 'Sonido: sí' : 'Sonido: no', fn: () => { sfx.enabled = !sfx.enabled; sfx.fx('select'); titleButtons(false); } });
            list.push({ label: sfx.musicOn ? 'Música: sí' : 'Música: no', fn: () => { sfx.setMusic(!sfx.musicOn); sfx.fx('select'); titleButtons(false); } });
            if (started) list.push({ label: confirmReset ? '¿Seguro? Borra avance y mejoras' : 'Empezar de nuevo', fn: () => {
                if (!confirmReset) { titleButtons(true); return; }
                lu4dStore.del(VOYAGE_KEY); save = voyageLoad(); S.ci = 0; S.help = 0; S.energy = save.energy; S.pulse = save.pulse;
                api.msg('Avance de la campaña borrado, con sus mejoras, ideas y armas. Tus respuestas y logros siguen en el informe.'); titleButtons(false);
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
            const idea = VOYAGE_IDEAS[S.ci], own = save.ideas.includes(idea.id);
            const arm = armOf(save.arm), fresh = armNew();
            const list = [{ label: 'Despegar', primary: true, fn: startChapter },
                          { label: `Idea: ${idea.n} · ${own ? 'adoptada ✓' : idea.cost || 'gratis'}`, fn: () => showIdea(S.ci) },
                          { label: `Arma: ${arm ? arm.n : 'ninguna'}${fresh ? ` · ${fresh} disponible${fresh > 1 ? 's' : ''}` : ''}`, fn: () => showArm(arm ? VOYAGE_WEAPONS.indexOf(arm) : Math.min(S.ci, armTop())) }];
            VOYAGE_UPGRADES.forEach(u => {
                const lv = save.up[u.id], cost = u.cost[lv];
                list.push({ label: cost == null ? `${u.n}: al máximo` : `${u.n} ${lv + 1} · ${cost}`, fn: () => buy(u) });
            });
            const els = api.buttons(list);
            wide([els[0], els[1], els[2]]);
            if (!own && S.energy >= idea.cost) els[1].style.borderColor = '#ffd166';   // se puede adoptar ya: se destaca
            els[1].setAttribute('aria-label', `Idea de la época: ${idea.n}, de ${idea.who}. ${own ? 'Ya adoptada.' : idea.cost ? `Cuesta ${idea.cost} de energía.` : 'Gratis.'} Abre su explicación.`);
            if (fresh) els[2].style.borderColor = '#ffd166';   // hay un arma de una época alcanzada que ya se puede comprar
            els[2].setAttribute('aria-label', `Complementos de armas. ${arm ? `Equipada: ${arm.n}.` : 'Ninguna equipada.'} Tienes ${save.arms.length} de ${VOYAGE_WEAPONS.length}${fresh ? `; ${fresh} más se pueden comprar ya` : ''}. Abre el arsenal.`);
            VOYAGE_UPGRADES.forEach((u, i) => {
                const e = els[i + 3], cost = u.cost[save.up[u.id]];
                e.style.flex = '1 1 40%';
                const icon = VOYAGE_ART.get('icon-' + u.id);   // icono en pixel art, si ya cargó
                if (icon) { const im = new Image(); im.src = icon.img.src; im.alt = ''; im.className = 'px-icon'; e.prepend(im); e.style.padding = '8px 6px'; }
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
        /**
         * Idea de una época: quién la tuvo, qué dice y qué hace en el juego. Se lee antes de adoptarla.
         * Desde aquí se repasan también las de los capítulos ya alcanzados, por si alguna quedó sin adoptar.
         */
        function showIdea(i) {
            const idea = VOYAGE_IDEAS[i], own = save.ideas.includes(idea.id), top = Math.min(N - 1, Math.max(save.max, S.ci));
            head(`Idea de ${CH[i].year} · ${VOYAGE_TAGS[idea.tag].n}`, idea.n);
            api.goal(`${idea.who}. ${idea.text}`);
            api.msg(`En el juego (metáfora): ${idea.fx} ${own ? 'Ya es tuya: te acompaña en todos los capítulos.' : idea.cost ? `Cuesta ${idea.cost} de energía; tienes ${Math.floor(S.energy)}.` : 'Es un regalo de la época: no cuesta energía.'}`);
            const list = [{ label: own ? 'Idea adoptada ✓' : idea.cost ? `Adoptar · ${idea.cost}` : 'Adoptar · gratis', primary: true, fn: () => adopt(i) }];
            if (top > 0) list.push({ label: '◀ Anterior', fn: () => showIdea((i + top) % (top + 1)) }, { label: 'Siguiente ▶', fn: () => showIdea((i + 1) % (top + 1)) });
            list.push({ label: 'Volver a la ficha', fn: () => showStory(S.ci) });
            const els = api.buttons(list);
            wide([els[0]]);
            els[0].disabled = own || S.energy < idea.cost;
        }
        function adopt(i) {
            const idea = VOYAGE_IDEAS[i];
            if (save.ideas.includes(idea.id) || S.energy < idea.cost) return;
            S.energy -= idea.cost; save.ideas.push(idea.id); save.energy = Math.floor(S.energy); persist();
            sfx.fx('upgrade');
            showIdea(i);
        }

        /**
         * Arsenal: complementos de armas. Cada uno nace de un concepto real (se lee antes de comprarlo) y hace algo distinto en vuelo.
         * Se desbloquea uno por capítulo alcanzado; se compra una vez y se lleva uno equipado, que se cambia gratis.
         */
        const armOf = id => VOYAGE_WEAPONS.find(d => d.id === id) || null;
        const armTop = () => Math.min(N - 1, Math.max(save.max, S.ci));   // último complemento desbloqueado
        /** Armas desbloqueadas, sin comprar, que ya alcanzan con la energía (para destacar el botón de la ficha) */
        const armNew = () => VOYAGE_WEAPONS.slice(0, armTop() + 1).filter(d => !save.arms.includes(d.id) && S.energy >= d.cost).length;
        function showArm(i) {
            const a = VOYAGE_WEAPONS[i], own = save.arms.includes(a.id), on = save.arm === a.id, top = armTop();
            head(`Arsenal · ${i + 1} de ${VOYAGE_WEAPONS.length} · ${CH[i].year} · ${VOYAGE_TAGS[a.tag].n}`, a.n);
            api.goal(a.text);
            const later = top < VOYAGE_WEAPONS.length - 1 ? ` La siguiente se desbloquea en el capítulo ${top + 2}.` : '';
            api.msg(`En el juego (metáfora): ${a.fx} ${on ? 'Va equipada: dispara sola en cada capítulo.' : own ? 'Ya es tuya: equípala para llevarla.' : `Cuesta ${a.cost} de energía; tienes ${Math.floor(S.energy)}.`} Solo se lleva un arma a la vez.${later}`);
            const list = [{ label: on ? 'Quitar el arma' : own ? 'Equipar' : `Comprar y equipar · ${a.cost}`, primary: !on, fn: () => (on ? equip('') : own ? equip(a.id) : buyArm(i)) }];
            if (top > 0) list.push({ label: '◀ Anterior', fn: () => showArm((i + top) % (top + 1)) }, { label: 'Siguiente ▶', fn: () => showArm((i + 1) % (top + 1)) });
            list.push({ label: 'Volver a la ficha', fn: () => showStory(S.ci) });
            const els = api.buttons(list);
            wide([els[0]]);
            els[0].disabled = !own && S.energy < a.cost;
            function equip(id) {
                save.arm = id; persist(); sfx.fx('select');
                showArm(i);
            }
        }
        function buyArm(i) {
            const a = VOYAGE_WEAPONS[i];
            if (save.arms.includes(a.id) || S.energy < a.cost) return;
            S.energy -= a.cost; save.arms.push(a.id); save.arm = a.id; save.energy = Math.floor(S.energy); persist();
            sfx.fx('upgrade');
            showArm(i);
        }

        // ---------- Mando: arrastre, pulso sobre el campo y teclado ----------
        // Sin botones debajo del campo: la nave se mueve arrastrando el dedo por cualquier parte y dispara sola.
        /** Botón «PULSO», dibujado sobre el campo abajo a la izquierda. Devuelve su caja en píxeles del lienzo */
        const chipBox = () => ({ x: X0 + 8, y: px(viewH()) - 54, w: 96, h: 46 });
        const inChip = (x, y) => { const c = chipBox(); return x >= c.x - 6 && x <= c.x + c.w + 6 && y >= c.y - 6 && y <= c.y + c.h + 8; };
        const KEYMAP = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
        const onKey = e => {
            if (S.mode !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return;
            const k = KEYMAP[e.key];
            if (k) { keys[k] = e.type === 'keydown'; S.moved = true; e.preventDefault(); }
            else if (e.type === 'keydown' && (e.key === 'x' || e.key === 'X')) pulse();
        };
        const release = () => { Object.keys(keys).forEach(k => { keys[k] = false; }); drag = null; chipPtr = null; };
        window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey); window.addEventListener('blur', release);

        // ---------- Partida ----------
        const stats = () => ({ rate: RATES[save.up.rate], guns: 1 + save.up.guns, wings: save.up.wing, max: 100 + 25 * save.up.hull + 25 * Math.min(3, S.help) });
        function startChapter() {
            const ch = CH[S.ci], st = stats();
            S.mode = 'play'; S.t = 0; S.acc = 0.6; S.boss = null; S.bossDone = false; S.clearT = 0; S.hazSeen = false; S.hazT = 7;
            S.wind = 0; S.windTo = 0; S.windT = 2; S.shake = 0; S.ring = 0; S.fired = 0; S.kills = 0; S.musL = -1;
            VOYAGE_IDEAS.forEach(d => { I[d.id] = save.ideas.includes(d.id); });
            S.beat = 0; S.waveT = 0; S.stage = I.etapas; S.moved = false; S.storm = 0;
            S.foes.length = S.shots.length = S.bolts.length = S.haz.length = S.parts.length = S.floats.length = 0;
            S.arm = ARM[save.arm] ? save.arm : ''; S.armCool = 1; S.cones.length = S.motes.length = S.blasts.length = 0; S.beam = null; S.orbA = 0; S.shield = 0;
            P.x = 50; P.max = st.max; P.hp = st.max; P.inv = 1.2; P.cool = 0; P.tilt = 0; P.wingCool = 0;
            release();
            head(`${S.ci + 1}/${N} · ${ch.title}`, ch.title, true);
            api.goal(`${ch.hud}. Esquiva o deshaz: ${ch.foe}.`);
            api.msg(S.help ? `Casco reforzado (+${25 * Math.min(3, S.help)}) para este intento. ${ch.hazard ? '' : ch.hazardMsg}` : (ch.hazard ? (FINE ? 'Flechas o WASD para moverte (o arrastra con el ratón): la nave dispara sola. X o el botón PULSO despejan la pantalla.' : 'Arrastra el dedo por la pantalla para mover la nave: dispara sola. Toca PULSO para despejar la pantalla.') : ch.hazardMsg));
            api.buttons([]);
            P.y = viewH() - 12;   // después de vaciar el pie: hasta entonces el escenario aún tiene el alto de la ficha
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
            P.hp -= d; P.inv = I.prioridad ? 1.6 : 0.9;   // I.prioridad (Hamilton): el respiro tras un golpe dura más
            shake(0.35); sfx.fx('base'); burst(P.x, P.y, '#ffd166', 8); float('-' + Math.round(d), P.x, P.y - 5, '#ff9d85');
            if (P.hp <= 0) { if (S.stage) dropStage(); else gameOver(); }
        }
        /** I.etapas (Tsiolkovski): una vez por capítulo, en vez de caer, la nave suelta una etapa y sigue con parte del casco */
        function dropStage() {
            S.stage = false; P.hp = Math.round(P.max * 0.4); P.inv = 2; S.bolts.length = 0;
            burst(P.x, P.y + 4, '#cbd5e1', 16, 34); float('etapa soltada', P.x, P.y - 8, '#8fd8ff'); sfx.fx('wave');
            api.msg('Etapa soltada: sigues con el 40 % del casco. Solo ocurre una vez por capítulo.', true);
        }
        function gain(e, x, y) {
            S.energy += e; float('+' + e, x, y, '#ffd166'); sfx.fx('pick');
        }
        function shoot() {
            const st = stats(), y = P.y - 4;
            const add = (dx, ang) => S.shots.push({ x: P.x + dx, y, vx: Math.sin(ang) * 125, vy: -Math.cos(ang) * 125, d: 10, p: I.luz ? 1 : 0 });   // p: obstáculos que aún puede atravesar (I.luz)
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
            sfx.fx('special'); shake(0.4);
        }
        function spawnFoe(k, x, y = -6) {
            const def = VOYAGE_FOES[k], hp = Math.round(def.hp * (1 + S.ci * 0.07));
            const f = { k, x: x == null ? rnd(8, 92) : x, y, hp, max: hp, age: 0, ph: rnd(0, 7), cool: def.fire ? def.fire * rnd(0.5, 1) : 0, hitT: 0 };
            f.x0 = f.x;
            if (def.move === 'dive') { const a = Math.atan2(P.y - f.y, clamp(P.x + rnd(-8, 8), 5, 95) - f.x); f.vx = Math.cos(a) * def.vy; f.vy = Math.sin(a) * def.vy; }
            if (def.move === 'hold') f.ty = viewH() * rnd(0.14, 0.34);
            S.foes.push(f);
        }
        const bolt = (x, y, ang, speed) => { if (S.bolts.length < 70) S.bolts.push({ x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, r: 1.15, d: 9 }); };
        const boltSpeed = () => (29 + S.ci * 1.4) * (I.tiempo ? 0.78 : 1);   // I.tiempo (Einstein): los disparos enemigos llegan más lentos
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
            S.kills++; burst(f.x, f.y, '#ff9d85', def.r > 5 ? 16 : 7); gain(def.e + (I.asistencia ? 1 : 0), f.x, f.y); sfx.fx('kill', 0, f.x / 100);   // I.asistencia (Minovitch y Flandro): +1 de energía
        }

        // ---------- Complementos de armas (VOYAGE_WEAPONS) ----------
        // Cada arma es una estrategia con su recarga: every (segundos entre usos; 0, actúa siempre) · fire (al usarse) · tick (en cada paso, opcional)
        // aim: solo se usa si hay algo delante, como las escoltas. Los números están medidos para sumar, no para sustituir a los cañones.
        const shotOf = (x, y, ang, speed, d, extra) => Object.assign({ x, y, vx: Math.sin(ang) * speed, vy: -Math.cos(ang) * speed, d, p: 0 }, extra);
        const targets = () => S.foes.filter(f => f.hp > 0).concat(S.boss ? [S.boss] : []);
        const radiusOf = f => (f === S.boss ? f.r : VOYAGE_FOES[f.k].r);
        const ARM = {
            // Hélices (Wright): dos disparos en diagonal que abren el abanico
            helice: { every: 0.8, aim: true, fire() { [-0.6, 0.6].forEach(a => S.shots.push(shotOf(P.x + Math.sign(a) * 2.6, P.y - 2, a, 120, 7, { p: I.luz ? 1 : 0 }))); } },
            // Estampido sónico: un cono de presión que avanza y daña una vez a cada cosa que alcanza
            sonico: { every: 2.4, aim: true, fire() { S.cones.push({ x: P.x, y: P.y - 3, r: 2, hit: [] }); sfx.fx('flip'); },
                tick(dt) {
                    S.cones = S.cones.filter(c => {
                        c.r += 62 * dt;
                        targets().forEach(f => {
                            const dx = f.x - c.x, dy = f.y - c.y, d = Math.hypot(dx, dy);
                            if (dy < 0 && Math.abs(dx) <= -dy * 0.8 + 2 && Math.abs(d - c.r) < 2.5 + radiusOf(f) && !c.hit.includes(f)) { c.hit.push(f); damage(f, 16); }
                        });
                        return c.r < 38;
                    });
                } },
            // Satélite en órbita (Newton): gira alrededor de la nave, deshace lo que toca y para los disparos enemigos
            orbita: { every: 0,
                tick(dt) {
                    S.orbA += dt * 4.2;
                    const o = orbPos();
                    targets().forEach(f => { if (Math.hypot(f.x - o.x, f.y - o.y) < radiusOf(f) + 1.6 && !(f.orbT > S.t)) { f.orbT = S.t + 0.4; damage(f, 12); sfx.fx('hit1', 0, o.x / 100); } });
                    S.bolts = S.bolts.filter(b => {
                        if (Math.hypot(b.x - o.x, b.y - o.y) >= b.r + 1.5) return true;
                        burst(b.x, b.y, '#8fd8ff', 3, 12);   // el satélite se interpone: el disparo enemigo se deshace
                        return false;
                    });
                } },
            // Rayo láser (Maiman): un instante de luz recta que daña todo lo que haya en la columna de la nave
            laser: { every: 2.8, aim: true, fire() {
                    S.beam = { x: P.x, y: P.y - 4, t: 0.3 };
                    targets().forEach(f => { if (f.y < P.y && Math.abs(f.x - P.x) < radiusOf(f) + 1.2) { damage(f, 22); burst(P.x, f.y, '#ff8ad8', 3, 16); } });
                    sfx.fx('flare');
                },
                tick(dt) { if (S.beam && (S.beam.t -= dt) <= 0) S.beam = null; } },
            // Corrección de rumbo (Voyager): disparos que buscan solos el obstáculo más cercano (ver tickShots)
            rumbo: { every: 1.3, aim: true, fire() { S.shots.push(shotOf(P.x, P.y - 4, 0, 90, 14, { home: true })); } },
            // Carga de antimateria: lenta; al tocar algo se aniquila y daña alrededor (ver explode)
            antimateria: { every: 3.6, aim: true, fire() { S.shots.push(shotOf(P.x, P.y - 4, 0, 70, 10, { blast: 12 })); } },
            // Escudo magnético: acumula hasta tres cargas; cada una devuelve un disparo enemigo que se acerque
            escudo: { every: 1.5, fire() { S.shield = Math.min(3, S.shield + 1); },
                tick() {
                    if (S.shield <= 0) return;
                    S.bolts = S.bolts.filter(b => {
                        if (S.shield <= 0 || Math.hypot(b.x - P.x, b.y - P.y) > 7.5) return true;
                        S.shield--; S.shots.push(shotOf(b.x, b.y, Math.atan2(-b.vx, b.vy), 110, 12));   // vuelve por donde vino
                        burst(b.x, b.y, '#8fd8ff', 5, 18); sfx.fx('jump', 0, b.x / 100);
                        return false;
                    });
                } },
            // Microagujero negro (ficción): una mota que sube, se para y durante unos segundos atrae y deshace lo que se acerca
            agujero: { every: 6, aim: true, fire() { S.motes.push({ x: P.x, y: P.y - 4, ty: Math.max(10, P.y - 34), life: 3 }); sfx.fx('swallow'); },
                tick(dt) {
                    S.motes = S.motes.filter(m => {
                        if (m.y > m.ty) { m.y = Math.max(m.ty, m.y - 40 * dt); return true; }
                        m.life -= dt;
                        S.foes.forEach(f => {
                            const dx = m.x - f.x, dy = m.y - f.y, d = Math.hypot(dx, dy);
                            if (d < 20 && d > 0.5) { const k = 28 * dt; f.x += dx / d * k; f.y += dy / d * k; if (f.x0 != null) f.x0 += dx / d * k; }   // tira más que lo que cae un obstáculo
                            if (d < 4.5 + VOYAGE_FOES[f.k].r * 0.5) damage(f, 60 * dt);
                        });
                        if (S.boss && Math.hypot(S.boss.x - m.x, S.boss.y - m.y) < S.boss.r + 6) damage(S.boss, 20 * dt);
                        S.bolts = S.bolts.filter(b => Math.hypot(b.x - m.x, b.y - m.y) >= 9);
                        return m.life > 0;
                    });
                } }
        };
        /** Posición del satélite en órbita: una elipse algo aplastada, para que no tape la nave */
        const orbPos = () => ({ x: P.x + Math.cos(S.orbA) * 8, y: P.y + Math.sin(S.orbA) * 6 });
        function tickArm(dt) {
            const a = ARM[S.arm];
            if (!a) return;
            if (a.every && (S.armCool -= dt) <= 0) {
                if (a.aim && !S.foes.length && !S.boss) S.armCool = 0;   // espera a que haya algo delante: dispara en cuanto aparezca
                else if (S.arm === 'escudo' && S.shield >= 3) S.armCool = 0;
                else { S.armCool = a.every; a.fire(); }
            }
            if (a.tick) a.tick(dt);
        }
        /** Carga de antimateria al tocar algo: se aniquila y daña a todo lo que hay a su alrededor */
        function explode(b) {
            S.foes.forEach(o => { if (o.hp > 0 && Math.hypot(o.x - b.x, o.y - b.y) < b.blast + VOYAGE_FOES[o.k].r) damage(o, 30); });
            if (S.boss && Math.hypot(S.boss.x - b.x, S.boss.y - b.y) < b.blast + S.boss.r) damage(S.boss, 30);
            burst(b.x, b.y, '#ff8ad8', 18, 40); burst(b.x, b.y, '#ffffff', 8, 24); sfx.fx('annih'); shake(0.15);
            S.blasts.push({ x: b.x, y: b.y, r: b.blast, t: 0 });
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
                    if (!h.hit && Math.abs(P.y - h.y) < 2.2 && Math.abs(P.x - h.gx) > h.gw / 2 - 1.5) { h.hit = true; hurt(I.choque ? 9 : 18); }   // I.choque (Mach)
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
            const on = k => keys[k];
            const dx = (on('right') ? 1 : 0) - (on('left') ? 1 : 0), dy = (on('down') ? 1 : 0) - (on('up') ? 1 : 0);
            const quick = I.ejes ? 1.25 : 1;   // I.ejes (hermanos Wright): la nave responde más rápido y el viento la empuja la mitad
            if (dx || dy) { const n = Math.hypot(dx, dy); P.x += dx / n * 56 * quick * dt; P.y += dy / n * 56 * quick * dt; }
            else if (drag) {   // arrastre relativo: la nave repite el movimiento del dedo sin quedar tapada por él
                const tx = drag.px + drag.dx, ty = drag.py + drag.dy, d = Math.hypot(tx - P.x, ty - P.y), step = 95 * quick * dt;
                if (d > 0.01) { P.x += (tx - P.x) / d * Math.min(d, step); P.y += (ty - P.y) / d * Math.min(d, step); }
            }
            P.x += S.wind * (I.ejes ? 0.5 : 1) * dt;
            const [ax, ay] = wellPull(P.x, P.y, I.asistencia ? 12 : 24);
            P.x += ax * dt; P.y += ay * dt;
            P.x = clamp(P.x, 5, 95); P.y = clamp(P.y, FH * 0.42, FH - 7);
            P.tilt += ((dx || Math.sign(S.wind) * 0.4) - P.tilt) * Math.min(1, dt * 9);
            P.inv = Math.max(0, P.inv - dt);
            if (I.giro && P.hp < P.max) P.hp = Math.min(P.max, P.hp + 0.8 * dt);   // I.giro (Bernal y O'Neill): el casco se repara solo
            // Disparo: siempre automático. El mando es solo táctil y no queda ningún botón que mantener pulsado
            P.cool -= dt;
            if (P.cool <= 0) { P.cool = stats().rate; shoot(); }
            // Escoltas: disparan solas cuando hay algo delante
            const st = stats();
            if (st.wings && (P.wingCool -= dt) <= 0 && (S.foes.length || S.boss)) {
                P.wingCool = 0.55;
                for (let i = 0; i < st.wings; i++) S.shots.push({ x: P.x + (i ? 9 : -9), y: P.y, vx: 0, vy: -125, d: 7, p: I.luz ? 1 : 0 });
            }
        }
        /**
         * Hito del capítulo: cierra una etapa. Se lee un dato comprobado, se repara una quinta parte del casco,
         * hay un respiro sin obstáculos nuevos y después llega una formación.
         */
        function reachBeat(ch) {
            const fact = ch.beats[S.beat++], heal = Math.round(P.max * 0.2);
            P.hp = Math.min(P.max, P.hp + heal);
            float('+' + heal + ' casco', P.x, P.y - 7, '#6ee7b7'); sfx.fx('upgrade');
            api.msg(fact);   // sin encabezado: el rótulo «ETAPA» del campo ya dice por cuál se va, y así el dato cabe en dos líneas
            S.acc = -2.2; S.waveT = 2.6;
        }
        /** Formación que sigue a cada hito: primero una fila con un hueco, después una cuña que se mece */
        function formation(ch, n) {
            if (n === 1) { const gap = Math.floor(rnd(0, 6)); for (let i = 0; i < 7; i++) if (i !== gap && i !== gap + 1) spawnFoe('drift', 11 + i * 13); }
            else { const k = ch.mix.zig ? 'zig' : 'drift'; for (let i = -2; i <= 2; i++) spawnFoe(k, 50 + i * 12, -6 - Math.abs(i) * 7); }
        }
        function tickFoes(dt, FH) {
            const ch = CH[S.ci];
            if (!S.boss && !S.bossDone) {
                if (S.beat < ch.beats.length && S.t >= ch.dur * (S.beat + 1) / (ch.beats.length + 1)) reachBeat(ch);
                if (S.waveT > 0 && (S.waveT -= dt) <= 0) formation(ch, S.beat);
            }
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
                if (b.home) steer(b, dt);   // «Corrección de rumbo»: gira poco a poco hacia el obstáculo más cercano
                b.x += b.vx * dt; b.y += b.vy * dt;
                if (b.y < -4 || b.y > FH + 4 || b.x < -4 || b.x > 104) return false;
                const B = S.boss;
                if (B && Math.hypot(b.x - B.x, b.y - B.y) < B.r + 0.9) { damage(B, b.d); burst(b.x, b.y, '#fff', 2, 14); if (b.blast) explode(b); return false; }
                for (const f of S.foes) {
                    if (f !== b.last && f.hp > 0 && Math.hypot(b.x - f.x, b.y - f.y) < VOYAGE_FOES[f.k].r + 0.9) {
                        damage(f, b.d); burst(b.x, b.y, '#fff', 2, 14); sfx.fx('hit1', 0, b.x / 100);
                        if (b.blast) { explode(b); return false; }
                        // I.choque (Mach): el impacto suelta una pequeña onda que daña a los obstáculos pegados
                        if (I.choque) S.foes.forEach(o => { if (o !== f && o.hp > 0 && Math.hypot(o.x - b.x, o.y - b.y) < VOYAGE_FOES[o.k].r + 6) damage(o, 4); });
                        // I.luz: el disparo atraviesa el primer obstáculo y sigue
                        if (b.p > 0) { b.p--; b.last = f; return true; }
                        return false;
                    }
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
        /** Gira la velocidad de un disparo guiado hacia el obstáculo más cercano que tenga delante (como mucho 3.5 rad/s) */
        function steer(b, dt) {
            let best = null, bd = 1e9;
            targets().forEach(f => { const d = Math.hypot(f.x - b.x, f.y - b.y); if (f.y < b.y + 6 && d < bd) { bd = d; best = f; } });
            if (!best) return;
            const sp = Math.hypot(b.vx, b.vy), cur = Math.atan2(b.vy, b.vx), want = Math.atan2(best.y - b.y, best.x - b.x);
            let da = want - cur; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
            const a = cur + clamp(da, -3.5 * dt, 3.5 * dt);
            b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp;
        }
        function tickFx(dt) {
            S.blasts = S.blasts.filter(e => (e.t += dt) < 0.35);
            S.parts = S.parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t < p.life; });
            S.floats = S.floats.filter(f => (f.t += dt) < 0.9);
            S.shake = Math.max(0, S.shake - dt);
            if (S.boss || S.bossDone) S.storm += dt * 0.5;
            if (S.ring > 0) { S.ring += dt; if (S.ring > 0.6) S.ring = 0; }
        }
        function update(dt) {
            S.T += dt;
            if (S.mode !== 'play') { tickFx(dt); return; }
            const FH = viewH();
            S.t += dt;
            tickPlayer(dt, FH); tickArm(dt); tickHazard(dt, FH); tickFoes(dt, FH); tickShots(dt, FH); tickFx(dt);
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
        }

        // ---------- Dibujo ----------
        const px = u => u * U;
        // Decorado fijo del fondo: se genera una vez
        const stars = Array.from({ length: 70 }, () => ({ x: Math.random() * 100, y: Math.random(), r: rnd(0.12, 0.42), v: rnd(0.3, 1) }));
        const clouds = Array.from({ length: 7 }, () => ({ x: Math.random() * 100, y: Math.random(), w: rnd(14, 30), v: rnd(0.5, 1) }));
        /**
         * Fondo ilustrado (assets/voyage/sky-*.png): cubre el campo y se desliza despacio de abajo arriba a medida que avanza el capítulo,
         * como quien gana altura. p: avance de 0 a 1 · alpha: opacidad (el fondo del obstáculo final entra fundiéndose)
         */
        function skyArt(ctx, art, FH, p, alpha) {
            const iw = art.img.naturalWidth, ih = art.img.naturalHeight, vh = px(FH);
            const k = Math.max(FW / iw, vh / ih * 1.15), w = iw * k, h = ih * k;
            const smooth = ctx.imageSmoothingEnabled;
            ctx.imageSmoothingEnabled = false; ctx.globalAlpha = alpha;
            ctx.drawImage(art.img, Math.round((FW - w) / 2), Math.round(-(h - vh) * (1 - p)), Math.round(w), Math.round(h));
            ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = smooth;
        }
        function backdrop(ctx, ch, FH) {
            const g = ctx.createLinearGradient(0, 0, 0, px(FH));
            g.addColorStop(0, ch.sky[0]); g.addColorStop(1, ch.sky[1]);
            ctx.fillStyle = HC ? '#05060c' : g; ctx.fillRect(0, 0, FW, px(FH));
            if (HC) return;   // contraste alto: fondo liso y oscuro
            const kind = ch.sky[2], t = REDUCED ? 0 : S.T, moving = S.mode === 'play' || S.mode === 'quiz' || S.mode === 'over';
            // Con ilustración: sustituye al degradado y a la Tierra o la Luna dibujadas; las nubes y las estrellas que se mueven siguen encima
            const n = CH.indexOf(ch) + 1, flying = S.mode === 'play' || S.mode === 'over';
            const art = VOYAGE_ART.get('sky-' + n), storm = VOYAGE_ART.get('sky-' + n + '-boss');
            const p = !flying ? 0 : S.boss || S.bossDone ? 1 : Math.min(1, S.t / ch.dur);
            if (art) skyArt(ctx, art, FH, REDUCED ? 0.5 : p, 1);
            if (storm && flying && S.storm > 0) skyArt(ctx, storm, FH, REDUCED ? 0.5 : Math.min(1, S.storm * 0.25), Math.min(1, S.storm));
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
                ctx.globalAlpha = (0.35 + 0.5 * s.v) * (art ? 0.6 : 1); ctx.fillStyle = streak && s.v > 0.6 ? '#bfe0ff' : '#eef1f6';
                if (streak) ctx.fillRect(px(s.x), px(y), Math.max(1, px(s.r * 0.6)), px(2 + s.v * 5));
                else { ctx.beginPath(); ctx.arc(px(s.x), px(y), Math.max(0.6, px(s.r)), 0, 7); ctx.fill(); }
            });
            ctx.globalAlpha = 1;
            if (art) return;
            if (kind === 'limb') {   // la curva de la Tierra bajo la cápsula
                const R = px(150), cy = px(FH) + R - px(16);
                const eg = ctx.createRadialGradient(FW / 2, cy, R - px(10), FW / 2, cy, R + px(3));
                eg.addColorStop(0, '#1f5fae'); eg.addColorStop(0.75, '#5fb1ff'); eg.addColorStop(1, 'rgba(95,177,255,0)');
                ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(FW / 2, cy, R + px(3), 0, 7); ctx.fill();
            }
            if (kind === 'moon') {
                if (storm && flying) ctx.globalAlpha = 1 - Math.min(1, S.storm);   // la Luna se apaga cuando entra el fondo de la tormenta solar
                ctx.fillStyle = '#9aa0ab'; ctx.beginPath(); ctx.arc(px(78), px(18), px(11), 0, 7); ctx.fill();
                ctx.fillStyle = '#7d838f'; [[74, 15, 2.2], [82, 20, 3], [77, 23, 1.6]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(px(x), px(y), px(r), 0, 7); ctx.fill(); });
                ctx.globalAlpha = 1;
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
        /** Nave de escolta: su propio sprite según la época; sin imagen, la nave del capítulo en pequeño */
        function drawEscort(ctx, ch, x, y, r, tilt, alpha) {
            const art = VOYAGE_ART.get('escort-' + VOYAGE_ART_ESCORTS.byChapter[S.ci]);
            if (!art) { drawShip(ctx, ch, x, y, r, tilt, alpha); return; }
            ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha;
            ctx.scale(1 - 0.16 * Math.min(1, Math.abs(tilt)), 1);   // igual que la nave: se estrecha al ladearse
            // Filo claro alrededor: son naves pequeñas y dos de ellas, oscuras; sin él se pierden sobre el espacio
            const size = VOYAGE_ART_ESCORTS.size * r, rim = Math.max(1, r * 0.09);
            ctx.globalAlpha = alpha * 0.55;
            [[-rim, 0], [rim, 0], [0, -rim], [0, rim]].forEach(([dx, dy]) => { ctx.save(); ctx.translate(dx, dy); VOYAGE_ART.draw(ctx, art, size, true); ctx.restore(); });
            ctx.globalAlpha = alpha;
            VOYAGE_ART.draw(ctx, art, size, false);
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
        /** Lo que deja en el campo el complemento de arma equipado: conos, rayo, satélite, escudo, motas y cargas */
        function drawArm(ctx, FH) {
            const t = REDUCED ? 0 : S.T;
            S.shots.forEach(b => {   // disparos guiados (naranja) y cargas de antimateria (rosa, con halo)
                if (b.home) mDot(ctx, px(b.x), px(b.y), Math.max(2.2, px(0.8)), '#ffb35c');
                else if (b.blast) { ctx.globalAlpha = 0.35; mDot(ctx, px(b.x), px(b.y), px(2.2), '#ff8ad8'); ctx.globalAlpha = 1; mDot(ctx, px(b.x), px(b.y), Math.max(2.5, px(1)), '#ffe3f4'); }
            });
            S.cones.forEach(c => {   // cono de presión: un arco que se abre hacia delante y se desvanece
                ctx.strokeStyle = '#eef1f6'; ctx.lineWidth = 2.5; ctx.globalAlpha = Math.max(0, 0.9 - c.r / 42);
                ctx.beginPath(); ctx.arc(px(c.x), px(c.y), px(c.r), -Math.PI / 2 - 0.67, -Math.PI / 2 + 0.67); ctx.stroke();
                ctx.globalAlpha = 1;
            });
            if (S.beam) {
                const a = S.beam.t / 0.3, x = px(S.beam.x);
                ctx.globalAlpha = 0.35 * a; ctx.fillStyle = '#ff8ad8'; ctx.fillRect(x - px(1.6), 0, px(3.2), px(S.beam.y));
                ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, 0, 2, px(S.beam.y));
                ctx.globalAlpha = 1;
            }
            S.blasts.forEach(e => { ctx.strokeStyle = '#ff8ad8'; ctx.lineWidth = 3; ctx.globalAlpha = 1 - e.t / 0.35; ctx.beginPath(); ctx.arc(px(e.x), px(e.y), px(e.r * (0.4 + e.t / 0.35 * 0.6)), 0, 7); ctx.stroke(); ctx.globalAlpha = 1; });
            S.motes.forEach(m => {   // mota oscura con anillos que giran hacia dentro
                const x = px(m.x), y = px(m.y), parked = m.y <= m.ty;
                if (parked) for (let i = 1; i <= 3; i++) { const k = ((i / 3 + t * 0.8) % 1); ctx.strokeStyle = '#c9a6ff'; ctx.globalAlpha = 0.5 * k; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, px(4 + 14 * k), 0, 7); ctx.stroke(); }
                ctx.globalAlpha = 1; mDot(ctx, x, y, px(parked ? 2.4 : 1.6), '#05060c');
                ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, px(parked ? 2.4 : 1.6), 0, 7); ctx.stroke();
            });
            if (S.mode !== 'play') return;
            if (S.arm === 'orbita') {
                const o = orbPos();
                ctx.strokeStyle = '#8fd8ff'; ctx.globalAlpha = 0.18; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(px(P.x), px(P.y), px(8), px(6), 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
                mDot(ctx, px(o.x), px(o.y), Math.max(2.5, px(1.1)), '#dfe6f2');
                ctx.fillStyle = '#8fd8ff'; ctx.fillRect(px(o.x) - px(2), px(o.y) - 1, px(4), 2);   // paneles solares
            }
            if (S.arm === 'escudo' && S.shield > 0) {   // un arco por carga alrededor de la nave
                ctx.strokeStyle = '#8fd8ff'; ctx.lineWidth = 2; ctx.globalAlpha = 0.75;
                for (let i = 0; i < S.shield; i++) { const a0 = t * 1.5 + i * 2.094; ctx.beginPath(); ctx.arc(px(P.x), px(P.y), px(7.5), a0, a0 + 1.5); ctx.stroke(); }
                ctx.globalAlpha = 1;
            }
        }
        function hud(ctx, ch) {
            const tag = tagOf(ch), bw = FW * 0.34, hp = clamp(P.hp / P.max, 0, 1);
            // Avance del capítulo: filete superior
            ctx.fillStyle = '#1c2233'; ctx.fillRect(0, 0, FW, 3);
            ctx.fillStyle = '#ffd166'; ctx.fillRect(0, 0, FW * (S.bossDone ? 1 : Math.min(1, S.t / ch.dur)), 3);
            // Hitos: muescas que parten el filete en etapas
            const parts = ch.beats.length + 1;
            ctx.fillStyle = '#05060c'; for (let i = 1; i < parts; i++) ctx.fillRect(FW * i / parts - 1, 0, 2, 3);
            mMono(ctx, S.boss || S.bossDone ? 'TRAMO FINAL' : `ETAPA ${Math.min(parts, S.beat + 1)}/${parts}`, 8, 40, 10, '#94a3b8', 'left');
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
            // Botón «PULSO»: el único mando que se ve. Se toca; el resto de la pantalla sirve para arrastrar la nave
            const c = chipBox(), cx = c.x - X0, ready = S.pulse > 0;
            // Si la nave o su escolta se meten debajo, el fondo del botón se aclara para no taparlas
            const under = px(P.x - 13) < cx + c.w && px(P.y + 6) > c.y;
            ctx.globalAlpha = (ready ? 0.92 : 0.5) * (under ? 0.3 : 1);
            ctx.fillStyle = chipPtr ? '#1c2233' : '#0b0e17'; mRound(ctx, cx, c.y, c.w, c.h, 12); ctx.fill();
            ctx.globalAlpha = ready ? 0.92 : 0.5;
            ctx.strokeStyle = chipPtr ? '#ffd166' : ready ? '#8fd8ff' : '#3a4256'; ctx.lineWidth = 1.5; mRound(ctx, cx, c.y, c.w, c.h, 12); ctx.stroke();
            mMono(ctx, `PULSO ×${S.pulse}`, cx + c.w / 2, c.y + c.h / 2, 12, ready ? '#eef1f6' : '#94a3b8', 'center', 600);
            ctx.globalAlpha = 1;
            // Arma equipada: nombre y recarga abajo a la derecha (solo se lee; no es un botón)
            const arm = armOf(S.arm);
            if (arm) {
                const a = ARM[S.arm], rx = FW - 8, ry = c.y + c.h / 2 - 7, bw2 = 64;
                const full = !a.every ? 1 : S.arm === 'escudo' ? S.shield / 3 : clamp(1 - S.armCool / a.every, 0, 1);
                const hidden = px(P.x + 13) > rx - bw2 && px(P.y + 6) > c.y;   // si la nave pasa por debajo, se aclara
                ctx.globalAlpha = hidden ? 0.3 : 0.9;
                mMono(ctx, arm.n.toUpperCase() + (S.arm === 'escudo' ? ` ×${S.shield}` : ''), rx, ry, 10, VOYAGE_TAGS[arm.tag].c, 'right', 600);
                ctx.fillStyle = '#1c2233'; mRound(ctx, rx - bw2, ry + 8, bw2, 4, 2); ctx.fill();
                ctx.fillStyle = full >= 1 ? '#ffd166' : '#8b98b5'; mRound(ctx, rx - bw2, ry + 8, Math.max(2, bw2 * full), 4, 2); ctx.fill();
                ctx.globalAlpha = 1;
            }
            // Recordatorio del mando hasta el primer movimiento
            if (!S.moved && S.t < 8 && S.mode === 'play') {
                ctx.globalAlpha = REDUCED ? 0.9 : 0.55 + 0.4 * Math.sin(S.T * 5);
                mMono(ctx, FINE ? 'FLECHAS O ARRASTRAR · DISPARA SOLA' : 'ARRASTRA PARA MOVER · DISPARA SOLA', FW / 2, px(P.y) - px(11), 10, '#ffd166', 'center', 600);
                ctx.globalAlpha = 1;
            }
        }
        /** Portada, fichas y final: la nave de la época, grande, en el centro de lo que queda a la vista */
        function illustration(ctx, ch, FH) {
            const cy = px(FH) / 2, r = clamp(px(FH) * 0.17, 14, 46);
            drawShip(ctx, ch, FW / 2, cy + Math.sin(S.T * 1.4) * (REDUCED ? 0 : 3), r, Math.sin(S.T * 0.8) * 0.3, 1);
            if (S.mode === 'quiz') mMono(ctx, 'CAPÍTULO SUPERADO', FW / 2, Math.max(12, cy - r * 2.2), 11, '#6ee7b7', 'center', 600);
            if (S.mode === 'story') {
                mMono(ctx, `ENERGÍA ${Math.floor(S.energy)} · PULSOS ${S.pulse} · IDEAS ${save.ideas.length}/${VOYAGE_IDEAS.length} · ARMAS ${save.arms.length}/${VOYAGE_WEAPONS.length}`, FW / 2, Math.max(12, cy - r * 2.2), 11, '#ffd166', 'center', 600);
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
            ctx.fillStyle = I.luz ? '#fff2b0' : '#8fd8ff';   // con «La luz empuja» los disparos son de luz
            S.shots.forEach(b => { if (!b.home && !b.blast) ctx.fillRect(px(b.x) - 1.5, px(b.y) - px(2.2), 3, px(2.2)); });
            drawArm(ctx, FH);
            S.bolts.forEach(b => { mDot(ctx, px(b.x), px(b.y), Math.max(2.2, px(b.r)), '#ff5a3c'); });
            if (S.mode !== 'over') {
                const blink = P.inv > 0 && Math.sin(S.T * 40) > 0 ? 0.35 : 1, st = stats();
                for (let i = 0; i < st.wings; i++) drawEscort(ctx, ch, px(P.x + (i ? 9 : -9)), px(P.y + 2), px(2.1), P.tilt, 1);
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
            state: S, player: P, input: keys, pulseBox: chipBox,   // a la vista de las pruebas automáticas
            update, draw,
            /**
             * Mando táctil. Arrastre sobre el lienzo: la nave repite el movimiento del dedo. Un toque en «PULSO» lo lanza.
             * id: identificador del puntero, para que un dedo arrastre mientras otro toca el pulso.
             */
            down(x, y, id) {
                if (S.mode !== 'play') return;
                if (inChip(x, y)) { chipPtr = { id }; return; }
                drag = { id, fx: x, fy: y, px: P.x, py: P.y, dx: 0, dy: 0 };
            },
            move(x, y, pressed, id) {
                if (!drag || !pressed || drag.id !== id) return;
                drag.dx = (x - drag.fx) / U; drag.dy = (y - drag.fy) / U;
                if (Math.hypot(drag.dx, drag.dy) > 2) S.moved = true;
            },
            up(x, y, id) {
                if (chipPtr && chipPtr.id === id) { chipPtr = null; if (inChip(x, y)) pulse(); }
                else if (drag && drag.id === id) drag = null;
            },
            cancel(id) { if (chipPtr && chipPtr.id === id) chipPtr = null; else if (drag && drag.id === id) drag = null; },
            destroy() { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); window.removeEventListener('blur', release); }
        };
    }
};
