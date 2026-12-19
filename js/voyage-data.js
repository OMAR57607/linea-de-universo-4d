// Línea de Universo 4D · js/voyage-data.js
// Campaña «Del primer vuelo a las estrellas»: capítulos, narración, preguntas, obstáculos, mejoras, ideas y armas de cada época.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

/**
 * Etiquetas de cada capítulo. La campaña mezcla tres clases de contenido y siempre dice cuál es cuál:
 * hecho (historia y física comprobadas), hipótesis (la física lo permite, nadie lo ha hecho) y ficción (inventado para el relato).
 */
const VOYAGE_TAGS = {
    hecho:     { n: 'HECHO',     c: '#6ee7b7' },
    hipotesis: { n: 'HIPÓTESIS', c: '#c9a6ff' },
    ficcion:   { n: 'FICCIÓN',   c: '#ff9d85' }
};

/**
 * Obstáculos. En la campaña son una METÁFORA: lo que cada época tuvo que vencer, dibujado como algo que se puede esquivar o deshacer.
 * hp: aguante · vy: caída (unidades de campo por segundo; el campo mide 100 de ancho) · r: radio · hit: daño al chocar · e: energía que deja
 * La energía por obstáculo es baja porque los capítulos son largos: lo que se recoge en uno ronda lo que cuesta una mejora o una idea.
 * move: drift (cae recto) · zig (cae en zigzag) · dive (se lanza hacia donde estabas) · hold (se queda arriba y dispara) · heavy (lento, dispara en abanico)
 */
const VOYAGE_FOES = {
    drift: { hp: 18,  vy: 15, r: 3.2, hit: 14, e: 1,  move: 'drift' },
    zig:   { hp: 28,  vy: 13, r: 3.4, hit: 14, e: 2,  move: 'zig' },
    dive:  { hp: 12,  vy: 38, r: 2.6, hit: 12, e: 1,  move: 'dive' },
    hold:  { hp: 46,  vy: 16, r: 3.8, hit: 16, e: 3,  move: 'hold',  fire: 2.4, shots: 1 },
    heavy: { hp: 130, vy: 7,  r: 6,   hit: 26, e: 6,  move: 'heavy', fire: 3.2, shots: 3 }
};

/**
 * Mejoras de la nave: se compran entre capítulos con la energía recogida. cost: precio de cada grado.
 * La energía está medida para que acertar la pregunta de cada capítulo (+40) pese: sin aciertos no alcanza para todas las mejoras.
 * Además de estas piezas, cada época ofrece una idea (VOYAGE_IDEAS, más abajo) y un complemento de arma (VOYAGE_WEAPONS): se pagan con la misma energía.
 */
const VOYAGE_UPGRADES = [
    { id: 'rate',  n: 'Cadencia', cost: [50, 90, 140],  tip: 'Dispara más seguido.' },
    { id: 'guns',  n: 'Cañones',  cost: [80, 150],      tip: 'Un disparo más en cada ráfaga.' },
    { id: 'wing',  n: 'Escolta',  cost: [90, 160],      tip: 'Una nave de apoyo que dispara sola.' },
    { id: 'hull',  n: 'Casco',    cost: [60, 100, 150], tip: '+25 de casco.' }
];

/**
 * Ideas de cada época: una por capítulo, en el mismo orden. Son las mejoras «conceptuales» de la campaña: quién tuvo la idea, qué dice y qué hace en el juego.
 * who: a quién se debe y cuándo · tag: clave de VOYAGE_TAGS · text: la idea, con sus datos comprobados · fx: su efecto en el juego (siempre una metáfora)
 * cost: energía que cuesta adoptarla (la primera es gratis, para enseñar cómo funciona). Una idea adoptada acompaña en todos los capítulos.
 * El efecto de cada id está en js/voyage.js (busca «I.<id>»).
 */
const VOYAGE_IDEAS = [
    { id: 'ejes', n: 'Control en tres ejes', who: 'Wilbur y Orville Wright · 1899–1903', tag: 'hecho', cost: 0,
      text: 'Otros ya habían planeado: Otto Lilienthal hizo unos dos mil vuelos en planeador. Los Wright vieron que lo que faltaba era gobernar la máquina. Torcieron las puntas de las alas para inclinarla, como hacen las aves, y lo probaron en un túnel de viento construido por ellos.',
      fx: 'el viento te empuja la mitad y la nave responde más rápido.' },
    { id: 'choque', n: 'La onda de choque', who: 'Ernst Mach · 1887', tag: 'hecho', cost: 60,
      text: 'Ernst Mach fotografió en 1887 una bala más rápida que el sonido y la onda en forma de cono que arrastraba. Por él, la velocidad de un avión dividida entre la del sonido se llama número de Mach. Conocer esa onda permitió diseñar aviones capaces de cruzarla.',
      fx: 'cada impacto suelta una pequeña onda que daña lo que esté pegado, y las ondas de choque te dañan la mitad.' },
    { id: 'etapas', n: 'La ecuación del cohete', who: 'Konstantín Tsiolkovski · 1903', tag: 'hecho', cost: 80,
      text: 'El mismo año del primer vuelo, un maestro de escuela ruso publicó la ecuación que dice cuánta velocidad gana un cohete según el combustible que expulsa. De ella sale una idea que usan todos los cohetes: soltar las etapas vacías para no cargar peso muerto.',
      fx: 'una vez por capítulo, si el casco se agota, sueltas una etapa y sigues con el 40 %.' },
    { id: 'prioridad', n: 'Software que prioriza', who: 'Margaret Hamilton y su equipo del MIT · 1969', tag: 'hecho', cost: 100,
      text: 'Minutos antes de alunizar, el ordenador del Apolo 11 se saturó y dio las alarmas 1202 y 1201. El software de a bordo, cuyo equipo dirigía Margaret Hamilton, estaba hecho para soltar las tareas menos urgentes y seguir con las vitales. Por eso pudieron seguir bajando.',
      fx: 'tras cada golpe la nave atiende primero a lo vital: el respiro sin daño dura casi el doble.' },
    { id: 'asistencia', n: 'Asistencia gravitatoria', who: 'Michael Minovitch (1961) y Gary Flandro (1965)', tag: 'hecho', cost: 120,
      text: 'Una nave que pasa cerca de un planeta le roba una pizca de su movimiento y sale más rápida sin gastar combustible. Minovitch lo calculó en 1961. En 1965 Flandro vio que a finales de los setenta los planetas gigantes quedarían alineados, algo que ocurre cada 175 años: de ahí nacieron las Voyager.',
      fx: 'cada obstáculo deshecho deja 1 de energía más y los pozos de gravedad tiran de ti la mitad.' },
    { id: 'luz', n: 'La luz empuja', who: 'Maxwell (1873), Lébedev (1900) y Forward (1984)', tag: 'hipotesis', cost: 140,
      text: 'HECHO: James Clerk Maxwell dedujo en 1873 que la luz empuja lo que ilumina, y Piotr Lébedev lo midió hacia 1900. HIPÓTESIS: en 1984 Robert Forward propuso empujar velas enormes con láseres para llegar a otras estrellas. Nadie lo ha construido.',
      fx: 'tus disparos son de luz y atraviesan el primer obstáculo que tocan.' },
    { id: 'giro', n: 'Un mundo que gira', who: 'John Bernal (1929) y Gerard O’Neill (1974)', tag: 'hipotesis', cost: 160,
      text: 'En una nave que gira, el suelo empuja a quien va dentro y eso se siente como peso. John Bernal imaginó en 1929 una esfera habitada, y Gerard O’Neill calculó en 1974 cilindros giratorios para miles de personas, con campos y luz solar. Nadie ha construido ninguno.',
      fx: 'la nave es un pequeño mundo que se cuida solo: el casco se repara poco a poco.' },
    { id: 'tiempo', n: 'El tiempo es relativo', who: 'Albert Einstein · 1905', tag: 'hecho', cost: 180,
      text: 'Einstein dedujo en 1905 que un reloj en movimiento marcha más despacio visto desde fuera. Se comprobó en 1971 con relojes atómicos a bordo de aviones, y los satélites de navegación lo corrigen cada día para no equivocarse de posición.',
      fx: 'los disparos enemigos te llegan un 22 % más lentos.' }
];

/**
 * Complementos de armas: uno por capítulo, en el mismo orden; se desbloquea al llegar a su capítulo.
 * Son armas «conceptuales»: cada una nace de un concepto real de física o de técnica, y su efecto en el juego es siempre una METÁFORA de él.
 * Se compran una vez con energía y la nave lleva UNA equipada (se cambia gratis en la ficha). Disparan solas, aparte de los cañones.
 * n: nombre (corto, cabe en el campo) · tag: clave de VOYAGE_TAGS (si el concepto es hecho, hipótesis o ficción) · cost: energía
 * text: el concepto, con sus datos comprobados · fx: lo que hace en el juego · El efecto de cada id está en js/voyage.js (busca «ARM.<id>»).
 */
const VOYAGE_WEAPONS = [
    { id: 'helice', n: 'Hélices', tag: 'hecho', cost: 40,
      text: 'Los hermanos Wright no encontraron datos sobre hélices de barco que sirvieran para el aire, así que trataron la hélice como un ala que gira. Las suyas, talladas en madera en 1903, aprovechaban según sus cálculos unos dos tercios de la fuerza del motor: mucho más que las de su tiempo.',
      fx: 'dos disparos laterales, en diagonal, abren el abanico de tiro.' },
    { id: 'sonico', n: 'Estampido sónico', tag: 'hecho', cost: 70,
      text: 'Un avión más rápido que el sonido arrastra una onda de presión en forma de cono. Al pasar por encima de alguien suena como un trueno: es el estampido sónico. En 1947 el X-1 de Chuck Yeager fue el primer avión que superó la velocidad del sonido en vuelo nivelado y controlado.',
      fx: 'cada pocos segundos sale un cono de presión hacia delante que daña todo lo que alcanza.' },
    { id: 'orbita', n: 'Satélite en órbita', tag: 'hecho', cost: 90,
      text: 'Isaac Newton imaginó en 1687 un cañón en lo alto de una montaña: si la bala fuera lo bastante rápida, caería sin llegar nunca al suelo, dando la vuelta a la Tierra. Eso es una órbita. El Sputnik la hizo realidad en 1957, y Gagarin dio la primera vuelta con tripulación en 1961, a unos 27 000 km/h.',
      fx: 'un pequeño satélite gira alrededor de tu nave: deshace lo que toca y frena los disparos enemigos.' },
    { id: 'laser', n: 'Rayo láser', tag: 'hecho', cost: 110,
      text: 'Theodore Maiman encendió el primer láser en 1960: luz de un solo color con todas sus ondas a la par. El Apolo 11 dejó en la Luna un espejo especial y desde la Tierra se le apunta con láseres: así se mide la distancia a la Luna con un error de pocos centímetros o menos.',
      fx: 'cada pocos segundos un rayo recto daña todo lo que haya en tu columna.' },
    { id: 'rumbo', n: 'Corrección de rumbo', tag: 'hecho', cost: 130,
      text: 'Las Voyager, lanzadas en 1977, no van en línea recta sin más: desde la Tierra se calculan pequeños encendidos de motor para corregir su trayectoria, llamados maniobras de corrección. Con unos pocos metros por segundo de cambio se acierta en un planeta a cientos de millones de kilómetros.',
      fx: 'disparos que corrigen su rumbo solos y buscan el obstáculo más cercano.' },
    { id: 'antimateria', n: 'Carga de antimateria', tag: 'hipotesis', cost: 150,
      text: 'HECHO: cuando la materia se encuentra con su antimateria, ambas se aniquilan y toda su masa se vuelve energía (Dirac la predijo en 1928, Anderson la descubrió en 1932). HIPÓTESIS: usarla como combustible o arma. Hoy solo se fabrican cantidades diminutas.',
      fx: 'una carga lenta que, al tocar algo, se aniquila y daña todo lo que está alrededor.' },
    { id: 'escudo', n: 'Escudo magnético', tag: 'hipotesis', cost: 170,
      text: 'HECHO: el campo magnético de la Tierra desvía buena parte de las partículas con carga que llegan del Sol; las auroras son lo que se cuela por los polos, y en 1958 James Van Allen descubrió los cinturones donde quedan atrapadas. HIPÓTESIS: rodear una nave con su propio campo magnético para proteger a la tripulación. Se ha estudiado, pero nadie lo ha llevado al espacio.',
      fx: 'el escudo acumula hasta tres cargas; cada una devuelve un disparo enemigo que se acerque.' },
    { id: 'agujero', n: 'Microagujero negro', tag: 'ficcion', cost: 190,
      text: 'HIPÓTESIS: Stephen Hawking calculó en 1974 que los agujeros negros pierden masa poco a poco y que uno diminuto se evaporaría. No se ha observado. FICCIÓN: llevar uno en una nave. Lo comprobado es que un agujero negro atrapa lo que se le acerca demasiado, incluida la luz.',
      fx: 'lanzas una mota oscura que atrae obstáculos y disparos y los deshace durante unos segundos.' }
];

/** Narración que abre y cierra la campaña. La voz es la de un cronista de un futuro inventado */
const VOYAGE_FRAME = {
    title: 'Del primer vuelo a las estrellas',
    intro: 'Registro recuperado. Quienes lo escribimos ya no tenemos tu forma, pero venimos de ti. Para entender en qué nos convertimos hay que volver al principio: a una playa con viento, a una máquina de madera y tela, y a doce segundos en el aire.',
    introNote: 'El narrador es FICCIÓN. Cada capítulo dice si cuenta un HECHO, una HIPÓTESIS o una FICCIÓN: aprender a distinguirlos es parte del juego.',
    outro: 'Fin del registro. Si lo estás leyendo, sigues en la primera página: la de la playa, el viento y los doce segundos. Todo lo demás todavía no ha ocurrido.',
    outroNote: 'De lo contado, cinco capítulos son historia, uno es posible y dos los inventamos. Los obstáculos convertidos en enemigos son una metáfora en todos ellos.'
};

/**
 * Capítulos, en orden.
 * year: rótulo de la época · tag: clave de VOYAGE_TAGS · ship: figura de tu nave · sky: colores del fondo (arriba, abajo) y tipo de fondo
 * story: narración · note: lo comprobado (o lo que no lo está) · foe y boss: nombres de la metáfora
 * dur: segundos hasta el obstáculo final · rate: obstáculos por segundo al empezar y al acabar · mix: reparto de tipos · bossHp: aguante del obstáculo final
 * beats: hitos que parten el capítulo en etapas. Al llegar a cada uno se lee un dato comprobado, se repara parte del casco y llega una formación
 * hazard: mecánica propia del capítulo (wind · shock · well · dust) · hud: dato que se muestra durante el vuelo
 * QS: preguntas del capítulo (una por partida). t: tema, para el informe del alumno
 */
const VOYAGE_CHAPTERS = [
    {
        year: '1903', tag: 'hecho', title: 'Doce segundos', ship: 'flyer', sky: ['#16233b', '#8a5f4a', 'clouds'], music: 'voyage1',
        story: 'Antes de nosotros hubo una especie que miraba a las aves con envidia. Una mañana fría, dos hermanos que fabricaban bicicletas soltaron su máquina contra el viento. Voló doce segundos. Fue poco, y fue suficiente.',
        note: 'HECHO · 17 de diciembre de 1903, Kitty Hawk: el Flyer de los hermanos Wright voló 12 segundos y 37 metros, menos que la envergadura de un avión de pasajeros grande. Ese mismo día llegaron a 59 segundos y 260 metros.',
        foe: 'ráfagas', boss: 'Viento cruzado', dur: 70, rate: [0.55, 1.0], mix: { drift: 5, zig: 2 }, bossHp: 320,
        beats: ['Echaron a suertes quién pilotaba primero. Ganó Wilbur, pero su intento del día 14 falló.', 'El motor lo construyó su mecánico, Charlie Taylor, en seis semanas: 12 caballos.'],
        hazard: 'wind', hazardMsg: 'El viento empuja tu avión de lado: corrige arrastrando el dedo hacia el otro lado.',
        hud: 'altura: 3 m · viento de frente: 43 km/h',
        QS: [
            { q: '¿Cuánto duró el primer vuelo con motor de los hermanos Wright, en 1903?', opts: ['12 segundos', '12 minutos', 'Una hora'], ok: 0, t: 'Historia del vuelo y del espacio',
              why: 'Duró 12 segundos y recorrió 37 metros. Lo importante no fue la distancia: era un vuelo con motor y controlado por el piloto.' },
            { q: '¿Qué mantiene en el aire a un avión?', opts: ['El motor lo empuja hacia arriba', 'La sustentación: el ala desvía aire hacia abajo y el aire empuja el ala hacia arriba', 'Que pesa menos que el aire'], ok: 1, t: 'Historia del vuelo y del espacio',
              why: 'El ala desvía aire hacia abajo y recibe una fuerza hacia arriba (tercera ley de Newton). El motor solo da la velocidad necesaria para que eso ocurra.' }
        ]
    },
    {
        year: '1947', tag: 'hecho', title: 'El muro invisible', ship: 'x1', sky: ['#0b1a33', '#3f6f9a', 'clouds'], music: 'voyage1',
        story: 'Aprendieron a volar más alto y más deprisa, hasta que el propio aire se les puso delante como una pared. Muchos creyeron que no se podía cruzar. Un piloto con dos costillas rotas lo hizo dentro de una bala naranja con alas, y el cielo sonó como un trueno.',
        note: 'HECHO · 14 de octubre de 1947: Chuck Yeager superó la velocidad del sonido (Mach 1.06) en el Bell X-1. El sonido viaja a unos 1 200 km/h al nivel del mar y más despacio en altura, donde el aire es más frío.',
        foe: 'turbulencias', boss: 'Muro del sonido', dur: 76, rate: [0.7, 1.2], mix: { drift: 4, zig: 3, dive: 2 }, bossHp: 420,
        beats: ['El X-1 no despegaba solo: lo soltaba en el aire un bombardero B-29.', 'Su fuselaje copiaba una bala de calibre .50, que ya volaba más rápido que el sonido.'],
        hazard: 'shock', hazardMsg: 'Onda de choque: no se puede deshacer a tiros. Busca el hueco y pasa por él.',
        hud: 'Mach 1.06 · 13 000 m',
        QS: [
            { q: '¿Qué es Mach 1?', opts: ['La velocidad de la luz', 'La velocidad del sonido en el aire que rodea al avión', 'La velocidad necesaria para entrar en órbita'], ok: 1, t: 'Historia del vuelo y del espacio',
              why: 'Mach 1 es la velocidad del sonido en ese aire: unos 1 200 km/h al nivel del mar y menos en altura, porque el aire frío transmite el sonido más despacio.' },
            { q: '¿Por qué se oye un estampido cuando un avión supera la velocidad del sonido?', opts: ['Porque el motor explota', 'Porque sus ondas de sonido se amontonan en una onda de choque', 'Porque rompe una pared sólida'], ok: 1, t: 'Historia del vuelo y del espacio',
              why: 'El avión alcanza a sus propias ondas de sonido, que se apilan en una onda de choque. No hay ninguna pared: «barrera del sonido» es una metáfora.' }
        ]
    },
    {
        year: '1957–1961', tag: 'hecho', title: 'Caer sin tocar el suelo', ship: 'capsule', sky: ['#05060c', '#1b3a6b', 'limb'], music: 'voyage2',
        story: 'Luego entendieron el truco más extraño: para quedarse arriba no hay que subir, hay que caer tan deprisa de lado que el suelo se curve y se aparte. Primero lo hizo una esfera de metal que pitaba. Después un hombre, que dio una vuelta entera al mundo y vio que era azul.',
        note: 'HECHO · Sputnik 1 (4 de octubre de 1957) fue el primer satélite. El 12 de abril de 1961 Yuri Gagarin dio una vuelta a la Tierra en 108 minutos. Estar en órbita es caer sin parar: hacen falta unos 7.8 km/s para no llegar nunca al suelo.',
        foe: 'restos', boss: 'Pozo de gravedad', dur: 80, rate: [0.7, 1.25], mix: { drift: 3, zig: 3, hold: 2 }, bossHp: 520,
        beats: ['Sputnik 1 pesaba 83.6 kg y daba una vuelta a la Tierra cada 96 minutos.', 'Gagarin no aterrizó en su cápsula: saltó a 7 km de altura y bajó en paracaídas.'],
        hazard: 'well', hazardMsg: 'Pozo de gravedad: curva tus disparos y tira de tu nave. Apunta teniendo en cuenta la curva.',
        hud: '7.8 km/s · una vuelta: 108 min',
        QS: [
            { q: 'Un satélite en órbita no cae al suelo porque…', opts: ['Allí arriba no hay gravedad', 'Cae todo el tiempo, pero avanza tan rápido de lado que el suelo se curva bajo él', 'Sus motores lo sostienen siempre encendidos'], ok: 1, t: 'Gravedad y órbitas',
              why: 'A la altura de la Estación Espacial la gravedad es casi un 90 % de la del suelo. Los astronautas flotan porque caen junto con su nave, no porque falte gravedad.' },
            { q: '¿Qué velocidad hace falta, aproximadamente, para mantenerse en órbita baja?', opts: ['7.8 km por hora', '7.8 km por segundo', '7.8 km por minuto'], ok: 1, t: 'Gravedad y órbitas',
              why: 'Unos 7.8 km/s, es decir, 28 000 km/h. Por eso Gagarin dio la vuelta al mundo en 108 minutos.' }
        ]
    },
    {
        year: '1969', tag: 'hecho', title: 'Otra orilla', ship: 'lander', sky: ['#020308', '#0b1020', 'moon'], music: 'voyage2',
        story: 'Ocho años después pisaron otro mundo. Fueron doce en total, estuvieron poco tiempo y se llevaron piedras. Desde allí fotografiaron su planeta entero, pequeño, sobre un horizonte gris. Muchos de nosotros creemos que la historia que cuento empezó de verdad con esa imagen.',
        note: 'HECHO · 20 de julio de 1969: el Apolo 11 alunizó a 384 400 km de la Tierra. Entre 1969 y 1972 doce personas caminaron sobre la Luna; la última vez fue en diciembre de 1972, con el Apolo 17.',
        foe: 'micrometeoritos', boss: 'Tormenta solar', dur: 84, rate: [0.8, 1.4], mix: { drift: 2, dive: 5, hold: 2 }, bossHp: 620,
        beats: ['El cohete Saturno V medía 110 metros: más que un edificio de 30 pisos.', 'Al alunizar les quedaba combustible para menos de un minuto.'],
        hazard: null, hazardMsg: 'Los micrometeoritos son pequeños y muy rápidos: no te quedes quieto.',
        hud: '384 400 km · 3 días de viaje',
        QS: [
            { q: '¿A qué distancia media está la Luna?', opts: ['Unos 384 000 km', 'Unos 38 000 km', 'Unos 150 millones de km'], ok: 0, t: 'Historia del vuelo y del espacio',
              why: 'A 384 400 km de media: la luz tarda 1.3 segundos en llegar. Los 150 millones de km son la distancia al Sol.' },
            { q: '¿Cuántas personas han caminado sobre la Luna?', opts: ['Dos', 'Doce', 'Más de cien'], ok: 1, t: 'Historia del vuelo y del espacio',
              why: 'Doce, en seis misiones Apolo entre 1969 y 1972.' }
        ]
    },
    {
        year: '1977', tag: 'hecho', title: 'Mensajes en una botella', ship: 'probe', sky: ['#020308', '#080a14', 'stars'], music: 'voyage2',
        story: 'No podían ir más lejos en persona, así que mandaron máquinas. Una de ellas lleva un disco de oro con saludos, música y el sonido de un beso. Sigue viajando. Es lo más lejano que hicieron con sus manos y, tras casi cincuenta años, apenas ha recorrido un día de luz.',
        note: 'HECHO · Voyager 1 salió en 1977 y en 2012 cruzó al espacio interestelar. Viaja a unos 17 km/s: a ese ritmo tardaría unos 75 000 años en recorrer la distancia a la estrella más cercana.',
        foe: 'radiación', boss: 'Cinturón de Júpiter', dur: 88, rate: [0.8, 1.45], mix: { drift: 2, zig: 3, hold: 3, heavy: 1 }, bossHp: 900,
        beats: ['Voyager 1 pasó junto a Júpiter en 1979 y junto a Saturno en 1980.', 'En 1990 se giró y fotografió la Tierra desde 6 000 millones de km: un punto azul pálido.'],
        hazard: null, hazardMsg: 'Licencia del juego: el cinturón de asteroides real está casi vacío. Las sondas lo cruzan sin esquivar nada.',
        hud: '17 km/s · 1 día luz en 49 años',
        QS: [
            { q: 'Voyager 1 viaja a unos 17 km/s. ¿Cuánto tardaría en recorrer la distancia a la estrella más cercana?', opts: ['Unos 75 años', 'Unos 750 años', 'Unos 75 000 años'], ok: 2, t: 'Viajes espaciales',
              why: 'La estrella más cercana está a 4.24 años luz y la sonda va casi 18 000 veces más despacio que la luz: unos 75 000 años.' },
            { q: 'En las películas, el cinturón de asteroides está lleno de rocas. ¿Y en la realidad?', opts: ['Está casi vacío: las sondas lo cruzan sin esquivar nada', 'Es imposible cruzarlo', 'Es un anillo sólido'], ok: 0, t: 'Hecho o hipótesis',
              why: 'Entre un asteroide y el siguiente suele haber cientos de miles de kilómetros o más. Los obstáculos de este capítulo son una licencia del juego.' }
        ]
    },
    {
        year: 'Siglo XXII', tag: 'hipotesis', title: 'Empujados por la luz', ship: 'sail', sky: ['#020308', '#0d0a1f', 'streaks'], music: 'voyage3',
        story: 'Aquí termina lo que consta y empieza lo que solo es posible. Las estrellas quedaban a milenios de sus motores, así que dejaron de llevar combustible: desplegaron velas finísimas y las empujaron con luz. A un quinto de la velocidad de la luz, un grano de polvo golpea como una bomba.',
        note: 'HIPÓTESIS · Las velas de luz son física real y ya se han probado en el espacio (IKAROS, 2010). Llegar a otra estrella con ellas sigue siendo un proyecto: a 0.2c, Próxima Centauri (4.24 años luz) quedaría a unos 21 años de viaje.',
        foe: 'polvo interestelar', boss: 'Nube de polvo', dur: 88, rate: [0.7, 1.3], mix: { drift: 2, zig: 2, hold: 2, heavy: 1 }, bossHp: 1050,
        beats: ['Dato real: IKAROS (Japón, 2010) desplegó una vela de 14 metros de lado y navegó con luz solar.', 'Dato real: LightSail 2 (2019) subió su órbita empujada solo por la luz del Sol.'],
        hazard: 'dust', hazardMsg: 'Polvo relativista: una marca avisa de por dónde va a pasar. Apártate de esa columna.',
        hud: '0.2c · reloj de a bordo ×0.98',
        QS: [
            { q: '¿Qué empuja a una vela de luz?', opts: ['El viento del espacio', 'La luz: los fotones no tienen masa, pero sí momento, y al rebotar empujan', 'Un motor de combustible oculto'], ok: 1, t: 'Viajes espaciales',
              why: 'La luz ejerce una presión diminuta pero constante. La sonda japonesa IKAROS lo demostró en 2010.' },
            { q: 'Una nave a 0.2c rumbo a Próxima Centauri. Hoy eso es…', opts: ['Un hecho: ya se ha enviado', 'Una hipótesis: la física lo permite, pero nadie lo ha construido', 'Imposible según la relatividad'], ok: 1, t: 'Hecho o hipótesis',
              why: 'La relatividad solo prohíbe alcanzar la velocidad de la luz, no acercarse. Lo que falta es la ingeniería: nadie ha construido algo así.' }
        ]
    },
    {
        year: 'Año 12 000', tag: 'ficcion', title: 'Los que nacieron en el camino', ship: 'ark', sky: ['#020308', '#14091a', 'stars'], music: 'voyage3',
        story: 'Las naves grandes tardaban tanto que nadie que partía llegaba. Generaciones enteras nacieron y murieron entre dos estrellas. Sin peso, sus huesos se afinaron; sin horizonte, sus ojos se hicieron a la penumbra. Cuando por fin vieron un sol nuevo, ya no sabían caminar bajo un cielo.',
        note: 'FICCIÓN con una base real · En microgravedad los astronautas pierden alrededor de un 1 % de masa ósea al mes. Que una población cambie de forma tras cientos de generaciones es especulación, no una predicción.',
        foe: 'averías', boss: 'El largo silencio', dur: 92, rate: [0.9, 1.5], mix: { drift: 2, zig: 3, dive: 3, hold: 3, heavy: 1 }, bossHp: 1250,
        beats: ['Dato real: el récord de días seguidos en el espacio es 437 (Valeri Poliakov, 1994–1995).', 'Dato real: nadie ha nacido todavía fuera de la Tierra.'],
        hazard: 'well', hazardMsg: 'Estrellas errantes en el camino: sus pozos de gravedad curvan tus disparos.',
        hud: '0.1c · generación 140 a bordo',
        QS: [
            { q: '¿Qué les pasa de verdad a los huesos de los astronautas en microgravedad?', opts: ['Se hacen más fuertes', 'Pierden masa: alrededor de un 1 % al mes', 'No cambian'], ok: 1, t: 'Viajes espaciales',
              why: 'Sin peso que soportar, el hueso se reabsorbe. Por eso en la Estación Espacial se hace unas dos horas de ejercicio al día.' },
            { q: 'El capítulo cuenta que los viajeros cambiaron de forma tras cientos de generaciones. Eso es…', opts: ['Un hecho medido', 'Una ficción construida sobre un hecho (la pérdida de hueso)', 'Una ley de la biología'], ok: 1, t: 'Hecho o hipótesis',
              why: 'Lo medido es la pérdida de hueso en una persona durante unos meses. Lo demás es un relato: la buena ciencia ficción parte de un hecho y avisa de dónde empieza a inventar.' }
        ]
    },
    {
        year: 'Año 1 000 000', tag: 'ficcion', title: 'Mil formas de ser humano', ship: 'seed', sky: ['#020308', '#1a0b14', 'streaks'], music: 'voyage3',
        story: 'Un millón de años después hay tantas humanidades como mundos. Unas son altas y lentas, hechas para lunas de poca gravedad; otras, anchas y fuertes; otras viven en naves y nunca han tocado un suelo. No nos parecemos. Todas contamos la misma historia de una playa con viento.',
        note: 'FICCIÓN · Lo único comprobado aquí es el tiempo: a 0.99c el reloj de a bordo corre 7 veces más lento que el de casa. Quien viaja así 10 años vuelve a un mundo donde han pasado 71.',
        foe: 'olvido', boss: 'El olvido', dur: 96, rate: [1.0, 1.7], mix: { drift: 2, zig: 3, dive: 3, hold: 3, heavy: 2 }, bossHp: 1500,
        beats: ['Dato real: nuestra especie tiene unos 300 000 años. Un millón es más del triple.', 'Dato real: la luz tarda unos 100 000 años en cruzar la Vía Láctea.'],
        hazard: 'dust', hazardMsg: 'A 0.99c todo lo que viene de frente llega casi sin aviso. Vigila las marcas.',
        hud: '0.99c · reloj de a bordo ×0.14',
        QS: [
            { q: 'A 0.99c el reloj de la nave corre unas 7 veces más lento. Tras 10 años a bordo, ¿cuánto ha pasado en casa?', opts: ['10 años', 'Unos 71 años', 'Unos 7 años'], ok: 1, t: 'Dilatación por velocidad',
              why: 'El factor es 1/√(1 − 0.99²) ≈ 7.1. Diez años de viaje son unos 71 años en casa: es la paradoja de los gemelos.' },
            { q: 'De todo lo contado en la campaña, ¿qué parte es historia comprobada?', opts: ['Los capítulos de 1903 a 1977', 'Las humanidades del año 1 000 000', 'Todo por igual'], ok: 0, t: 'Hecho o hipótesis',
              why: 'Del primer vuelo a las sondas es historia. Las velas de luz son una hipótesis y los dos últimos capítulos son ficción con algún hecho de base.' }
        ]
    }
];

/** Todas las preguntas de la campaña en una sola lista (para el informe del alumno) */
const VOYAGE_QS = VOYAGE_CHAPTERS.reduce((all, ch) => all.concat(ch.QS), []);
