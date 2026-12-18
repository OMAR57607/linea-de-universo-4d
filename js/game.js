// Línea de Universo 4D · js/game.js
// Flujo del recorrido 3D: menú de niveles, inicio y fin de partida, cámara, interacciones y presentación inicial.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

function showLevelMenu() {
    gameState = 'START';
    setCamDistance(false);
    clearChallengeObjects();
    atomExpansion = 0;
    if (entropyAtomSystem) entropyAtomSystem.material.opacity = 0;
    ['hud-top', 'hud-bottom', 'hud-explore', 'screen-end', 'modal-level'].forEach(id => document.getElementById(id).classList.add('hidden'));
    document.getElementById('screen-start').classList.remove('hidden');
    renderLevelList();
}
function finishLevel() {
    const n = currentLevel;
    gameState = 'LEVEL_END';
    clearChallengeObjects();
    markLevelDone(n);
    sfx.playChord([392.0, 493.88, 587.33, 783.99], 0.9);
    document.getElementById('hud-top').classList.add('hidden');
    document.getElementById('hud-bottom').classList.add('hidden');
    document.getElementById('level-title').textContent = LEVELS[n].title;
    document.getElementById('level-learned').innerHTML = LEVELS[n].learned.map(t => `<li class="flex gap-3 py-2.5 border-b border-[#1c2233]"><span class="font-mono text-emerald-300" aria-hidden="true">✓</span><span>${t}</span></li>`).join('');
    const next = document.getElementById('btn-level-next');
    const hasNext = !!LEVELS[n + 1];
    next.textContent = hasNext ? `Siguiente: nivel ${n + 1} · ${LEVELS[n + 1].title}` : 'Volver a los niveles';
    next.onclick = hasNext ? () => startLevel(n + 1) : showLevelMenu;
    document.getElementById('btn-level-menu').classList.toggle('hidden', !hasNext);
    renderQuizEndBox();
    document.getElementById('modal-level').classList.remove('hidden');
    next.focus();
}

function startNewGame() {
    sfx.init();
    sfx.playChord([440, 554.37, 659.25], 0.45);
    gameState = 'PLAYING';
    currentStageIdx = currentLevel ? STAGES.findIndex(st => st.level === currentLevel) : 0;
    stageProgress = 0;
    currentW = 0.0;
    targetW = 0.0;
    atomExpansion = 0;
    totalCompletedEvents = 0;
    gameStartTime = Date.now();
    properTau = 0;
    lastTauW = 0.0;
    entropyIndex = 1.0;
    isPaused = false;

    if (entropyAtomSystem) entropyAtomSystem.material.opacity = 0;
    // CORRECCIÓN: antes la curva de la rama anterior se conservaba aunque chosenBranch volviera a 'balanced'
    rebuildWorldlineTubes();
    renderGhostWorldlines();
    document.getElementById('modal-bifurcation').classList.add('hidden');

    document.getElementById('screen-start').classList.add('hidden');
    document.getElementById('screen-end').classList.add('hidden');
    document.getElementById('modal-level').classList.add('hidden');
    document.getElementById('hud-explore').classList.add('hidden');
    document.getElementById('hud-top').classList.remove('hidden');
    document.getElementById('hud-bottom').classList.remove('hidden');

    setCamDistance(true);
    setupStageChallenge(currentStageIdx);
    updatePlayerPosition(0.0);
    setTimeout(measureUiOffset, 60);
}

/**
 * INTERACCIONES TÁCTILES, RAYCASTING Y CONTROLES UI
 */
/** Hito de la línea de tiempo: queda encendido y su explicación se fija en el panel para leerla con calma */
function collectTimelineNode(node) {
    const d = node.userData;
    const total = STAGES[currentStageIdx].events.length;
    d.collected = true;
    node.material.color.setHex(d.ev.color);
    d.glow.material.opacity = 0.95;
    d.glow.scale.set(1.6, 1.6, 1);
    node.scale.setScalar(1);
    spawnBurst(node.position, d.ev.color);
    document.getElementById('challenge-instruction').textContent = `${d.idx + 1}/${total} · ${d.ev.when}. ${d.ev.msg}`;
    setTimeout(measureUiOffset, 30);
    advanceStageProgress(`✦ ${d.ev.label}`, 'text-amber-200');
}

function handleSceneTap(clientX, clientY) {
    if (gameState !== 'PLAYING' || isPaused || (interactiveTargets.length === 0 && ghostTargets.length === 0)) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointerVec.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerVec.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointerVec, camera);
    const activeObjs = interactiveTargets.concat(ghostTargets).filter(o => !o.userData.collected);
    const hits = raycaster.intersectObjects(activeObjs, true);

    if (hits.length > 0) {
        let hitObj = hits[0].object;
        while (hitObj && !hitObj.userData.type && hitObj.parent) {
            hitObj = hitObj.parent;
        }
        if (hitObj && hitObj.userData.type === 'tl') {
            if (hitObj.userData.idx !== stageProgress) {
                sfx.playTone(180, 0.15, 'sawtooth', 0.08);
                showToast('Sigue el orden: toca el punto que pulsa', 'text-rose-300');
            } else {
                collectTimelineNode(hitObj);
            }
            return;
        }
        if (hitObj && hitObj.userData.type === 'event_out') {
            // Evento fuera del cono: no se puede alcanzar; se marca en rojo un momento
            hitObj.material.color.setHex(0xef4444);
            setTimeout(() => hitObj.material && hitObj.material.color.setHex(0xe0f2fe), 650);
            sfx.playTone(150, 0.25, 'sawtooth', 0.1);
            showToast('Imposible llegar: tendrías que ir más rápido que la luz', 'text-rose-300');
            return;
        }
        if (hitObj && !hitObj.userData.collected) {
            hitObj.userData.collected = true;
            hitObj.visible = false;
            const t = hitObj.userData.type;
            const burstColor = { star: hitObj.userData.el ? hitObj.userData.el.color : 0xffffff, event_in: 0x7dd3fc, orb: 0x38bdf8, shard: 0x34d399, memory: 0xfbbf24, ghost_link: 0xfde047 }[t] || 0xffffff;
            spawnBurst(hitObj.position, burstColor);
            if (t === 'star') advanceStageProgress(hitObj.userData.el.msg, 'text-amber-200');
            else if (t === 'event_in') advanceStageProgress('¡Sí llegas! Está dentro de tu cono', 'text-sky-300');
            else if (t === 'orb') advanceStageProgress('+1 conexión nueva en tu cerebro', 'text-sky-300');
            else if (t === 'shard') advanceStageProgress('Desorden convertido en luz', 'text-emerald-300');
            else if (t === 'memory') advanceStageProgress('Recuerdo iluminado', 'text-amber-300');
            else if (t === 'ghost_link') {
                totalCompletedEvents += 2;
                sfx.playChord([587.33, 880], 0.35);
                showToast('✦ Encontraste una partida anterior (+2 aciertos)', 'text-yellow-300');
            }
        }
    }
}

function unlockReverseFlashEasterEgg() {
    if (reverseFlashUnlocked) return;
    reverseFlashUnlocked = true;
    sfx.playChord([220, 277.18, 329.63, 440], 0.7);
    showToast('⚡ Modo Taquión: partículas hipotéticas más rápidas que la luz (nunca observadas)', 'text-red-400');

    const badge = document.getElementById('easter-egg-badge');
    if (badge) {
        badge.classList.add('reverse-flash-active', 'text-red-300', 'bg-red-950/70');
        badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-red-500 animate-ping"></span><span>⚡ MODO TAQUIÓN ACTIVO</span>';
    }
    const rfHud = document.getElementById('hud-reverse-flash');
    if (rfHud) rfHud.classList.remove('hidden');

    const mainCard = document.getElementById('hud-main-card');
    if (mainCard) mainCard.classList.add('reverse-flash-active');

    rebuildWorldlineTubes();
    updatePlayerPosition(currentW);
}

/** Abre/cierra el dato científico (en escritorio siempre visible) */
function setSciOpen(open, highlight) {
    sciOpen = open;
    const fact = document.getElementById('science-fact');
    const btn = document.getElementById('btn-sci-toggle');
    fact.classList.toggle('hidden', !open);
    fact.classList.toggle('sm:block', true);
    btn.textContent = open ? 'Ocultar dato científico ▴' : (highlight ? 'Nuevo dato científico ▾' : 'Ver dato científico ▾');
    btn.setAttribute('aria-expanded', String(open));
    btn.classList.toggle('glow-cta', !open && !!highlight);
    setTimeout(measureUiOffset, 30);
}

/** Mide cuánto tapan los paneles superior e inferior para centrar al jugador en la zona libre */
function measureUiOffset() {
    const top = document.getElementById('hud-top');
    const bottomIds = ['hud-bottom', 'hud-explore'];
    let topPx = 0, bottomPx = 0;
    if (top && !top.classList.contains('hidden')) topPx = top.getBoundingClientRect().bottom;
    bottomIds.forEach(id => {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) bottomPx = Math.max(bottomPx, window.innerHeight - el.getBoundingClientRect().top);
    });
    uiOffsetPx = (bottomPx - topPx) / 2;
}

/** Distancia de cámara: cerca durante el juego (objetos más grandes y fáciles de tocar), lejos en menús y resumen */
function setCamDistance(close) {
    const portrait = window.innerWidth < window.innerHeight;
    camRadius = close ? (portrait ? 13.5 : 12) : (portrait ? 21 : 18.5);
    updateCameraPosition();
}

function updateCameraPosition() {
    if (!camera) return;
    camPhi = Math.max(0.25, Math.min(Math.PI - 0.25, camPhi));
    camRadius = Math.max(8, Math.min(38, camRadius));
    camera.position.x = camRadius * Math.sin(camPhi) * Math.sin(camTheta);
    camera.position.y = camRadius * Math.cos(camPhi);
    camera.position.z = camRadius * Math.sin(camPhi) * Math.cos(camTheta);
    // La órbita se centra en la altura (tiempo) del jugador en lugar del origen
    camera.position.y += camTargetY;
    camera.position.x += camTargetX;
    camera.position.z += camTargetZ;
    camera.lookAt(camTargetX, camTargetY, camTargetZ);
}

function onWindowResize() {
    const container = document.getElementById('canvas-container');
    if (!container || !renderer || !camera) return;
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (composer) composer.setSize(w, h);
}

function setupInteractions() {
    const canvasEl = renderer.domElement;

    // Ratón
    canvasEl.addEventListener('mousedown', e => {
        isDragging = true;
        dragMoved = false;
        prevPointer = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('mousemove', e => {
        if (!isDragging) return;
        const dx = e.clientX - prevPointer.x;
        const dy = e.clientY - prevPointer.y;
        if (Math.hypot(dx, dy) > 4) dragMoved = true;
        prevPointer = { x: e.clientX, y: e.clientY };
        camTheta -= dx * 0.007;
        camPhi -= dy * 0.007;
        updateCameraPosition();
    });
    window.addEventListener('mouseup', e => {
        if (isDragging && !dragMoved) {
            handleSceneTap(e.clientX, e.clientY);
        }
        isDragging = false;
    });
    canvasEl.addEventListener('wheel', e => {
        e.preventDefault();
        camRadius += e.deltaY * 0.012;
        updateCameraPosition();
    }, { passive: false });

    // Táctil
    canvasEl.addEventListener('touchstart', e => {
        if (e.touches.length === 1) {
            isDragging = true;
            dragMoved = false;
            prevPointer = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        } else if (e.touches.length === 2) {
            isDragging = false;
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            initialPinchDist = Math.hypot(dx, dy);
        }
    }, { passive: true });

    canvasEl.addEventListener('touchmove', e => {
        if (e.touches.length === 1 && isDragging) {
            const dx = e.touches[0].clientX - prevPointer.x;
            const dy = e.touches[0].clientY - prevPointer.y;
            if (Math.hypot(dx, dy) > 5) dragMoved = true;
            prevPointer = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            camTheta -= dx * 0.008;
            camPhi -= dy * 0.008;
            updateCameraPosition();
        } else if (e.touches.length === 2 && initialPinchDist) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const dist = Math.hypot(dx, dy);
            camRadius += (initialPinchDist - dist) * 0.045;
            initialPinchDist = dist;
            updateCameraPosition();
        }
    }, { passive: true });

    canvasEl.addEventListener('touchend', e => {
        if (isDragging && !dragMoved && e.changedTouches.length > 0) {
            handleSceneTap(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
        }
        isDragging = false;
        initialPinchDist = null;
    });

    // Botones de pantallas
    // Botón principal: abre la batalla del siguiente nivel sin ganar
    document.getElementById('btn-battle').addEventListener('click', () => startBattle(nextBattleLevel()));
    initProgress();
    document.getElementById('btn-start-game').addEventListener('click', () => {
        const go = () => { currentLevel = 0; chosenBranch = 'balanced'; startNewGame(); };
        // Primera partida: 3 preguntas previas (se pueden saltar)
        if (needPre(0)) openQuiz('pre', go, 0); else go();
    });
    document.getElementById('btn-play-again').addEventListener('click', () => {
        chosenBranch = 'balanced';
        startNewGame();
    });

    // Disparo del Huevo de Pascua (5 toques en el badge de simulación)
    document.getElementById('easter-egg-badge').addEventListener('click', () => {
        easterEggClicks++;
        sfx.playTone(300 + easterEggClicks * 110, 0.12, 'sawtooth', 0.1);
        if (easterEggClicks >= 5) {
            unlockReverseFlashEasterEgg();
        } else if (easterEggClicks >= 3) {
            showToast(`Anomalía taquiónica detectada (${easterEggClicks}/5)...`, 'text-red-300');
        }
    });

    // Controles de la Fuerza de Velocidad Negativa
    document.getElementById('btn-rf-rewind').addEventListener('click', () => {
        if (!reverseFlashUnlocked) return;
        targetW = Math.max(0.02, currentW - 0.14);
        currentW = targetW;
        updatePlayerPosition(currentW);
        sfx.playTone(190, 0.3, 'sawtooth', 0.16);
        showToast('⚡ Retroceso en t: en relatividad esto exigiría v > c y rompería la causalidad', 'text-red-400');
    });

    document.getElementById('btn-rf-phase').addEventListener('click', (e) => {
        if (!reverseFlashUnlocked) return;
        reversePhaseMode = !reversePhaseMode;
        e.currentTarget.textContent = reversePhaseMode ? 'Intangible: ON' : 'Intangible: OFF';
        updatePlayerPosition(currentW);
        sfx.playTone(680, 0.2, 'sine', 0.14);
        showToast(reversePhaseMode ? '⚡ Intangible: los fragmentos de caos te atraviesan' : 'Materia normal', 'text-red-300');
    });

    // Botones de Bifurcación Cuántica
    document.getElementById('btn-branch-relativistic').addEventListener('click', () => {
        chosenBranch = 'relativistic';
        isPaused = false;
        if (pendingMini) { const f = pendingMini; pendingMini = null; setTimeout(f, 1200); }
        document.getElementById('modal-bifurcation').classList.add('hidden');
        rebuildWorldlineTubes();
        updatePlayerPosition(currentW);
        sfx.playChord([440, 659.25], 0.4);
        showToast('⚡ Elegiste la vida veloz', 'text-sky-300');
    });

    document.getElementById('btn-branch-coherent').addEventListener('click', () => {
        chosenBranch = 'coherent';
        isPaused = false;
        if (pendingMini) { const f = pendingMini; pendingMini = null; setTimeout(f, 1200); }
        document.getElementById('modal-bifurcation').classList.add('hidden');
        rebuildWorldlineTubes();
        updatePlayerPosition(currentW);
        sfx.playChord([392, 587.33], 0.4);
        showToast('🌀 Elegiste la vida tranquila', 'text-emerald-300');
    });

    // Ciclo Cósmico Post-Dispersión: Sembrar Nueva Estrella
    document.getElementById('btn-seed-star').addEventListener('click', () => {
        sfx.playChord([523.25, 659.25, 783.99, 1046.5], 0.8);
        showToast('✦ Condensando átomos en una nueva estrella...', 'text-amber-300');
        protostarScale = 0.1;
        if (protostarMesh) {
            protostarMesh.position.copy(curvePath.getPoint(1.0));
            protostarMesh.material.opacity = 0.95;
        }
        setTimeout(() => {
            protostarScale = 0;
            if (protostarMesh) { protostarMesh.material.opacity = 0; protostarMesh.scale.setScalar(1); }
            chosenBranch = 'balanced';
            loadPastLives();
            startNewGame();
        }, 1100);
    });

    // Botón de acción de etapa (Juventud rítmica / Trascendencia atómica)
    document.getElementById('btn-stage-action').addEventListener('click', () => {
        if (gameState !== 'PLAYING' || isPaused) return;
        const stage = STAGES[currentStageIdx];
        if (stage.mode === 'big_bang') {
            const step = BB_STEPS[Math.min(stageProgress, BB_STEPS.length - 1)];
            if (bbFx) { bbFx.cloud.material.color.setHex(step.color); spawnBurst(bbFx.group.position, step.color, 40); }
            advanceStageProgress(step.msg, step.cls);
        } else if (stage.mode === 'pulse_ring') {
            const currentRadius = 0.52 * (1 + pulsePhase * 3.1);
            if (Math.abs(currentRadius - 1.65) < 0.42) {
                advanceStageProgress('¡Justo a tiempo!', 'text-purple-300');
            } else {
                sfx.playTone(180, 0.2, 'sawtooth', 0.1);
                showToast('Todavía no: espera a que el anillo azul toque el aro rojizo', 'text-rose-300');
            }
        } else if (stage.mode === 'entropy_release') {
            advanceStageProgress(`Átomos liberados: ${Math.round(((stageProgress + 1) / stage.targetCount) * 100)}%`, 'text-amber-300');
        }
    });

    document.getElementById('btn-sci-toggle').addEventListener('click', () => setSciOpen(!sciOpen, false));
    document.getElementById('btn-level-menu').addEventListener('click', showLevelMenu);
    document.getElementById('btn-end-menu').addEventListener('click', showLevelMenu);
    document.getElementById('btn-skip-prologue').addEventListener('click', () => {
        if (gameState !== 'PLAYING') return;
        currentStageIdx = STAGES.findIndex(st => !st.prologue);
        sfx.playChord([523.25, 659.25, 783.99]);
        setupStageChallenge(currentStageIdx);
    });
    window.addEventListener('resize', () => setTimeout(measureUiOffset, 60));

    // Botón Sonido
    document.getElementById('btn-sound').addEventListener('click', () => {
        sfx.enabled = !sfx.enabled;
        document.getElementById('icon-sound-on').classList.toggle('hidden', !sfx.enabled);
        document.getElementById('icon-sound-off').classList.toggle('hidden', sfx.enabled);
        if (sfx.enabled) sfx.playTone(523.25, 0.2);
    });

    // Botón Conos de Luz de Minkowski
    document.getElementById('btn-lightcone').addEventListener('click', () => {
        showLightCones = !showLightCones;
        document.getElementById('lightcone-state').textContent = showLightCones ? 'ON' : 'OFF';
        updatePlayerPosition(currentW);
        sfx.playTone(showLightCones ? 659.25 : 329.63, 0.18);
    });

    // Exploración libre tras terminar
    document.getElementById('btn-explore-4d').addEventListener('click', () => {
        gameState = 'EXPLORE';
        document.getElementById('screen-end').classList.add('hidden');
        document.getElementById('hud-explore').classList.remove('hidden');
        setTimeout(measureUiOffset, 30);
        document.getElementById('explore-slider').value = 1000;
        updatePlayerPosition(1.0);
    });

    document.getElementById('btn-back-summary').addEventListener('click', () => {
        gameState = 'END';
        document.getElementById('hud-explore').classList.add('hidden');
        document.getElementById('screen-end').classList.remove('hidden');
    });

    document.getElementById('explore-slider').addEventListener('input', e => {
        const wVal = Number(e.target.value) / 1000;
        updatePlayerPosition(wVal);
        const age = Math.round(wVal * 90);
        document.getElementById('explore-age-label').textContent = `Edad: ${age} años`;
    });

    // Copiar logro al portapapeles
    // Usa la API moderna (navigator.clipboard) y conserva execCommand como respaldo para navegadores antiguos
    document.getElementById('btn-share').addEventListener('click', () => {
        const branchName = chosenBranch === 'relativistic' ? 'veloz' : (chosenBranch === 'coherent' ? 'tranquila' : 'base');
        const text = `Recorrí mi línea de universo en "Línea de Universo 4D": el reloj lejano marcó 90 años y mi tiempo propio fue de ${properTau.toFixed(1)} años (vida ${branchName}). ¿Cuánto envejeces tú?`;
        const legacyCopy = () => {
            const tempInput = document.createElement('textarea');
            tempInput.value = text;
            document.body.appendChild(tempInput);
            tempInput.select();
            try {
                document.execCommand('copy');
                showToast('¡Resumen copiado al portapapeles!', 'text-amber-300');
            } catch (err) {
                showToast('Logro listo para compartir', 'text-amber-300');
            }
            document.body.removeChild(tempInput);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text)
                .then(() => showToast('¡Resumen copiado al portapapeles!', 'text-amber-300'))
                .catch(legacyCopy);
        } else {
            legacyCopy();
        }
    });

    // Guía científica (se pausa el reto mientras está abierta)
    let pausedByGuide = false;
    let guideReturnFocus = null;
    const guideEl = document.getElementById('modal-guide');
    const openGuide = () => {
        guideReturnFocus = document.activeElement;
        pausedByGuide = !isPaused;
        isPaused = true;
        guideEl.classList.remove('hidden');
        document.getElementById('btn-close-guide').focus();
    };
    const closeGuide = () => {
        guideEl.classList.add('hidden');
        if (pausedByGuide) isPaused = false;
        pausedByGuide = false;
        if (guideReturnFocus && guideReturnFocus.focus) guideReturnFocus.focus();
    };
    ['btn-open-guide', 'btn-guide-hud', 'btn-guide-end'].forEach(id => {
        document.getElementById(id).addEventListener('click', openGuide);
    });
    document.getElementById('btn-close-guide').addEventListener('click', closeGuide);
    guideEl.addEventListener('click', e => { if (e.target === guideEl) closeGuide(); });

    // Teclado: Espacio/Enter = botón de acción de la etapa; Escape = cerrar guía
    window.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !guideEl.classList.contains('hidden')) {
            closeGuide();
            return;
        }
        if ((e.code === 'Space' || e.key === 'Enter') && gameState === 'PLAYING' && !isPaused) {
            const tag = document.activeElement && document.activeElement.tagName;
            if (tag === 'BUTTON' || tag === 'INPUT') return; // El botón enfocado ya responde solo
            if (!document.getElementById('action-btn-wrap').classList.contains('hidden')) {
                e.preventDefault();
                document.getElementById('btn-stage-action').click();
            }
        }
    });
}

/**
 * PRESENTACIÓN PREVIA: carrusel nativo (scroll-snap) con botones, puntos, flechas del teclado y deslizamiento
 * Se muestra en la primera visita (localStorage) y se puede repetir desde la pantalla de inicio.
 */
let introReady = false;
function setupIntro(autoOpen = true) {
    if (introReady) return;
    introReady = true;
    const intro = document.getElementById('screen-intro');
    const track = document.getElementById('intro-track');
    const slides = Array.from(track.querySelectorAll('.intro-slide'));
    const dots = document.getElementById('intro-dots');
    const prev = document.getElementById('btn-intro-prev');
    const next = document.getElementById('btn-intro-next');
    dots.innerHTML = slides.map((_, i) => `<span class="intro-dot${i === 0 ? ' on' : ''}"></span>`).join('');
    let idx = 0;

    const sync = () => {
        idx = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
        Array.from(dots.children).forEach((d, i) => d.classList.toggle('on', i === idx));
        prev.disabled = idx === 0;
        next.textContent = idx === slides.length - 1 ? 'Comenzar a jugar' : 'Siguiente';
    };
    const goTo = i => {
        const target = Math.max(0, Math.min(slides.length - 1, i));
        track.scrollTo({ left: target * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    const close = () => {
        intro.classList.add('hidden');
        try { localStorage.setItem('lu4d_intro_seen', '1'); } catch (e) { /* almacenamiento no disponible */ }
        document.getElementById('btn-battle').focus();
    };
    const open = () => {
        intro.classList.remove('hidden');
        track.scrollLeft = 0;
        sync();
        next.focus();
    };

    track.addEventListener('scroll', () => window.requestAnimationFrame(sync), { passive: true });
    prev.addEventListener('click', () => goTo(idx - 1));
    next.addEventListener('click', () => (idx === slides.length - 1 ? close() : goTo(idx + 1)));
    document.getElementById('btn-intro-skip').addEventListener('click', close);
    document.getElementById('btn-open-intro').addEventListener('click', open);
    intro.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); goTo(idx + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(idx - 1); }
        else if (e.key === 'Escape') close();
    });

    let seen = false;
    try { seen = localStorage.getItem('lu4d_intro_seen') === '1'; } catch (e) { seen = false; }
    if (!seen && autoOpen) open();
}
