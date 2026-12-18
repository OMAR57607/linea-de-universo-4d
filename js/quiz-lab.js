// Línea de Universo 4D · js/quiz-lab.js
// Cuestionario del recorrido, laboratorio de relojes y guía científica.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

/**
 * PREGUNTAS ANTES / DESPUÉS
 * Antes de jugar no se revela la respuesta (para no enseñarla); al final sí, con explicación.
 * Los aciertos viven solo en memoria durante la sesión: no se guarda ni se envía nada.
 */
// Banco de preguntas por nivel: cada nivel pregunta solo lo que ese nivel enseña.
// Todas llevan la opción "No lo sé" (se agrega sola) para que nadie tenga que adivinar.
const QUIZ_BANK = {
    1: [
        { q: '¿Qué edad tiene el universo?', opts: ['Unos 6 000 años', 'Unos 13 800 millones de años', 'No tiene edad: siempre ha sido igual'], ok: 1,
          why: 'El universo se expande desde hace unos 13 800 millones de años. Lo sabemos por la luz más antigua que podemos ver y por cómo se alejan las galaxias.' },
        { q: '¿De dónde viene el carbono de tu cuerpo?', opts: ['Se formó en el Big Bang', 'Se forma dentro de la Tierra', 'Se forjó dentro de estrellas'], ok: 2,
          why: 'En el Big Bang se formó sobre todo hidrógeno y helio. El carbono se fusiona en el interior de las estrellas.' },
        { q: '¿Por qué una estrella deja de fusionar cuando llega al hierro?', opts: ['Porque fusionar hierro ya no le da energía', 'Porque el hierro es demasiado frío', 'Porque se queda sin espacio'], ok: 0,
          why: 'Hasta el hierro, fusionar núcleos libera energía. Fusionar hierro la consume: la estrella deja de sostenerse, colapsa y estalla.' }
    ],
    2: [
        { q: '¿Qué se formó primero?', opts: ['La Luna', 'El Sol', 'Los océanos'], ok: 1,
          why: 'Primero nació el Sol, hace unos 4 600 millones de años. Después se formaron la Tierra, la Luna y, más tarde, los océanos.' },
        { q: 'Durante la mayor parte de su historia, la vida en la Tierra fue…', opts: ['De animales grandes', 'De plantas', 'Microscópica'], ok: 2,
          why: 'Durante casi 3 000 millones de años solo hubo microbios. Los animales complejos aparecieron hace unos 540 millones de años.' },
        { q: '¿Cuándo apareció nuestra especie?', opts: ['Hace unos 300 000 años', 'Hace 66 millones de años, con los dinosaurios', 'Hace 4 000 millones de años'], ok: 0,
          why: 'Homo sapiens tiene unos 300 000 años. Los dinosaurios se extinguieron 66 millones de años antes de que existiéramos.' }
    ],
    3: [
        { q: 'Dos gemelos se separan: uno viaja por el espacio casi a la velocidad de la luz y regresa. Al reencontrarse…', opts: ['Tienen exactamente la misma edad', 'El que viajó es más joven', 'El que viajó es más viejo'], ok: 1,
          why: 'El reloj de quien se mueve muy rápido avanza más lento, así que el viajero envejece menos.' },
        { q: 'Si pasas un tiempo muy cerca de un agujero negro, tu reloj, comparado con uno lejano…', opts: ['Avanza más lento', 'Avanza igual', 'Avanza más rápido'], ok: 0,
          why: 'Cerca de una gran masa el tiempo corre más lento. Los satélites GPS tienen que corregir este efecto todos los días.' },
        { q: 'Al final de tu vida, tus átomos…', opts: ['Se destruyen', 'Se convierten en pura energía', 'Se dispersan y siguen existiendo'], ok: 2,
          why: 'Los átomos no se destruyen: pasan a formar parte del aire, el agua, las plantas y otros seres.' }
    ],
    4: [
        { q: 'La teoría de cuerdas…', opts: ['Ya fue comprobada con experimentos', 'Es una hipótesis que aún no se ha comprobado', 'Ya fue descartada'], ok: 1,
          why: 'Es una propuesta seria de muchos físicos, pero hasta hoy ningún experimento la ha confirmado ni descartado.' },
        { q: 'La paradoja de la nave de Teseo es una pregunta de…', opts: ['Filosofía: no hay experimento que la responda', 'Física: se puede medir', 'Biología: depende de las células'], ok: 0,
          why: 'Pregunta qué hace que algo siga siendo «lo mismo». Se puede razonar, pero no medir.' },
        { q: 'La idea de los «muchos mundos»…', opts: ['Se ha observado con telescopios', 'Es ciencia ficción sin relación con la física', 'Es una forma de interpretar la física cuántica que nadie ha podido comprobar'], ok: 2,
          why: 'Es una interpretación que usan algunos físicos. Predice lo mismo que las demás, por eso ningún experimento ha podido distinguirlas.' }
    ]
};
const DONT_KNOW = 'No lo sé';
/** Preguntas del nivel; al jugar todo de corrido, una de cada uno de los tres primeros niveles */
const quizSet = lvl => lvl ? QUIZ_BANK[lvl] : [QUIZ_BANK[1][1], QUIZ_BANK[2][2], QUIZ_BANK[3][0]];
let quizScores = {};          // { nivel: { pre, post } }, solo en memoria
let quizSkipped = false;
const needPre = lvl => !quizSkipped && !(quizScores[lvl] && 'pre' in quizScores[lvl]);

function openQuiz(mode, onDone, lvl = currentLevel) {
    const modal = document.getElementById('modal-quiz');
    const $ = id => document.getElementById(id);
    const items = quizSet(lvl);
    let i = 0, score = 0;
    const finish = (skipped) => {
        modal.classList.add('hidden');
        if (skipped) { if (mode === 'pre') quizSkipped = true; }
        else { quizScores[lvl] = quizScores[lvl] || {}; quizScores[lvl][mode] = score; }
        renderQuizEndBox();
        if (onDone) onDone();
    };
    const show = () => {
        const item = items[i];
        $('quiz-kicker').textContent = `${mode === 'pre' ? 'Antes de jugar' : 'Después de jugar'} · ${i + 1} de ${items.length}`;
        $('quiz-title').textContent = item.q;
        // Un segmento por pregunta: encendidos hasta la actual
        $('quiz-progress').innerHTML = items.map((_, j) => `<span class="hud-seg${j <= i ? ' is-on' : ''}"></span>`).join('');
        $('quiz-why').classList.add('hidden');
        $('btn-quiz-next').classList.add('hidden');
        const box = $('quiz-opts');
        box.innerHTML = '';
        item.opts.concat([DONT_KNOW]).forEach((text, idx) => {
            const b = document.createElement('button');
            b.className = 'quiz-opt';
            if (text === DONT_KNOW) b.style.opacity = '0.75';
            b.textContent = text;
            b.addEventListener('click', () => {
                if (idx === item.ok) score++;
                if (mode === 'pre') { next(); return; }
                // Después de jugar: retroalimentación inmediata
                Array.from(box.children).forEach((el, j) => {
                    el.disabled = true;
                    if (j === item.ok) el.classList.add('ok'); else if (j === idx && text !== DONT_KNOW) el.classList.add('bad');
                });
                $('quiz-why').textContent = (idx === item.ok ? 'Correcto. ' : (text === DONT_KNOW ? 'La respuesta está marcada en verde. ' : 'No exactamente. ')) + item.why;
                $('quiz-why').classList.remove('hidden');
                $('btn-quiz-next').textContent = i === items.length - 1 ? 'Ver mi resultado' : 'Siguiente';
                $('btn-quiz-next').classList.remove('hidden');
                $('btn-quiz-next').focus();
            });
            box.appendChild(b);
        });
    };
    const next = () => { i++; if (i >= items.length) finish(false); else show(); };
    $('btn-quiz-next').onclick = next;
    $('btn-quiz-skip').onclick = () => finish(true);
    modal.classList.remove('hidden');
    show();
    $('btn-quiz-skip').focus();
}

/** Dibuja el resultado antes/después del nivel actual en la pantalla final y en la de nivel completado */
function renderQuizEndBox() {
    const lvl = currentLevel, n = quizSet(lvl).length, sc = quizScores[lvl] || {};
    ['quiz-end-box', 'quiz-level-box'].forEach(id => {
        const box = document.getElementById(id);
        if (!box) return;
        if (!('post' in sc)) {
            box.innerHTML = `<div class="font-mono text-[10px] uppercase tracking-[0.1em] text-slate-400 mb-2">¿Qué aprendiste?</div>
                <button class="js-quiz-post w-full min-h-[48px] rounded-[14px] border border-[#ffd166] hover:bg-[#ffd166] hover:text-[#05060c] text-[#ffd166] font-semibold text-sm active:scale-[0.98] transition">Responder ${n} preguntas</button>`;
            box.querySelector('.js-quiz-post').addEventListener('click', () => openQuiz('post', null, lvl));
        } else {
            const hasPre = 'pre' in sc;
            const gain = !hasPre ? '' : (sc.post > sc.pre ? ` Mejoraste ${sc.post - sc.pre}.` : (sc.post === sc.pre ? ' Mismo resultado que al inicio.' : ''));
            box.innerHTML = `<div class="font-mono text-[10px] uppercase tracking-[0.1em] text-slate-400 mb-2">Lo que aprendiste</div>
                <div class="flex items-end gap-4 font-mono">
                    ${hasPre ? `<div><div class="text-[10px] text-slate-400">antes</div><div class="text-2xl font-semibold text-slate-400">${sc.pre}/${n}</div></div><div class="text-xl text-slate-400 pb-0.5" aria-hidden="true">→</div>` : ''}
                    <div><div class="text-[10px] text-slate-400">después</div><div class="text-2xl font-semibold text-[#ffd166]">${sc.post}/${n}</div></div>
                </div>
                <p class="text-[12px] text-slate-300 mt-2">Aciertos en las mismas ${n} preguntas.${gain}</p>`;
        }
    });
}

/**
 * MODO LABORATORIO: predicción → comprobación con las fórmulas reales
 * dτ/dt = √(1 − v²/c²) · √(1 − r_s/r)
 */
let labReady = false;
function setupLab() {
    if (labReady) return;
    labReady = true;
    const modal = document.getElementById('modal-lab');
    const $ = id => document.getElementById(id);
    const R_MIN = 1.02, R_MAX = 100;
    let pausedByLab = false, returnFocus = null;

    const read = () => {
        const v = Number($('lab-v').value) / 1000;                                   // fracción de c
        const r = R_MIN * Math.pow(R_MAX / R_MIN, Number($('lab-r').value) / 100);    // en radios r_s (escala logarítmica)
        const fv = Math.sqrt(1 - v * v), fg = Math.sqrt(1 - 1 / r);
        return { v, r, fv, fg, tau: WORLD.AGE_MAX * fv * fg };
    };
    const refresh = () => {
        const { v, r } = read();
        $('lab-v-out').textContent = `${v.toFixed(3)} c`;
        $('lab-r-out').textContent = `${r < 10 ? r.toFixed(2) : r.toFixed(0)} r_s`;
        $('lab-guess-out').textContent = `${$('lab-guess').value} años`;
        // La línea se inclina con la velocidad; a v = c tocaría el borde del cono
        $('lab-line').setAttribute('x2', (110 + v * 92).toFixed(1));
        // El agujero negro se dibuja más cerca cuanto menor es r (posición indicativa)
        $('lab-bh').setAttribute('cx', (104 - 74 * (Number($('lab-r').value) / 100)).toFixed(1));
    };
    const hideResult = () => $('lab-result').classList.add('hidden');

    ['lab-v', 'lab-r'].forEach(id => $(id).addEventListener('input', () => { refresh(); hideResult(); }));
    $('lab-guess').addEventListener('input', refresh);
    modal.querySelectorAll('[data-lab-preset]').forEach(b => b.addEventListener('click', () => {
        const [v, r] = b.dataset.labPreset.split(',');
        $('lab-v').value = v; $('lab-r').value = r;
        refresh(); hideResult();
    }));

    $('btn-lab-check').addEventListener('click', () => {
        const { v, r, fv, fg, tau } = read();
        const guess = Number($('lab-guess').value);
        const err = Math.abs(guess - tau);
        $('lab-tau').textContent = `${tau.toFixed(1)} a`;
        $('lab-bar').style.width = `${(tau / WORLD.AGE_MAX * 100).toFixed(1)}%`;
        $('lab-verdict').textContent = err <= 3
            ? `¡Muy bien! Envejeces ${tau.toFixed(1)} años; predijiste ${guess} (error de ${err.toFixed(1)}).`
            : `Envejeces ${tau.toFixed(1)} años; predijiste ${guess} (error de ${err.toFixed(1)}). Ajusta y vuelve a intentar.`;
        $('lab-math').textContent = `90 × √(1 − ${v.toFixed(3)}²) × √(1 − 1/${r.toFixed(2)}) = 90 × ${fv.toFixed(3)} × ${fg.toFixed(3)}`;
        $('lab-result').classList.remove('hidden');
        $('lab-result').scrollIntoView({ block: 'nearest' });
        sfx.playTone(err <= 3 ? 783.99 : 330, 0.25, 'triangle', 0.12);
    });

    const open = () => {
        returnFocus = document.activeElement;
        pausedByLab = !isPaused;
        isPaused = true;
        document.getElementById('screen-intro').classList.add('hidden');
        modal.classList.remove('hidden');
        refresh(); hideResult();
        $('btn-close-lab').focus();
    };
    const close = () => {
        modal.classList.add('hidden');
        if (pausedByLab) isPaused = false;
        pausedByLab = false;
        if (returnFocus && returnFocus.focus) returnFocus.focus();
    };
    document.querySelectorAll('[data-open-lab]').forEach(b => b.addEventListener('click', open));
    $('btn-close-lab').addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    modal.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

/** Construye la guía científica desde el arreglo GUIDE (texto fijo, sin datos externos) */
function renderGuide() {
    const tagClass = { fact: 'tag-fact', interp: 'tag-interp', meta: 'tag-meta', hypo: 'tag-hypo' };
    const tagLabel = { fact: 'Hecho', interp: 'Interpretación', meta: 'Metáfora', hypo: 'Hipotético' };
    document.getElementById('guide-list').innerHTML = GUIDE.map(g => `
        <article class="py-3.5 border-b border-[#1c2233]">
            <div class="flex items-center flex-wrap gap-x-2.5 gap-y-1 mb-1.5">
                <h3 class="text-[15px] font-bold text-[#eef1f6] leading-tight">${g.title}</h3>
                <span class="guide-tag ${tagClass[g.tag]} font-mono">${tagLabel[g.tag]}</span>
            </div>
            <p>${g.body}</p>
        </article>`).join('');
}
