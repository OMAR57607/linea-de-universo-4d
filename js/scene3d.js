// Línea de Universo 4D · js/scene3d.js
// Recorrido 3D: estado del juego, escena de Three.js, línea de universo, figura del jugador y retos de cada etapa.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

// Variables globales Three.js y estado del juego
let scene, camera, renderer, raycaster, pointerVec;
let tesseractGroup, tesseractCylinders = [], tesseractVertexMeshes = [];
let worldlineGroup, slicesGroup, activePlayerGroup, starsMesh;
let mainWorldlineMesh, dnaWorldlineMesh;
let ghostLinesGroup, singularityGroup, singularityRing, singularityCore;
let protostarMesh;
let challengeGroup, interactiveTargets = [];
let pulseRingMesh, targetRingMesh;
let entropyAtomSystem, entropyAtomData = [], boundaryTorus;
let curvePath;

let gameState = 'START'; // 'START', 'PLAYING', 'END', 'EXPLORE'
let currentStageIdx = 0;
let stageProgress = 0;
let currentW = 0.0;
let targetW = 0.0;
// Cámara que sigue al jugador en el eje del tiempo y compensa los paneles (HUD)
let camTargetY = 0;
let camTargetX = 0, camTargetZ = 0;   // La cámara también sigue al jugador en horizontal (con zoom cercano se salía de cuadro)
let camTmp = null;
let uiOffsetPx = 0;
let sciOpen = false;
let pulsePhase = 0;
let atomExpansion = 0;
let showLightCones = true;
let tesseractAngle = 0.35;
let gameStartTime = 0;
let totalCompletedEvents = 0;
let chosenBranch = 'balanced'; // 'relativistic' | 'coherent'
let pastLives = []; // Almacena trayectorias previas en localStorage
let singularityAngle = 0.8;
let timeDilationFactor = 1.0;

// Física del reloj propio
let properTau = 0;          // Tiempo propio acumulado (años)
let lastTauW = 0;           // Última W integrada
let currentVoverC = 0;      // v/c instantánea de la trayectoria
let entropyIndex = 1.0;     // Índice ilustrativo de entropía exportada
let singularityTrailMesh;   // Línea de universo (helicoidal) del agujero negro
let ghostTargets = [];      // Nodos de vidas pasadas (separados de los retos de etapa)
let playerFig = null;       // Figura del jugador persistente (evita recrear geometrías)
let isPaused = false;       // Pausa mientras hay modales abiertos
let gameEndTime = 0;
let clock = null;           // THREE.Clock: se crea en initScene (por si Three.js tarda en cargar)
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Estado del Huevo de Pascua: Fuerza de Velocidad Negativa (Flash Reverso)
let easterEggClicks = 0;
let reverseFlashUnlocked = false;
let reversePhaseMode = false;
let protostarScale = 0;

// Cámara orbital táctil/ratón
let camTheta = 0.65;
let camPhi = 1.24;
let camRadius = 21;
let isDragging = false;
let dragMoved = false;
let prevPointer = { x: 0, y: 0 };
let initialPinchDist = null;
let toastTimer = null;

/**
 * Libera geometrías y materiales de la GPU (antes se acumulaban en cada reconstrucción)
 */
function disposeObject(obj) {
    if (!obj) return;
    obj.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
            (Array.isArray(child.material) ? child.material : [child.material]).forEach(m => m.dispose());
        }
    });
}

/**
 * RECURSOS VISUALES (texturas generadas con canvas: sin imágenes externas, permitidas por la CSP)
 */
const texCache = {};
function glowTexture() {
    if (texCache.glow) return texCache.glow;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.18, 'rgba(255,255,255,0.75)');
    grd.addColorStop(0.45, 'rgba(255,255,255,0.18)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    texCache.glow = new THREE.CanvasTexture(c);
    return texCache.glow;
}
function diskTexture() {
    if (texCache.disk) return texCache.disk;
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(128, 128, 30, 128, 128, 128);
    grd.addColorStop(0, 'rgba(0,0,0,0)');
    grd.addColorStop(0.28, 'rgba(255,250,220,1)');
    grd.addColorStop(0.42, 'rgba(255,190,80,0.95)');
    grd.addColorStop(0.65, 'rgba(249,115,22,0.55)');
    grd.addColorStop(0.85, 'rgba(190,40,90,0.18)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    // Vetas para que se perciba la rotación del disco
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 26; i++) {
        g.strokeStyle = `rgba(0,0,0,${0.12 + Math.random() * 0.25})`;
        g.lineWidth = 1 + Math.random() * 3;
        g.beginPath();
        const r = 50 + Math.random() * 70, a = Math.random() * Math.PI * 2;
        g.arc(128, 128, r, a, a + 0.6 + Math.random() * 1.4);
        g.stroke();
    }
    texCache.disk = new THREE.CanvasTexture(c);
    return texCache.disk;
}
function labelTexture(text, color) {
    const key = 'lbl_' + text + color;
    if (texCache[key]) return texCache[key];
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.font = '800 64px Syne, "IBM Plex Sans", system-ui, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = color; g.shadowBlur = 18;
    g.fillStyle = '#ffffff';
    g.fillText(text, 64, 68);
    texCache[key] = new THREE.CanvasTexture(c);
    return texCache[key];
}
/** Halo aditivo decorativo (no interfiere con los toques) */
function makeGlow(color, scale, opacity = 0.9) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture(), color, transparent: true, opacity,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    s.scale.set(scale, scale, 1);
    s.raycast = () => {};
    return s;
}

/** Explosiones de partículas al acertar (se liberan al terminar) */
let bursts = [];
function spawnBurst(pos, color, count = 26) {
    if (!worldlineGroup) return;
    const positions = new Float32Array(count * 3);
    const vel = [];
    for (let i = 0; i < count; i++) {
        positions[i * 3] = pos.x; positions[i * 3 + 1] = pos.y; positions[i * 3 + 2] = pos.z;
        const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(0.03 + Math.random() * 0.05);
        vel.push(v);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
        map: glowTexture(), color, size: 0.32, transparent: true, opacity: 1,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    worldlineGroup.add(pts);
    bursts.push({ pts, vel, life: 1 });
}
function updateBursts(k) {
    bursts = bursts.filter(b => {
        b.life -= 0.022 * k;
        const attr = b.pts.geometry.attributes.position;
        for (let i = 0; i < b.vel.length; i++) {
            attr.setXYZ(i, attr.getX(i) + b.vel[i].x * k, attr.getY(i) + b.vel[i].y * k, attr.getZ(i) + b.vel[i].z * k);
            b.vel[i].multiplyScalar(Math.pow(0.95, k));
        }
        attr.needsUpdate = true;
        b.pts.material.opacity = Math.max(0, b.life);
        if (b.life <= 0) { worldlineGroup.remove(b.pts); disposeObject(b.pts); return false; }
        return true;
    });
}

/** Tarjeta grande al cambiar de etapa */
let stageCardTimer = null;
function showStageCard(kicker, title) {
    const card = document.getElementById('stage-card');
    if (!card) return;
    document.getElementById('stage-card-kicker').textContent = kicker;
    document.getElementById('stage-card-title').textContent = title;
    card.classList.remove('opacity-0', 'scale-95');
    if (stageCardTimer) clearTimeout(stageCardTimer);
    stageCardTimer = setTimeout(() => card.classList.add('opacity-0', 'scale-95'), 1700);
}

/**
 * Muestra una notificación no intrusiva en pantalla
 */
function showToast(msg, colorClass = 'text-sky-300') {
    const box = document.getElementById('toast-feedback');
    const txt = document.getElementById('toast-text');
    if (!box || !txt) return;
    txt.textContent = msg;
    // Panel plano del HUD; el texto puede partirse en dos líneas en lugar de salirse de la pantalla
    txt.className = `hud-panel px-4 py-2.5 rounded-[14px] text-[13px] sm:text-sm font-semibold leading-snug text-center ${colorClass}`;
    // Se coloca justo debajo del HUD superior (que crece con el Modo Taquión) para no taparlo
    const hud = document.getElementById('hud-top');
    box.style.top = (hud && !hud.classList.contains('hidden')) ? `${Math.round(hud.getBoundingClientRect().bottom) + 8}px` : '';
    box.style.opacity = '1';
    box.style.transform = 'translate(-50%, 0px)';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        box.style.opacity = '0';
        box.style.transform = 'translate(-50%, -8px)';
    }, Math.max(1600, msg.length * 45));
}

/**
 * Inicializa Three.js, luces, teseracto 4D y curva vital
 */
function initScene() {
    const container = document.getElementById('canvas-container');
    const w = container.clientWidth || window.innerWidth || 360;
    const h = container.clientHeight || window.innerHeight || 640;

    clock = new THREE.Clock();
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05060c, 0.018);

    camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 200);
    camRadius = w < h ? 21.0 : 18.5;
    updateCameraPosition();

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x05060c, 1);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Bloom (brillo neón): solo si los módulos de posprocesado cargaron
    setupBloom(w, h);

    raycaster = new THREE.Raycaster();
    pointerVec = new THREE.Vector2();

    const ambient = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambient);

    const pLight1 = new THREE.PointLight(0x38bdf8, 1.5, 45);
    pLight1.position.set(10, 12, 10);
    scene.add(pLight1);

    const pLight2 = new THREE.PointLight(0xff7a5c, 1.4, 45);
    pLight2.position.set(-10, -8, -10);
    scene.add(pLight2);

    buildStarfield();
    buildTesseract4D();
    loadPastLives();
    buildWorldlineStructure();
    // La singularidad ahora vive dentro del grupo de la línea de universo: así su distancia al jugador es espacial y determinista
    buildSingularity();
    renderGhostWorldlines();

    challengeGroup = new THREE.Group();
    worldlineGroup.add(challengeGroup);
    updatePlayerPosition(currentW);

    setupInteractions();

    if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => onWindowResize());
        ro.observe(container);
    }
    window.addEventListener('resize', onWindowResize);
}

let composer = null;
function setupBloom(w, h) {
    try {
        if (!THREE.EffectComposer || !THREE.RenderPass || !THREE.UnrealBloomPass || !THREE.ShaderPass || !THREE.CopyShader) return;
        composer = new THREE.EffectComposer(renderer);
        composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        composer.setSize(w, h);
        composer.addPass(new THREE.RenderPass(scene, camera));
        const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(w, h), 0.8, 0.5, 0.2);
        composer.addPass(bloom);
    } catch (e) {
        composer = null;
        console.warn('Bloom no disponible:', e);
    }
}

function buildStarfield() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        const r = 28 + Math.random() * 45;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.16, transparent: true, opacity: 0.65 });
    starsMesh = new THREE.Points(geo, mat);
    scene.add(starsMesh);

    // Mejora visual: estrellas de colores con brillo redondo (antes la niebla las apagaba casi por completo)
    mat.fog = false;
    mat.map = glowTexture();
    mat.size = 0.55;
    mat.opacity = 0.9;
    mat.blending = THREE.AdditiveBlending;
    mat.depthWrite = false;
    const bright = 900;
    const bPos = new Float32Array(bright * 3);
    const bCol = new Float32Array(bright * 3);
    const palette = [0xffffff, 0xbfdbfe, 0x93c5fd, 0xfde68a, 0xfbcfe8, 0xc4b5fd].map(h => new THREE.Color(h));
    for (let i = 0; i < bright; i++) {
        const r = 30 + Math.random() * 50;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        bPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        bPos[i * 3 + 1] = r * Math.cos(phi);
        bPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        const c = palette[(Math.random() * palette.length) | 0];
        const k = 0.45 + Math.random() * 0.55;
        bCol[i * 3] = c.r * k; bCol[i * 3 + 1] = c.g * k; bCol[i * 3 + 2] = c.b * k;
    }
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
    bGeo.setAttribute('color', new THREE.BufferAttribute(bCol, 3));
    starsMesh.add(new THREE.Points(bGeo, new THREE.PointsMaterial({
        map: glowTexture(), size: 0.9, vertexColors: true, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    })));

    // Nebulosas de fondo: grandes halos de color muy tenues
    const nebulae = [
        [0x1d4ed8, 0.22, 46, [-38, 18, -30]], [0x0ea5e9, 0.18, 52, [36, -12, -34]],
        [0xb4321e, 0.14, 40, [10, 30, 40]], [0x14b8a6, 0.12, 44, [-30, -26, 32]],
        [0xf59e0b, 0.08, 34, [44, 22, 18]], [0x0b3d91, 0.16, 60, [0, -40, -10]]
    ];
    nebulae.forEach(([color, op, scale, pos]) => {
        const n = makeGlow(color, scale, op);
        n.position.set(pos[0], pos[1], pos[2]);
        starsMesh.add(n);
    });
}

/**
 * Construye las 32 aristas y 16 hipervértices del Teseracto 4D
 */
function buildTesseract4D() {
    tesseractGroup = new THREE.Group();
    scene.add(tesseractGroup);

    const baseCyl = new THREE.CylinderGeometry(1, 1, 1, 6, 1);
    const mat3D = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 });
    const mat4D = new THREE.MeshBasicMaterial({ color: 0xff7a5c, transparent: true, opacity: 0.38 });

    tesseractCylinders = TESSERACT_EDGES.map(edge => {
        const mesh = new THREE.Mesh(baseCyl, edge.isW ? mat4D : mat3D);
        tesseractGroup.add(mesh);
        return { mesh, a: edge.a, b: edge.b, isW: edge.isW };
    });

    const vertexGeo = new THREE.SphereGeometry(0.085, 10, 10);
    tesseractVertexMeshes = TESSERACT_VERTICES.map(v => {
        const vMat = new THREE.MeshBasicMaterial({
            color: v[3] > 0 ? 0xff7a5c : 0x38bdf8,
            transparent: true,
            opacity: 0.72
        });
        const mesh = new THREE.Mesh(vertexGeo, vMat);
        tesseractGroup.add(mesh);
        return mesh;
    });

    updateTesseract4D(tesseractAngle);
}

/**
 * Construye la Singularidad Gravitacional que curva el tiempo propio (dτ < dt)
 */
function buildSingularity() {
    singularityGroup = new THREE.Group();
    worldlineGroup.add(singularityGroup);

    // Esfera negra = horizonte de eventos (radio r_s)
    singularityCore = new THREE.Mesh(
        new THREE.SphereGeometry(WORLD.RS, 24, 24),
        new THREE.MeshBasicMaterial({ color: 0x020617 })
    );
    singularityGroup.add(singularityCore);

    const horizonHalo = new THREE.Mesh(
        new THREE.SphereGeometry(WORLD.RS * 1.15, 24, 24),
        new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.45, wireframe: true })
    );
    singularityGroup.add(horizonHalo);

    singularityRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.75, 0.05, 12, 48),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.75 })
    );
    singularityRing.rotation.x = Math.PI * 0.38;
    singularityGroup.add(singularityRing);

    // Mejora visual: disco de acreción con vetas (gira con el anillo) y resplandor
    singularityRing.material.blending = THREE.AdditiveBlending;
    singularityRing.material.color.setHex(0xfff1c2);
    singularityRing.scale.set(0.62, 0.62, 0.4);
    const disk = new THREE.Mesh(
        new THREE.RingGeometry(WORLD.RS * 1.25, 1.55, 72),
        new THREE.MeshBasicMaterial({ map: diskTexture(), transparent: true, opacity: 0.6, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    disk.scale.set(1 / 0.62, 1 / 0.62, 1);
    singularityRing.add(disk);
    singularityGroup.add(makeGlow(0xf97316, 2.4, 0.35));
    horizonHalo.material.opacity = 0.18;

    // Línea de universo del agujero negro: se mueve en el espacio con el paso del tiempo → hélice
    const trailPts = [];
    for (let i = 0; i <= 80; i++) {
        const t = i / 80;
        const b = blackHoleAt(t);
        trailPts.push(new THREE.Vector3(b.x, (t - 0.5) * WORLD.HEIGHT, b.z));
    }
    singularityTrailMesh = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trailPts), 120, 0.03, 6, false),
        new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.22 })
    );
    worldlineGroup.add(singularityTrailMesh);

    placeSingularity(currentW);
}

/** Coloca el agujero negro en el mismo instante t que el jugador (corte de simultaneidad) */
function placeSingularity(t) {
    if (!singularityGroup) return;
    const b = blackHoleAt(t);
    singularityGroup.position.set(b.x, (t - 0.5) * WORLD.HEIGHT, b.z);
}

/**
 * Carga y dibuja líneas de universo de vidas anteriores (Entrelazamiento Asíncrono)
 */
function loadPastLives() {
    try {
        const raw = localStorage.getItem('worldline_4d_past_lives');
        pastLives = raw ? JSON.parse(raw) : [];
    } catch (e) {
        pastLives = [];
    }
    const banner = document.getElementById('past-lives-banner');
    const countEl = document.getElementById('past-lives-count');
    if (banner && countEl && pastLives.length > 0) {
        banner.classList.remove('hidden');
        countEl.textContent = pastLives.length;
    }
}

function saveCurrentLifeToMultiverse() {
    if (!curvePath) return;
    const sampled = [];
    for (let i = 0; i <= 24; i++) {
        const p = curvePath.getPoint(i / 24);
        sampled.push([Number(p.x.toFixed(2)), Number(p.y.toFixed(2)), Number(p.z.toFixed(2))]);
    }
    // Se conserva la clave 'reverseFlash' para que las vidas guardadas por la versión anterior sigan cargando
    pastLives.push({
        branch: chosenBranch,
        reverseFlash: reverseFlashUnlocked,
        tau: Number(properTau.toFixed(1)),
        points: sampled
    });
    if (pastLives.length > 6) pastLives.shift();
    try {
        localStorage.setItem('worldline_4d_past_lives', JSON.stringify(pastLives));
    } catch (e) {
        // Ignorar si el almacenamiento está restringido
    }
}

function renderGhostWorldlines() {
    if (ghostLinesGroup) {
        ghostLinesGroup.parent && ghostLinesGroup.parent.remove(ghostLinesGroup);
        disposeObject(ghostLinesGroup);
    }
    ghostTargets = [];
    ghostLinesGroup = new THREE.Group();
    // Dentro del grupo de la línea de universo para que giren juntas
    worldlineGroup.add(ghostLinesGroup);

    pastLives.forEach((life, idx) => {
        if (!life.points || life.points.length < 2) return;
        const rotOffset = (idx + 1) * 1.15;
        const cosR = Math.cos(rotOffset);
        const sinR = Math.sin(rotOffset);
        const vecs = life.points.map(pt => new THREE.Vector3(
            pt[0] * cosR - pt[2] * sinR,
            pt[1],
            pt[0] * sinR + pt[2] * cosR
        ));
        const gCurve = new THREE.CatmullRomCurve3(vecs);
        const gColor = life.reverseFlash ? 0xef4444 : (life.branch === 'relativistic' ? 0x38bdf8 : 0x34d399);
        const gMesh = new THREE.Mesh(
            new THREE.TubeGeometry(gCurve, 64, 0.018, 6, false),
            new THREE.MeshBasicMaterial({ color: gColor, transparent: true, opacity: 0.24 })
        );
        ghostLinesGroup.add(gMesh);

        // Nodo de entrelazamiento en el punto medio de la vida pasada
        const midPt = gCurve.getPointAt(0.5);
        const linkNode = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.22, 0),
            new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 })
        );
        linkNode.position.copy(midPt);
        linkNode.add(makeGlow(0xfde047, 1.2, 0.7));
        linkNode.userData = { type: 'ghost_link', collected: false };
        ghostLinesGroup.add(linkNode);
        // CORRECCIÓN: antes se agregaban a interactiveTargets y el bucle de cada etapa los trataba como orbes/fragmentos
        // (children[0] indefinido → excepción en cada cuadro → la escena se congelaba desde la 2ª partida)
        ghostTargets.push(linkNode);
    });
}

function updateTesseract4D(angle) {
    if (!tesseractGroup) return;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const cosB = Math.cos(angle * 0.65);
    const sinB = Math.sin(angle * 0.65);

    const projected = TESSERACT_VERTICES.map((v, idx) => {
        const [x, y, z, w] = v;
        const x1 = x * cosA - w * sinA;
        const w1 = x * sinA + w * cosA;
        const z2 = z * cosB - w1 * sinB;
        const w2 = z * sinB + w1 * cosB;

        const d4 = 3.1;
        const factor = d4 / (d4 - w2);
        const scale = 4.9;
        const vec = new THREE.Vector3(x1 * factor * scale, y * factor * scale, z2 * factor * scale);
        if (tesseractVertexMeshes[idx]) {
            tesseractVertexMeshes[idx].position.copy(vec);
            tesseractVertexMeshes[idx].scale.setScalar(0.75 + factor * 0.35);
        }
        return vec;
    });

    const up = new THREE.Vector3(0, 1, 0);
    tesseractCylinders.forEach(item => {
        const pA = projected[item.a];
        const pB = projected[item.b];
        const dir = new THREE.Vector3().subVectors(pB, pA);
        const len = dir.length();
        if (len > 0.0001) {
            item.mesh.position.copy(pA).addScaledVector(dir, 0.5);
            item.mesh.quaternion.setFromUnitVectors(up, dir.normalize());
            const r = item.isW ? 0.02 : 0.026;
            item.mesh.scale.set(r, len, r);
        }
    });
}

/**
 * Crea la silueta humana y opcionalmente los Conos de Luz de Minkowski
 */
function createHumanFigure(t, isPlayer) {
    const group = new THREE.Group();

    let bodyScale = 0.55 + Math.sin(Math.min(t * 1.35, Math.PI * 0.5)) * 0.5;
    if (t > 0.72) bodyScale -= (t - 0.72) * 0.35;

    const cStart = new THREE.Color(0x38bdf8);
    const cMid = new THREE.Color(0xff5a3c);
    const cEnd = new THREE.Color(0xfbbf24);
    const col = new THREE.Color();
    if (t < 0.5) col.lerpColors(cStart, cMid, t * 2);
    else col.lerpColors(cMid, cEnd, (t - 0.5) * 2);

    const bodyOpacity = isPlayer
        ? (reversePhaseMode ? 0.35 : Math.max(0.15, 0.96 - atomExpansion * 0.85))
        : 0.36;
    const playerMainColor = reverseFlashUnlocked ? 0xfacc15 : 0xffffff;
    const playerAccentColor = reverseFlashUnlocked ? 0xef4444 : 0x38bdf8;
    const mat = new THREE.MeshBasicMaterial({
        color: isPlayer ? playerMainColor : col,
        transparent: true,
        opacity: bodyOpacity
    });

    const heartMat = new THREE.MeshBasicMaterial({
        color: isPlayer ? playerAccentColor : col,
        transparent: true,
        opacity: bodyOpacity
    });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14 * bodyScale, 12, 12), mat);
    head.position.y = 0.62 * bodyScale;
    group.add(head);

    const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13 * bodyScale, 0.09 * bodyScale, 0.46 * bodyScale, 8),
        mat
    );
    torso.position.y = 0.31 * bodyScale;
    group.add(torso);

    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.065 * bodyScale, 8, 8), heartMat);
    heart.position.set(0, 0.38 * bodyScale, 0.05 * bodyScale);
    group.add(heart);

    const phase = t * Math.PI * 14;
    const limbGeo = new THREE.CylinderGeometry(0.032 * bodyScale, 0.025 * bodyScale, 0.42 * bodyScale, 6);

    const lArm = new THREE.Mesh(limbGeo, mat);
    lArm.position.set(-0.18 * bodyScale, 0.33 * bodyScale, 0);
    lArm.rotation.x = Math.sin(phase) * 0.28;
    lArm.rotation.z = 0.14;
    group.add(lArm);

    const rArm = new THREE.Mesh(limbGeo, mat);
    rArm.position.set(0.18 * bodyScale, 0.33 * bodyScale, 0);
    rArm.rotation.x = -Math.sin(phase) * 0.28;
    rArm.rotation.z = -0.14;
    group.add(rArm);

    const lLeg = new THREE.Mesh(limbGeo, mat);
    lLeg.position.set(-0.07 * bodyScale, -0.11 * bodyScale, 0);
    lLeg.rotation.x = Math.cos(phase) * 0.25;
    group.add(lLeg);

    const rLeg = new THREE.Mesh(limbGeo, mat);
    rLeg.position.set(0.07 * bodyScale, -0.11 * bodyScale, 0);
    rLeg.rotation.x = -Math.cos(phase) * 0.25;
    group.add(rLeg);

    if (isPlayer) {
        // Hiperplano de simultaneidad (Presente 3D)
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.75, 0.85, 40),
            new THREE.MeshBasicMaterial({ color: playerAccentColor, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -0.3 * bodyScale;
        group.add(ring);

        // Rayos carmesí de la Fuerza de Velocidad Negativa (Huevo de Pascua)
        if (reverseFlashUnlocked) {
            const boltMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.92 });
            for (let b = 0; b < 6; b++) {
                const a = (b / 6) * Math.PI * 2 + Date.now() * 0.015;
                const bolt = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.015, 0.005, 0.85 * bodyScale, 4),
                    boltMat
                );
                bolt.position.set(Math.cos(a) * 0.35, 0.25 * bodyScale, Math.sin(a) * 0.35);
                bolt.rotation.z = Math.sin(a * 3) * 0.65;
                bolt.rotation.x = Math.cos(a * 2) * 0.65;
                group.add(bolt);
            }
        }

        // Conos de Luz de Minkowski (Cono Causal Futuro y Pasado a velocidad c)
        if (showLightCones && atomExpansion < 0.5) {
            // Altura = radio → 45°, que en unidades c = 1 equivale exactamente a la velocidad de la luz
            const coneHeight = WORLD.CONE;
            const coneRadius = WORLD.CONE;
            const coneGeo = new THREE.ConeGeometry(coneRadius, coneHeight, 28, 1, true);

            const futureMat = new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.14,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            const futureCone = new THREE.Mesh(coneGeo, futureMat);
            futureCone.rotation.x = Math.PI;
            futureCone.position.y = 0.25 * bodyScale + coneHeight * 0.5;
            group.add(futureCone);

            const pastMat = new THREE.MeshBasicMaterial({
                color: 0xff7a5c,
                transparent: true,
                opacity: 0.12,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            const pastCone = new THREE.Mesh(coneGeo, pastMat);
            pastCone.position.y = 0.25 * bodyScale - coneHeight * 0.5;
            group.add(pastCone);
        }
    }

    return group;
}

/**
 * Figura del jugador persistente: se construye UNA vez y se actualiza por propiedades.
 * Antes createHumanFigure(t, true) se llamaba en cada cuadro de movimiento, creando ~15 geometrías
 * y materiales nuevos sin liberarlos (fuga de memoria GPU, crítica en móviles).
 */
function buildPlayerFigure() {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const mainMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96 });
    const heartMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.96 });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), mainMat);
    head.position.y = 0.62;
    body.add(head);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.46, 8), mainMat);
    torso.position.y = 0.31;
    body.add(torso);
    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), heartMat);
    heart.position.set(0, 0.38, 0.05);
    body.add(heart);

    const limbGeo = new THREE.CylinderGeometry(0.032, 0.025, 0.42, 6);
    const lArm = new THREE.Mesh(limbGeo, mainMat); lArm.position.set(-0.18, 0.33, 0); lArm.rotation.z = 0.14;
    const rArm = new THREE.Mesh(limbGeo, mainMat); rArm.position.set(0.18, 0.33, 0); rArm.rotation.z = -0.14;
    const lLeg = new THREE.Mesh(limbGeo, mainMat); lLeg.position.set(-0.07, -0.11, 0);
    const rLeg = new THREE.Mesh(limbGeo, mainMat); rLeg.position.set(0.07, -0.11, 0);
    body.add(lArm, rArm, lLeg, rLeg);

    // Rayos del modo taquión (antes: Fuerza de Velocidad Negativa)
    const bolts = new THREE.Group();
    const boltMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.92 });
    const boltGeo = new THREE.CylinderGeometry(0.015, 0.005, 0.85, 4);
    for (let b = 0; b < 6; b++) {
        const a = (b / 6) * Math.PI * 2;
        const bolt = new THREE.Mesh(boltGeo, boltMat);
        bolt.position.set(Math.cos(a) * 0.35, 0.25, Math.sin(a) * 0.35);
        bolt.rotation.z = Math.sin(a * 3) * 0.65;
        bolt.rotation.x = Math.cos(a * 2) * 0.65;
        bolts.add(bolt);
    }
    bolts.visible = false;
    body.add(bolts);

    // Hiperplano de simultaneidad (Presente 3D)
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.82 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.85, 40), ringMat);
    ring.rotation.x = Math.PI / 2;
    root.add(ring);

    // Conos de Luz de Minkowski a 45°
    const coneGeo = new THREE.ConeGeometry(WORLD.CONE, WORLD.CONE, 32, 1, true);
    const futureCone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }));
    futureCone.rotation.x = Math.PI;
    const pastCone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({ color: 0xff7a5c, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
    root.add(futureCone, pastCone);

    // Halo luminoso del jugador
    const halo = makeGlow(0x38bdf8, 1.9, 0.5);
    root.add(halo);

    playerFig = { root, body, mainMat, heartMat, ringMat, ring, futureCone, pastCone, bolts, lArm, rArm, lLeg, rLeg, halo };
    return root;
}

function bodyScaleAt(t) {
    let bodyScale = 0.55 + Math.sin(Math.min(t * 1.35, Math.PI * 0.5)) * 0.5;
    if (t > 0.72) bodyScale -= (t - 0.72) * 0.35;
    return bodyScale;
}

function updatePlayerFigure(t) {
    if (!playerFig) return;
    const bodyScale = bodyScaleAt(t);
    const f = playerFig;
    f.body.scale.setScalar(bodyScale);

    const opacity = reversePhaseMode ? 0.35 : Math.max(0.15, 0.96 - atomExpansion * 0.85);
    const accent = reverseFlashUnlocked ? 0xef4444 : 0x38bdf8;
    f.mainMat.color.setHex(reverseFlashUnlocked ? 0xfacc15 : 0xffffff);
    f.mainMat.opacity = opacity;
    f.heartMat.color.setHex(accent);
    f.heartMat.opacity = opacity;
    f.ringMat.color.setHex(accent);
    f.ring.position.y = -0.3 * bodyScale;

    const phase = t * Math.PI * 14;
    f.lArm.rotation.x = Math.sin(phase) * 0.28;
    f.rArm.rotation.x = -Math.sin(phase) * 0.28;
    f.lLeg.rotation.x = Math.cos(phase) * 0.25;
    f.rLeg.rotation.x = -Math.cos(phase) * 0.25;

    f.bolts.visible = reverseFlashUnlocked;
    f.halo.material.color.setHex(accent);
    f.halo.position.y = 0.35 * bodyScale;
    // En la etapa de causalidad los conos siempre se muestran (son la herramienta del reto)
    const causalStage = gameState === 'PLAYING' && STAGES[currentStageIdx].mode === 'causal_events';
    const conesOn = (showLightCones || causalStage) && atomExpansion < 0.5;
    f.futureCone.material.opacity = causalStage ? 0.24 : 0.14;
    f.pastCone.material.opacity = causalStage ? 0.16 : 0.12;
    f.futureCone.visible = conesOn;
    f.pastCone.visible = conesOn;
    const apexY = 0.25 * bodyScale;
    f.futureCone.position.y = apexY + WORLD.CONE * 0.5;
    f.pastCone.position.y = apexY - WORLD.CONE * 0.5;
}

/**
 * Construye la Línea de Universo completa, hélice genética y nube atómica final
 */
/**
 * CORRECCIÓN FÍSICA: la hélice original avanzaba hasta 2.9 veces más en el espacio que en el tiempo
 * (v/c ≈ 2.87, fuera de su propio cono de luz) y la rama coherente tenía un salto de radio en t = 0.35.
 * La nueva curva es continua, siempre temporaloide (v/c < 1) y diverge justo en la bifurcación (29 años).
 */
function generateCurveForBranch(branch) {
    const points = [];
    const numPts = 64;
    const TB = WORLD.BRANCH_W;
    const baseRadius = t => 0.7 + Math.sin(t * Math.PI) * 1.0;
    for (let i = 0; i <= numPts; i++) {
        const t = i / numPts;
        let angle = t * Math.PI * WORLD.TURNS;
        let radius = baseRadius(t);
        if (t > TB && branch !== 'balanced') {
            const factor = (t - TB) / (1 - TB);
            const smooth = factor * factor * (3 - 2 * factor); // inicio suave, sin saltos
            const angleAtTB = Math.PI * WORLD.TURNS * TB;
            if (branch === 'relativistic') {
                radius += Math.sin(factor * Math.PI) * WORLD.REL_RADIUS;
                angle = angleAtTB + Math.PI * WORLD.TURNS * (1 + (WORLD.REL_SPIN - 1) * smooth) * (t - TB);
            } else if (branch === 'coherent') {
                radius = baseRadius(t) * (1 - 0.55 * smooth);
                angle = angleAtTB + Math.PI * WORLD.TURNS * (1 - (1 - WORLD.COH_SPIN) * smooth) * (t - TB);
            }
        }
        const y = (t - 0.5) * WORLD.HEIGHT;
        points.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    }
    return { points, curve: new THREE.CatmullRomCurve3(points) };
}

/** v/c en t: desplazamiento espacial (x, z) entre desplazamiento temporal (y), con c = 1 */
function velocityAt(t) {
    if (!curvePath) return 0;
    const e = 0.004;
    const a = curvePath.getPoint(Math.max(0, t - e));
    const b = curvePath.getPoint(Math.min(1, t + e));
    const dy = Math.abs(b.y - a.y) || 1e-6;
    return Math.hypot(b.x - a.x, b.z - a.z) / dy;
}

function rebuildWorldlineTubes() {
    if (!worldlineGroup) return;
    if (mainWorldlineMesh) { worldlineGroup.remove(mainWorldlineMesh); disposeObject(mainWorldlineMesh); }
    if (dnaWorldlineMesh) { worldlineGroup.remove(dnaWorldlineMesh); disposeObject(dnaWorldlineMesh); }

    const generated = generateCurveForBranch(chosenBranch);
    curvePath = generated.curve;
    const points = generated.points;
    const numPts = points.length - 1;

    const tubeColor = reverseFlashUnlocked ? 0xef4444 : (chosenBranch === 'relativistic' ? 0x38bdf8 : 0x34d399);
    mainWorldlineMesh = new THREE.Mesh(
        new THREE.TubeGeometry(curvePath, 110, 0.036, 8, false),
        new THREE.MeshBasicMaterial({ color: tubeColor, transparent: true, opacity: 0.42 })
    );
    worldlineGroup.add(mainWorldlineMesh);

    const dnaPoints = points.map((p, idx) => {
        const t = idx / numPts;
        return new THREE.Vector3(
            p.x + Math.cos(t * 28) * 0.24,
            p.y,
            p.z + Math.sin(t * 28) * 0.24
        );
    });
    const dnaCurve = new THREE.CatmullRomCurve3(dnaPoints);
    dnaWorldlineMesh = new THREE.Mesh(
        new THREE.TubeGeometry(dnaCurve, 110, 0.018, 6, false),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.38 })
    );
    worldlineGroup.add(dnaWorldlineMesh);

    // Mejora visual: el futuro se ve tenue y el tramo ya vivido brilla
    mainWorldlineMesh.material.opacity = 0.2;
    dnaWorldlineMesh.material.opacity = 0.22;
    updateTraveledTube(currentW, true);

    if (slicesGroup) {
        slicesGroup.children.forEach(slice => {
            const t = slice.userData.wVal;
            // getPoint (paramétrico) en vez de getPointAt (por longitud de arco): así W es lineal con el tiempo (eje y)
            const pos = curvePath.getPoint(t);
            const tan = curvePath.getTangent(t);
            slice.position.copy(pos);
            slice.rotation.y = Math.atan2(tan.x, tan.z);
        });
    }

    if (boundaryTorus) {
        const endPos = curvePath.getPoint(1.0);
        const endTan = curvePath.getTangent(1.0);
        boundaryTorus.position.copy(endPos);
        boundaryTorus.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), endTan.normalize());
    }
    if (protostarMesh) protostarMesh.position.copy(curvePath.getPoint(1.0));
}

/** Tubo brillante del tramo ya recorrido (0 → w); se reconstruye solo cuando W avanza lo suficiente */
let traveledMesh = null;
let traveledBuiltW = -1;
function updateTraveledTube(w, force) {
    if (!curvePath || !worldlineGroup) return;
    if (!force && Math.abs(w - traveledBuiltW) < 0.004) return;
    traveledBuiltW = w;
    if (traveledMesh) { worldlineGroup.remove(traveledMesh); disposeObject(traveledMesh); traveledMesh = null; }
    if (w < 0.006) return;
    const n = Math.max(3, Math.ceil(w * 90));
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(curvePath.getPoint((i / n) * w));
    const color = reverseFlashUnlocked ? 0xf87171 : (chosenBranch === 'relativistic' ? 0x7dd3fc : (chosenBranch === 'coherent' ? 0x6ee7b7 : 0xa5b4fc));
    traveledMesh = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, 0.06, 8, false),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    worldlineGroup.add(traveledMesh);
}

function buildWorldlineStructure() {
    worldlineGroup = new THREE.Group();
    scene.add(worldlineGroup);

    // Cortes pasados congelados en 4D
    slicesGroup = new THREE.Group();
    worldlineGroup.add(slicesGroup);
    const totalSlices = 22;
    for (let i = 0; i <= totalSlices; i++) {
        const t = i / totalSlices;
        const fig = createHumanFigure(t, false);
        fig.userData.wVal = t;
        fig.visible = t <= currentW;
        slicesGroup.add(fig);
    }

    // Aro dorado de frontera geométrica t_final
    boundaryTorus = new THREE.Mesh(
        new THREE.TorusGeometry(0.95, 0.028, 12, 48),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 })
    );
    worldlineGroup.add(boundaryTorus);

    rebuildWorldlineTubes();

    // Silueta activa del presente
    activePlayerGroup = new THREE.Group();
    worldlineGroup.add(activePlayerGroup);
    activePlayerGroup.add(buildPlayerFigure());

    // Sistema de 240 átomos reales (O, C, H, N) para la dispersión final
    const endPos = curvePath.getPoint(1.0);
    buildAtomDispersionSystem(endPos);

    // Protoestrella para el ciclo cósmico post-dispersión
    protostarMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.65, 24, 24),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0 })
    );
    protostarMesh.position.copy(endPos);
    worldlineGroup.add(protostarMesh);
}

function buildAtomDispersionSystem(originPos) {
    const atomCount = 240;
    const positions = new Float32Array(atomCount * 3);
    const colors = new Float32Array(atomCount * 3);
    entropyAtomData = [];

    const cOxygen = new THREE.Color(0x38bdf8);   // 65.0%
    const cCarbon = new THREE.Color(0xfbbf24);   // 18.5%
    const cHydrogen = new THREE.Color(0xff7a5c); // 9.5%
    const cNitrogen = new THREE.Color(0x34d399); // 7.0%

    for (let i = 0; i < atomCount; i++) {
        const dir = new THREE.Vector3(
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.35) * 2,
            (Math.random() - 0.5) * 2
        ).normalize();

        positions[i * 3] = originPos.x;
        positions[i * 3 + 1] = originPos.y;
        positions[i * 3 + 2] = originPos.z;

        const rElem = Math.random();
        const col = rElem < 0.65 ? cOxygen : (rElem < 0.835 ? cCarbon : (rElem < 0.93 ? cHydrogen : cNitrogen));
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;

        entropyAtomData.push({
            dir,
            maxDist: 1.4 + Math.random() * 3.4,
            orbitSpeed: (Math.random() - 0.5) * 0.025,
            phase: Math.random() * Math.PI * 2
        });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
        size: 0.18,
        vertexColors: true,
        transparent: true,
        opacity: 0.0
    });

    entropyAtomSystem = new THREE.Points(geo, mat);
    worldlineGroup.add(entropyAtomSystem);
}

function updateAtomDispersion() {
    if (!entropyAtomSystem || !curvePath) return;
    const endPos = curvePath.getPoint(1.0);
    const posAttr = entropyAtomSystem.geometry.attributes.position;
    entropyAtomSystem.material.opacity = Math.min(0.95, atomExpansion * 1.2);

    const time = Date.now() * 0.0015;
    for (let i = 0; i < entropyAtomData.length; i++) {
        const d = entropyAtomData[i];
        const dist = atomExpansion * d.maxDist;
        const swirl = time * d.orbitSpeed * 20 + d.phase;
        posAttr.setXYZ(
            i,
            endPos.x + d.dir.x * dist + Math.cos(swirl) * 0.12 * atomExpansion,
            endPos.y + d.dir.y * dist + Math.sin(swirl) * 0.12 * atomExpansion,
            endPos.z + d.dir.z * dist
        );
    }
    posAttr.needsUpdate = true;
}

/**
 * Actualiza la posición del jugador en el eje W y la telemetría física
 */
function updatePlayerPosition(wVal) {
    const clamped = Math.max(0, Math.min(1, wVal));
    currentW = clamped;
    if (!curvePath || !activePlayerGroup) return;

    const pos = curvePath.getPoint(clamped);
    const tan = curvePath.getTangent(clamped);

    // Se actualiza la figura persistente (sin crear geometrías nuevas)
    updatePlayerFigure(clamped);
    updateTraveledTube(clamped, false);
    activePlayerGroup.position.copy(pos);
    activePlayerGroup.rotation.y = Math.atan2(tan.x, tan.z);
    placeSingularity(clamped);

    // Mostrar cortes pasados recorridos
    if (slicesGroup) {
        slicesGroup.children.forEach(slice => {
            slice.visible = (gameState === 'EXPLORE') || (slice.userData.wVal <= clamped + 0.01);
        });
    }

    // Telemetría científica
    const age = Math.round(clamped * 90);
    const hudAge = document.getElementById('hud-age');
    const inPrologue = gameState === 'PLAYING' && !!STAGES[currentStageIdx].prologue;
    if (hudAge) hudAge.textContent = inPrologue ? '★' : age;
    activePlayerGroup.visible = !inPrologue; // Aún no has nacido
    if (singularityGroup) singularityGroup.visible = !inPrologue;
    if (singularityTrailMesh) singularityTrailMesh.visible = !inPrologue;

    // Calcular dilatación temporal por cercanía a la singularidad gravitacional
    // Antes: factor lineal inventado max(0.42, d/3.4) con distancia 3D (mezclaba tiempo y espacio).
    // Ahora: distancia solo espacial (x, z) en el mismo instante t y fórmulas reales:
    //   gravedad  → √(1 − r_s / r)        (Schwarzschild, observador estático)
    //   velocidad → √(1 − v² / c²)        (Lorentz)
    const b = blackHoleAt(clamped);
    const r = Math.max(WORLD.RS * 1.08, Math.hypot(pos.x - b.x, pos.z - b.z));
    currentVoverC = velocityAt(clamped);
    const gravFactor = Math.sqrt(1 - WORLD.RS / r);
    const velFactor = Math.sqrt(Math.max(0, 1 - currentVoverC * currentVoverC));
    timeDilationFactor = gravFactor * velFactor;

    // Integración del tiempo propio a lo largo de la línea: τ = ∫ (dτ/dt) dt
    if (gameState === 'PLAYING') {
        const dW = clamped - lastTauW;
        properTau = Math.max(0, properTau + dW * WORLD.AGE_MAX * timeDilationFactor);
    }
    lastTauW = clamped;

    const teleW = document.getElementById('tele-w');
    const teleV = document.getElementById('tele-v');
    const teleTau = document.getElementById('tele-tau');
    const teleDilation = document.getElementById('tele-dilation');
    const teleEntropy = document.getElementById('tele-entropy');
    // ct en años luz equivale numéricamente a t en años: se muestra como el reloj lejano
    if (teleW) teleW.textContent = `${(clamped * WORLD.AGE_MAX).toFixed(1)} a`;
    if (teleV) teleV.textContent = reverseFlashUnlocked ? '> 1 ?' : currentVoverC.toFixed(2);
    if (teleTau) teleTau.textContent = `${properTau.toFixed(1)} a`;
    if (teleDilation) {
        // Con v > c el factor √(1 − v²/c²) sería imaginario: por eso los taquiones son hipotéticos
        teleDilation.textContent = reverseFlashUnlocked ? 'imaginario' : `${timeDilationFactor.toFixed(3)}`;
        teleDilation.className = (reverseFlashUnlocked || timeDilationFactor < 0.85) ? 'text-amber-300 font-bold' : '';
    }
    if (teleEntropy) {
        if (clamped < STAGES.find(st => st.mode === 'entropy_release').startW) {
            teleEntropy.textContent = `${(entropyIndex + clamped * 0.8).toFixed(2)}×`;
            teleEntropy.className = "text-emerald-300";
        } else {
            teleEntropy.textContent = "ΔS → Máx";
            teleEntropy.className = "text-amber-300 font-bold";
        }
    }
}

/**
 * CONFIGURACIÓN DE RETOS INTERACTIVOS POR EDAD
 */
/** Esfera invisible más grande para facilitar el toque en pantallas pequeñas (se agrega después del halo) */
function addHitProxy(mesh, radius) {
    const proxy = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
    mesh.add(proxy);
}

function clearChallengeObjects() {
    while (challengeGroup.children.length > 0) {
        const child = challengeGroup.children[0];
        challengeGroup.remove(child);
        disposeObject(child);
    }
    interactiveTargets = [];
    closeMini();
    pendingMini = null;
    bbFx = null;
    pulseRingMesh = null;
    targetRingMesh = null;
}

function setupStageChallenge(stageIdx) {
    clearChallengeObjects();
    // renderGhostWorldlines() ya no se llama por etapa: los nodos de vidas pasadas se recolectan una vez por partida
    const stage = STAGES[stageIdx];
    stageProgress = 0;
    targetW = stage.startW;

    document.getElementById('hud-stage-name').textContent = stage.name;
    document.getElementById('challenge-badge').textContent = stage.badge;
    document.getElementById('science-formula').textContent = stage.formula;
    document.getElementById('challenge-instruction').textContent = stage.instruction;
    document.getElementById('science-fact').textContent = stage.scienceFact;
    updateStageHUD();
    // Indicaciones de gestos solo en la primera etapa; el dato científico se repliega en móvil al cambiar de etapa
    document.getElementById('footer-hint').classList.toggle('hidden', stageIdx > 0);
    document.getElementById('btn-skip-prologue').classList.toggle('hidden', !stage.prologue || currentLevel !== 0);
    setSciOpen(window.innerWidth >= 640, stageIdx > 0);

    const btnWrap = document.getElementById('action-btn-wrap');
    const actionBtn = document.getElementById('btn-stage-action');
    if (stage.useActionBtn) {
        btnWrap.classList.remove('hidden');
        actionBtn.textContent = stage.btnLabel;
    } else {
        btnWrap.classList.add('hidden');
    }

    // Activar Bifurcación Cuántica al llegar a Plenitud (Etapa 2 -> índice 2)
    if (stage.bifurcation && chosenBranch === 'balanced') {
        document.getElementById('modal-bifurcation').classList.remove('hidden');
        isPaused = true; // Los fragmentos no avanzan mientras decides
        setTimeout(() => document.getElementById('btn-branch-relativistic').focus(), 50);
    }

    const centerPos = curvePath.getPoint(stage.startW);

    // Tarjeta de etapa
    const lifeStages = STAGES.filter(st => !st.prologue);
    showStageCard(stage.prologue ? stage.kicker : `Etapa ${lifeStages.indexOf(stage) + 1} de ${lifeStages.length}`, stage.short);

    if (stage.mode === 'mini') {
        // Minijuego 2D a pantalla completa; al completarlo avanza la etapa
        const launch = () => openMini(stage.mini, () => advanceStageProgress(stage.doneMsg || '¡Logrado!', 'text-emerald-300'));
        if (stage.bifurcation && chosenBranch === 'balanced') pendingMini = launch;
        else setTimeout(() => { if (gameState === 'PLAYING' && currentStageIdx === stageIdx && !miniState) launch(); }, 1400);
    } else if (stage.mode === 'timeline') {
        // Hitos en una espiral ascendente (el tiempo avanza hacia arriba, como en todo el juego)
        const pts = [];
        stage.events.forEach((ev, i) => {
            const a = i * 0.95;
            const r = 1.5 + i * 0.1;
            const pos = new THREE.Vector3(centerPos.x + Math.cos(a) * r, centerPos.y + 0.3 + i * (3.2 / stage.events.length), centerPos.z + Math.sin(a) * r);
            pts.push(pos);
            const node = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), new THREE.MeshBasicMaterial({ color: 0x475569 }));
            const glow = makeGlow(ev.color, 1.1, 0.35);
            node.add(glow);
            const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture(String(i + 1), '#5cc8ff'), transparent: true, depthWrite: false, fog: false }));
            label.scale.set(0.5, 0.5, 1);
            label.position.y = 0.42;
            label.raycast = () => {};
            node.add(label);
            addHitProxy(node, 0.55);
            node.position.copy(pos);
            node.userData = { type: 'tl', idx: i, ev, glow, collected: false };
            challengeGroup.add(node);
            interactiveTargets.push(node);
        });
        const path = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.02, 6, false),
            new THREE.MeshBasicMaterial({ color: 0xeef1f6, transparent: true, opacity: 0.22 })
        );
        challengeGroup.add(path);
    } else if (stage.mode === 'big_bang') {
        // Prólogo I: un punto que se expande; las "cuerdas" vibrantes representan una hipótesis
        bbScale = 0;
        const origin = centerPos.clone(); origin.y += 0.9;
        const group = new THREE.Group();
        group.position.copy(origin);
        const seed = makeGlow(0xffffff, 0.9, 1);
        group.add(seed);
        const strings = new THREE.Group();
        for (let i = 0; i < 6; i++) {
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(0.16, 0.012, 6, 28),
                new THREE.MeshBasicMaterial({ color: i % 2 ? 0x5cc8ff : 0xff7a5c, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
            );
            const a = (i / 6) * Math.PI * 2;
            ring.position.set(Math.cos(a) * 0.5, Math.sin(a * 2) * 0.2, Math.sin(a) * 0.5);
            ring.rotation.set(a, a * 1.7, 0);
            ring.userData.phase = a;
            strings.add(ring);
        }
        group.add(strings);
        const n = 520;
        const pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(0.35 + Math.random() * 0.65);
            pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const cloud = new THREE.Points(geo, new THREE.PointsMaterial({
            map: glowTexture(), color: 0xffffff, size: 0.2, transparent: true, opacity: 0.95,
            blending: THREE.AdditiveBlending, depthWrite: false, fog: false
        }));
        cloud.scale.setScalar(0.02);
        group.add(cloud);
        challengeGroup.add(group);
        bbFx = { group, seed, strings, cloud };
    } else if (stage.mode === 'forge_stars') {
        // Prólogo: 5 estrellas que forjan los elementos del cuerpo, girando alrededor de tu origen
        const neb = makeGlow(0xff5a3c, 4.2, 0.7);
        neb.position.copy(centerPos);
        neb.userData = { type: 'deco_nebula' };
        challengeGroup.add(neb);
        FORGE_ELEMENTS.forEach((el, i) => {
            const star = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
            star.add(makeGlow(el.color, 1.6, 0.95));
            const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture(el.sym, el.css), transparent: true, depthWrite: false, fog: false }));
            label.scale.set(0.75, 0.75, 1);
            label.position.y = 0.55;
            label.raycast = () => {};
            star.add(label);
            addHitProxy(star, 0.6);
            const angle = (i / FORGE_ELEMENTS.length) * Math.PI * 2;
            star.userData = { type: 'star', angle, radius: 2.1 + (i % 2) * 0.5, h: 0.4 + (i % 3) * 0.45, el, collected: false };
            challengeGroup.add(star);
            interactiveTargets.push(star);
        });
    } else if (stage.mode === 'causal_events') {
        // Adolescencia: eventos futuros; solo los de DENTRO del cono de luz (|Δx| < c·Δt) son alcanzables
        const specs = [];
        for (let i = 0; i < 5; i++) {
            const dy = 0.55 + Math.random() * 0.5;
            specs.push({ inside: true, angle: (i / 5) * Math.PI * 2, r: dy * (0.18 + Math.random() * 0.4), dy });
        }
        for (let i = 0; i < 4; i++) {
            const dy = 0.15 + Math.random() * 0.3;
            specs.push({ inside: false, angle: (i / 4) * Math.PI * 2 + 0.6, r: dy + 0.75 + Math.random() * 0.4, dy });
        }
        specs.forEach(sp => {
            const ev = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
            ev.add(makeGlow(0x7dd3fc, 1.2, 0.85));
            addHitProxy(ev, 0.32);
            ev.userData = { type: sp.inside ? 'event_in' : 'event_out', angle: sp.angle, r: sp.r, dy: sp.dy, collected: false };
            challengeGroup.add(ev);
            interactiveTargets.push(ev);
        });
    } else if (stage.mode === 'orbs') {
        // Etapa 1: 5 orbes de curiosidad orbitando el origen
        for (let i = 0; i < stage.targetCount; i++) {
            const angle = (i / stage.targetCount) * Math.PI * 2;
            const orb = new THREE.Mesh(
                new THREE.SphereGeometry(0.28, 16, 16),
                new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
            );
            const halo = new THREE.Mesh(
                new THREE.RingGeometry(0.34, 0.44, 24),
                new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
            );
            orb.add(halo);
            addHitProxy(orb, 0.6);
            orb.add(makeGlow(0x38bdf8, 1.5, 0.8));
            orb.userData ={ type: 'orb', angle, radius: 1.85, basePos: centerPos.clone(), collected: false };
            orb.position.set(
                centerPos.x + Math.cos(angle) * 1.85,
                centerPos.y + Math.sin(angle * 2) * 0.4,
                centerPos.z + Math.sin(angle) * 1.85
            );
            challengeGroup.add(orb);
            interactiveTargets.push(orb);
        }
    } else if (stage.mode === 'pulse_ring') {
        // Etapa 2: Aro objetivo violeta y anillo expansivo cian
        targetRingMesh = new THREE.Mesh(
            new THREE.RingGeometry(1.55, 1.75, 48),
            new THREE.MeshBasicMaterial({ color: 0xff7a5c, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
        );
        targetRingMesh.rotation.x = Math.PI / 2;
        targetRingMesh.position.copy(centerPos);
        challengeGroup.add(targetRingMesh);

        pulseRingMesh = new THREE.Mesh(
            new THREE.RingGeometry(0.45, 0.58, 48),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
        );
        pulseRingMesh.rotation.x = Math.PI / 2;
        pulseRingMesh.position.copy(centerPos);
        challengeGroup.add(pulseRingMesh);
        pulsePhase = 0;
    } else if (stage.mode === 'transmute_shards') {
        // Etapa 3: 6 fragmentos de caos entrópico que convergen hacia el jugador
        for (let i = 0; i < stage.targetCount; i++) {
            const angle = (i / stage.targetCount) * Math.PI * 2;
            const shard = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.32, 0),
                new THREE.MeshBasicMaterial({ color: 0xf43f5e })
            );
            addHitProxy(shard, 0.6);
            shard.add(makeGlow(0xf43f5e, 1.3, 0.6));
            const startDist = 2.9 + (i % 2) * 0.5;
            shard.userData = {
                type: 'shard',
                angle,
                dist: startDist,
                maxDist: startDist,
                speed: 0.0055 + (i % 3) * 0.0012,
                collected: false
            };
            challengeGroup.add(shard);
            interactiveTargets.push(shard);
        }
    } else if (stage.mode === 'memory_nodes') {
        // Etapa 4: 5 nodos dorados distribuidos a lo largo del pasado en el eje W
        // Edades ≈ 6, 17, 29, 40 y 50 años (todas en el pasado del jugador)
        const wSpots = [0.07, 0.19, 0.32, 0.44, 0.555];
        wSpots.forEach(wPos => {
            const p = curvePath.getPoint(wPos);
            const node = new THREE.Mesh(
                new THREE.SphereGeometry(0.32, 16, 16),
                new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
            );
            const ring = new THREE.Mesh(
                new THREE.RingGeometry(0.4, 0.52, 24),
                new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
            );
            node.add(ring);
            addHitProxy(node, 0.65);
            node.add(makeGlow(0xfbbf24, 1.7, 0.8));
            node.position.copy(p);
            node.userData = { type: 'memory', collected: false };
            challengeGroup.add(node);
            interactiveTargets.push(node);
        });
    } else if (stage.mode === 'entropy_release') {
        // Etapa 5: Dispersión atómica en t_final
        atomExpansion = 0.05;
    }
    // Muestra al jugador al nacer y aplica conos/halo según la etapa
    if (activePlayerGroup) updatePlayerPosition(currentW);
}

function updateStageHUD() {
    const stage = STAGES[currentStageIdx];
    const pct = Math.round((stageProgress / stage.targetCount) * 100);
    document.getElementById('hud-progress-text').textContent = `${stageProgress} / ${stage.targetCount}`;
    // Avance por segmentos: uno por evento de la etapa (barra continua si fueran demasiados)
    const bar = document.getElementById('hud-progress-bar');
    const n = stage.targetCount;
    bar.innerHTML = n <= 12
        ? Array.from({ length: n }, (_, i) => `<span class="hud-seg${i < stageProgress ? ' is-on' : ''}"></span>`).join('')
        : `<span class="hud-seg"><span class="hud-seg is-on" style="display:block;width:${pct}%"></span></span>`;
}

function advanceStageProgress(feedbackMsg, colorClass = 'text-sky-300') {
    const stage = STAGES[currentStageIdx];
    stageProgress++;
    totalCompletedEvents++;
    updateStageHUD();
    showToast(feedbackMsg, colorClass);

    const ratio = stageProgress / stage.targetCount;
    targetW = stage.startW + (stage.endW - stage.startW) * ratio;

    if (stage.mode === 'entropy_release') {
        atomExpansion = ratio;
        sfx.playTone(320 + stageProgress * 95, 0.35, 'sine', 0.15);
    } else {
        sfx.playTone(440 + stageProgress * 75, 0.22, 'triangle', 0.14);
    }

    if (stageProgress >= stage.targetCount) {
        const stageAtFinish = currentStageIdx;
        setTimeout(() => {
            if (gameState !== 'PLAYING' || currentStageIdx !== stageAtFinish) return; // p. ej. si se saltaron los prólogos
            const nextStage = STAGES[currentStageIdx + 1];
            // "Tu vida" (nivel 3) siempre termina en la pantalla final, aunque después existan etapas del nivel 4
            if (STAGES[currentStageIdx].level === 3 && (!nextStage || nextStage.level !== 3)) { finishGame(); return; }
            if (!nextStage) { finishLevel(); return; }
            if (nextStage) {
                // Modo por niveles: al terminar la última etapa del nivel se muestra el resumen
                if (currentLevel && nextStage.level !== currentLevel) { finishLevel(); return; }
                currentStageIdx++;
                sfx.playChord([523.25, 659.25, 783.99]);
                setupStageChallenge(currentStageIdx);
            } else {
                finishGame();
            }
        }, stage.mode === 'timeline' ? 3200 : (stage.mode === 'mini' ? 1500 : 480));
    }
}

function finishGame() {
    // La W del jugador aún interpola hacia 1.0: se integra el tramo restante en pasos finos antes de cerrar
    if (!reverseFlashUnlocked) {
        for (let w = currentW; w < 1.0; w += 0.004) updatePlayerPosition(w);
        updatePlayerPosition(1.0);
    }
    targetW = 1.0;
    gameState = 'END';
    setCamDistance(false);
    clearChallengeObjects();
    atomExpansion = 1.0;
    saveCurrentLifeToMultiverse();
    sfx.playChord([392.0, 493.88, 587.33, 783.99], 0.9);

    gameEndTime = Date.now();
    const elapsed = Math.max(1, Math.round((gameEndTime - gameStartTime) / 1000));
    // Antes "Tiempo Propio" mostraba los segundos de juego; ahora es el τ físico acumulado
    const tau = properTau;
    const diff = WORLD.AGE_MAX - tau;
    const branchName = chosenBranch === 'relativistic' ? 'veloz' : (chosenBranch === 'coherent' ? 'tranquila' : 'base');
    document.getElementById('stat-time').textContent = `${tau.toFixed(1)} a`;
    // Titular de la pantalla de resultado: el tiempo propio acumulado
    document.getElementById('end-tau-head').textContent = tau.toFixed(1);
    document.getElementById('stat-tau-row').textContent = `${tau.toFixed(1)} a`;
    document.getElementById('bar-tau').style.width = `${Math.min(100, (tau / WORLD.AGE_MAX) * 100).toFixed(1)}%`;
    document.getElementById('stat-duration').textContent = `${elapsed} s`;
    document.getElementById('stat-nodes').textContent = totalCompletedEvents;
    document.getElementById('stat-diff').textContent = reverseFlashUnlocked
        ? `Con el modo taquión activo el resultado no es físico: viajar hacia atrás en el tiempo rompería la causalidad. Juega sin él para comparar ramas.`
        : `En la vida ${branchName} envejeciste ${diff.toFixed(1)} años menos que el reloj lejano. Juega de nuevo y elige el otro camino para comparar. En la vida real, la diferencia por la gravedad terrestre es de unos 2 segundos en 90 años.`;

    document.getElementById('hud-top').classList.add('hidden');
    document.getElementById('hud-bottom').classList.add('hidden');
    document.getElementById('screen-end').classList.remove('hidden');
    loadPastLives();
    renderQuizEndBox();
    markLevelDone(currentLevel || 3);
    if (!currentLevel) { markLevelDone(1); markLevelDone(2); }
}
