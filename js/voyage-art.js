/* ---------- Campaña: gráficos en pixel art ---------- */
/**
 * Las naves, los obstáculos y los jefes de la campaña tienen un sprite en assets/voyage/ (se preparan con tools/sprites.py).
 * También están ahí las naves de escolta (escort-*), los iconos de las mejoras (icon-*) y los fondos de los capítulos (sky-*; «sky-4-boss» solo se ve con el obstáculo final).
 * Este módulo solo los carga y los pinta. Si una imagen falta o no llega a cargar, get() devuelve null
 * y el motor usa su dibujo por código de siempre: el juego nunca se queda sin figura.
 */
const VOYAGE_ART = (() => {
    const DIR = 'assets/voyage/';
    const NAMES = [
        'ship-flyer', 'ship-x1', 'ship-capsule', 'ship-lander', 'ship-probe', 'ship-sail', 'ship-ark', 'ship-seed',
        'escort-1', 'escort-2', 'escort-3', 'escort-4',
        'foe-drift', 'foe-zig', 'foe-dive', 'foe-hold', 'foe-heavy',
        'boss-1', 'boss-2', 'boss-3', 'boss-4', 'boss-5', 'boss-6', 'boss-7', 'boss-8',
        'icon-rate', 'icon-guns', 'icon-wing', 'icon-hull',
        'sky-1', 'sky-2', 'sky-3', 'sky-4-boss', 'sky-5', 'sky-6', 'sky-7', 'sky-8'
    ];
    const ready = {};        // nombre → { img, white }: solo las que ya cargaron bien
    let asked = false;

    /** Copia de la silueta en blanco: el destello de un cuadro al recibir un golpe */
    function whiteCopy(img) {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        const x = c.getContext('2d');
        x.drawImage(img, 0, 0);
        x.globalCompositeOperation = 'source-in';
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
        return c;
    }

    return {
        names: NAMES,
        /** Pide las imágenes una sola vez. No bloquea: mientras llegan, se ve el dibujo por código */
        load() {
            if (asked) return;
            asked = true;
            NAMES.forEach(name => {
                const img = new Image();
                // Los iconos y los fondos no destellan: no necesitan la copia en blanco
                img.onload = () => { try { ready[name] = { img, white: /^(icon|sky)-/.test(name) ? null : whiteCopy(img) }; } catch (e) { /* sin lienzo auxiliar: se queda el dibujo por código */ } };
                img.src = DIR + name + '.png';
            });
        },
        /** El sprite ya cargado, o null */
        get(name) { return ready[name] || null; },
        /** Cuántas han cargado (lo consultan las pruebas) */
        count() { return Object.keys(ready).length; },
        /**
         * Pinta un sprite centrado en el origen, ocupando un cuadrado de lado `size` (en píxeles del lienzo).
         * Sin suavizado: los píxeles grandes tienen que quedar nítidos. flash: usa la silueta blanca.
         */
        draw(ctx, art, size, flash) {
            const smooth = ctx.imageSmoothingEnabled;
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(flash ? art.white : art.img, -size / 2, -size / 2, size, size);
            ctx.imageSmoothingEnabled = smooth;
        }
    };
})();

/**
 * Cómo encaja cada sprite en el hueco de la figura que sustituye.
 * size: lado del sprite, en radios de dibujo (el mismo `r` que recibe la figura por código), para conservar la envergadura.
 * flame: llama del motor que sigue pintando el código, bajo el sprite: [y de la tobera, media anchura, longitud] en radios, y su color.
 */
const VOYAGE_ART_SHIPS = {
    flyer:   { size: 2.9 },
    x1:      { size: 2.9, flame: [1.2, 0.17, 0.85, '#ffd166'] },
    capsule: { size: 2.7, flame: [1.15, 0.2, 0.55, '#8fd8ff'] },
    lander:  { size: 2.8, flame: [1.2, 0.26, 0.85, '#ffd166'] },
    probe:   { size: 3.2 },
    sail:    { size: 3.2 },
    ark:     { size: 3.3, flame: [1.5, 0.2, 0.65, '#8fd8ff'] },
    seed:    { size: 3.5 }
};
/**
 * Qué nave de escolta acompaña en cada capítulo (una por cada par de épocas) y el lado de su sprite, en radios de la escolta.
 * Las escoltas son una licencia del juego, no historia: ninguna de estas naves voló acompañada así.
 * Si su imagen falta, la escolta es la propia nave del capítulo en pequeño, como antes.
 */
const VOYAGE_ART_ESCORTS = { byChapter: [1, 1, 2, 2, 3, 3, 4, 4], size: 3.7 };
/** Lado del sprite de cada obstáculo, en radios de impacto: cubre lo mismo que la figura por código */
const VOYAGE_ART_FOES = { drift: 2.2, zig: 2.45, dive: 2.7, hold: 2.2, heavy: 2.15, boss: 2.2 };
