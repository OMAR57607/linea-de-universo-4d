// Línea de Universo 4D · js/main.js
// Bucle de animación, vigilancia de rendimiento y arranque de la aplicación.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

/**
 * BUCLE PRINCIPAL DE ANIMACIÓN Y FÍSICA
 * Ahora usa delta de tiempo real (k = 1 a 60 FPS): antes todo iba al doble de velocidad en pantallas de 120 Hz.
 */
let frameErrorLogged = false;
function animate() {
    requestAnimationFrame(animate);
    try {
        stepFrame(Math.min(clock.getDelta(), 0.05) * 60);
    } catch (err) {
        // Un error aislado ya no congela el juego: se registra una vez y se sigue renderizando
        if (!frameErrorLogged) { console.error('Error en cuadro de animación:', err); frameErrorLogged = true; }
    }
    if (renderer && scene && camera) {
        if (composer) composer.render(); else renderer.render(scene, camera);
    }
    monitorPerformance();
}

/**
 * Protección de rendimiento (SRE): si el promedio cae debajo de ~35 FPS en los primeros segundos,
 * se desactiva el bloom y se baja la resolución interna para que el juego siga fluido en equipos modestos.
 */
let perfFrames = 0, perfStart = 0, perfChecked = false;
function monitorPerformance() {
    if (perfChecked || gameState === 'START') return;
    const now = performance.now();
    if (perfFrames === 0) perfStart = now;
    perfFrames++;
    if (perfFrames >= 120) {
        const fps = 1000 * perfFrames / (now - perfStart);
        perfChecked = true;
        if (fps < 35) {
            composer = null;
            renderer.setPixelRatio(1);
            onWindowResize();
            console.info(`Rendimiento bajo (${fps.toFixed(0)} FPS): bloom desactivado`);
        }
    }
}

function stepFrame(k) {
    const motion = reduceMotion ? 0.25 : 1;

    // Cámara: sigue la altura del jugador y lo coloca en el centro del espacio libre entre paneles
    const following = gameState === 'PLAYING' || gameState === 'EXPLORE';
    const playerY = following ? (currentW - 0.5) * WORLD.HEIGHT : 0;
    const h = renderer.domElement.clientHeight || window.innerHeight;
    const worldPerPx = (2 * camRadius * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / h;
    const goalY = playerY - (following ? uiOffsetPx * worldPerPx : 0);
    if (!camTmp) camTmp = new THREE.Vector3();
    let goalX = 0, goalZ = 0;
    if (following && activePlayerGroup) { activePlayerGroup.getWorldPosition(camTmp); goalX = camTmp.x * 0.75; goalZ = camTmp.z * 0.75; }
    if (Math.abs(goalY - camTargetY) > 0.001 || Math.abs(goalX - camTargetX) > 0.001 || Math.abs(goalZ - camTargetZ) > 0.001) {
        const f = 1 - Math.pow(0.92, k);
        camTargetY += (goalY - camTargetY) * f;
        camTargetX += (goalX - camTargetX) * f;
        camTargetZ += (goalZ - camTargetZ) * f;
        updateCameraPosition();
    }

    // Interpolación suave de la coordenada W del jugador
    if (gameState === 'PLAYING' && Math.abs(targetW - currentW) > 0.0005) {
        currentW += (targetW - currentW) * (1 - Math.pow(0.94, k));
        updatePlayerPosition(currentW);
    }

    // Animación de retos activos (en pausa mientras hay un modal abierto)
    if (gameState === 'PLAYING' && !isPaused) {
        const stage = STAGES[currentStageIdx];
        const playerPos = curvePath.getPoint(currentW);

        if (stage.mode === 'timeline') {
            interactiveTargets.forEach(n => {
                if (n.userData.collected) return;
                const isNext = n.userData.idx === stageProgress;
                n.scale.setScalar(isNext ? 1.3 + Math.sin(Date.now() * 0.008) * 0.3 : 1);
                n.userData.glow.material.opacity = isNext ? 0.9 : 0.3;
                if (isNext) n.material.color.setHex(0xeef1f6);
            });
        } else if (stage.mode === 'big_bang' && bbFx) {
            const goal = stageProgress / stage.targetCount;
            bbScale += (goal - bbScale) * (1 - Math.pow(0.93, k));
            bbFx.cloud.scale.setScalar(0.02 + bbScale * 4.2);
            bbFx.cloud.rotation.y += 0.002 * k;
            bbFx.cloud.material.size = 0.2 - bbScale * 0.08;
            const sp = 0.9 + Math.sin(Date.now() * 0.006) * 0.15 + bbScale * 1.5;
            bbFx.seed.scale.set(sp, sp, 1);
            bbFx.seed.material.opacity = Math.max(0.15, 1 - bbScale);
            // Las cuerdas vibran y se desvanecen al avanzar: son la parte hipotética
            bbFx.strings.visible = stageProgress < 2;
            bbFx.strings.children.forEach(r => {
                const w = Date.now() * 0.012 + r.userData.phase * 3;
                r.scale.set(1 + Math.sin(w) * 0.35, 1 + Math.cos(w * 1.3) * 0.35, 1);
            });
            bbFx.strings.rotation.y += 0.01 * k;
        } else if (stage.mode === 'forge_stars') {
            const origin = curvePath.getPoint(0);
            interactiveTargets.forEach(star => {
                if (star.userData.collected) return;
                star.userData.angle += 0.01 * k;
                const a = star.userData.angle;
                star.position.set(
                    origin.x + Math.cos(a) * star.userData.radius,
                    origin.y + star.userData.h + Math.sin(a * 2) * 0.25,
                    origin.z + Math.sin(a) * star.userData.radius
                );
                const tw = 1 + Math.sin(Date.now() * 0.004 + a * 3) * 0.12; // centelleo
                star.scale.setScalar(tw);
            });
        } else if (stage.mode === 'causal_events') {
            const apexY = 0.25 * bodyScaleAt(currentW);
            interactiveTargets.forEach(ev => {
                if (ev.userData.collected) return;
                ev.userData.angle += 0.004 * k; // giro común: no cambia quién está dentro o fuera del cono
                const d = ev.userData;
                ev.position.set(
                    playerPos.x + Math.cos(d.angle) * d.r,
                    playerPos.y + apexY + d.dy,
                    playerPos.z + Math.sin(d.angle) * d.r
                );
            });
        } else if (stage.mode === 'orbs') {
            interactiveTargets.forEach(orb => {
                if (orb.userData.collected) return;
                orb.userData.angle += 0.018 * k;
                const a = orb.userData.angle;
                const r = orb.userData.radius;
                orb.position.set(
                    playerPos.x + Math.cos(a) * r,
                    playerPos.y + Math.sin(a * 2) * 0.45,
                    playerPos.z + Math.sin(a) * r
                );
                orb.children[0].lookAt(camera.position);
            });
        } else if (stage.mode === 'pulse_ring' && pulseRingMesh && targetRingMesh) {
            targetRingMesh.position.copy(playerPos);
            pulseRingMesh.position.copy(playerPos);
            pulsePhase = (pulsePhase + 0.016 * k) % 1.0;
            const scale = 1 + pulsePhase * 3.1;
            pulseRingMesh.scale.set(scale, scale, 1);
        } else if (stage.mode === 'transmute_shards') {
            interactiveTargets.forEach(shard => {
                if (shard.userData.collected) return;
                shard.userData.dist -= shard.userData.speed * k;
                shard.rotation.x += 0.04 * k;
                shard.rotation.y += 0.05 * k;
                if (shard.userData.dist <= 0.65) {
                    shard.userData.dist = shard.userData.maxDist;
                    if (!reversePhaseMode) {
                        // Consecuencia: el caos que te alcanza sube el índice de entropía (ilustrativo)
                        entropyIndex += 0.05;
                        sfx.playTone(160, 0.15, 'sawtooth', 0.08);
                        showToast('El desorden te alcanzó', 'text-rose-300');
                        updatePlayerPosition(currentW);
                    }
                }
                const a = shard.userData.angle;
                const d = shard.userData.dist;
                shard.position.set(
                    playerPos.x + Math.cos(a) * d,
                    playerPos.y + Math.sin(a * 3) * 0.25,
                    playerPos.z + Math.sin(a) * d
                );
            });
        } else if (stage.mode === 'memory_nodes') {
            interactiveTargets.forEach(node => {
                if (!node.userData.collected) {
                    node.rotation.y += 0.03 * k;
                    node.children[0].lookAt(camera.position);
                }
            });
        }
    }

    // Partículas y pulso del halo del jugador
    updateBursts(k);
    if (playerFig) {
        const pulse = 1.9 + Math.sin(Date.now() * 0.004) * 0.25;
        playerFig.halo.scale.set(pulse, pulse, 1);
    }

    // Nodos de vidas pasadas
    ghostTargets.forEach(n => { if (!n.userData.collected) n.rotation.y += 0.04 * k; });

    // Rayos del modo taquión
    if (playerFig && playerFig.bolts.visible) playerFig.bolts.rotation.y += 0.25 * k;

    // Rotación tetradimensional del teseracto
    tesseractAngle += (reverseFlashUnlocked ? -0.011 : 0.0055) * k * motion;
    updateTesseract4D(tesseractAngle);

    // Órbita de la singularidad gravitacional
    // Su posición ya no depende del reloj real sino de t (ver placeSingularity): solo gira su disco
    if (singularityRing) singularityRing.rotation.z += 0.025 * k;

    // Animación de condensación estelar al renacer
    if (protostarScale > 0 && protostarMesh) {
        protostarScale += 0.08 * k;
        protostarMesh.scale.setScalar(protostarScale);
        atomExpansion = Math.max(0, atomExpansion - 0.04 * k);
    }

    // Dispersión atómica en t_final
    if (atomExpansion > 0) {
        updateAtomDispersion();
    }

    if (boundaryTorus) {
        const pulse = 1 + Math.sin(Date.now() * 0.003) * 0.06;
        boundaryTorus.scale.setScalar(pulse);
    }

    if (!isDragging && worldlineGroup) {
        worldlineGroup.rotation.y += 0.0016 * k * motion;
    }
    if (starsMesh) {
        starsMesh.rotation.y -= 0.0003 * k * motion;
    }
}

/**
 * Arranque seguro de la aplicación
 * Con límite de reintentos y mensaje visible si Three.js o WebGL no están disponibles.
 */
let bootAttempts = 0;
/**
 * Registra el service worker (juego sin conexión) y hace que las versiones nuevas lleguen solas:
 *  - al volver a la aplicación (por ejemplo, instalada en el teléfono y abierta desde «recientes») pregunta si hay versión nueva;
 *  - cuando la versión nueva toma el control, la página abierta todavía mezcla archivos de la anterior: se recarga una vez,
 *    solo si se está en la portada. Nunca a media partida ni con una ventana abierta: ahí se actualizará en la siguiente visita.
 */
function setupOffline() {
    if (!('serviceWorker' in navigator)) return;
    const sw = navigator.serviceWorker;
    let had = !!sw.controller, reloading = false;   // had: ya había una versión al mando (la primera instalación no recarga)
    const busy = () => {
        const cover = document.getElementById('screen-start');
        return !cover || cover.classList.contains('hidden')
            || [...document.querySelectorAll('#mini, #screen-intro, [id^="modal-"]')].some(el => !el.classList.contains('hidden'));
    };
    sw.addEventListener('controllerchange', () => {
        if (!had) { had = true; return; }
        if (reloading || busy()) return;
        reloading = true; location.reload();
    });
    sw.register('sw.js').then(reg => {
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
}
function showBootError(msg) {
    const el = document.getElementById('boot-error');
    if (el) { el.textContent = msg; el.classList.remove('hidden'); }
    const btn = document.getElementById('btn-start-game');
    if (btn) { btn.disabled = true; btn.classList.add('opacity-50'); }
}
function bootApp() {
    renderGuide();
    setupIntro(location.hash !== '#docentes');
    setupTeachers();
    setupLab();
    loadLevels();
    renderLevelList();
    if (ON_PAGES) {
        try {
            const link = document.createElement('link');
            link.rel = 'manifest'; link.href = 'manifest.webmanifest';
            document.head.appendChild(link);
            setupOffline();
        } catch (e) { /* sin soporte: el juego sigue funcionando en línea */ }
    }
    try {
        if (typeof THREE === 'undefined') {
            if (++bootAttempts > 80) {
                showBootError('No se pudo cargar el motor 3D. Revisa tu conexión y recarga la página.');
                return;
            }
            setTimeout(bootApp, 100);
            return;
        }
        initScene();
        animate();
    } catch (err) {
        console.error("Error al iniciar juego 4D:", err);
        showBootError('Tu navegador no pudo iniciar WebGL. Prueba con Chrome, Firefox o Safari actualizados.');
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootApp);
} else {
    bootApp();
}
