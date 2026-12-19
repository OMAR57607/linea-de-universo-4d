// Línea de Universo 4D · js/world-data.js
// Datos del recorrido 3D: líneas de tiempo, niveles, etapas, mundo, guía científica y constantes.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

/**
 * CONFIGURACIÓN DE LAS 5 ETAPAS CIENTÍFICAS DEL JUEGO
 * Ampliado a un prólogo + 6 etapas: se agregaron "Origen estelar" (nucleosíntesis) y "Adolescencia" (causalidad).
 */
/**
 * LÍNEAS DE TIEMPO (prólogos II y IV). "Ma" = millones de años.
 * Las fechas son aproximadas; lo que es predicción o hipótesis se dice en el texto.
 */
const TL_COSMOS = [
    { label: 'Primeras estrellas', when: '100 a 200 millones de años después del Big Bang', msg: 'Nacen las primeras estrellas: gigantes de hidrógeno y helio que viven poco. Las predice la teoría; aún no se ha observado ninguna directamente.', color: 0x8fd8ff },
    { label: 'Estrellas de neutrones', when: 'Desde entonces y hasta hoy', msg: 'Las estrellas masivas mueren como supernovas. El núcleo colapsa en una estrella de neutrones: más masa que el Sol en una esfera de unos 20 km.', color: 0xeef1f6 },
    { label: 'Magnetares', when: 'Desde entonces y hasta hoy', msg: 'Algunas estrellas de neutrones son magnetares: tienen los campos magnéticos más intensos que se conocen.', color: 0xff7a5c },
    { label: 'Primeras galaxias', when: 'Menos de 400 millones de años después del Big Bang', msg: 'La gravedad reúne estrellas y gas en las primeras galaxias. El telescopio James Webb ya ha observado algunas de esa época.', color: 0xffd166 },
    { label: 'Agujeros negros supermasivos', when: 'Antes de los 1 000 millones de años', msg: 'En el centro de las galaxias crecen agujeros negros de millones de masas solares. El de la Vía Láctea, Sagitario A*, tiene unos 4 millones.', color: 0xff5a3c },
    { label: 'La Vía Láctea', when: 'Hace más de 13 000 millones de años', msg: 'Se forma nuestra galaxia: sus estrellas más viejas tienen más de 13 000 millones de años.', color: 0x8fd8ff },
    { label: 'Nubes de Magallanes', when: 'Compañeras de la Vía Láctea', msg: 'Dos galaxias enanas vecinas, a unos 160 000 y 200 000 años luz. En la Gran Nube se vio la supernova de 1987, la más cercana observada con instrumentos modernos.', color: 0xc9ecff },
    { label: 'Choques que forjan oro', when: 'Desde hace miles de millones de años y hasta hoy', msg: 'Cuando dos estrellas de neutrones chocan se forjan oro y platino. Se observó en 2017 con ondas gravitacionales.', color: 0xffd166 }
];
const TL_EARTH = [
    { label: 'Nace el Sol', when: 'Hace 4 600 millones de años', msg: 'Una nube de gas y polvo, enriquecida por estrellas muertas, colapsa: nacen el Sol y su disco de planetas.', color: 0xffd166 },
    { label: 'La Tierra', when: 'Hace 4 540 millones de años', msg: 'El polvo del disco se junta en rocas y las rocas en planetas. Se forma la Tierra.', color: 0x5cc8ff },
    { label: 'La Luna', when: 'Hace unos 4 500 millones de años', msg: 'Un cuerpo del tamaño de Marte choca con la Tierra y los restos forman la Luna. Es la hipótesis principal.', color: 0xeef1f6 },
    { label: 'Océanos', when: 'Hace más de 4 000 millones de años', msg: 'La Tierra se enfría y el vapor de agua se condensa: aparecen los primeros océanos.', color: 0x2fa8ea },
    { label: 'Primera vida', when: 'Hace al menos 3 500 millones de años', msg: 'Aparecen los primeros microbios. Sus fósiles más antiguos son capas de roca hechas por bacterias (estromatolitos).', color: 0x34d399 },
    { label: 'Oxígeno en el aire', when: 'Hace 2 400 millones de años', msg: 'Bacterias que hacen fotosíntesis llenan el aire de oxígeno: es la Gran Oxidación.', color: 0x8fd8ff },
    { label: 'Células con núcleo', when: 'Hace unos 2 000 millones de años (fecha en discusión)', msg: 'Surgen las células complejas (eucariotas), como las de tu cuerpo.', color: 0x6ee7b7 },
    { label: 'Animales complejos', when: 'Hace 540 millones de años', msg: 'Explosión cámbrica: en pocos millones de años aparecen casi todos los grandes grupos de animales.', color: 0xff9d85 },
    { label: 'Dinosaurios', when: 'De hace 230 a 66 millones de años', msg: 'Los dinosaurios dominan la Tierra hasta que cae un asteroide. Sobreviven las aves y los mamíferos.', color: 0xff7a5c },
    { label: 'Homo sapiens', when: 'Hace 300 000 años', msg: 'Aparece nuestra especie. Si toda la historia del universo fuera un año, llegaríamos en los últimos minutos del 31 de diciembre.', color: 0xffffff }
];

/** NIVELES: cada uno agrupa etapas; el progreso se guarda en este dispositivo */
const LEVELS = {
    1: { title: 'El universo', desc: 'El Big Bang, las estrellas, las galaxias y el origen de tus átomos', min: 5,
         learned: ['El universo se expande desde hace unos 13 800 millones de años.', 'Las estrellas fabrican casi todos los átomos; el hidrógeno viene del Big Bang.', 'Hay ideas comprobadas y otras que todavía son hipótesis.'] },
    2: { title: 'La Tierra y la vida', desc: 'Del nacimiento del Sol hasta nuestra especie', min: 3,
         learned: ['El Sol y la Tierra se formaron hace unos 4 600 millones de años.', 'La vida fue microscópica durante casi 3 000 millones de años.', 'Nuestra especie llegó hace apenas 300 000 años.'] },
    3: { title: 'Tu vida', desc: 'De 0 a 90 años: descubre cuánto envejeces según cómo te mueves', min: 8, learned: [] },
    4: { title: 'Ideas en la frontera', desc: 'La nave de Teseo, las cuerdas y el multiverso: ideas sin comprobar', min: 4,
         learned: ['Hay preguntas de filosofía que la ciencia no puede medir.', 'La teoría de cuerdas es una hipótesis: todavía no tiene pruebas.', 'Los «muchos mundos» son una forma de interpretar la física cuántica, no un hecho.'] }
};
let currentLevel = 0;   // 0 = todo de corrido
let levelsDone = {};

const STAGES = [
    {
        id: 'bigbang',
        level: 1,
        prologue: true,
        kicker: 'Prólogo I · el origen',
        name: "Prólogo I: El Big Bang",
        short: "El Big Bang",
        badge: "Cosmología",
        formula: "t = 0 → 13 800 millones de años",
        instruction: "Pulsa 'Expandir el universo' (4 veces). Cada paso indica si es un hecho o una hipótesis.",
        scienceFact: "Hecho: el universo se expande desde un estado muy caliente y denso de hace unos 13 800 millones de años. Hipótesis sin confirmar: que surgiera de una fluctuación del vacío cuántico, o que todo esté hecho de cuerdas que vibran.",
        startW: 0.0,
        endW: 0.0,
        targetCount: 4,
        mode: "big_bang",
        useActionBtn: true,
        btnLabel: "Expandir el universo"
    },
    {
        id: 'cosmos',
        level: 1,
        prologue: true,
        kicker: 'Prólogo II · estrellas y galaxias',
        name: "Prólogo II: El cosmos",
        short: "El cosmos",
        badge: "Historia cósmica",
        formula: "13 800 millones de años → 4 600 millones de años",
        instruction: "Sigue la línea del tiempo: toca el punto que pulsa para avanzar por la historia del cosmos.",
        scienceFact: "Astronomía: mirar lejos es mirar al pasado. La luz de las galaxias más lejanas salió hace más de 13 000 millones de años, por eso podemos ver cómo era el universo joven.",
        startW: 0.0,
        endW: 0.0,
        targetCount: TL_COSMOS.length,
        events: TL_COSMOS,
        mode: "timeline",
        useActionBtn: false
    },
    {
        id: 'prologo',
        level: 1,
        prologue: true,
        kicker: 'Prólogo III · tus átomos',
        name: "Prólogo III: Origen estelar",
        short: "Origen estelar",
        badge: "Nucleosíntesis estelar",
        formula: "4 ¹H → ⁴He + energía",
        instruction: "Minijuego: fusiona núcleos, como hace una estrella, hasta fabricar hierro.",
        scienceFact: "Astrofísica: el hidrógeno de tu cuerpo se formó en el Big Bang, hace unos 13 800 millones de años. El carbono, el oxígeno, el nitrógeno, el calcio y el hierro se forjaron dentro de estrellas y en sus explosiones.",
        startW: 0.0,
        endW: 0.0,
        targetCount: 1,
        mode: "mini",
        mini: "fusion",
        doneMsg: "Tus átomos ya existen: los fabricó una estrella",
        useActionBtn: false
    },
    {
        id: 'tierra',
        level: 2,
        prologue: true,
        kicker: 'Prólogo IV · tu planeta',
        name: "Prólogo IV: La Tierra y la vida",
        short: "La Tierra y la vida",
        badge: "Historia de la Tierra",
        formula: "4 600 millones de años → hoy",
        instruction: "Minijuego: ordena las tarjetas de la historia de la Tierra, de lo más antiguo a lo más reciente.",
        scienceFact: "Geología y biología: las fechas se obtienen midiendo átomos radiactivos en rocas y meteoritos, y con fósiles. La vida fue microscópica durante casi 3 000 millones de años.",
        startW: 0.0,
        endW: 0.0,
        targetCount: 1,
        events: TL_EARTH,
        mode: "mini",
        mini: "order",
        doneMsg: "De una nube de polvo a nuestra especie",
        useActionBtn: false
    },
    {
        id: 0,
        name: "1. Infancia (0 - 12 años)",
        short: "Infancia",
        badge: "Tu cerebro se conecta",
        formula: "Δw ∝ x·y (Hebb)",
        instruction: "Minijuego: conecta neuronas para que la señal llegue de A a B.",
        scienceFact: "Tu cerebro: de bebé formas más de un millón de conexiones nuevas cada segundo. Las que usas se hacen fuertes; las que no usas se borran.",
        // Rangos W alineados con las edades del nombre de etapa (W = edad / 90)
        startW: 0.0,
        endW: 12.5 / 90,
        targetCount: 1,
        mode: "mini",
        mini: "neurons",
        doneMsg: "Tu cerebro quedó conectado",
        useActionBtn: false
    },
    {
        id: 'adolescencia',
        name: "2. Adolescencia (13 - 20 años)",
        short: "Adolescencia",
        badge: "¿Hasta dónde puedes llegar?",
        formula: "|Δx| < c·Δt",
        instruction: "Toca solo las 5 luces que están DENTRO del cono azul. Las de fuera están demasiado lejos: ni la luz llegaría a tiempo.",
        scienceFact: "Nada viaja más rápido que la luz. Por eso solo puedes llegar a los lugares y momentos que quedan dentro de tu cono de luz.",
        startW: 12.5 / 90,
        endW: 20.5 / 90,
        targetCount: 5,
        mode: "causal_events",
        useActionBtn: false
    },
    {
        id: 1,
        name: "3. Juventud (21 - 28 años)",
        short: "Juventud",
        badge: "Moverse cambia tu reloj",
        formula: "ds² = -c²dt² + dx²",
        instruction: "Minijuego: lanza tu nave y rodea el agujero negro para llegar a la meta.",
        scienceFact: "Cuanto más rápido te mueves, más lento avanza tu reloj. A velocidades normales no se nota; cerca de la velocidad de la luz se nota muchísimo. Mira los números de arriba.",
        startW: 20.5 / 90,
        endW: 28.5 / 90,
        targetCount: 1,
        mode: "mini",
        mini: "sling",
        doneMsg: "Tu reloj se atrasó: moverse y la gravedad cambian el tiempo",
        useActionBtn: false
    },
    {
        id: 2,
        name: "4. Plenitud (29 - 50 años)",
        short: "Plenitud",
        bifurcation: true,
        badge: "La vida pone orden",
        formula: "dS = dᵢS + dₑS,  dᵢS ≥ 0",
        instruction: "Minijuego: come, repara y suelta calor para mantener tu cuerpo en orden.",
        scienceFact: "Todo tiende al desorden (los físicos lo llaman entropía). Tu cuerpo se mantiene ordenado porque gasta energía y saca el desorden hacia afuera, como calor y desechos.",
        startW: 28.5 / 90,
        endW: 50.5 / 90,
        targetCount: 1,
        mode: "mini",
        mini: "balance",
        doneMsg: "Mantuviste el orden gastando energía",
        useActionBtn: false
    },
    {
        id: 3,
        name: "5. Madurez (51 - 78 años)",
        short: "Madurez",
        badge: "Tu pasado sigue ahí",
        formula: "Δt′ = γ(Δt − vΔx/c²)",
        instruction: "Minijuego: memorama de tus recuerdos. Encuentra las 6 parejas.",
        scienceFact: "Dos personas que se mueven distinto no coinciden en qué está pasando «ahora». Por eso algunos piensan que el pasado y el futuro existen igual que el presente. Es una idea en debate, no un hecho.",
        startW: 50.5 / 90,
        endW: 78.5 / 90,
        targetCount: 1,
        mode: "mini",
        mini: "memory",
        doneMsg: "Tus recuerdos, iluminados",
        useActionBtn: false
    },
    {
        id: 4,
        name: "6. Trascendencia (79 - 90 años)",
        short: "Trascendencia",
        badge: "Tus átomos regresan",
        formula: "S = k_B · ln(Ω)",
        instruction: "Llegaste al final de tu línea. Pulsa el botón 5 veces para devolver tus átomos al universo.",
        scienceFact: "Tus átomos no se destruyen: son unos 7 000 cuatrillones y todos siguen existiendo. Se dispersan y pasan a formar parte del aire, el agua, las plantas y otros seres.",
        startW: 78.5 / 90,
        endW: 1.0,
        targetCount: 5,
        mode: "entropy_release",
        useActionBtn: true,
        btnLabel: "Liberar Átomos al Universo"
    }
    ,{
        id: 'teseo', level: 4, prologue: true, kicker: 'Nivel 4 · filosofía',
        name: "La nave de Teseo", short: "La nave de Teseo", badge: "Filosofía", formula: "¿yo = mis átomos?",
        instruction: "Minijuego: renueva todos los átomos de tu cuerpo y decide si sigues siendo tú.",
        scienceFact: "Un barco al que le cambian todas las tablas, ¿es el mismo barco? Tu cuerpo hace algo parecido: renueva la mayoría de sus átomos a lo largo de la vida. Esta pregunta es de filosofía: no tiene una respuesta que se pueda medir.",
        startW: 0.0, endW: 0.0, targetCount: 1, mode: "mini", mini: "theseus", doneMsg: "Una pregunta con más de 2 000 años", useActionBtn: false
    },
    {
        id: 'cuerdas', level: 4, prologue: true, kicker: 'Nivel 4 · hipótesis',
        name: "Cuerdas que vibran", short: "Cuerdas que vibran", badge: "Hipótesis sin comprobar", formula: "partícula = vibración",
        instruction: "Minijuego: haz vibrar tu cuerda igual que el objetivo.",
        scienceFact: "La teoría de cuerdas dice que todo está hecho de cuerdas diminutas que vibran. Es una propuesta seria de muchos físicos, pero nadie ha podido comprobarla con un experimento.",
        startW: 0.0, endW: 0.0, targetCount: 1, mode: "mini", mini: "strings", doneMsg: "Bonita idea, todavía sin pruebas", useActionBtn: false
    },
    {
        id: 'multiverso', level: 4, prologue: true, kicker: 'Nivel 4 · interpretación',
        name: "Muchos mundos", short: "Muchos mundos", badge: "Interpretación en debate", formula: "|ψ⟩ = α|0⟩ + β|1⟩",
        instruction: "Minijuego: mide una partícula y mira cómo se ramifica el universo.",
        scienceFact: "Las partículas pueden estar en dos estados a la vez: eso está comprobado. Lo que nadie sabe es qué pasa al medirlas. Una idea dice que el universo se divide en ramas; otra, que simplemente se decide un resultado.",
        startW: 0.0, endW: 0.0, targetCount: 1, mode: "mini", mini: "multiverse", doneMsg: "Nadie ha podido ver otra rama", useActionBtn: false
    }
];

/**
 * PARÁMETROS FÍSICOS DEL DIAGRAMA DE ESPACIO-TIEMPO
 * Eje vertical (y) = tiempo ct; plano horizontal (x, z) = 2 dimensiones de espacio.
 * Unidades con c = 1: el cono de luz abre a 45° y toda línea de universo debe tener v/c < 1.
 * Valores verificados numéricamente: v/c máx ≈ 0.84 (relativista), ≈ 0.42 (base/coherente).
 */
const WORLD = {
    AGE_MAX: 90,          // Años del reloj lejano (coordenada t)
    HEIGHT: 12,           // Altura total de la línea de universo en la escena
    TURNS: 0.95,          // Giro base (en múltiplos de π)
    BRANCH_W: 28.5 / 90,  // Punto de bifurcación (29 años)
    REL_RADIUS: 0.9,      // Ensanchamiento de la rama relativista
    REL_SPIN: 1.25,       // Aceleración angular de la rama relativista
    COH_SPIN: 0.2,        // Desaceleración angular de la rama coherente
    RS: 0.32,             // Radio de Schwarzschild del agujero negro (= radio del horizonte dibujado)
    BH_ORBIT: 2.4,        // Radio de la órbita espacial del agujero negro
    BH_FREQ: 0.5,         // Vueltas del agujero negro a lo largo de 90 años
    BH_PHASE: 0.5,        // Fase inicial (pasa a ~0.84 de la rama relativista)
    CONE: 1.2             // Altura = radio del cono de luz (45°)
};

/** Posición espacial (x, z) del agujero negro en la coordenada temporal t ∈ [0,1] */
function blackHoleAt(t) {
    const a = t * Math.PI * 2 * WORLD.BH_FREQ + WORLD.BH_PHASE;
    return { x: Math.cos(a) * WORLD.BH_ORBIT, z: Math.sin(a) * WORLD.BH_ORBIT };
}

/**
 * CONTENIDO DE LA GUÍA CIENTÍFICA (tag: fact | interp | meta | hypo)
 */
const GUIDE = [
    { tag: 'fact', title: 'Línea de universo', body: 'Es el recorrido de un objeto en el espacio-tiempo. En este diagrama el eje vertical es el tiempo (ct) y el plano horizontal representa 2 de las 3 dimensiones del espacio. Cada figura translúcida es tu "yo" en un instante.' },
    { tag: 'fact', title: 'Conos de luz', body: 'Nada viaja más rápido que la luz, así que tu línea de universo siempre queda dentro de tu cono (aquí abierto a 45°, que equivale a v = c). El cono de arriba es tu futuro alcanzable; el de abajo, el pasado que pudo afectarte.' },
    { tag: 'fact', title: 'Causalidad', body: 'Un evento fuera de tu cono de luz está tan lejos en el espacio y tan cerca en el tiempo que ni la luz llegaría a tiempo. No puedes afectarlo ni él a ti: por eso en la Adolescencia esos eventos no se pueden tocar.' },
    { tag: 'fact', title: 'Dilatación por velocidad', body: 'dτ = dt·√(1 − v²/c²). Un reloj en movimiento marca menos tiempo. Se comprueba con muones de rayos cósmicos y con relojes atómicos en aviones. Es la base de la paradoja de los gemelos.' },
    { tag: 'fact', title: 'Dilatación gravitacional', body: 'Cerca de una masa el tiempo corre más lento: dτ = dt·√(1 − r_s/r), donde r_s es el radio de Schwarzschild. Los satélites GPS lo corrigen: sus relojes se adelantan unos 38 microsegundos por día respecto a la superficie.' },
    { tag: 'fact', title: 'Tu tiempo propio τ', body: 'El juego suma, instante a instante, el ritmo de tu reloj (velocidad + gravedad) a lo largo de tu línea. Por eso cada rama termina con una edad biológica distinta, aunque el reloj lejano marque 90 años.' },
    { tag: 'meta', title: 'Escala exagerada', body: 'Las velocidades y el agujero negro están exagerados para que el efecto se vea. En la vida real, la gravedad de la Tierra te hace envejecer apenas unos 2 segundos menos en 90 años que un reloj lejos de ella. El índice S es ilustrativo, no una medida real.' },
    { tag: 'meta', title: 'El teseracto', body: 'Es un hipercubo de 4 dimensiones espaciales proyectado en 3D (las aristas moradas apuntan a la 4ª dimensión). Es decoración: el espacio-tiempo real no es un espacio de 4 dimensiones iguales, porque el tiempo entra con signo opuesto en ds² = −c²dt² + dx².' },
    { tag: 'meta', title: 'Bifurcación a los 29 años', body: 'La superposición cuántica |ψ⟩ = α|0⟩ + β|1⟩ es real en partículas. Que el universo se divida en ramas ("muchos mundos") o que la función de onda colapse son interpretaciones en debate. Tus decisiones de vida no son mediciones cuánticas: aquí es una metáfora.' },
    { tag: 'fact', title: 'Neguentropía', body: 'Erwin Schrödinger (¿Qué es la vida?, 1944) explicó que los seres vivos mantienen su orden exportando entropía. En notación de Prigogine: dS = dᵢS + dₑS, con dᵢS ≥ 0 siempre.' },
    { tag: 'interp', title: 'Universo bloque', body: 'Como la relatividad niega un "ahora" universal, el eternalismo propone que pasado, presente y futuro existen por igual. Es una postura filosófica compatible con la física, no un resultado experimental.' },
    { tag: 'fact', title: 'El Big Bang', body: 'El universo se expande desde un estado muy caliente y denso de hace unos 13 800 millones de años. Lo respaldan tres evidencias: las galaxias se alejan entre sí, existe un fondo cósmico de microondas y la proporción de hidrógeno y helio (cerca de 75% y 25% en masa) coincide con lo calculado. No fue una explosión en un lugar: se expandió el espacio mismo.' },
    { tag: 'fact', title: 'Estrellas de neutrones y magnetares', body: 'Cuando una estrella masiva agota su combustible, su núcleo colapsa y el resto estalla como supernova. Si el núcleo queda entre 1.4 y unas 2 masas solares, forma una estrella de neutrones de unos 20 km. Los magnetares son las que tienen el campo magnético más intenso conocido. Si el núcleo es más masivo, forma un agujero negro.' },
    { tag: 'fact', title: 'Agujeros negros supermasivos', body: 'Casi todas las galaxias grandes tienen uno en el centro. Sagitario A*, en la Vía Láctea, tiene unos 4 millones de masas solares y fue fotografiado en 2022. Cómo crecieron tan rápido en el universo joven sigue siendo una pregunta abierta.' },
    { tag: 'interp', title: 'Las primeras estrellas', body: 'La teoría predice que las primeras estrellas fueron enormes, de solo hidrógeno y helio, y que vivieron pocos millones de años. Todavía no se ha observado ninguna directamente: es uno de los objetivos del telescopio James Webb.' },
    { tag: 'fact', title: 'Historia de la Tierra y la vida', body: 'El Sistema Solar se formó hace unos 4 600 millones de años a partir de una nube enriquecida por estrellas anteriores. La vida apareció hace al menos 3 500 millones de años y fue microscópica casi todo ese tiempo. Nuestra especie tiene unos 300 000 años.' },
    { tag: 'hypo', title: '¿Un universo de la nada?', body: 'Algunos físicos proponen que el universo surgió de una fluctuación cuántica. Pero esa "nada" no es la nada absoluta: es un vacío cuántico que ya tiene leyes físicas. Nadie sabe qué hubo "antes" del Big Bang, ni siquiera si la pregunta tiene sentido, porque el tiempo pudo empezar ahí. No hay evidencia experimental.' },
    { tag: 'fact', title: 'Agujeros negros errantes', body: 'No todos los agujeros negros están en el centro de una galaxia o junto a otra estrella: algunos vagan solos. Son casi imposibles de ver, pero su gravedad desvía la luz de las estrellas que quedan detrás (microlente gravitacional). En 2022 se midió así la masa de uno, a unos 5 000 años luz. En la batalla, uno cruza el carril de vez en cuando: los relojes cercanos, y la producción de energía de tu base, van más lento mientras pasa. Lo que toca su centro puede ser tragado (hecho: lo que cruza el horizonte no vuelve a salir, y antes de caer la materia se calienta y brilla) o cambiar de bando. Esto último es una licencia del juego: un agujero negro no convierte la materia en su contrario.' },
    { tag: 'fact', title: 'Magnetares', body: 'Cuando una estrella de gran masa agota su combustible y estalla, puede dejar una estrella de neutrones: una esfera de unos 20 km con más masa que el Sol. Algunas nacen con un campo magnético mil billones de veces más intenso que el de la Tierra: son los magnetares. Cuando su corteza se quiebra (un «terremoto estelar») lanzan una llamarada de rayos gamma. La del 27 de diciembre de 2004 venía de un magnetar a unos 50 000 años luz y aun así alteró la ionosfera de la Tierra. En la batalla del nivel 1, cada llamarada daña y aturde un instante a todo el carril, de los dos bandos.' },
    { tag: 'fact', title: 'Antimateria', body: 'Cada partícula tiene una antipartícula: igual masa y carga opuesta. Paul Dirac la predijo con sus ecuaciones en 1928 y Carl Anderson encontró la primera, el positrón, en 1932 entre los rayos cósmicos. Cuando una partícula y su antipartícula se tocan, se aniquilan: su masa se convierte en energía (E = mc²). Se usa a diario en los hospitales (la tomografía PET detecta los rayos gamma de esas aniquilaciones) y en el CERN se fabrican átomos de antihidrógeno; en 2023 se comprobó que caen hacia abajo, como la materia. Lo que no se sabe: el Big Bang debió producir casi tanta antimateria como materia, pero sobró aproximadamente una partícula de materia por cada mil millones de pares, y de ese resto estamos hechos. En la batalla del nivel 1, que la antimateria caiga como lluvia y dé energía al jugador es una licencia del juego.' },
    { tag: 'fact', title: 'Cuásares y sus chorros', body: 'Un cuásar es el centro muy brillante de una galaxia lejana: un agujero negro de millones o miles de millones de masas solares que traga gas. Parte de ese gas no cae: sale disparado en dos chorros a velocidades cercanas a la de la luz. El chorro de la galaxia M87 mide unos 5 000 años luz y se ha fotografiado. En la batalla del nivel 3, un chorro cruza el carril a pulsos: lo que queda dentro mientras brilla pierde vida muy rápido, sea de quien sea.' },
    { tag: 'hypo', title: 'Multiverso', body: 'Varias ideas de la física proponen que nuestro universo no es el único: la inflación eterna (otras «burbujas»), la interpretación de muchos mundos de la mecánica cuántica (cada medición ramifica la realidad) o el paisaje de la teoría de cuerdas. Ninguna tiene hoy una prueba observacional, y en casi todas los otros universos serían inalcanzables. En la batalla del nivel 4, la «invasión del multiverso» duplica un momento a los combatientes de los dos bandos: que las ramas se crucen es una licencia del juego, y así se dice.' },
    { tag: 'hypo', title: 'Agujeros de gusano', body: 'Atajos que unirían dos regiones lejanas del espacio-tiempo. Aparecen como solución de las ecuaciones de la relatividad general (puente de Einstein-Rosen, 1935), pero nunca se ha observado ninguno, y para mantener uno abierto haría falta "materia exótica" con energía negativa, que tampoco se ha encontrado. En la batalla se dibujan con línea punteada, como toda idea sin comprobar, y funcionan en los dos sentidos: el enemigo salta hacia tu base y tus unidades hacia el foco.' },
    { tag: 'hypo', title: 'Teoría de cuerdas', body: 'Propone que las partículas son cuerdas diminutas que vibran, y que cada modo de vibración es una partícula distinta. Busca unir la gravedad con la física cuántica y requiere dimensiones extra. Hasta hoy no tiene ninguna confirmación experimental: es una propuesta matemática en espera de pruebas. En el juego son los anillos que vibran al inicio.' },
    { tag: 'fact', title: 'Nucleosíntesis (prólogo)', body: 'El hidrógeno se formó en el Big Bang, hace unos 13 800 millones de años. Las estrellas fusionan núcleos ligeros en otros más pesados: carbono, oxígeno y nitrógeno en su interior; el hierro y otros elementos se dispersan en explosiones estelares. Eres, literalmente, polvo de estrellas.' },
    { tag: 'fact', title: 'Tus átomos', body: 'Un cuerpo de 70 kg tiene ~7×10²⁷ átomos. Por masa: oxígeno 65%, carbono 18.5%, hidrógeno 9.5%. El hidrógeno viene del Big Bang; casi todo lo demás se forjó en estrellas.' },
    { tag: 'interp', title: 'La nave de Teseo', body: 'Paradoja de la filosofía griega: si a un barco le cambian todas sus tablas, ¿sigue siendo el mismo? Se aplica a ti, porque tu cuerpo renueva la mayoría de sus átomos con los años. No es una pregunta de física: no hay experimento que la responda.' },
    { tag: 'hypo', title: 'Modo taquión (secreto)', body: 'Los taquiones son partículas hipotéticas más rápidas que la luz. Nunca se han observado y permitirían enviar señales al pasado, violando la causalidad. Con v > c, el factor √(1 − v²/c²) se vuelve imaginario. Pista: toca 5 veces la etiqueta superior de la pantalla de inicio.' }
];

STAGES.forEach(st => { if (!st.level) st.level = 3; });

// Pasos del Big Bang: cada uno declara si es hecho comprobado o hipótesis
const BB_STEPS = [
    { msg: 'Hipótesis: una fluctuación del vacío cuántico. Nadie sabe qué hubo "antes"', cls: 'text-red-300', color: 0xffffff },
    { msg: 'Hipótesis con apoyo indirecto: la inflación expande el espacio de golpe', cls: 'text-amber-200', color: 0xfff1c2 },
    { msg: 'Hecho: en los primeros 3 minutos se forman hidrógeno y helio', cls: 'text-emerald-300', color: 0xffd166 },
    { msg: 'Hecho: a los 380 000 años el universo se vuelve transparente', cls: 'text-emerald-300', color: 0xff9d85 }
];
let bbFx = null;      // Objetos visuales del Big Bang
let bbScale = 0;      // Expansión actual (interpolada)

// Elementos que se forjan en el prólogo (el hidrógeno ya existe desde el Big Bang)
const FORGE_ELEMENTS = [
    { sym: 'C', color: 0xfbbf24, css: '#fbbf24', msg: '+C · carbono: forjado en estrellas gigantes' },
    { sym: 'O', color: 0x38bdf8, css: '#38bdf8', msg: '+O · oxígeno: forjado en estrellas masivas' },
    { sym: 'N', color: 0x34d399, css: '#34d399', msg: '+N · nitrógeno: forjado en estrellas (ciclo CNO)' },
    { sym: 'Ca', color: 0xe879f9, css: '#e879f9', msg: '+Ca · calcio: forjado en estrellas masivas' },
    { sym: 'Fe', color: 0xf87171, css: '#f87171', msg: '+Fe · hierro: dispersado por supernovas' }
];

// Vértices y aristas de un teseracto 4D
const TESSERACT_VERTICES = [];
for (let i = 0; i < 16; i++) {
    TESSERACT_VERTICES.push([
        (i & 1) ? 1 : -1,
        (i & 2) ? 1 : -1,
        (i & 4) ? 1 : -1,
        (i & 8) ? 1 : -1
    ]);
}
const TESSERACT_EDGES = [];
for (let i = 0; i < 16; i++) {
    for (let j = i + 1; j < 16; j++) {
        const diff = i ^ j;
        if (diff === 1 || diff === 2 || diff === 4 || diff === 8) {
            TESSERACT_EDGES.push({ a: i, b: j, isW: diff === 8 });
        }
    }
}
