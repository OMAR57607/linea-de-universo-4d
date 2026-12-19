// Línea de Universo 4D · js/battle.js
// Motor de la batalla en un carril: economía, enemigos, fenómenos, movimientos especiales, preguntas, tutorial y dibujo.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

function makeBattle(kind) {
  const cfg = BATTLE_LEVELS[kind];
  return {
    kicker: cfg.kicker,
    title: cfg.title,
    skipLabel: 'Salir de la batalla',
    footMin: 104, fixedCanvas: true,
    layout: 'compact battle',   // cabecera reducida y aviso con tope de alto: el campo de juego conserva su sitio en teléfonos
    create(api) {
        const { U, ORDER, E, L } = cfg;
        // Dificultad elegida (fácil, normal o reto): cambia la vida de las dos bases, el ritmo de enemigos y la frecuencia de fenómenos
        const daily = pendingDaily; pendingDaily = null;   // reto del día: reglas de «normal» más su condición especial
        const diffOf = d => daily ? Object.assign({}, BATTLE_DIFFS.normal, daily.mod.d, { n: 'Reto del día', tip: `Reto del día · ${daily.mod.n}: ${daily.mod.tip} No cambia tus mejores tiempos ni tus estrellas.` }) : BATTLE_DIFFS[d];
        let diff = daily ? 'normal' : battleDiff(), D = diffOf(diff), hard = diff === 'reto', FOCUS_HP = cfg.focusHp, STAR_HP = 700;
        const hardMod = k => (hard && cfg.hard && cfg.hard[k]) || 1;   // ajuste propio del nivel en reto (ritmo de enemigos, vida del foco, separación de fenómenos)
        const HZ_GAP = (cfg.hzGap || 1) * hardMod('hz');   // separación de los fenómenos propia del nivel (el nivel 1, de iniciación, los espacia más)
        const TUT_KEY = 'lu4d_tut', TUT_MAX = 75;   // tutorial guiado del nivel 1 (solo la primera vez) y segundos tras los que se da por visto
        const HZ = cfg.hazards || [], HZ_WARN = 4;   // fenómenos del nivel y segundos de aviso previo
        const WORM_A = 0.78, WORM_B = 0.34;          // bocas del agujero de gusano: junto al foco y junto a tu base
        const STARS_KEY = cfg.bestKey.replace('_best', '_stars');
        const readNum = k => { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } };
        const saveNum = (k, v) => { try { localStorage.setItem(k, String(v)); } catch (e) { /* sin almacenamiento */ } };
        const FE_COLOR = cfg.finalColor;
        const SLOTS = ORDER.slice(0, 5);     // los cinco botones de unidad
        const sym = k => (U[k] && U[k].sym) || k;
        // Texto dentro de la figura: solo donde cabe y ayuda (símbolo del átomo, velocidad de la nave)
        const spriteLabel = k => (U[k].v != null || /^(H|He|C|O|Si)$/.test(k) ? sym(k) : '');                                              // texto corto de la unidad
        Object.values(U).forEach(u => { if (u.v != null) u.g = Math.sqrt(1 - u.v * u.v); });   // dilatación por velocidad: √(1 − v²/c²)
        // Economía por paso (0 a 4): cada mejora da más energía por segundo
        const RATE = [6, 8, 10, 12.5, 15], CAP = [100, 150, 200, 260, 320];
        const FUSE_COST = [60, 110, 170, 240, cfg.finalCost];   // cuatro mejoras y, al final, el paso que cambia las reglas
        const Q_CD = 22;
        const TOP = 62;
        /**
         * Alto del campo a la vista y altura del carril. El lienzo se mide al abrir la batalla, pero después el pie crece
         * (botones de unidades, avisos largos) y recorta el lienzo por abajo, justo donde está el carril.
         * Por eso, en cada cuadro, el campo se reacomoda a lo que queda visible y el carril nunca queda tapado.
         */
        const stageEl = document.getElementById('mini-canvas').parentElement;
        let FH = api.H, laneY = TOP + (api.H - TOP) * 0.6;
        function fit() {
            FH = Math.max(TOP + 110, Math.min(api.H, stageEl.clientHeight || api.H));
            laneY = TOP + (FH - TOP) * 0.6;
        }
        const px = x => 38 + x * (api.W - 76);
        /** Dilatación gravitacional real: r va de 6.15 r_s (junto a tu estrella) a 1.15 r_s (junto al agujero negro). Sin agujero negro no hay efecto. */
        const holeDil = x => { if (!cfg.hole) return 1; const r = 1.15 + (1 - Math.max(0, Math.min(1, x))) * 5; return Math.sqrt(1 - 1 / r); };
        /** Pozo del agujero negro errante: misma fórmula √(1 − r_s/r), centrada en donde va pasando; lejos de él no hay efecto (×1) y en su centro ×0.5 */
        const well = x => {
            const h = S && S.hz;
            if (!h || h.k !== 'rogue' || h.phase !== 'on') return 1;
            const r = 1.25 + Math.abs(x - h.x) * 16, f = Math.min(1, Math.sqrt(1 - 1 / r) / 0.9);
            return 1 - Math.min(1, h.t / 1.5) * (1 - f);   // entra poco a poco
        };
        const dil = x => holeDil(x) * well(x);

        const SP_CD = 40, FSP_WARN = 3;   // recarga del movimiento especial y segundos de aviso del contraataque del foco
        // Contraataque del foco según la dificultad: fracciones de vida en que lo usa, daño (fracción de la vida máxima) y refuerzos
        const FSP_BY = { facil: { at: [0.4], hit: 0.12, q: ['rayo'] }, normal: { at: [0.7, 0.35], hit: 0.15, q: ['ruido', 'rayo'] }, reto: { at: [0.7, 0.35], hit: 0.2, q: ['ruido', 'ruido', 'rayo'] } };
        let S, btnEls = {}, lastBtnKey = '';
        // Quien pide menos movimiento en su sistema no ve temblor ni fondo en movimiento, y ve la mitad de partículas
        const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        const rnd = (a, b) => a + Math.random() * (b - a);
        /** Chispas: n partículas del color c que salen del punto (x del carril, oy) */
        function burst(x, oy, c, n, speed = 70) {
            if (REDUCED) n = Math.ceil(n / 2);
            for (let i = 0; i < n && S.parts.length < 150; i++) {
                const a = Math.random() * 6.283, v = rnd(0.3, 1) * speed;
                S.parts.push({ x: px(x), y: laneY + oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, t: 0, life: rnd(0.25, 0.6), c, r: rnd(1, 2.4) });
            }
        }
        /** Texto que sube y se desvanece (daño grande, energía ganada); X e Y en píxeles del lienzo */
        const floatText = (txt, X, Y, c) => { if (S.floats.length < 12) S.floats.push({ txt, x: X, y: Y, t: 0, c }); };
        const shake = (amount, time) => { if (!REDUCED) { S.shake = Math.max(S.shake, time); S.shakeAmp = Math.max(S.shakeAmp || 0, amount); } };
        /** Fondo del nivel: se generan sus elementos una sola vez y se animan despacio, por detrás del carril */
        const BG = (() => {
            const W = api.W, H = api.H, n = k => Array.from({ length: k }, (_, i) => ({ x: Math.random() * W, y: TOP + Math.random() * (H - TOP - 24), z: rnd(0.3, 1), ph: Math.random() * 7, i }));
            const FORMULAS = ['E = mc²', 'dτ = dt·√(1 − v²/c²)', 'ψ', '?', 'r_s = 2GM/c²', 'Δx·Δp ≥ ħ/2', '¿hecho o hipótesis?', '∞'];
            return { stars: n(cfg.bg === 'board' ? 0 : cfg.bg === 'ocean' ? 26 : 64), bubbles: n(cfg.bg === 'ocean' ? 16 : 0), notes: n(cfg.bg === 'board' ? FORMULAS.length : 0).map((o, i) => Object.assign(o, { txt: FORMULAS[i] })) };
        })();
        function drawBackdrop(ctx, W, H, t) {
            const tt = REDUCED ? 0 : t;
            ctx.save();
            ctx.beginPath(); ctx.rect(0, TOP - 5, W, H - TOP + 5); ctx.clip();
            if (cfg.bg === 'stars' || cfg.bg === 'warp') {
                if (cfg.bg === 'stars') {
                    // Nebulosa: dos manchas de color muy tenues
                    [[W * 0.28, TOP + (H - TOP) * 0.3, '92,200,255'], [W * 0.6, TOP + (H - TOP) * 0.75, '183,156,255']].forEach(([x, y, col]) => {
                        const g = ctx.createRadialGradient(x, y, 4, x, y, W * 0.4);
                        g.addColorStop(0, `rgba(${col},0.10)`); g.addColorStop(1, `rgba(${col},0)`);
                        ctx.fillStyle = g; ctx.fillRect(0, TOP, W, H - TOP);
                    });
                }
                BG.stars.forEach(o => {
                    const sp = cfg.bg === 'warp' ? 60 * o.z : 3 * o.z, x = ((o.x - tt * sp) % W + W) % W;
                    ctx.globalAlpha = (0.25 + 0.45 * o.z) * (0.7 + 0.3 * Math.sin(tt * 2 + o.ph));
                    ctx.fillStyle = o.i % 7 === 0 ? '#ffd9a0' : '#cfe8ff';
                    // En el nivel de los viajeros las estrellas se estiran en la dirección del viaje
                    if (cfg.bg === 'warp') ctx.fillRect(x, o.y, 3 + o.z * 14, o.z > 0.7 ? 1.4 : 1);
                    else { ctx.beginPath(); ctx.arc(x, o.y, 0.5 + o.z * 0.9, 0, 7); ctx.fill(); }
                });
            } else if (cfg.bg === 'ocean') {
                // Cielo con pocas estrellas arriba y océano primitivo bajo el carril
                BG.stars.forEach(o => { if (o.y < laneY - 40) { ctx.globalAlpha = 0.2 + 0.3 * o.z; ctx.fillStyle = '#cfe8ff'; ctx.beginPath(); ctx.arc(o.x, o.y, 0.5 + o.z * 0.7, 0, 7); ctx.fill(); } });
                ctx.globalAlpha = 1;
                const g = ctx.createLinearGradient(0, laneY + 26, 0, H);
                g.addColorStop(0, 'rgba(47,168,234,0.20)'); g.addColorStop(1, 'rgba(15,60,110,0.05)');
                ctx.fillStyle = g; ctx.fillRect(0, laneY + 27, W, H - laneY - 27);
                ctx.strokeStyle = 'rgba(143,216,255,0.35)'; ctx.lineWidth = 1; ctx.beginPath();
                for (let x = 0; x <= W; x += 6) ctx[x ? 'lineTo' : 'moveTo'](x, laneY + 30 + Math.sin(x * 0.06 + tt * 1.5) * 1.6);
                ctx.stroke();
                BG.bubbles.forEach(o => {
                    const span = H - laneY - 40, y = H - 14 - ((tt * 9 * o.z + o.ph * 30) % span);
                    ctx.globalAlpha = 0.35 * o.z; ctx.strokeStyle = '#8fd8ff'; ctx.beginPath(); ctx.arc(o.x + Math.sin(tt + o.ph) * 3, y, 1 + o.z * 2, 0, 7); ctx.stroke();
                });
                // Tras el impacto del asteroide el cielo se oscurece de polvo
                if (S.nova) { ctx.globalAlpha = 0.16; ctx.fillStyle = '#7a4a2a'; ctx.fillRect(0, TOP, W, laneY + 26 - TOP); }
            } else if (cfg.bg === 'board') {
                // Pizarra: cuadrícula tenue y fórmulas a medio borrar
                ctx.globalAlpha = 0.06; ctx.fillStyle = '#eef1f6';
                for (let x = 20; x < W; x += 40) ctx.fillRect(x, TOP, 1, H - TOP);
                for (let y = TOP + 20; y < H; y += 40) ctx.fillRect(0, y, W, 1);
                BG.notes.forEach(o => { ctx.globalAlpha = 0.10 + 0.05 * Math.sin(tt * 0.8 + o.ph); mMono(ctx, o.txt, 50 + (o.i % 2) * (W - 170) + Math.sin(tt * 0.3 + o.ph) * 6, TOP + 30 + o.i * ((H - TOP - 70) / 8), 11, '#eef1f6', 'left'); });
            }
            ctx.restore();
        }
        const QS = cfg.QS.concat(cfg.quizLevel ? QUIZ_BANK[cfg.quizLevel] : []);   // preguntas propias más, si se indica, las del cuestionario del nivel
        const qOrder = QS.map((_, i) => i).sort(() => Math.random() - 0.5);
        const qAsked = new Set();   // preguntas ya hechas en esta sesión de batalla: no se repiten hasta agotar el banco
        /** Siguiente pregunta: si acaba de pasar algo (fenómeno, movimiento especial o contraataque), una sobre eso; si no, la siguiente del orden al azar */
        function nextQuestion() {
            if (qAsked.size >= QS.length) qAsked.clear();
            let i = S.cue ? qOrder.find(j => !qAsked.has(j) && (QS[j].hz === S.cue || QS[j].ev === S.cue)) : undefined;
            const linked = i !== undefined;
            if (!linked) i = qOrder.find(j => !qAsked.has(j));
            S.cue = null; qAsked.add(i);
            return { Q: QS[i], linked };
        }
        // Mejor tiempo por dificultad (claves …_facil, …_normal y …_reto). La clave antigua, sin dificultad, cuenta como «normal»
        const bestKeyOf = d => cfg.bestKey.replace('_best', '_' + d);
        const bestOf = d => readNum(bestKeyOf(d)) || (d === 'normal' ? readNum(cfg.bestKey) : 0);
        let best = bestOf(diff);
        const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

        function reset() {
            S = { mode: 'intro', T: 0, energy: 50, tier: 0, nova: false, novaT: -1, starHp: STAR_HP, focusHp: FOCUS_HP,
                  units: [], foes: [], ghosts: [], seen: {}, fx: [], cds: Object.fromEntries(Object.keys(U).map(k => [k, 0])), qcd: 8, spawnT: 5, boss: false, asked: 0, right: 0,
                  hz: null, hzT: 26, hzN: 0,           // fenómeno activo, segundos hasta el siguiente y cuántos van
                  wave: 0, waveT: 45, queue: [], queueT: 0, kills: 0, hurt: 0,
                  parts: [], shots: [], floats: [], shake: 0, shakeAmp: 0, musL: 0, musHold: 0, full: false,
                  spcd: SP_CD / 2, shieldT: 0, boostT: 0, fsp: null, fspN: 0 };   // movimientos especiales: recarga propia, efectos en curso y contraataque del foco   // capa de detalle: partículas, proyectiles, textos, temblor y tensión de la música
            sfx.stopMusic();   // oleadas numeradas: aviso, y enemigos que salen en fila
            api.goal(cfg.goal);
            api.msg(daily ? D.tip : cfg.introMsg);
            introButtons();
            btnEls = {}; lastBtnKey = '';
        }

        /** Fija la dificultad y recalcula lo que depende de ella */
        function setDiff(d) {
            diff = d; D = diffOf(d); hard = d === 'reto'; best = daily ? 0 : bestOf(d);
            if (!daily) { try { localStorage.setItem(BATTLE_DIFF_KEY, d); } catch (e) { /* sin almacenamiento */ } }
            FOCUS_HP = Math.round(cfg.focusHp * D.focus * hardMod('focus'));
            STAR_HP = Math.round(700 * D.base);
        }

        /** Pantalla previa: empezar, selector de dificultad, sonido y cambio de nivel */
        function introButtons() {
            const diffs = daily ? [] : Object.keys(BATTLE_DIFFS);   // el reto del día no deja elegir dificultad
            const list = [{ label: `Empezar batalla · ${D.n.toLowerCase()}`, primary: true, fn: start }]
                .concat(diffs.map(d => ({ label: BATTLE_DIFFS[d].n + (bestOf(d) ? ' ✓' : ''), fn: () => { setDiff(d); sfx.fx('select'); api.msg(D.tip); introButtons(); } })))
                .concat([{ label: sfx.enabled ? 'Sonido: sí' : 'Sonido: no', fn: () => { sfx.enabled = !sfx.enabled; sfx.fx('select'); introButtons(); } },
                         { label: sfx.musicOn ? 'Música: sí' : 'Música: no', fn: () => { sfx.setMusic(!sfx.musicOn); sfx.fx('select'); introButtons(); } }])
                .concat(daily ? [] : Object.keys(BATTLE_LEVELS).filter(k => k !== kind).map(k => ({ label: BATTLE_LEVELS[k].short, fn: () => api.switchTo(k) })));
            const els = api.buttons(list);
            els[0].style.flex = '1 1 100%';
            els.slice(1).forEach(e => { e.style.fontSize = '12.5px'; e.style.padding = '6px 4px'; });
            // Selector de dificultad: tres botones en una fila; el elegido se marca con borde y aria-pressed
            diffs.forEach((d, i) => {
                const e = els[1 + i], on = d === diff;
                e.style.flex = '1 1 28%';
                e.setAttribute('aria-pressed', on ? 'true' : 'false');
                e.setAttribute('aria-label', `Dificultad ${BATTLE_DIFFS[d].n.toLowerCase()}${on ? ', elegida' : ''}`);
                if (on) { e.style.borderColor = '#ffd166'; e.style.color = '#ffd166'; e.style.fontWeight = '800'; }
            });
            // Fila propia para sonido y música
            [[1 + diffs.length, sfx.enabled], [2 + diffs.length, sfx.musicOn]].forEach(([i, on]) => { els[i].style.flex = '1 1 40%'; els[i].setAttribute('aria-pressed', on ? 'true' : 'false'); });
        }

        /**
         * Tutorial guiado del nivel 1: cuatro pasos, cada uno resalta un botón y espera a que se use.
         * Mientras dura no llegan oleadas ni fenómenos, y en el primer paso tampoco enemigos.
         */
        const TUTORIAL = [
            { btn: 'slot', done: () => S.sent > 0,  msg: 'Tutorial 1 de 4 · Toca el botón del hidrógeno (H) para enviar tu primer átomo. Cada unidad cuesta energía.' },
            { btn: 'fuse', done: () => S.tier > 0,  msg: 'Tutorial 2 de 4 · Tu estrella produce energía sola. Cuando el botón «Fusionar» se ilumine, púlsalo: ganarás más energía por segundo y una unidad nueva.' },
            { btn: 'ask',  done: () => S.asked > 0, msg: 'Tutorial 3 de 4 · Pulsa «Pregunta». La batalla se pausa; si aciertas, un destello golpea a todos los enemigos y recibes energía.', prep: () => { S.qcd = 0; } },
            { btn: 'sp',   done: () => S.spcd > SP_CD - 2, msg: 'Tutorial 4 de 4 · «Llamarada solar» es tu movimiento especial: no cuesta energía y se recarga solo. Úsalo ahora.', prep: () => { S.spcd = 0; } }
        ];
        function tickTutorial() {
            if (S.tut == null) return;
            S.waveT = Math.max(S.waveT, 12); S.hzT = Math.max(S.hzT, 12);
            if (S.tut === 0) S.spawnT = Math.max(S.spawnT, 1.5);
            const timeout = S.T > TUT_MAX;
            if (!timeout && !TUTORIAL[S.tut].done()) return;
            S.tut++;
            if (timeout || S.tut >= TUTORIAL.length) {
                S.tut = null; lu4dStore.set(TUT_KEY, 1);
                if (!timeout) api.msg('Tutorial terminado. A partir de ahora llegan oleadas y fenómenos: siempre avisan antes y dicen si son un hecho o una hipótesis. ¡Apaga el foco de desorden!');
            } else { const t = TUTORIAL[S.tut]; if (t.prep) t.prep(); api.msg(t.msg); }
            lastBtnKey = '';
        }

        /** Arranca la partida con la dificultad elegida */
        function start() {
            setDiff(diff);
            S.focusHp = FOCUS_HP; S.starHp = STAR_HP;
            S.hzT = D.hz[0] * HZ_GAP; S.waveT = D.wave[0];
            S.mode = 'play';
            battleButtons();
            api.msg(diff === 'normal' && !daily ? cfg.startMsg : D.tip + ' ' + cfg.startMsg);
            // Tutorial guiado: solo en el nivel 1, la primera vez y si aún no se ha ganado
            if (kind === 'battle' && !daily && !lu4dStore.get(TUT_KEY, 0) && !battleWon(1)) { S.tut = 0; api.msg(TUTORIAL[0].msg); }
            sfx.fx('wave');
        }

        /** Unidad de cada botón: tras el paso final, un nivel puede sustituir una por otra (dinosaurios → mamíferos) */
        const slotKey = i => (S.nova && cfg.finalSwap && cfg.finalSwap[SLOTS[i]]) || SLOTS[i];

        function battleButtons() {
            const list = SLOTS.map((_, i) => ({ label: slotKey(i), fn: () => deploy(slotKey(i)) }));
            list.push({ label: 'Mejorar', fn: fuse });
            list.push({ label: 'Pregunta', fn: ask });
            list.push({ label: cfg.special.n, fn: special });
            const els = api.buttons(list);
            btnEls = { slots: els.slice(0, 5), fuse: els[5], ask: els[6], sp: els[7] };
            els[7].style.flex = '1 1 100%';
            btnEls.slots.forEach(e => { e.style.flex = '1 1 16%'; e.style.padding = '4px 2px'; e.style.lineHeight = '1.15'; });
            els[5].style.flex = els[6].style.flex = '1 1 45%';
            lastBtnKey = '';
            syncButtons();
        }

        /** Actualiza textos y estado de los botones solo cuando algo cambia (no en cada cuadro) */
        function syncButtons() {
            if (S.mode !== 'play' || !btnEls.fuse) return;
            const st = {};
            SLOTS.forEach((_, i) => {
                const k = slotKey(i), locked = i > Math.min(S.tier, 4);
                st[i] = k + (locked ? 'L' : S.cds[k] > 0 ? 'C' : S.energy < U[k].cost ? 'E' : 'ok');
            });
            const fCost = FUSE_COST[Math.min(S.tier, 4)];
            const capped = S.nova || (cfg.noFinal && S.tier >= 4);   // ya no hay más pasos
            st.fuse = capped ? 'N' : S.energy >= fCost ? 'ok' : 'E';
            st.ask = S.qcd > 0 ? Math.ceil(S.qcd) : 'ok';
            st.sp = S.spcd > 0 ? Math.ceil(S.spcd) : 'ok';
            const key = JSON.stringify(st) + S.tier + (S.tut == null ? '' : 't' + S.tut);
            if (key === lastBtnKey) return;
            lastBtnKey = key;
            btnEls.slots.forEach((e, i) => {
                const k = slotKey(i), u = U[k], locked = st[i].endsWith('L');
                e.disabled = !st[i].endsWith('ok');
                e.setAttribute('aria-label', locked ? `${u.n}: todavía no disponible` : `Enviar ${u.n}${u.tag ? ' (' + u.tag + ')' : ''}, cuesta ${u.cost} de energía`);
                // Figura de la unidad (la misma del carril) y, debajo, su símbolo y su costo
                // (el lienzo va dentro de un marco de tamaño fijo: la regla «.mini-btn canvas» lo estira al 100 % de ese marco)
                const icon = `<span aria-hidden="true" style="display:block;width:36px;height:22px;margin:0 auto 1px;${locked ? 'opacity:.35' : ''}"><canvas width="72" height="44"></canvas></span>`;
                e.innerHTML = icon + (locked
                    ? `<span style="display:block;font:400 10px 'IBM Plex Mono',monospace;color:#94a3b8">${sym(k)} · ${L.locked}</span>`
                    : `<span style="display:block;font:400 10px 'IBM Plex Mono',monospace;color:#cbd5e1"><b style="color:${u.c}">${sym(k)}</b> · ${u.cost}</span>`);
                const ic = e.querySelector('canvas').getContext('2d');
                ic.setTransform(2, 0, 0, 2, 36, 22);
                (BATTLE_SPRITES[k] || BATTLE_SPRITES.burst)(ic, k === 'Di' ? 5.5 : 6.5, 1.3, u.c, spriteLabel(k), { ph: 0 }, u);
            });
            const f = btnEls.fuse;
            f.disabled = st.fuse !== 'ok';
            f.className = 'mini-btn' + (st.fuse === 'ok' ? ' primary' : '');
            f.textContent = capped ? L.done : S.tier < 4 ? cfg.upLabel(ORDER[S.tier + 1], fCost) : cfg.finalLabel(fCost);
            const a = btnEls.ask;
            a.disabled = st.ask !== 'ok';
            a.textContent = st.ask === 'ok' ? 'Pregunta: destello' : `Pregunta en ${st.ask} s`;
            const sp = btnEls.sp;
            sp.disabled = st.sp !== 'ok';
            sp.className = 'mini-btn' + (st.sp === 'ok' ? ' primary' : '');
            sp.textContent = st.sp === 'ok' ? `★ ${cfg.special.n}` : `${cfg.special.n} en ${st.sp} s`;
            // Tutorial: el botón del paso en curso late
            const hot = S.tut == null ? '' : TUTORIAL[S.tut].btn;
            [[btnEls.slots[0], 'slot'], [f, 'fuse'], [a, 'ask'], [sp, 'sp']].forEach(([e, name]) => e.classList.toggle('tut-hot', hot === name));
        }

        /**
         * Movimiento especial de la base (uno por nivel, con recarga propia y sin costo de energía):
         * blast = daña y aturde a los enemigos cercanos · shield = la base no recibe daño · boost = las unidades avanzan al doble.
         */
        function special() {
            const sp = cfg.special;
            if (S.mode !== 'play' || S.spcd > 0) return;
            S.spcd = SP_CD; S.cue = 'special';
            if (sp.kind === 'blast') {
                S.foes.forEach(f => { if (f.x <= sp.reach) { f.hp -= sp.dmg; f.stun = sp.stun; f.hitT = 0.12; burst(f.x, f.oy, '#ffd166', 5, 90); } });
                S.fx.push({ t: 0, x: 0, flash: true, c: '#ffd166' }); shake(3, 0.25);
            } else if (sp.kind === 'shield') S.shieldT = sp.dur;
            else S.boostT = sp.dur;
            sfx.fx('special');
            floatText(sp.n, px(0.22), laneY - 54, '#ffd166');
            if (!S.seen.special) { S.seen.special = true; api.msg(sp.info); }
        }

        /** Contraataque del foco: al bajar su vida de ciertos umbrales avisa y, tras unos segundos, empuja y daña a tus unidades y manda refuerzos */
        function tickFoeSpecial(dt) {
            const F = FSP_BY[diff] || FSP_BY.normal;
            if (!S.fsp) {
                if (S.fspN < F.at.length && S.focusHp > 0 && S.focusHp <= FOCUS_HP * F.at[S.fspN]) {
                    S.fspN++; S.fsp = { t: FSP_WARN }; sfx.fx('alarm');
                    if (!S.seen.foesp) { S.seen.foesp = true; api.msg(cfg.foeSpecial.info, true); }
                }
                return;
            }
            if ((S.fsp.t -= dt) > 0) return;
            S.fsp = null; S.cue = 'foesp';
            S.units.forEach(u => { u.hp -= U[u.k].hp * F.hit; u.x = Math.max(0.03, u.x - 0.1); u.hitT = 0.12; burst(u.x, u.oy, '#ff5a3c', 4, 80); });
            S.queue.push(...F.q);
            S.fx.push({ t: 0, x: 1, flash: true, c: '#ff5a3c' }); shake(4, 0.3); sfx.fx('foesp', 0, 1);
            floatText(cfg.foeSpecial.n, px(0.74), laneY - 54, '#ff9d85');
        }

        function deploy(k) {
            const u = U[k], slot = SLOTS.findIndex((_, i) => slotKey(i) === k);
            if (S.mode !== 'play' || slot < 0 || slot > S.tier || S.cds[k] > 0 || S.energy < u.cost) return;
            S.energy -= u.cost; S.cds[k] = u.cd; S.sent = (S.sent || 0) + 1;
            const o = { k, x: 0.03, hp: u.hp, at: 0, age: 0, oy: (Math.random() - 0.5) * 22, ph: Math.random() * 7 };
            if (u.modes) o.m = u.modes[Math.floor(Math.random() * u.modes.length)];   // cuerda: vibración al azar
            S.units.push(o);
            if (u.ghost) S.ghosts.push({ k, x: 0.03, oy: o.oy - 20, ph: o.ph });        // copia «en otra rama»: se ve, pero no interactúa
            if (u.info && !S.seen[k]) { S.seen[k] = true; api.msg(u.info); }
            sfx.fx('deploy', slot, 0.03);
            burst(0.03, o.oy, u.c, 6, 45);
        }

        function fuse() {
            if (S.mode !== 'play' || S.nova || (cfg.noFinal && S.tier >= 4)) return;
            const cost = FUSE_COST[S.tier];
            if (S.energy < cost) return;
            S.energy -= cost;
            if (S.tier < 4) {
                S.tier++;
                const el = ORDER[S.tier];
                S.fx.push({ t: 0, x: 0, ring: true, c: U[el].c });
                api.msg(cfg.upMsg(el, U[el], S.tier === 4));
                sfx.fx('upgrade');
            } else {
                // Paso final: cambia las reglas del nivel (supernova que apaga la estrella, asteroide que releva a los dinosaurios)
                S.tier = 5; S.nova = true; S.novaT = 0;
                S.foes.forEach(f => { f.hp -= 400; });
                if (cfg.finalKills) S.units.forEach(u => { if (u.k === cfg.finalKills) u.hp = 0; });
                S.focusHp -= FOCUS_HP * cfg.finalFocusDmg;
                shake(5, 0.7); S.foes.forEach(f => burst(f.x, f.oy, '#ffffff', 5, 110));
                api.msg(cfg.finalMsg);
                lastBtnKey = '';
                sfx.fx('boom');
            }
        }

        function ask() {
            if (S.mode !== 'play' || S.qcd > 0) return;
            const { Q, linked } = nextQuestion();
            S.mode = 'quiz'; S.asked++;
            sfx.duck(0.35);   // la música baja mientras se piensa la respuesta
            api.goal(Q.q);
            api.msg((linked ? 'Pregunta sobre lo que acaba de pasar. ' : '') + cfg.pauseMsg);
            const resume = () => {
                S.mode = 'play';
                sfx.duck(1);
                api.goal(cfg.goal);
                battleButtons();
            };
            const answer = i => {
                const ok = i === Q.ok;
                PROGRESS.answer(kind, Q, ok ? 1 : i < 0 ? -1 : 0);   // queda en el informe del alumno (solo en este dispositivo)
                if (ok) {
                    S.right++; S.qcd = Q_CD; S.energy = Math.min(CAP[Math.min(S.tier, 4)], S.energy + 40);
                    S.foes.forEach(f => { f.hp -= 120; f.x = Math.min(0.97, f.x + 0.12); });
                    S.fx.push({ t: 0, x: 0, flash: true });
                    floatText('+40', 12 + Math.min(150, api.W * 0.36) + 14, 30, '#ffd166');
                    S.foes.forEach(f => burst(f.x, f.oy, '#8fd8ff', 4, 90));
                    sfx.fx('right');
                } else { S.qcd = Q_CD / 2; sfx.fx('wrong'); }
                api.goal((ok ? 'Correcto. ' : i < 0 ? '' : 'No es esa. ') + Q.why);
                api.msg(ok ? cfg.flashMsg : `La respuesta era: «${Q.opts[Q.ok]}». Habrá otra pregunta en ${Q_CD / 2} s.`, !ok);
                api.buttons([{ label: 'Seguir la batalla', primary: true, fn: resume }]);
            };
            const els = api.buttons(Q.opts.map((o, i) => ({ label: o, fn: () => answer(i) })).concat([{ label: DONT_KNOW, fn: () => answer(-1) }]));
            els.forEach(e => { e.style.flex = '1 1 100%'; e.style.textAlign = 'left'; });
            btnEls = {};
        }

        function spawnFoe(kind) {
            S.foes.push({ k: kind, x: 0.97, hp: E[kind].hp, at: 0, oy: (Math.random() - 0.5) * 22, ph: Math.random() * 7 });
        }

        /** Un combatiente avanza o ataca; su reloj propio corre a dil(x) respecto al reloj lejano */
        function step(a, def, dir, enemies, dt) {
            if (a.stun > 0) { a.stun -= dt; return; }   // aturdido por una llamarada de magnetar: ni avanza ni ataca
            const d = dt * dil(a.x);
            let target = null, bd = 1e9;
            enemies.forEach(e => { const gap = (e.x - a.x) * dir; if (gap > -0.02 && gap < bd) { bd = gap; target = e; } });
            const baseGap = dir > 0 ? 1 - a.x : a.x;
            const hitBase = baseGap <= def.rng && (!target || bd > def.rng);
            if (target && bd <= def.rng || hitBase) {
                a.at += d * (def.g || 1);   // el ritmo de ataque va en tiempo propio: gravedad y velocidad
                if (a.at >= def.per) {
                    a.at = 0;
                    const dmg = def.dmg * (a.m ? a.m.dmg : 1);
                    if (hitBase) { if (dir > 0) S.focusHp -= dmg; else S.starHp -= dmg; }
                    else if (def.area) enemies.forEach(e => { if (Math.abs(e.x - target.x) <= def.area) e.hp -= dmg; });
                    else target.hp -= dmg;
                    const hx = hitBase ? (dir > 0 ? 1 : 0) : target.x, hoy = hitBase ? -8 : target.oy;
                    a.lunge = 0.16;                                   // embestida de quien golpea
                    if (!hitBase) target.hitT = 0.1;                  // destello de quien recibe
                    // Las unidades de largo alcance lanzan un proyectil (solo visual: el daño ya se aplicó)
                    if (def.rng >= 0.1 && !hitBase) S.shots.push({ x0: a.x, y0: a.oy, x1: target.x, y1: target.oy, t: 0, c: def.c });
                    burst(hx, hoy, def.c, dmg >= 30 ? 9 : 4, dmg >= 30 ? 110 : 70);
                    if (dmg >= 30) { floatText(String(Math.round(dmg)), px(hx), laneY + hoy - 16, def.c); if (def.area) shake(2, 0.15); }
                    sfx.fx(dmg < 12 ? 'hit1' : dmg < 30 ? 'hit2' : 'hit3', 0, hx);
                }
            } else a.x += def.sp * dir * d * (dir > 0 && S.boostT > 0 ? 2 : 1);   // asistencia gravitatoria: tus unidades avanzan al doble
        }

        /** Fenómeno del nivel: aviso, efecto y descanso hasta el siguiente */
        function tickHazard(dt) {
            if (HZ.length) {
                const h = S.hz;
                if (!h) {
                    if ((S.hzT -= dt) <= 0) {
                        const k = HZ[S.hzN++ % HZ.length];
                        S.hz = { k, id: S.hzN, phase: 'warn', t: 0, x: 0.55 };
                        if (k === 'quasar') S.hz.x = [0.32, 0.5, 0.68][Math.floor(Math.random() * 3)];   // por dónde cruzará el chorro: se ve desde el aviso
                        if (k === 'magnetar') S.hz.next = 0.8;                                             // segundos hasta la primera llamarada
                        if (k === 'anti') S.hz.next = 1.2;                                                 // segundos hasta la primera aniquilación
                        if (!S.seen[k]) { S.seen[k] = true; api.msg(BATTLE_HAZARDS[k].info, k !== 'worm' && k !== 'multi'); }
                        sfx.fx('alarm');
                    }
                } else {
                    h.t += dt;
                    if (h.phase === 'warn') {
                        if (h.t >= HZ_WARN) {
                            h.phase = 'on'; h.t = 0; sfx.fx(h.k);
                            S.cue = h.k; PROGRESS.sawHazard(h.k);   // la siguiente pregunta puede tratar de este fenómeno
                            // El enemigo aprovecha el atajo: manda por delante a los más veloces
                            if (h.k === 'worm') S.queue.push('rayo', 'rayo', 'rayo', hard ? 'ruido' : 'calor');
                            if (h.k === 'multi') openMulti();
                        }
                    }
                    else {
                        if (h.k === 'rogue') h.x = 0.55 - 0.8 * h.t / BATTLE_HAZARDS.rogue.dur;   // cruza de la mitad del carril hasta más allá de tu base
                        if (h.t >= BATTLE_HAZARDS[h.k].dur) { if (h.k === 'multi') closeMulti(); S.hz = null; S.hzT = D.hz[1] * HZ_GAP; }
                    }
                }
            }
        }

        /** Energía y recargas. La base produce y despliega a su ritmo propio: se frena dentro del pozo del agujero negro errante y durante una glaciación */
        function tickEconomy(dt, on) {
            // Tu base también está dentro del pozo del agujero negro errante: produce y despliega a su ritmo propio
            const home = well(0) * (on === 'ice' ? 0.6 : 1) * (D.income || 1);
            if (!(S.nova && cfg.stopIncome)) { const tr = Math.min(S.tier, 4); S.energy = Math.min(CAP[tr], S.energy + RATE[tr] * dt * home); }
            for (const k in S.cds) S.cds[k] = Math.max(0, S.cds[k] - dt * well(0));
            S.qcd = Math.max(0, S.qcd - dt);
            S.spcd = Math.max(0, S.spcd - dt); S.shieldT = Math.max(0, S.shieldT - dt); S.boostT = Math.max(0, S.boostT - dt);
        }

        /** Enemigos: goteo continuo, oleadas numeradas y la fila de los que están por salir */
        function tickSpawns(dt) {
            // Goteo continuo: cada vez más seguido y con enemigos más pesados
            const pace = (cfg.pace || 1) * D.pace * hardMod('pace');
            S.spawnT -= dt;
            if (S.spawnT <= 0) {
                S.spawnT = Math.max(2.2, 5.2 - S.T * 0.015) * pace;
                const r = Math.random();
                spawnFoe(S.T > 70 && r < Math.min(0.18, 0.05 + S.T * 0.0006) ? 'turb' : S.T > 14 && r < 0.45 ? 'ruido' : S.T > 30 && r > 0.84 ? 'rayo' : 'calor');
            }
            // Oleadas numeradas: se anuncian tres segundos antes y cada una trae un enemigo más
            S.waveT -= dt;
            if (S.waveT <= 0) {
                S.wave++;
                S.waveT = D.wave[1] * Math.sqrt(cfg.pace || 1);
                const n = Math.min(D.waveMax, Math.max(2, S.wave + D.waveAdd));
                for (let i = 0; i < n; i++) S.queue.push(S.wave % 3 === 0 && i === 0 ? 'turb' : i % 3 === 2 ? 'ruido' : i % 2 ? 'rayo' : 'calor');
                sfx.fx('wave');
            }
            if (S.queue.length && (S.queueT -= dt) <= 0) { S.queueT = 0.7; spawnFoe(S.queue.shift()); }
            if (!S.boss && S.focusHp < FOCUS_HP * 0.5) {
                S.boss = true; spawnFoe('turb'); spawnFoe('calor');
                api.msg(cfg.bossMsg, true); sfx.fx('boss'); shake(4, 0.5);
            }
        }

        /** Magnetar: cada cierto tiempo, una llamarada daña (fracción de la vida máxima) y aturde a todo el carril, sin distinguir bandos */
        function tickMagnetar(dt) {
            const h = S.hz, M = BATTLE_HAZARDS.magnetar;
            if (h.flash > 0) h.flash -= dt;
            if ((h.next -= dt) > 0) return;
            h.next = M.every; h.flash = 0.35;
            const zap = (o, def) => { if (o.hp <= 0) return; o.hp -= def.hp * M.hit; o.stun = M.stun; o.hitT = 0.12; burst(o.x, o.oy, M.c, 3, 60); };
            S.units.forEach(u => zap(u, U[u.k])); S.foes.forEach(f => zap(f, E[f.k]));
            sfx.fx('flare'); shake(3, 0.25);
            if (!S.seen.flare) { S.seen.flare = true; api.msg('Llamarada del magnetar: todo el carril pierde vida y queda aturdido un instante. Las unidades frágiles no la resisten: guarda energía y despliega justo después de cada llamarada.', true); }
        }

        /**
         * Antimateria: cada cierto tiempo se aniquila un par, tu unidad más adelantada y el enemigo más adelantado,
         * valgan lo que valgan, y la energía liberada va a tu reserva. Sin par (falta uno de los dos) no pasa nada.
         */
        function tickAnti(dt) {
            const h = S.hz, A = BATTLE_HAZARDS.anti;
            if (h.flash > 0) h.flash -= dt;
            if ((h.next -= dt) > 0) return;
            h.next = A.every;
            const front = (list, dir) => list.filter(o => o.hp > 0).sort((a, b) => (b.x - a.x) * dir)[0];
            const u = front(S.units, 1), f = front(S.foes, -1);
            if (!u || !f) return;
            u.hp = 0; f.hp = 0;                                    // las bajas las recoge el cierre del cuadro, como cualquier otra
            h.flash = 0.4; h.pair = [u.x, u.oy, f.x, f.oy];
            burst(u.x, u.oy, '#ffffff', 12, 120); burst(f.x, f.oy, A.c, 12, 120);
            S.energy = Math.min(CAP[Math.min(S.tier, 4)], S.energy + A.gain);
            sfx.fx('annih'); shake(2, 0.2);
            if (!S.seen.annih) { S.seen.annih = true; api.msg(`Aniquilación: tu ${U[u.k].n} y un enemigo (${E[f.k].n}) desaparecen a la vez y ganas ${A.gain} de energía. Da igual lo fuertes que fueran: procura que vaya delante una unidad barata.`, true); }
        }

        /** Chorro de cuásar: brilla a pulsos; mientras brilla, lo que está dentro de la franja pierde vida (fracción de la máxima por segundo) */
        const quasarLit = h => h.t % BATTLE_HAZARDS.quasar.cycle < BATTLE_HAZARDS.quasar.lit;
        function tickQuasar(dt) {
            const h = S.hz, Q = BATTLE_HAZARDS.quasar;
            if (!quasarLit(h)) return;
            const burn = (o, def) => { if (o.hp > 0 && Math.abs(o.x - h.x) <= Q.half) { o.hp -= def.hp * Q.burn * dt; if (Math.random() < dt * 8) burst(o.x, o.oy, Q.c, 2, 70); } };
            S.units.forEach(u => burn(u, U[u.k])); S.foes.forEach(f => burn(f, E[f.k]));
        }

        /**
         * Multiverso: al abrirse, cada combatiente del carril recibe una copia «de otra rama» con la mitad de su vida actual.
         * Las copias pelean como cualquiera y se desvanecen al cerrarse. Es una hipótesis, y que se crucen es licencia del juego.
         */
        function openMulti() {
            const M = BATTLE_HAZARDS.multi;
            const copy = (list, dir) => list.slice(0, M.max).map(o => Object.assign({}, o, { hp: Math.max(1, o.hp * 0.5), at: 0, echo: true, x: Math.min(0.97, Math.max(0.03, o.x - dir * 0.025)), oy: -o.oy - 6, ph: Math.random() * 7, lunge: 0, hitT: 0 }));
            const us = copy(S.units, 1), fs = copy(S.foes, -1);
            us.concat(fs).forEach(o => { S.fx.push({ t: 0, x: o.x, c: M.c, oy: o.oy }); burst(o.x, o.oy, M.c, 5, 60); });
            S.units = S.units.concat(us); S.foes = S.foes.concat(fs);
        }
        function closeMulti() {
            const c = BATTLE_HAZARDS.multi.c;
            S.units.concat(S.foes).forEach(o => { if (o.echo) { S.fx.push({ t: 0, x: o.x, c, oy: o.oy }); burst(o.x, o.oy, c, 5, 50); } });
            S.units = S.units.filter(u => !u.echo); S.foes = S.foes.filter(f => !f.echo);
            sfx.fx('jump');
        }

        /** Agujero de gusano abierto: quien cruza una boca sale por la otra (una sola vez por apertura) */
        function tickWorm() {
            const id = S.hz.id, c = BATTLE_HAZARDS.worm.c;
            const jump = (o, to) => { S.fx.push({ t: 0, x: o.x, c, oy: o.oy }); o.w = id; o.x = to; sfx.fx('jump', 0, to); burst(to, o.oy, c, 5, 60); S.fx.push({ t: 0, x: to, c, oy: o.oy }); };
            S.foes.forEach(f => { if (f.w !== id && f.x <= WORM_A && f.x > WORM_A - 0.05) jump(f, WORM_B); });
            S.units.forEach(u => { if (u.w !== id && u.x >= WORM_B && u.x < WORM_B + 0.05) jump(u, WORM_A); });
        }

        /**
         * Centro del agujero negro errante: lo que lo toca (de cualquier bando, una vez por paso) puede pasar rozando,
         * ser tragado o cambiar de bando. Tragar es un hecho; el cambio de bando es una licencia del juego y así se dice.
         */
        function tickRogue() {
            const h = S.hz, cap = CAP[Math.min(S.tier, 4)];
            const toFoe = [], toUnit = [];
            const touch = (o, def, isUnit) => {
                if (o.bh === h.id || o.hp <= 0 || Math.abs(o.x - h.x) > 0.03) return;
                o.bh = h.id;
                const r = Math.random();
                if (r < 0.55) return;   // pasó rozando
                o.gone = true;
                if (r < 0.8) {
                    // Tragado: antes de cruzar el horizonte la materia se calienta y brilla
                    S.energy = Math.min(cap, S.energy + 8);
                    S.fx.push({ t: 0, x: o.x, c: '#ff7a5c', oy: o.oy }); burst(o.x, o.oy, '#ff7a5c', 8, 50); sfx.fx('swallow', 0, o.x);
                    if (!S.seen.swallow) { S.seen.swallow = true; api.msg('HECHO · Lo que cruza el horizonte de un agujero negro no vuelve a salir. Antes de caer, la materia se calienta y brilla: por eso recibes un poco de energía cada vez que traga algo, sea tuyo o del enemigo.', isUnit); }
                    return;
                }
                // Cambio de bando: sale como una unidad contraria de tamaño parecido y con la misma fracción de vida
                const frac = Math.max(0.2, o.hp / def.hp), base = { x: o.x, at: 0, age: 0, oy: o.oy, ph: o.ph, bh: h.id };
                if (isUnit) {
                    const slot = Math.max(0, SLOTS.findIndex((k, i) => k === o.k || slotKey(i) === o.k));
                    const k = ['calor', 'calor', 'calor', 'ruido', 'ruido'][slot];   // nunca sale el enemigo más pesado
                    toFoe.push(Object.assign(base, { k, hp: E[k].hp * frac }));
                } else {
                    const k = slotKey({ calor: 0, rayo: 0, ruido: 2, turb: 4 }[o.k]), u = U[k];
                    const n = Object.assign(base, { k, hp: u.hp * frac });
                    if (u.modes) n.m = u.modes[Math.floor(Math.random() * u.modes.length)];
                    toUnit.push(n);
                }
                S.fx.push({ t: 0, x: o.x, c: '#b79cff', oy: o.oy }); burst(o.x, o.oy, '#b79cff', 8, 60); sfx.fx('flip', 0, o.x);
                if (!S.seen.flip) { S.seen.flip = true; api.msg('LICENCIA DEL JUEGO · El agujero negro cambió de bando a una unidad. En la realidad no ocurre: un agujero negro traga, desvía o despedaza la materia, pero no la convierte en su contrario.', isUnit); }
            };
            S.units.forEach(u => touch(u, U[u.k], true));
            S.foes.forEach(f => touch(f, E[f.k], false));
            S.units = S.units.filter(u => !u.gone).concat(toUnit);
            S.foes = S.foes.filter(f => !f.gone).concat(toFoe);
        }

        function end(won) {
            S.mode = 'over';
            sfx.stopMusic();
            btnEls = {};
            const score = `Acertaste ${S.right} de ${S.asked} preguntas. Enemigos vencidos: ${S.kills}${S.wave ? `, en ${S.wave} oleada${S.wave > 1 ? 's' : ''}` : ''}.`;
            if (S.tut != null) { S.tut = null; lu4dStore.set(TUT_KEY, 1); }
            const result = { k: kind, diff: daily ? 'diario' : diff, daily: !!daily, won, T: Math.round(S.T), asked: S.asked, right: S.right, base: Math.max(0, S.starHp) / STAR_HP, stars: 0 };
            const finish = () => {   // registro para el informe y logros nuevos
                PROGRESS.game(result);
                const fresh = grantAchievements(result);
                if (fresh.length) { api.msg(`Logro${fresh.length > 1 ? 's' : ''} nuevo${fresh.length > 1 ? 's' : ''}: ${fresh.map(a => a.n).join(', ')}. ` + (won ? cfg.winText : cfg.loseHint)); sfx.fx('upgrade'); }
            };
            if (won) {
                const t = S.T;
                const record = !daily && (!best || t < best);
                if (record) { best = Math.max(1, Math.round(t)); saveNum(bestKeyOf(diff), best); }
                if (daily) saveDaily(daily, Math.max(1, Math.round(t)));
                // Estrellas: ganar, conservar al menos media base y acertar al menos 2 de cada 3 preguntas (mínimo 3 preguntas)
                const kept = S.starHp >= STAR_HP * 0.5, knew = S.asked >= 3 && S.right / S.asked >= 2 / 3;
                const stars = 1 + (kept ? 1 : 0) + (knew ? 1 : 0);
                result.stars = stars;
                if (!daily && stars > readNum(STARS_KEY)) saveNum(STARS_KEY, stars);
                const miss = stars === 3 ? '' : ' Para las tres estrellas: ' + [kept ? '' : `conserva al menos la mitad de ${L.home.toLowerCase()}`, knew ? '' : 'acierta al menos 2 de cada 3 preguntas (mínimo 3)'].filter(Boolean).join(' y ') + '.';
                api.goal(`${cfg.winGoal} ${fmt(t)} en ${daily ? `el reto del día (${daily.mod.n})` : D.n.toLowerCase()}${daily ? '' : record ? ' (tu mejor tiempo en esta dificultad)' : `, mejor ${fmt(best)}`} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} (${stars} de 3 estrellas). ${score}${miss}`);
                api.win(cfg.winText);
                api.msg(cfg.winText);   // api.win solo actúa la primera vez; al repetir el nivel hay que escribir el texto aquí
                sfx.fx('win');
                finish();
                // Tras ganar se ofrece el siguiente nivel y, si no se jugó en reto, repetir este en reto
                const nextKind = BATTLE_KINDS[BATTLE_KINDS.indexOf(kind) + 1];
                const list = [];
                if (nextKind && !daily) list.push({ label: `Siguiente · ${BATTLE_LEVELS[nextKind].short}`, primary: true, fn: () => api.switchTo(nextKind) });
                if (!hard && !daily) list.push({ label: 'Repetir en reto', primary: !nextKind, fn: () => { setDiff('reto'); reset(); start(); } });
                list.push({ label: 'Ver informe', fn: () => openProgress() });
                list.push({ label: 'Volver a la portada', primary: !!daily, fn: api.close });
                const els = api.buttons(list);
                if (els.length > 2) els[0].style.flex = '1 1 100%';
            } else {
                api.goal(`${cfg.loseGoal} ${score}`);
                api.msg(cfg.loseHint, true);
                api.buttons([{ label: 'Reintentar', primary: true, fn: reset }, { label: 'Ver informe', fn: () => openProgress() }]);
                sfx.fx('lose');
                finish();
            }
        }

        reset();
        return {
            get state() { return S; },
            get laneY() { return laneY; },   // a la vista de las pruebas: el carril debe quedar dentro de la parte visible
            dil,
            update(dt) {
                S.fx = S.fx.filter(f => (f.t += dt) < (f.flash ? 0.6 : f.ring ? 0.7 : 0.25));
                // Capa de detalle: sigue animándose aunque la partida esté en pausa o terminada
                S.parts = S.parts.filter(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 160 * dt; return q.t < q.life; });
                S.shots = S.shots.filter(q => (q.t += dt) < 0.14);
                S.floats = S.floats.filter(q => (q.t += dt) < 0.8);
                S.shake = Math.max(0, S.shake - dt); if (!S.shake) S.shakeAmp = 0;
                if (S.novaT >= 0) S.novaT += dt;
                if (S.mode !== 'play') return;
                S.T += dt;
                const waveSec = Math.ceil(S.waveT);
                tickTutorial();
                tickHazard(dt);
                const on = S.hz && S.hz.phase === 'on' ? S.hz.k : '';
                tickEconomy(dt, on);
                tickSpawns(dt);
                if (S.waveT < 3 && S.waveT > 0 && Math.ceil(S.waveT) !== waveSec) sfx.fx('tick');   // cuenta atrás de la oleada
                // Energía llena: un aviso cada vez que se alcanza el tope
                const isFull = S.energy >= CAP[Math.min(S.tier, 4)] - 0.01;
                if (isFull && !S.full) sfx.fx('full');
                S.full = isFull;
                const hpBefore = S.starHp;
                S.units.forEach(u => step(u, U[u.k], 1, S.foes, dt));
                S.foes.forEach(f => step(f, E[f.k], -1, S.units, dt));
                if (S.shieldT > 0) S.starHp = hpBefore;   // campo magnético: la base no recibe daño mientras dura
                tickFoeSpecial(dt);
                if (on === 'worm') tickWorm();
                if (on === 'rogue') tickRogue();
                if (on === 'magnetar') tickMagnetar(dt);
                if (on === 'quasar') tickQuasar(dt);
                if (on === 'anti') tickAnti(dt);
                // Golpe a la base: destello, y un aviso la primera vez que baja del 30 %
                if (S.starHp < hpBefore) {
                    S.hurt = 0.35; sfx.fx('base', 0, 0); shake(3, 0.25);
                    if (!S.seen.danger && S.starHp < STAR_HP * 0.3) { S.seen.danger = true; api.msg(`¡${L.home} en peligro! Deja defensa cerca de casa o usa una pregunta: el destello hace retroceder a todos los enemigos.`, true); sfx.fx('danger'); }
                }
                S.hurt = Math.max(0, (S.hurt || 0) - dt);
                // Reglas propias de cada unidad: reparación (nave de Teseo) y envejecimiento en tiempo propio (viajeros)
                S.units.forEach(u => {
                    const def = U[u.k];
                    if (def.regen && u.hp > 0) u.hp = Math.min(def.hp, u.hp + def.regen * dt);
                    if (def.life) {
                        u.age += dt * dil(u.x) * def.g;
                        if (u.age >= def.life && u.hp > 0) { u.hp = 0; u.aged = true; S.fx.push({ t: 0, x: u.x, c: '#94a3b8', oy: u.oy }); sfx.fx('aged', 0, u.x); if (!S.seen.aged) { S.seen.aged = true; api.msg(cfg.agedMsg); } }
                    }
                });
                S.ghosts = S.ghosts.filter(g => (g.x += U[g.k].sp * dt) < 1);
                // Embestidas y destellos de golpe se apagan solos
                S.units.concat(S.foes).forEach(o => { if (o.lunge) o.lunge = Math.max(0, o.lunge - dt); if (o.hitT) o.hitT = Math.max(0, o.hitT - dt); });
                // Bajas: estallido de partículas del color del caído
                S.units.forEach(u => { if (u.hp <= 0 && !u.aged) burst(u.x, u.oy, U[u.k].c, 10, 90); });
                S.units = S.units.filter(u => u.hp > 0);
                const alive = S.foes.filter(f => f.hp > 0);
                S.foes.forEach(f => { if (f.hp <= 0) { burst(f.x, f.oy, E[f.k].c, f.k === 'turb' ? 22 : 10, f.k === 'turb' ? 130 : 90); sfx.fx('kill', 0, f.x); if (f.k === 'turb') shake(3, 0.3); } });
                S.kills += S.foes.length - alive.length;
                S.foes = alive;
                // Música según la tensión: 0 calma · 1 oleada, fenómeno o varios enemigos · 2 base en peligro o enemigo pesado. Baja con retardo para no saltar
                const tense = S.starHp < STAR_HP * 0.3 || S.fsp || S.foes.some(f => f.k === 'turb') ? 2 : S.queue.length || on || S.foes.length >= 4 ? 1 : 0;
                if (tense >= S.musL) { S.musL = tense; S.musHold = 4; } else if ((S.musHold -= dt) <= 0) S.musL = tense;
                sfx.music(kind, S.musL);
                if (S.focusHp <= 0) { S.focusHp = 0; end(true); }
                else if (S.starHp <= 0) { S.starHp = 0; end(false); }
                else syncButtons();
            },
            draw(ctx) {
                fit();   // el carril sigue a la parte visible del lienzo
                const W = api.W, H = FH, tier = Math.min(S.tier, 4);
                const t = performance.now() / 1000;
                ctx.save();
                if (S.shake > 0) ctx.translate(rnd(-1, 1) * S.shakeAmp * Math.min(1, S.shake * 4), rnd(-1, 1) * S.shakeAmp * Math.min(1, S.shake * 4));
                // --- Marcador: energía y cadena del núcleo ---
                const dead = S.nova && cfg.stopIncome;   // sin producción tras el paso final (solo en el nivel de la estrella)
                mMono(ctx, 'ENERGÍA', 12, 12, 9, '#94a3b8', 'left');
                const bw = Math.min(150, W * 0.36);
                ctx.fillStyle = '#1c2233'; mRound(ctx, 12, 22, bw, 8, 4); ctx.fill();
                ctx.fillStyle = dead ? '#94a3b8' : '#ffd166'; mRound(ctx, 12, 22, bw * Math.min(1, S.energy / CAP[tier]), 8, 4); ctx.fill();
                mMono(ctx, `${Math.floor(S.energy)} / ${CAP[tier]}` + (dead ? '  +0/s' : `  +${RATE[tier]}/s`), 12, 42, 10, '#eef1f6', 'left');
                mMono(ctx, (diff === 'normal' ? '' : D.n.toUpperCase() + ' · ') + (S.wave ? `oleada ${S.wave} · ` : '') + fmt(S.T) + (best && W > 360 ? `  mejor ${fmt(best)}` : ''), W - 12, 42, 10, hard ? '#ffd166' : '#94a3b8', 'right');
                const stepX = Math.min(26, (W - bw - 40) / ORDER.length), cx0 = W - 12 - stepX * (ORDER.length - 0.5);
                mMono(ctx, L.chain, cx0 - stepX / 2 + 2, 12, 9, '#94a3b8', 'left');
                ORDER.forEach((el, i) => {
                    const x = cx0 + i * stepX + stepX / 2 - 2, on = i <= S.tier;
                    ctx.globalAlpha = on ? 1 : 0.28;
                    ctx.fillStyle = U[el] ? U[el].c : FE_COLOR; ctx.beginPath(); ctx.arc(x, 27, 9, 0, 7); ctx.fill();
                    mText(ctx, sym(el), x, 27.5, sym(el).length > 2 ? 7.5 : 9, '#05060c', 'center', 800);
                    ctx.globalAlpha = 1;
                });
                ctx.fillStyle = '#1c2233'; ctx.fillRect(0, TOP - 6, W, 1);

                if (!HC) drawBackdrop(ctx, W, H, t);   // con contraste alto el fondo queda liso
                // Carril: línea con marcas que dan sensación de suelo
                ctx.fillStyle = '#2a3348'; ctx.fillRect(px(0), laneY + 26, px(1) - px(0), 1);
                ctx.fillStyle = 'rgba(42,51,72,0.6)';
                for (let x = px(0); x < px(1); x += 14) ctx.fillRect(x, laneY + 29, 6, 1);
                const sx = px(0) - 6;
                if (cfg.hole) {
                    // --- Zona de tiempo lento: más roja cuanto más despacio corre el reloj ---
                    const g = ctx.createLinearGradient(px(0.35), 0, px(1), 0);
                    g.addColorStop(0, 'rgba(255,90,60,0)'); g.addColorStop(1, 'rgba(255,90,60,0.22)');
                    ctx.fillStyle = g; ctx.fillRect(px(0.35), TOP, px(1) - px(0.35) + 38, H - TOP);
                    // Regla del reloj: cuánto avanza el tiempo en cada punto respecto al reloj lejano
                    mMono(ctx, 'RELOJ', px(0), H - 12, 9, '#94a3b8', 'left');
                    [0.25, 0.5, 0.75, 0.95].forEach(x => {
                        ctx.fillStyle = '#334155'; ctx.fillRect(px(x), laneY + 26, 1, 6);
                        mMono(ctx, '×' + dil(x).toFixed(2), px(x), H - 12, 10, x > 0.7 ? '#ff9d85' : '#8fd8ff');
                    });
                    // --- Agujero negro ---
                    const hx = px(1) + 22;
                    ctx.strokeStyle = '#ff7a5c'; ctx.lineWidth = 1; ctx.globalAlpha = 0.5;
                    ctx.beginPath(); ctx.arc(hx, laneY - 8, 46, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
                    ctx.fillStyle = '#000'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(hx, laneY - 8, 30, 0, 7); ctx.fill(); ctx.stroke();
                } else {
                    // Sin agujero negro: al pie se lee en qué momento de la historia vas
                    mMono(ctx, cfg.foot || U[ORDER[S.tier]].when.toUpperCase(), px(0), H - 12, 10, '#8fd8ff', 'left');
                }
                // --- Fenómeno en curso: borde punteado si es hipótesis, continuo si es un hecho ---
                const hz = S.hz, hzOn = hz && hz.phase === 'on';
                if (hz) {
                    const info = BATTLE_HAZARDS[hz.k], blink = hzOn ? 1 : 0.35 + 0.3 * Math.sin(t * 9);
                    ctx.save();
                    if (hz.k === 'worm') {
                        ctx.strokeStyle = info.c; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.globalAlpha = blink;
                        [WORM_A, WORM_B].forEach((x, i) => {
                            for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(px(x), laneY - 2, 5 + j * 5 + Math.sin(t * 4 + j + i) * 1.5, 22 + j * 7, 0, 0, 7); ctx.stroke(); }
                        });
                        // El atajo: arco que une las dos bocas
                        ctx.lineWidth = 1; ctx.globalAlpha = blink * 0.6;
                        ctx.beginPath(); ctx.moveTo(px(WORM_B), laneY - 30); ctx.quadraticCurveTo(px((WORM_A + WORM_B) / 2), TOP + 26, px(WORM_A), laneY - 30); ctx.stroke();
                    } else if (hz.k === 'rogue') {
                        const hx = px(hzOn ? hz.x : 0.55), hy = laneY - 8;
                        if (hzOn) {
                            const g = ctx.createRadialGradient(hx, hy, 6, hx, hy, (W - 76) * 0.26);
                            g.addColorStop(0, 'rgba(255,90,60,0.34)'); g.addColorStop(1, 'rgba(255,90,60,0)');
                            ctx.fillStyle = g; ctx.fillRect(0, TOP, W, H - TOP);
                        }
                        ctx.globalAlpha = blink; ctx.strokeStyle = info.c; ctx.lineWidth = 1.5; ctx.fillStyle = '#000';
                        ctx.beginPath(); ctx.arc(hx, hy, 13, 0, 7); ctx.fill(); ctx.stroke();
                        ctx.globalAlpha = blink * 0.5; ctx.beginPath(); ctx.ellipse(hx, hy, 24, 7, -0.3, 0, 7); ctx.stroke();
                    } else if (hz.k === 'magnetar') {
                        // Magnetar: estrella pequeña con líneas de campo; cada llamarada ilumina el carril entero
                        const mx = px(0.5), my = TOP + 62;
                        if (hz.flash > 0) { ctx.fillStyle = info.c; ctx.globalAlpha = hz.flash * 0.9; ctx.fillRect(0, TOP, W, H - TOP); }
                        ctx.globalAlpha = blink * 0.7; ctx.strokeStyle = info.c; ctx.lineWidth = 1.2;
                        for (let j = 1; j <= 3; j++) [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(mx + sd * j * 7, my, j * 7, j * 5 + Math.sin(t * 5 + j) * 1, 0, 0, 7); ctx.stroke(); });
                        ctx.globalAlpha = blink; mDot(ctx, mx, my, 5, '#ffffff'); mDot(ctx, mx, my, 9, info.c, 0.35);
                        if (hzOn) { ctx.globalAlpha = 0.5; ctx.fillStyle = info.c; ctx.fillRect(mx - 24, my + 16, 48 * Math.max(0, 1 - hz.next / info.every), 2); }   // carga de la siguiente llamarada
                    } else if (hz.k === 'anti') {
                        // Antimateria: motas que caen sobre el carril y, en cada aniquilación, un trazo entre los dos que desaparecen
                        ctx.fillStyle = info.c;
                        for (let j = 0; j < 14; j++) {
                            const ax = px(((j * 0.173 + 0.07) % 1)), ay = TOP + 48 + ((j * 53 + t * (REDUCED ? 0 : 46)) % Math.max(40, laneY - TOP - 40));
                            ctx.globalAlpha = blink * (hzOn ? 0.75 : 0.4); ctx.fillRect(ax - 1, ay - 3, 2, 6); ctx.fillRect(ax - 3, ay - 1, 6, 2);
                        }
                        if (hzOn && hz.flash > 0 && hz.pair) {
                            const [x1, y1, x2, y2] = hz.pair;
                            ctx.globalAlpha = Math.min(1, hz.flash * 2.5); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
                            ctx.beginPath(); ctx.moveTo(px(x1), laneY + y1); ctx.lineTo(px(x2), laneY + y2); ctx.stroke();
                            mMono(ctx, `+${info.gain} energía`, px((x1 + x2) / 2), laneY - 30, 10, '#ffffff');
                        }
                        if (hzOn) { ctx.globalAlpha = 0.5; ctx.fillStyle = info.c; ctx.fillRect(px(0.5) - 24, TOP + 46, 48 * Math.max(0, 1 - hz.next / info.every), 2); }   // carga de la siguiente aniquilación
                    } else if (hz.k === 'quasar') {
                        // Chorro de cuásar: franja vertical que brilla a pulsos; en el aviso se ve dónde caerá
                        const qx = px(hz.x), qw = (px(1) - px(0)) * info.half * 2, lit = hzOn && quasarLit(hz);
                        const qy = TOP + 48;   // empieza bajo el rótulo del fenómeno
                        ctx.globalAlpha = lit ? 0.3 + 0.1 * Math.sin(t * 30) : blink * 0.12; ctx.fillStyle = info.c; ctx.fillRect(qx - qw / 2, qy, qw, H - qy);
                        if (lit) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#ffffff'; ctx.fillRect(qx - qw / 8, qy, qw / 4, H - qy); }
                        ctx.globalAlpha = blink * 0.8; ctx.strokeStyle = info.c; ctx.lineWidth = 1; ctx.strokeRect(qx - qw / 2, qy, qw, H - qy);
                    } else if (hz.k === 'multi') {
                        // Multiverso: carriles «vecinos» punteados por encima y por debajo del propio
                        ctx.strokeStyle = info.c; ctx.lineWidth = 1; ctx.setLineDash([2, 5]);
                        [-34, -22, 38].forEach((dy, j) => { ctx.globalAlpha = blink * (0.85 - j * 0.15); ctx.beginPath(); ctx.moveTo(px(0), laneY + dy + Math.sin(t * 2 + j) * 2); ctx.lineTo(px(1), laneY + dy + Math.sin(t * 2 + j + 1) * 2); ctx.stroke(); });
                        if (hzOn) { ctx.fillStyle = info.c; ctx.globalAlpha = 0.06 + 0.02 * Math.sin(t * 3); ctx.fillRect(0, TOP, W, H - TOP); }
                    } else if (hzOn) {
                        // Glaciación: velo de hielo sobre todo el carril
                        ctx.fillStyle = info.c; ctx.globalAlpha = 0.1 + 0.03 * Math.sin(t * 2); ctx.fillRect(0, TOP, W, H - TOP);
                    }
                    ctx.restore();
                    const left = Math.ceil(hzOn ? info.dur - hz.t : HZ_WARN - hz.t);
                    mMono(ctx, `${hzOn ? '' : 'AVISO · '}${info.n.toUpperCase()} (${info.tag}) · ${left} s`, W / 2, TOP + 38, 10, info.c);
                    if (hzOn && (hz.k === 'ice' || hz.k === 'rogue')) mMono(ctx, hz.k === 'ice' ? 'energía ×0.60' : `energía ×${well(0).toFixed(2)}`, 12, 54, 9, info.c, 'left');
                }
                // Movimientos especiales: aviso del contraataque del foco, escudo de la base e impulso de las unidades
                if (S.fsp) {
                    mMono(ctx, `${L.foe} PREPARA: ${cfg.foeSpecial.n.toUpperCase()} · ${Math.ceil(S.fsp.t)} s`, W / 2, laneY - 58, 10, '#ff5a3c');
                    ctx.save(); ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 2; ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 14);
                    ctx.beginPath(); ctx.arc(px(1), laneY - 8, 30 + (1 - S.fsp.t / FSP_WARN) * 16, 0, 7); ctx.stroke(); ctx.restore();
                }
                if (S.shieldT > 0) {
                    ctx.save(); ctx.strokeStyle = '#8fd8ff'; ctx.lineWidth = 2.5; ctx.globalAlpha = Math.min(1, S.shieldT) * (0.6 + 0.2 * Math.sin(t * 8));
                    ctx.beginPath(); ctx.arc(px(0) - 8, laneY - 8, 34, -1.1, 1.1); ctx.stroke(); ctx.restore();
                    mMono(ctx, `escudo ${Math.ceil(S.shieldT)} s`, px(0) + 4, laneY - 74, 9, '#8fd8ff', 'left');
                }
                if (S.boostT > 0) mMono(ctx, `impulso ×2 · ${Math.ceil(S.boostT)} s`, px(0) + 4, laneY - 74, 9, '#ffd166', 'left');
                // Aviso de oleada
                if (S.mode === 'play' && S.waveT < 3) mMono(ctx, `OLEADA ${S.wave + 1} EN ${Math.ceil(S.waveT)}`, W / 2, TOP + (hz ? 52 : 38), 10, '#ff9d85');
                else if (S.queue.length && S.wave) mMono(ctx, `OLEADA ${S.wave}`, W / 2, TOP + (hz ? 52 : 38), 10, '#ff5a3c');
                // --- Foco enemigo ---
                if (S.focusHp > 0) {
                    ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 2;
                    for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.9 - i * 0.25; ctx.beginPath(); ctx.arc(px(1), laneY - 8, 9 + i * 5 + Math.sin(t * 3 + i) * 1.5, t * (1.2 + i * 0.4) * dil(1), t * (1.2 + i * 0.4) * dil(1) + 4.2); ctx.stroke(); }
                    ctx.globalAlpha = 1;
                }
                if (cfg.home !== 'earth') {
                    // --- Tu estrella o tu base (o lo que queda de ella) ---
                    const sc = S.nova ? '#eef1f6' : U[ORDER[tier]].c;
                    // Corona: rayos que giran despacio mientras la estrella produce energía
                    if (!S.nova) {
                        ctx.strokeStyle = sc; ctx.lineWidth = 1.4;
                        for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + t * 0.35, r0 = 20 + Math.sin(t * 3 + i) * 1.5, r1 = 25 + Math.sin(t * 2.3 + i * 1.7) * 3; ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * r0, laneY - 8 + Math.sin(a) * r0); ctx.lineTo(sx + Math.cos(a) * r1, laneY - 8 + Math.sin(a) * r1); ctx.stroke(); }
                        ctx.globalAlpha = 1;
                    }
                    mDot(ctx, sx, laneY - 8, S.nova ? 7 : 17 + Math.sin(t * 2) * 1.2, sc, S.nova ? 0.7 : 1);
                    if (S.novaT >= 0 && S.novaT < 1.4) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.globalAlpha = 1 - S.novaT / 1.4; ctx.beginPath(); ctx.arc(sx, laneY - 8, S.novaT * W * 0.8, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
                } else {
                    // --- La Tierra: océano azul con dos manchas de tierra ---
                    mDot(ctx, sx, laneY - 8, 17, '#2fa8ea');
                    ctx.fillStyle = '#34d399';
                    ctx.beginPath(); ctx.ellipse(sx - 5, laneY - 13, 6, 4, 0.5, 0, 7); ctx.fill();
                    ctx.beginPath(); ctx.ellipse(sx + 6, laneY - 2, 5, 3.5, -0.4, 0, 7); ctx.fill();
                    // Nubes que dan la vuelta al planeta y una atmósfera tenue
                    ctx.save(); ctx.beginPath(); ctx.arc(sx, laneY - 8, 17, 0, 7); ctx.clip();
                    ctx.fillStyle = 'rgba(255,255,255,0.55)';
                    for (let i = 0; i < 3; i++) { const cx = sx - 26 + ((t * 5 + i * 19) % 52); ctx.beginPath(); ctx.ellipse(cx, laneY - 16 + i * 8, 7, 2, 0, 0, 7); ctx.fill(); }
                    ctx.restore();
                    ctx.strokeStyle = 'rgba(143,216,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, laneY - 8, 19, 0, 7); ctx.stroke();
                    // Destello del impacto
                    if (S.novaT >= 0 && S.novaT < 0.9) { ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.5 * (1 - S.novaT / 0.9); ctx.fillRect(0, TOP, W, H - TOP); ctx.globalAlpha = 1; }
                }
                // Grietas en la base: dos con menos de la mitad de la vida, cuatro con menos del 30 %
                if (S.starHp < STAR_HP * 0.5 && !(S.nova && cfg.stopIncome)) {
                    ctx.strokeStyle = 'rgba(5,6,12,0.75)'; ctx.lineWidth = 1.3;
                    [[-9, -10, -2, -2, -6, 6], [8, -12, 3, -3, 9, 5], [-12, 2, -4, 4, -3, 12], [2, 2, 8, 8, 4, 14]].slice(0, S.starHp < STAR_HP * 0.3 ? 4 : 2)
                        .forEach(q => { ctx.beginPath(); ctx.moveTo(sx + q[0], laneY - 8 + q[1]); ctx.lineTo(sx + q[2], laneY - 8 + q[3]); ctx.lineTo(sx + q[4], laneY - 8 + q[5]); ctx.stroke(); });
                }
                // Golpe recibido: aro rojo sobre la base; con menos del 30 % de vida, borde rojo que late
                if (S.hurt > 0) { ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 3; ctx.globalAlpha = S.hurt / 0.35; ctx.beginPath(); ctx.arc(sx, laneY - 8, 22 + (0.35 - S.hurt) * 40, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
                if (S.mode === 'play' && S.starHp < STAR_HP * 0.3) {
                    const g = ctx.createLinearGradient(0, 0, W * 0.3, 0);
                    g.addColorStop(0, `rgba(255,90,60,${0.2 + 0.1 * Math.sin(t * 6)})`); g.addColorStop(1, 'rgba(255,90,60,0)');
                    ctx.fillStyle = g; ctx.fillRect(0, TOP, W * 0.3, H - TOP);
                }
                // Barras de vida de las dos bases
                const hpBar = (x, frac, col, label, align) => {
                    const w = 64, x0 = align === 'left' ? x : x - w;
                    mMono(ctx, label, align === 'left' ? x0 : x0 + w, TOP + 8, 9, '#94a3b8', align);
                    ctx.fillStyle = '#1c2233'; mRound(ctx, x0, TOP + 16, w, 6, 3); ctx.fill();
                    ctx.fillStyle = col; mRound(ctx, x0, TOP + 16, w * Math.max(0, Math.min(1, frac)), 6, 3); ctx.fill();
                };
                hpBar(10, S.starHp / STAR_HP, '#ffd166', L.home, 'left');
                hpBar(W - 10, S.focusHp / FOCUS_HP, '#ff5a3c', L.foe, 'right');

                // --- Combatientes: el vaivén también se frena con la dilatación ---
                const body = (o, def, foe) => {
                    const f = dil(o.x), x = px(o.x) + (o.lunge ? Math.sin(o.lunge / 0.16 * Math.PI) * 5 * (foe ? -1 : 1) : 0), y = laneY + o.oy + Math.sin(t * 6 * f + o.ph) * 2;
                    // Sombra sobre el carril
                    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x, laneY + 25, def.r * 0.8, 2.2, 0, 0, 7); ctx.fill();
                    // Figura según el tema del nivel; su animación también se frena con la dilatación
                    const R = def.r * 0.82;
                    ctx.save(); ctx.translate(x, y);
                    if (o.echo) ctx.globalAlpha = 0.55;   // copia llegada de otra rama (multiverso)
                    (BATTLE_SPRITES[foe ? def.look : o.k] || BATTLE_SPRITES.burst)(ctx, R, t * f + o.ph, def.c, foe ? '' : spriteLabel(o.k), o, def);
                    ctx.restore();
                    if (o.hitT > 0) mDot(ctx, x, y, def.r * 0.95, '#ffffff', 0.5);   // destello al recibir un golpe
                    // Contraste alto: una flecha blanca bajo cada figura dice de qué bando es sin depender del color (▶ tuya, ◀ enemiga)
                    if (HC) { const d = foe ? -1 : 1; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x + d * 5, laneY + 33); ctx.lineTo(x - d * 4, laneY + 29); ctx.lineTo(x - d * 4, laneY + 37); ctx.closePath(); ctx.fill(); }
                    if (!foe) {
                        // Borde punteado: idea sin comprobar (hipótesis, interpretación o filosofía)
                        if (def.tag && def.tag !== 'hecho') { ctx.strokeStyle = def.c; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(x, y, def.r + 7, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
                        else if (def.tag) { ctx.strokeStyle = def.c; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, def.r + 7, 0, 7); ctx.stroke(); }
                        // Aro de vida: lo que le queda de sus 90 años de tiempo propio
                        if (def.life) { ctx.strokeStyle = 'rgba(238,241,246,0.7)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(x, y, def.r + 6, -Math.PI / 2, -Math.PI / 2 + Math.max(0, 1 - o.age / def.life) * Math.PI * 2); ctx.stroke(); }
                        if (o.m) mMono(ctx, o.m.l, x, y - def.r - 16, 9, def.c);
                    }
                    if (o.hp < def.hp) { ctx.fillStyle = '#1c2233'; ctx.fillRect(x - def.r, y - def.r - 10, def.r * 2, 2.5); ctx.fillStyle = foe ? '#ff9d85' : '#34d399'; ctx.fillRect(x - def.r, y - def.r - 10, def.r * 2 * Math.max(0, o.hp / def.hp), 2.5); }
                };
                ctx.globalAlpha = 0.28; S.ghosts.forEach(g => { ctx.save(); ctx.translate(px(g.x), laneY + g.oy); (BATTLE_SPRITES[g.k] || BATTLE_SPRITES.burst)(ctx, U[g.k].r * 0.82, t + g.ph, U[g.k].c, '', g, U[g.k]); ctx.restore(); }); ctx.globalAlpha = 1;
                S.foes.forEach(f => body(f, E[f.k], true));
                S.units.forEach(u => body(u, U[u.k], false));
                // Reloj de tu unidad más adelantada: así se ve cuánto la frena el agujero negro
                const lead = S.units.reduce((m, u) => (!m || u.x > m.x ? u : m), null);
                if (lead && cfg.hole) mMono(ctx, `su reloj ×${(dil(lead.x) * (U[lead.k].g || 1)).toFixed(2)}` + (U[lead.k].life ? ` · ${Math.floor(lead.age / U[lead.k].life * 90)} años` : ''), Math.min(W - 52, Math.max(52, px(lead.x))), laneY - 42, 10, '#ffd166');
                // Proyectiles: punto con estela, del atacante al objetivo
                S.shots.forEach(q => {
                    const k = q.t / 0.14, k0 = Math.max(0, k - 0.35), X = v => px(q.x0 + (q.x1 - q.x0) * v), Y = v => laneY + q.y0 + (q.y1 - q.y0) * v - Math.sin(v * Math.PI) * 10;
                    ctx.strokeStyle = q.c; ctx.lineWidth = 2; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.moveTo(X(k0), Y(k0)); ctx.lineTo(X(k), Y(k)); ctx.stroke(); ctx.globalAlpha = 1;
                    mDot(ctx, X(k), Y(k), 2.6, '#ffffff');
                });
                // Partículas y textos flotantes
                S.parts.forEach(q => mDot(ctx, q.x, q.y, q.r * (1 - q.t / q.life * 0.6), q.c, 1 - q.t / q.life));
                S.floats.forEach(q => { ctx.globalAlpha = 1 - q.t / 0.8; mText(ctx, q.txt, q.x, q.y - q.t * 28, 12, q.c, 'center', 800); ctx.globalAlpha = 1; });
                // Efectos
                S.fx.forEach(f => {
                    if (f.flash) { ctx.fillStyle = f.c || '#8fd8ff'; ctx.globalAlpha = 0.35 * (1 - f.t / 0.6); ctx.fillRect(0, TOP, W, H - TOP); }
                    else if (f.ring) { ctx.strokeStyle = f.c; ctx.lineWidth = 3; ctx.globalAlpha = 1 - f.t / 0.7; ctx.beginPath(); ctx.arc(sx, laneY - 8, 18 + f.t * 90, 0, 7); ctx.stroke(); }
                    else mDot(ctx, px(f.x), laneY + (f.oy || -8), 3 + f.t * 26, f.c, 0.6 * (1 - f.t / 0.25));
                    ctx.globalAlpha = 1;
                });
                ctx.restore();   // fin del temblor: la pausa se dibuja quieta
                if (S.mode === 'quiz') { ctx.fillStyle = 'rgba(5,6,12,.72)'; ctx.fillRect(0, TOP - 5, W, H - TOP + 5); 
                    // Con la pregunta abierta el pie crece y el lienzo se recorta por abajo: el rótulo va al centro de lo que queda a la vista
                    const vis = Math.min(H, document.getElementById('mini-canvas').parentElement.clientHeight || H);
                    mMono(ctx, 'PAUSA · RESPONDE ABAJO', W / 2, Math.min(laneY - 8, TOP + Math.max(14, (vis - TOP) / 2)), 11, '#8fd8ff');
                }
            }
        };
    }
  };
}
MINIS.battle = makeBattle('battle');
MINIS.battle2 = makeBattle('battle2');
MINIS.battle3 = makeBattle('battle3');
MINIS.battle4 = makeBattle('battle4');
