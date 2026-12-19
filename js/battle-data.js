// Línea de Universo 4D · js/battle-data.js
// Datos de la batalla: bancos de preguntas, figuras, enemigos, fenómenos, dificultades y los cuatro niveles.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

/**
 * MODO BATALLA (modo principal): defensa en un carril sobre el mismo motor de minijuegos.
 * Hechos convertidos en reglas: la fusión da energía hasta el hierro y, visto desde lejos,
 * el tiempo corre más lento cerca del agujero negro: dτ/dt = √(1 − r_s/r).
 * Metáfora: el desorden (entropía) no es un ejército; aquí se dibuja como enemigos para poder jugarlo.
 */
const BATTLE_QS = [
    { q: 'En el juego, el agujero negro errante a veces traga una unidad y a veces la cambia de bando. ¿Qué parte ocurre en la realidad?', opts: ['Las dos', 'Solo que la trague: lo que cruza el horizonte no vuelve a salir', 'Solo el cambio de bando'], ok: 1, t: 'Agujeros negros', hz: 'rogue',
      why: 'Lo que cruza el horizonte de sucesos no puede salir, y antes de caer la materia se calienta y brilla. Que algo «cambie de bando» es una licencia del juego: un agujero negro no convierte la materia en su contrario.' },
    { q: 'Un agujero negro errante pasa junto a tu estrella. Visto desde lejos, ¿qué le ocurre a su producción de energía?', opts: ['Se ve más lenta, porque su reloj corre más despacio', 'Se acelera por la gravedad extra', 'No cambia en nada'], ok: 0, t: 'Dilatación gravitacional', hz: 'rogue',
      why: 'Junto a una gran masa todo ocurre más despacio visto desde lejos: √(1 − r_s/r). Existen agujeros negros que vagan solos; en 2022 se midió la masa de uno por cómo desvió la luz de una estrella de fondo.' },
    { q: '¿Por qué todo se mueve más lento cerca del agujero negro?', opts: ['Porque las unidades se cansan', 'Porque junto a una gran masa el tiempo corre más lento', 'Porque ahí el espacio está más frío'], ok: 1, t: 'Dilatación gravitacional',
      why: 'Visto desde lejos, junto a una gran masa todo ocurre más despacio. Es un efecto real: los satélites GPS lo corrigen todos los días.' },
    { q: '¿De dónde sale la energía de una estrella?', opts: ['De quemar gas, como una fogata', 'Del agujero negro más cercano', 'De fusionar núcleos ligeros en otros más pesados'], ok: 2, t: 'Fusión nuclear',
      why: 'En el centro de la estrella los núcleos ligeros se fusionan y liberan energía. No es fuego: no necesita oxígeno.' },
    { q: '¿Qué pasa cuando el núcleo de una estrella grande llega al hierro?', opts: ['Fusionar hierro ya no da energía: colapsa y estalla', 'Brilla más que nunca durante millones de años', 'Se convierte en un planeta'], ok: 0, t: 'Fusión nuclear',
      why: 'Hasta el hierro, fusionar libera energía. Fusionar hierro la consume: la estrella deja de sostenerse y estalla como supernova.' },
    { q: 'Para fabricar carbono, una estrella junta…', opts: ['Dos hidrógenos', 'Tres helios', 'Un oxígeno y un hierro'], ok: 1, t: 'Fusión nuclear',
      why: 'Tres núcleos de helio se unen casi a la vez. El paso intermedio, el berilio, se deshace en un instante.' },
    { q: '¿Se puede eliminar el desorden (entropía) para siempre?', opts: ['Sí, con suficiente energía', 'Sí, enfriándolo todo', 'No: solo se mantiene el orden en un lugar gastando energía'], ok: 2, t: 'Entropía',
      why: 'El desorden total nunca baja. Una estrella, una célula o tú mantienen su orden gastando energía y soltando calor.' },
    { q: 'El hidrógeno del universo se formó…', opts: ['En los primeros minutos tras el Big Bang', 'Dentro de la Tierra', 'En las supernovas'], ok: 0, t: 'Origen de los elementos',
      why: 'El hidrógeno y casi todo el helio vienen del Big Bang. Los elementos más pesados se fabricaron después, en las estrellas.' },
    { q: 'Dos relojes iguales: uno lejos y otro junto a un agujero negro. ¿Cuál marca menos tiempo?', opts: ['El lejano', 'El cercano al agujero negro', 'Marcan lo mismo'], ok: 1, t: 'Dilatación gravitacional',
      why: 'El reloj cercano avanza más lento. Si después se comparan, el cercano habrá contado menos tiempo.' },
    { q: '¿Qué es un magnetar?', opts: ['Un planeta con muchos imanes', 'Una estrella de neutrones con un campo magnético extremo', 'Un agujero negro pequeño'], ok: 1, t: 'Vida y muerte de las estrellas', hz: 'magnetar',
      why: 'Es lo que dejan algunas estrellas grandes al morir: una estrella de neutrones de unos 20 km con el campo magnético más intenso que se conoce.' },
    { q: 'En 2004 la llamarada de un magnetar alteró la alta atmósfera de la Tierra. ¿Desde dónde?', opts: ['Desde dentro del Sistema Solar', 'Desde decenas de miles de años luz, dentro de nuestra galaxia', 'Desde otra galaxia'], ok: 1, t: 'Vida y muerte de las estrellas', hz: 'magnetar',
      why: 'El magnetar SGR 1806−20 está al otro lado de la Vía Láctea y aun así su llamarada del 27 de diciembre de 2004 perturbó la ionosfera terrestre.' },
    { q: '¿Qué pasa cuando una partícula de materia se encuentra con su antipartícula?', opts: ['Rebotan sin cambiar', 'Las dos desaparecen y su masa se convierte en energía', 'Se funden en una partícula más pesada'], ok: 1, t: 'Materia y antimateria', hz: 'anti',
      why: 'Se aniquilan: toda la masa de las dos pasa a ser energía, como describe E = mc². Un electrón y un positrón, por ejemplo, dejan dos rayos gamma.' },
    { q: 'El universo empezó con casi tanta antimateria como materia. ¿Por qué hoy casi todo es materia?', opts: ['Porque la antimateria cayó en los agujeros negros', 'Nadie lo sabe todavía: es una de las grandes preguntas abiertas de la física', 'Porque la antimateria pesa más y se hundió'], ok: 1, t: 'Materia y antimateria', hz: 'anti',
      why: 'Las dos se aniquilaron casi por completo. Sobró aproximadamente una partícula de materia por cada mil millones de pares, y de ese resto está hecho todo lo que vemos. Por qué sobró, aún no se sabe.' },
    { q: '¿Dónde se usa antimateria todos los días?', opts: ['En las pilas de los teléfonos', 'En los hospitales: la tomografía PET usa positrones', 'En los motores de los aviones'], ok: 1, t: 'Materia y antimateria', hz: 'anti',
      why: 'En una PET se inyecta una sustancia que emite positrones. Cada positrón se aniquila con un electrón del cuerpo y salen dos rayos gamma que el aparato detecta.' },
    { q: 'Una llamarada solar libera energía que estaba acumulada en…', opts: ['El campo magnético del Sol', 'Un núcleo de hierro', 'Los planetas cercanos'], ok: 0, t: 'Vida y muerte de las estrellas', ev: 'special',
      why: 'Las llamaradas ocurren cuando las líneas del campo magnético de la superficie se reconectan de golpe. El Sol no tiene núcleo de hierro: fusiona hidrógeno.' },
    { q: '¿Qué queda después de una supernova?', opts: ['Nada en absoluto', 'Una estrella de neutrones o un agujero negro, y una nube de elementos nuevos', 'Una estrella idéntica, pero más joven'], ok: 1, t: 'Vida y muerte de las estrellas',
      why: 'El núcleo colapsa en una estrella de neutrones o, si es muy masivo, en un agujero negro. Las capas externas salen despedidas y siembran el espacio de elementos pesados.' },
    { q: '¿De qué está hecha sobre todo una estrella joven?', opts: ['De hierro', 'De hidrógeno', 'De carbono'], ok: 1, t: 'Origen de los elementos',
      why: 'Cerca de tres cuartas partes de su masa es hidrógeno, y casi todo el resto, helio.' },
    { q: 'Los átomos de oxígeno que respiras se fabricaron…', opts: ['En estrellas, antes de que existiera el Sol', 'En el Big Bang', 'En los océanos de la Tierra'], ok: 0, t: 'Origen de los elementos',
      why: 'Los núcleos de oxígeno se forman en estrellas masivas al fusionar helio y carbono. Las plantas liberan oxígeno, pero no fabrican sus átomos.' }
];
const BATTLE_QS2 = [
    { q: '¿Qué fue la «Tierra bola de nieve»?', opts: ['Un cometa de hielo que chocó con la Tierra', 'Una época en que el hielo cubrió casi todo el planeta', 'El invierno que acabó con los dinosaurios'], ok: 1, t: 'Historia de la Tierra', hz: 'ice',
      why: 'Hace entre 720 y 635 millones de años hubo glaciaciones que cubrieron de hielo casi toda la Tierra. La vida, entonces microscópica, sobrevivió; los primeros animales aparecen en el registro fósil poco después.' },
    { q: '¿Qué apareció primero en la Tierra?', opts: ['Las bacterias', 'Las células con núcleo', 'Los trilobites'], ok: 0, t: 'Historia de la vida',
      why: 'Las bacterias llevan aquí al menos 3 500 millones de años. Las células con núcleo tardaron unos 1 500 millones de años más.' },
    { q: '¿Convivieron los humanos con los dinosaurios?', opts: ['Sí, durante miles de años', 'No: nos separan unos 66 millones de años', 'Solo con los más pequeños'], ok: 1, t: 'Historia de la vida',
      why: 'Los dinosaurios (salvo las aves) se extinguieron hace 66 millones de años. Nuestra especie tiene unos 300 000 años.' },
    { q: '¿Qué acabó con casi todos los dinosaurios?', opts: ['Una glaciación lenta', 'Los cazaron los mamíferos', 'El impacto de un asteroide'], ok: 2, t: 'Extinciones',
      why: 'Un asteroide cayó hace 66 millones de años en lo que hoy es Yucatán (cráter de Chicxulub). Las aves son los dinosaurios que sobrevivieron.' },
    { q: 'Los trilobites vivieron…', opts: ['En el mar, mucho antes que los dinosaurios', 'En la selva, junto a los dinosaurios', 'En el hielo, hace 10 000 años'], ok: 0, t: 'Historia de la vida',
      why: 'Fueron animales marinos que aparecieron hace unos 520 millones de años y se extinguieron antes de que existieran los dinosaurios.' },
    { q: '¿Cómo salió la Tierra de la «bola de nieve»?', opts: ['El Sol se calentó de pronto', 'Los volcanes acumularon CO₂ en el aire hasta calentar el planeta', 'Un asteroide derritió el hielo'], ok: 1, t: 'Historia de la Tierra', hz: 'ice',
      why: 'Es la explicación más aceptada: con el planeta helado casi nada retiraba el CO₂ de los volcanes; se acumuló durante millones de años y su efecto invernadero derritió el hielo.' },
    { q: '¿Qué hace el campo magnético de la Tierra?', opts: ['Mantiene la Luna en órbita', 'Desvía buena parte del viento solar', 'Produce las mareas'], ok: 1, t: 'Historia de la Tierra', ev: 'special',
      why: 'Lo genera el hierro líquido en movimiento del núcleo externo y desvía las partículas cargadas que llegan del Sol. Las auroras son la parte que se cuela cerca de los polos.' },
    { q: 'La mayor extinción conocida, hace 252 millones de años, se asocia con…', opts: ['Erupciones volcánicas gigantescas en Siberia', 'La caza por humanos', 'El asteroide de Chicxulub'], ok: 0, t: 'Extinciones', ev: 'foesp',
      why: 'Al final del Pérmico desapareció la gran mayoría de las especies marinas. La causa principal aceptada son las erupciones de los Traps Siberianos, que alteraron el clima y los océanos.' },
    { q: '¿Quién llenó de oxígeno la atmósfera?', opts: ['Los volcanes', 'Las cianobacterias, con la fotosíntesis', 'Los dinosaurios'], ok: 1, t: 'Historia de la vida',
      why: 'Las cianobacterias liberan oxígeno al hacer fotosíntesis. Hace unos 2 400 millones de años empezó a acumularse en el aire: la Gran Oxidación.' },
    { q: 'Las aves actuales son…', opts: ['Descendientes de dinosaurios', 'Descendientes de los trilobites', 'Mamíferos con plumas'], ok: 0, t: 'Historia de la vida',
      why: 'Las aves descienden de dinosaurios terópodos: son el único grupo de dinosaurios que sobrevivió a la extinción de hace 66 millones de años.' },
    { q: 'Si toda la historia de la Tierra cupiera en un día, nuestra especie aparecería…', opts: ['Al mediodía', 'En los últimos segundos antes de medianoche', 'A primera hora de la mañana'], ok: 1, t: 'Historia de la Tierra',
      why: 'La Tierra tiene unos 4 540 millones de años y nuestra especie unos 300 000: en esa escala, menos de seis segundos.' }
];
const BATTLE_QS3 = [
    { q: 'El agujero de gusano del juego acorta el camino. ¿Qué se sabe de ellos en la realidad?', opts: ['Se han fotografiado varios', 'Las ecuaciones los permiten, pero nunca se ha observado ninguno', 'Son lo mismo que un agujero negro'], ok: 1, t: 'Hecho o hipótesis', hz: 'worm',
      why: 'Son una solución matemática de la relatividad general (puente de Einstein-Rosen, 1935). No hay ninguna observación, y mantener uno abierto exigiría una «materia exótica» que no se ha encontrado: es una hipótesis.' },
    { q: 'Dos viajeros salen a la vez: uno a 0.1c y otro a 0.99c. Visto desde lejos, ¿quién envejece más despacio?', opts: ['El de 0.1c', 'El de 0.99c', 'Los dos igual'], ok: 1, t: 'Dilatación por velocidad',
      why: 'Cuanto más rápido se mueve un reloj, más lento avanza visto desde fuera: dτ = dt·√(1 − v²/c²). A 0.99c marca unas siete veces menos tiempo.' },
    { q: '¿Puede una nave con masa alcanzar la velocidad de la luz?', opts: ['Sí, con un motor suficientemente grande', 'No: haría falta energía infinita', 'Sí, pero solo en el vacío'], ok: 1, t: 'Límite de la velocidad de la luz',
      why: 'Acercarse a c cuesta cada vez más energía, y llegar a c costaría una cantidad infinita. Solo lo que no tiene masa, como la luz, viaja a c.' },
    { q: 'Los muones de los rayos cósmicos viven muy poco y aun así llegan al suelo. ¿Por qué?', opts: ['Porque su reloj va lento al moverse casi a la velocidad de la luz', 'Porque la atmósfera los protege', 'Porque en realidad no llegan'], ok: 0, t: 'Dilatación por velocidad',
      why: 'Es una de las pruebas de la dilatación del tiempo: vistos desde el suelo, los muones «viven» mucho más porque van casi a c.' },
    { q: 'En este juego, ¿qué dos cosas hacen que un reloj avance más lento?', opts: ['El frío y la oscuridad', 'La edad y el cansancio', 'Moverse muy rápido y estar cerca de una gran masa'], ok: 2, t: 'Dilatación del tiempo',
      why: 'Son los dos factores de la fórmula: √(1 − v²/c²) por la velocidad y √(1 − r_s/r) por la gravedad.' },
    { q: 'Un agujero negro errante pasa cerca de tus viajeros. Vistos desde la base, sus relojes…', opts: ['Se adelantan', 'Se atrasan: cerca de una gran masa el tiempo corre más lento', 'No cambian'], ok: 1, t: 'Dilatación gravitacional', hz: 'rogue',
      why: 'Es la dilatación gravitacional: √(1 − r_s/r). Se suma a la dilatación por velocidad, y las dos frenan el reloj de quien viaja visto desde lejos.' },
    { q: '¿Qué es un cuásar?', opts: ['Una estrella muy vieja', 'El centro muy brillante de una galaxia, donde un agujero negro gigante traga gas', 'Un planeta sin estrella'], ok: 1, t: 'Agujeros negros', hz: 'quasar',
      why: 'El gas que cae hacia el agujero negro se calienta tanto que brilla más que toda la galaxia. Parte sale disparada en chorros casi a la velocidad de la luz.' },
    { q: 'El chorro de la galaxia M87 mide unos 5 000 años luz. ¿Qué lo lanza?', opts: ['Una supernova', 'El agujero negro gigante de su centro', 'El choque de dos planetas'], ok: 1, t: 'Agujeros negros', hz: 'quasar',
      why: 'Es el mismo agujero negro que se fotografió en 2019. Los campos magnéticos del gas que gira a su alrededor encauzan parte de la materia en dos chorros.' },
    { q: 'Las sondas Voyager ganaron velocidad casi sin gastar combustible. ¿Cómo?', opts: ['Con velas solares', 'Pasando cerca de planetas: asistencia gravitatoria', 'Dejándose caer hacia el Sol'], ok: 1, t: 'Viajes espaciales', ev: 'special',
      why: 'Al pasar junto a un planeta en movimiento, la nave le quita una parte diminuta de su energía orbital. Es mecánica clásica, no relatividad.' },
    { q: 'Fuera del campo magnético de la Tierra, un riesgo real para quien viaja es…', opts: ['La radiación cósmica', 'El frío de los agujeros de gusano', 'El ruido del espacio'], ok: 0, t: 'Viajes espaciales', ev: 'foesp',
      why: 'Los rayos cósmicos y las tormentas solares son partículas de alta energía que dañan las células. Es uno de los grandes problemas de un viaje a Marte.' },
    { q: 'Un gemelo viaja casi a la velocidad de la luz y regresa. Al reencontrarse…', opts: ['El que viajó es más joven', 'El que viajó es más viejo', 'Tienen exactamente la misma edad'], ok: 0, t: 'Dilatación por velocidad',
      why: 'Quien viajó y dio la vuelta acumuló menos tiempo propio. El efecto se ha comprobado con relojes atómicos a bordo de aviones.' },
    { q: 'La estrella más cercana al Sol está a unos 4.2 años luz. Su luz tarda en llegar…', opts: ['4.2 segundos', '4.2 años', '4.2 millones de años'], ok: 1, t: 'Límite de la velocidad de la luz',
      why: 'Un año luz es la distancia que la luz recorre en un año. A Próxima Centauri la vemos como era hace 4.2 años.' }
];
const BATTLE_QS4 = [
    { q: 'Agujero negro y agujero de gusano: ¿cuál es un hecho y cuál una hipótesis?', opts: ['Los dos son hechos observados', 'Los dos son solo hipótesis', 'El agujero negro es un hecho observado; el agujero de gusano, una hipótesis'], ok: 2, t: 'Hecho o hipótesis', hz: 'worm',
      why: 'De los agujeros negros hay imágenes (M87* en 2019, Sagitario A* en 2022) y ondas gravitacionales medidas. De los agujeros de gusano no hay ninguna observación: solo aparecen en las ecuaciones.' },
    { q: 'En ciencia, una hipótesis es…', opts: ['Una idea que todavía falta comprobar con experimentos', 'Un hecho ya demostrado', 'Una opinión que no se puede discutir'], ok: 0, t: 'Método científico',
      why: 'Una hipótesis es una propuesta seria que aún no tiene pruebas. Puede resultar cierta o falsa: lo decide el experimento.' },
    { q: '¿Cuál de estas ideas es un hecho medido?', opts: ['Todo está hecho de cuerdas que vibran', 'Los relojes de los satélites GPS avanzan a otro ritmo que los del suelo', 'Cada decisión crea un universo nuevo'], ok: 1, t: 'Hecho o hipótesis',
      why: 'La dilatación del tiempo se mide todos los días: sin corregirla, el GPS fallaría por kilómetros. Las otras dos ideas no se han podido comprobar.' },
    { q: 'Tu cuerpo renueva la mayoría de sus átomos con los años. ¿Qué parte de eso es filosofía?', opts: ['Que los átomos se renuevan', 'Que existen los átomos', 'Si sigues siendo «la misma persona»'], ok: 2, t: 'Filosofía y ciencia',
      why: 'Que los átomos se renuevan es un hecho. Si eso te hace «otro» o «el mismo» es la paradoja de la nave de Teseo: se razona, no se mide.' },
    { q: 'Si dos interpretaciones predicen exactamente lo mismo, un experimento…', opts: ['No puede decir cuál es la correcta', 'Siempre elige la más antigua', 'Demuestra que las dos son falsas'], ok: 0, t: 'Método científico',
      why: 'Por eso «muchos mundos» sigue siendo una interpretación: predice lo mismo que las demás y ningún experimento las ha podido distinguir.' },
    { q: 'El multiverso es hoy…', opts: ['Un hecho medido', 'Una hipótesis: ninguna observación lo ha confirmado', 'Una idea ya descartada por los experimentos'], ok: 1, t: 'Hecho o hipótesis', hz: 'multi',
      why: 'Aparece en varias propuestas (inflación eterna, muchos mundos), pero no hay ninguna observación a favor ni en contra. Por eso el juego lo marca como hipótesis.' },
    { q: 'En el juego llegan copias desde otros universos. Según las hipótesis del multiverso, visitarlos…', opts: ['Sería fácil con suficiente energía', 'Sería imposible: quedarían fuera de nuestro alcance', 'Ya se ha hecho'], ok: 1, t: 'Hecho o hipótesis', hz: 'multi',
      why: 'En casi todas las propuestas los otros universos son inalcanzables para siempre. Que sus copias crucen al carril es una licencia del juego.' },
    { q: 'En 1919 un eclipse sirvió para poner a prueba la relatividad general. ¿Qué se midió?', opts: ['Cuánto desvía el Sol la luz de las estrellas', 'La temperatura de la Luna', 'La velocidad de la Tierra'], ok: 0, t: 'Método científico', ev: 'special',
      why: 'La luz de las estrellas que pasaba junto al Sol se desvió lo que predecía Einstein: el doble de lo esperado con la gravedad de Newton.' },
    { q: 'Te llega un mensaje alarmante sobre ciencia. ¿Qué conviene hacer primero?', opts: ['Reenviarlo, por si acaso', 'Buscar la fuente y la evidencia', 'Creerlo si lo repite mucha gente'], ok: 1, t: 'Método científico', ev: 'foesp',
      why: 'Que algo se repita mucho no lo hace cierto. En ciencia cuenta la evidencia: quién lo midió, cómo, y si otros lo han comprobado.' },
    { q: 'Una buena hipótesis científica debe poder…', opts: ['Ponerse a prueba: algún resultado posible la contradiría', 'Explicar cualquier resultado', 'Ser aceptada por la mayoría'], ok: 0, t: 'Método científico',
      why: 'Si ninguna observación imaginable puede contradecirla, no hay forma de comprobarla. La teoría de cuerdas sigue siendo hipótesis porque aún no hay experimento que la ponga a prueba.' },
    { q: 'La relatividad general tiene más de cien años. ¿Se sigue poniendo a prueba?', opts: ['No: ya es definitiva', 'Sí: cada medición nueva puede confirmarla o encontrar sus límites', 'Solo en las clases'], ok: 1, t: 'Método científico',
      why: 'Las ondas gravitacionales (2015) y las imágenes de agujeros negros (2019) fueron pruebas nuevas, y las superó. Ninguna teoría queda exenta de comprobación.' }
];
/**
 * Figuras de los combatientes del modo batalla, según el tema de cada nivel (átomos, seres vivos, naves, ideas).
 * Cada función dibuja centrada en (0, 0): r = tamaño, t = tiempo para la animación, c = color, label = texto corto.
 * Las unidades miran a la derecha (hacia el foco) y los enemigos a la izquierda (hacia la base).
 */
const BATTLE_SPRITES = (() => {
    const TAU = Math.PI * 2, INK = '#05060c';
    const dot = (ctx, x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
    const poly = (ctx, pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.closePath(); ctx.fill(); };
    const line = (ctx, pts, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.stroke(); };
    const oval = (ctx, x, y, rx, ry, c, rot = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill(); };
    const dim = (ctx, a, fn) => { const A = ctx.globalAlpha; ctx.globalAlpha = A * a; fn(); ctx.globalAlpha = A; };
    const tag = (ctx, label, r, size) => { if (label) mText(ctx, label, 0, 0.5, size || r * (label.length > 2 ? 0.5 : 0.62), INK, 'center', 800); };

    /** Átomo: núcleo con su símbolo y n órbitas con un electrón cada una */
    const atom = n => (ctx, r, t, c, label) => {
        for (let i = 0; i < n; i++) {
            const rot = i * Math.PI / n + 0.5, a = t * (2.4 + i * 0.7) + i * 2.1, rx = r * 1.25, ry = r * 0.52;
            ctx.strokeStyle = c; ctx.lineWidth = 1.1;
            dim(ctx, 0.75, () => { ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, rot, 0, TAU); ctx.stroke(); });
            const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry;
            dot(ctx, ex * Math.cos(rot) - ey * Math.sin(rot), ex * Math.sin(rot) + ey * Math.cos(rot), 1.9, '#ffffff');
        }
        dot(ctx, 0, 0, r * 0.66, c);
        tag(ctx, label, r);
    };
    /** Bacteria: bacilo con flagelos que ondulan */
    const bacteria = (ctx, r, t, c) => {
        for (let k = -1; k <= 1; k += 2) {
            const pts = []; for (let i = 0; i <= 6; i++) pts.push([-r * 0.9 - i * r * 0.16, k * r * 0.18 + Math.sin(t * 9 + i * 0.9 + k) * r * 0.16]);
            line(ctx, pts, c, 1.2);
        }
        ctx.fillStyle = c; mRound(ctx, -r, -r * 0.55, r * 2, r * 1.1, r * 0.55); ctx.fill();
        dim(ctx, 0.35, () => { dot(ctx, -r * 0.35, -r * 0.1, r * 0.16, INK); dot(ctx, r * 0.15, r * 0.15, r * 0.13, INK); dot(ctx, r * 0.5, -r * 0.12, r * 0.12, INK); });
    };
    /** Célula con núcleo: membrana que late y núcleo oscuro */
    const cell = (ctx, r, t, c) => {
        ctx.fillStyle = c; ctx.beginPath();
        for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, rr = r * (1 + 0.09 * Math.sin(a * 3 + t * 3) + 0.05 * Math.sin(a * 5 - t * 2)); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.closePath(); dim(ctx, 0.55, () => ctx.fill());
        ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.stroke();
        dot(ctx, r * 0.12, -r * 0.05, r * 0.42, c); dim(ctx, 0.45, () => dot(ctx, r * 0.12, -r * 0.05, r * 0.2, INK));
        dot(ctx, -r * 0.5, r * 0.35, r * 0.12, c); dot(ctx, -r * 0.45, -r * 0.45, r * 0.1, c);
    };
    /** Trilobite visto desde arriba: escudo de la cabeza, segmentos y antenas */
    const trilobite = (ctx, r, t, c) => {
        const w = Math.sin(t * 8) * r * 0.12;
        line(ctx, [[r * 0.8, -r * 0.2], [r * 1.5, -r * 0.6 + w]], c, 1.1); line(ctx, [[r * 0.8, r * 0.2], [r * 1.5, r * 0.6 - w]], c, 1.1);
        oval(ctx, -r * 0.15, 0, r * 1.05, r * 0.72, c);
        ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(r * 0.45, 0, r * 0.62, r * 0.82, 0, -Math.PI / 2, Math.PI / 2); ctx.fill();
        dim(ctx, 0.4, () => { for (let i = 0; i < 5; i++) line(ctx, [[r * 0.25 - i * r * 0.28, -r * 0.62], [r * 0.25 - i * r * 0.28, r * 0.62]], INK, 1); line(ctx, [[-r * 1.1, -r * 0.24], [r * 0.5, -r * 0.24]], INK, 1); line(ctx, [[-r * 1.1, r * 0.24], [r * 0.5, r * 0.24]], INK, 1); });
        dot(ctx, r * 0.7, -r * 0.42, r * 0.11, INK); dot(ctx, r * 0.7, r * 0.42, r * 0.11, INK);
    };
    /** Patas que caminan, para los animales de cuatro patas */
    const legs = (ctx, r, t, c, xs, len) => xs.forEach((x, i) => { const sw = Math.sin(t * 9 + i * Math.PI) * r * 0.2; line(ctx, [[x, r * 0.25], [x + sw, r * 0.25 + len]], c, Math.max(1.6, r * 0.2)); });
    /** Anfibio: cuerpo alargado, cola que se mueve y patas cortas */
    const amphibian = (ctx, r, t, c) => {
        const w = Math.sin(t * 7) * r * 0.25;
        line(ctx, [[-r * 0.7, r * 0.05], [-r * 1.2, r * 0.05 + w * 0.5], [-r * 1.7, r * 0.05 + w]], c, r * 0.28);
        legs(ctx, r, t, c, [-r * 0.45, r * 0.4], r * 0.45);
        oval(ctx, 0, r * 0.05, r * 0.95, r * 0.42, c);
        oval(ctx, r * 0.95, -r * 0.08, r * 0.42, r * 0.36, c);
        dot(ctx, r * 1.05, -r * 0.22, r * 0.1, INK);
    };
    /** Dinosaurio de cuello largo */
    const dino = (ctx, r, t, c) => {
        const w = Math.sin(t * 5) * r * 0.12;
        line(ctx, [[-r * 0.7, 0], [-r * 1.25, r * 0.2], [-r * 1.7, r * 0.1 + w]], c, r * 0.26);
        legs(ctx, r, t, c, [-r * 0.45, r * 0.4], r * 0.75);
        oval(ctx, 0, 0, r * 0.95, r * 0.55, c);
        line(ctx, [[r * 0.65, -r * 0.2], [r * 1.05, -r * 0.9], [r * 1.25, -r * 1.25]], c, r * 0.3);
        oval(ctx, r * 1.4, -r * 1.28, r * 0.3, r * 0.2, c);
        dot(ctx, r * 1.45, -r * 1.32, r * 0.07, INK);
    };
    /** Mamífero grande: cuerpo macizo, cabeza con oreja y colmillo */
    const mammal = (ctx, r, t, c) => {
        line(ctx, [[-r * 0.95, -r * 0.15], [-r * 1.25, r * 0.2 + Math.sin(t * 6) * r * 0.1]], c, r * 0.12);
        legs(ctx, r, t, c, [-r * 0.6, -r * 0.2, r * 0.3, r * 0.65], r * 0.7);
        oval(ctx, 0, -r * 0.05, r, r * 0.6, c);
        oval(ctx, r * 0.95, -r * 0.3, r * 0.46, r * 0.42, c);
        dim(ctx, 0.5, () => oval(ctx, r * 0.72, -r * 0.42, r * 0.2, r * 0.28, INK));
        line(ctx, [[r * 1.2, -r * 0.05], [r * 1.55, r * 0.1], [r * 1.7, -r * 0.1]], '#ffffff', r * 0.12);
        dot(ctx, r * 1.12, -r * 0.42, r * 0.07, INK);
    };
    /** Nave: cuanto más rápida (v), más larga y brillante su estela */
    const rocket = (ctx, r, t, c, label, o, def) => {
        const v = (def && def.v) || 0.5, L = r * 1.25, fl = r * (0.5 + v * 1.6) * (0.85 + 0.15 * Math.sin(t * 30));
        poly(ctx, [[-L * 0.8, -r * 0.28], [-L * 0.8 - fl, 0], [-L * 0.8, r * 0.28]], '#ffd166');
        poly(ctx, [[-L * 0.8, -r * 0.14], [-L * 0.8 - fl * 0.55, 0], [-L * 0.8, r * 0.14]], '#ffffff');
        poly(ctx, [[-L * 0.5, -r * 0.4], [-L, -r * 0.85], [-L * 0.85, -r * 0.3]], c); poly(ctx, [[-L * 0.5, r * 0.4], [-L, r * 0.85], [-L * 0.85, r * 0.3]], c);
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-L * 0.85, -r * 0.45); ctx.lineTo(L * 0.35, -r * 0.45); ctx.quadraticCurveTo(L * 1.05, -r * 0.2, L * 1.15, 0); ctx.quadraticCurveTo(L * 1.05, r * 0.2, L * 0.35, r * 0.45); ctx.lineTo(-L * 0.85, r * 0.45); ctx.closePath(); ctx.fill();
        dot(ctx, L * 0.66, 0, r * 0.17, INK);
        if (label) mText(ctx, label, -L * 0.2, 0.5, r * (label.length > 2 ? 0.46 : 0.54), INK, 'center', 800);
    };
    /** Nave de Teseo: velero con una tabla ya cambiada (de otro color) */
    const sailboat = (ctx, r, t, c) => {
        const b = Math.sin(t * 3) * r * 0.06;
        line(ctx, [[0, r * 0.3 + b], [0, -r * 1.15 + b]], c, 1.6);
        poly(ctx, [[r * 0.1, -r * 1.1 + b], [r * 0.95, r * 0.1 + b], [r * 0.1, r * 0.1 + b]], c);
        dim(ctx, 0.6, () => poly(ctx, [[-r * 0.1, -r * 0.8 + b], [-r * 0.75, r * 0.1 + b], [-r * 0.1, r * 0.1 + b]], c));
        poly(ctx, [[-r * 1.1, r * 0.3 + b], [r * 1.2, r * 0.3 + b], [r * 0.8, r * 0.85 + b], [-r * 0.8, r * 0.85 + b]], c);
        poly(ctx, [[-r * 0.3, r * 0.42 + b], [r * 0.25, r * 0.42 + b], [r * 0.25, r * 0.62 + b], [-r * 0.3, r * 0.62 + b]], '#8fd8ff');
    };
    /** Cuerda cerrada que vibra */
    const string = (ctx, r, t, c, label, o) => {
        const n = o && o.m ? 2 + Math.round((o.m.dmg || 1) * 2) : 4;
        ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.beginPath();
        for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, rr = r * (0.85 + 0.22 * Math.sin(a * n) * Math.sin(t * 9)); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.closePath(); ctx.stroke();
        dim(ctx, 0.25, () => dot(ctx, 0, 0, r * 0.6, c));
    };
    /** Muchos mundos: una línea que se ramifica en dos */
    const branches = (ctx, r, t, c) => {
        const k = 0.5 + 0.5 * Math.sin(t * 2.5);
        line(ctx, [[-r * 1.1, 0], [-r * 0.15, 0]], c, 2.4);
        line(ctx, [[-r * 0.15, 0], [r * 0.85, -r * 0.75]], c, 2.4); line(ctx, [[-r * 0.15, 0], [r * 0.85, r * 0.75]], c, 2.4);
        dot(ctx, -r * 1.1, 0, r * 0.3, c);
        dim(ctx, 0.45 + 0.55 * k, () => dot(ctx, r * 0.9, -r * 0.78, r * 0.36, c)); dim(ctx, 1 - 0.55 * k, () => dot(ctx, r * 0.9, r * 0.78, r * 0.36, c));
    };
    /** Satélite de GPS: cuerpo, paneles solares, antena y señal */
    const satellite = (ctx, r, t, c) => {
        [-1, 1].forEach(k => {
            ctx.fillStyle = '#5cc8ff'; ctx.fillRect(k > 0 ? r * 0.42 : -r * 1.45, -r * 0.34, r * 1.03, r * 0.68);
            dim(ctx, 0.5, () => { for (let i = 1; i < 3; i++) line(ctx, [[k * (r * 0.42 + i * r * 0.34), -r * 0.34], [k * (r * 0.42 + i * r * 0.34), r * 0.34]], INK, 1); });
        });
        ctx.fillStyle = c; mRound(ctx, -r * 0.42, -r * 0.5, r * 0.84, r, r * 0.15); ctx.fill();
        line(ctx, [[0, r * 0.5], [0, r * 0.85]], c, 1.6); dot(ctx, 0, r * 0.95, r * 0.16, c);
        const p = (t * 1.5) % 1; ctx.strokeStyle = c; ctx.lineWidth = 1.2;
        dim(ctx, 1 - p, () => { ctx.beginPath(); ctx.arc(0, r * 0.95, r * (0.3 + p * 0.7), 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); });
    };

    // ---------- Enemigos ----------
    /** Calor: llama que tiembla */
    const flame = (ctx, r, t, c) => {
        const f = Math.sin(t * 14) * r * 0.12;
        const shape = (k, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(f * k, -r * 1.35 * k); ctx.bezierCurveTo(r * 1.1 * k, -r * 0.3 * k, r * 0.95 * k, r * 0.95 * k, 0, r * 0.95 * k); ctx.bezierCurveTo(-r * 0.95 * k, r * 0.95 * k, -r * 1.1 * k, -r * 0.3 * k, f * k, -r * 1.35 * k); ctx.fill(); };
        shape(1, c); ctx.save(); ctx.translate(0, r * 0.35); shape(0.5, '#ffe9b0'); ctx.restore();
    };
    /** Ruido: estrella irregular que gira (la figura original de los enemigos) */
    const burst = (ctx, r, t, c, label, o) => {
        ctx.fillStyle = c; ctx.beginPath();
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 2 + (o ? o.ph : 0), rr = r * (i % 2 ? 0.62 : 1.1); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.closePath(); ctx.fill();
    };
    /** Turbulencia: remolino de tres brazos. Con «label», lleva un signo en el centro */
    const vortex = (ctx, r, t, c, label) => {
        ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, r * 0.2); ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = -t * 2.5 + k * TAU / 3 + i * 0.26, rr = r * (0.25 + i / 14 * 0.9); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } ctx.stroke(); }
        dot(ctx, 0, 0, r * 0.42, c);
        if (label) mText(ctx, label, 0, 0.5, r * 0.7, '#ffffff', 'center', 800);
    };
    /** Chispa: rayo */
    const bolt = (ctx, r, t, c) => {
        ctx.save(); ctx.rotate(Math.sin(t * 20) * 0.12);
        poly(ctx, [[r * 0.5, -r * 1.4], [-r * 0.75, r * 0.15], [-r * 0.05, r * 0.15], [-r * 0.5, r * 1.4], [r * 0.8, -r * 0.3], [r * 0.1, -r * 0.3]], c);
        ctx.restore();
    };
    /** Frío: copo de nieve */
    const snow = (ctx, r, t, c) => {
        ctx.save(); ctx.rotate(t * 0.8);
        for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); line(ctx, [[0, 0], [0, -r * 1.15]], c, 1.7); line(ctx, [[-r * 0.3, -r * 0.95], [0, -r * 0.65], [r * 0.3, -r * 0.95]], c, 1.4); }
        ctx.restore(); dot(ctx, 0, 0, r * 0.22, c);
    };
    /** Ceniza: nube de humo con partículas */
    const ash = (ctx, r, t, c) => {
        dim(ctx, 0.9, () => { dot(ctx, -r * 0.5, r * 0.15, r * 0.6, c); dot(ctx, r * 0.5, r * 0.2, r * 0.55, c); dot(ctx, 0, -r * 0.3, r * 0.7, c); dot(ctx, r * 0.1, r * 0.4, r * 0.55, c); });
        for (let i = 0; i < 4; i++) dot(ctx, Math.sin(t * 2 + i * 1.7) * r, -r * 0.9 - ((t * 0.6 + i * 0.25) % 1) * r * 0.6, 1.4, c);
    };
    /** Gran extinción: asteroide con estela de fuego (avanza hacia la izquierda) */
    const meteor = (ctx, r, t, c) => {
        const fl = r * (1.5 + 0.2 * Math.sin(t * 25));
        dim(ctx, 0.75, () => poly(ctx, [[0, -r * 0.8], [fl + r * 0.6, -r * 0.2], [fl + r, r * 0.1], [0, r * 0.8]], '#ffd166'));
        dim(ctx, 0.9, () => poly(ctx, [[0, -r * 0.5], [fl, 0], [0, r * 0.5]], '#ffffff'));
        poly(ctx, [[-r, -r * 0.2], [-r * 0.55, -r * 0.85], [r * 0.3, -r * 0.9], [r * 0.85, -r * 0.25], [r * 0.7, r * 0.6], [-r * 0.1, r * 0.95], [-r * 0.85, r * 0.55]], c);
        dim(ctx, 0.4, () => { dot(ctx, -r * 0.3, -r * 0.25, r * 0.22, INK); dot(ctx, r * 0.25, r * 0.3, r * 0.16, INK); dot(ctx, -r * 0.45, r * 0.35, r * 0.1, INK); });
    };
    /** Plaga: microbio con espículas */
    const germ = (ctx, r, t, c) => {
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 1.5; line(ctx, [[Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6], [Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2]], c, 1.6); dot(ctx, Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25, 1.7, c); }
        dot(ctx, 0, 0, r * 0.75, c);
    };
    /** Rumor, mito o bulo: globo de diálogo con un signo dentro */
    const bubble = ch => (ctx, r, t, c) => {
        const b = Math.sin(t * 6) * r * 0.06;
        ctx.fillStyle = c; mRound(ctx, -r * 1.1, -r * 0.95 + b, r * 2.2, r * 1.5, r * 0.45); ctx.fill();
        poly(ctx, [[-r * 0.65, r * 0.5 + b], [-r * 1.05, r * 1.15 + b], [-r * 0.1, r * 0.5 + b]], c);
        mText(ctx, ch, 0, -r * 0.18 + b, r * 1.05, INK, 'center', 800);
    };

    return {
        H: atom(1), He: atom(1), C: atom(2), O: atom(2), Si: atom(3),
        Ba: bacteria, Eu: cell, Tr: trilobite, An: amphibian, Di: dino, Ma: mammal,
        v10: rocket, v50: rocket, v80: rocket, v95: rocket, v99: rocket,
        At: atom(2), Te: sailboat, Cu: string, Mm: branches, Gp: satellite,
        flame, burst, vortex, bolt, snow, ash, meteor, germ,
        rumor: bubble('…'), myth: bubble('?'), hoax: bubble('!'), confusion: (ctx, r, t, c) => vortex(ctx, r, t, c, '?')
    };
})();
/** Enemigos: mismas reglas en todos los niveles; cada nivel les cambia el nombre y la figura (looks) */
const BATTLE_FOES = (names, looks) => ({
    calor: { n: names[0], look: looks[0], c: '#ff9d85', r: 8,  hp: 34,  dmg: 6,  per: 0.7, sp: 0.065, rng: 0.035 },
    ruido: { n: names[1], look: looks[1], c: '#ff5a3c', r: 12, hp: 130, dmg: 13, per: 0.9, sp: 0.050, rng: 0.035 },
    turb:  { n: names[2], look: looks[2], c: '#c2331c', r: 18, hp: 520, dmg: 34, per: 1.5, sp: 0.032, rng: 0.045, area: 0.05 },
    rayo:  { n: names[3], look: looks[3], c: '#ffd9a0', r: 6,  hp: 24,  dmg: 7,  per: 0.5, sp: 0.125, rng: 0.03 }    // veloz y frágil: se cuela si no hay defensa cerca de casa
});
/**
 * Fenómenos que alteran la batalla durante unos segundos (cada nivel elige los suyos en «hazards»).
 * Siempre avisan antes de empezar y dicen si son un hecho medido o una hipótesis.
 */
const BATTLE_HAZARDS = {
    worm:  { n: 'agujero de gusano', tag: 'hipótesis', dur: 11, c: '#b79cff',
             info: 'HIPÓTESIS · Agujero de gusano: un atajo entre dos puntos del espacio-tiempo. Las ecuaciones de Einstein lo permiten (puente de Einstein-Rosen, 1935), pero nunca se ha observado ninguno. Funciona en los dos sentidos: el enemigo salta hacia tu base y tus unidades saltan hacia el foco.' },
    rogue: { n: 'agujero negro errante', tag: 'hecho', dur: 14, c: '#ff7a5c',
             info: 'HECHO · Agujero negro errante: existen agujeros negros que vagan solos por la galaxia; en 2022 se midió la masa de uno gracias a cómo desvió la luz de una estrella lejana. Mientras pasa, los relojes cercanos van más lento: también tu producción de energía. Lo que toca su centro puede desaparecer o cambiar de bando, sea tuyo o del enemigo.' },
    ice:   { n: 'glaciación global', tag: 'hecho', dur: 10, c: '#bfe9ff',
             info: 'HECHO · Glaciación global: hace entre 720 y 635 millones de años la Tierra se congeló casi por completo («Tierra bola de nieve»). Mientras dura, la vida produce menos energía (×0.6).' },
    magnetar: { n: 'magnetar', tag: 'hecho', dur: 7.2, c: '#7df9ff', every: 2.4, hit: 0.1, stun: 0.7,
             info: 'HECHO · Magnetar: algunas estrellas, al morir, dejan una estrella de neutrones con el campo magnético más intenso que se conoce. Cuando su corteza se quiebra lanza una llamarada de rayos gamma: la de 2004 alteró la atmósfera de la Tierra desde 50 000 años luz. Cada llamarada daña y aturde un instante a todo lo que hay en el carril, sea tuyo o del enemigo.' },
    anti: { n: 'antimateria', tag: 'hecho', dur: 8.4, c: '#ff8ad8', every: 2.6, gain: 14,
             info: 'HECHO · Antimateria: cada partícula tiene una gemela de carga opuesta. Paul Dirac la predijo en 1928 y Carl Anderson encontró la primera, el positrón, en 1932 entre los rayos cósmicos. Cuando materia y antimateria se tocan, las dos desaparecen y su masa se vuelve energía (E = mc²). Que caiga como lluvia sobre el carril es una LICENCIA DEL JUEGO. Mientras dura, cada pocos segundos se aniquilan tu unidad más adelantada y el enemigo más adelantado, sean grandes o pequeños, y esa energía es para ti: manda por delante lo más barato.' },
    quasar: { n: 'chorro de cuásar', tag: 'hecho', dur: 9, c: '#ffe27a', half: 0.045, burn: 0.3, cycle: 3, lit: 1.8,
             info: 'HECHO · Chorro de cuásar: el agujero negro gigante del centro de algunas galaxias lanza chorros de materia casi a la velocidad de la luz, de miles de años luz de largo. El chorro cruza el carril a pulsos: lo que esté dentro mientras brilla pierde vida muy rápido, sea tuyo o del enemigo. Cruza cuando se apague.' },
    multi: { n: 'invasión del multiverso', tag: 'hipótesis', dur: 10, c: '#c9a6ff', max: 8,
             info: 'HIPÓTESIS · Multiverso: algunas ideas (la inflación eterna, los «muchos mundos») proponen que hay otros universos o ramas. Ninguna observación lo ha confirmado y, si existieran, no podrían visitarse: que lleguen copias es una LICENCIA DEL JUEGO. Mientras dura, cada combatiente del carril, tuyo o enemigo, recibe una copia de otra rama; al cerrarse, las copias se desvanecen.' }
};
/**
 * Dificultad de la batalla: se elige antes de empezar y se recuerda en este dispositivo.
 * focus: vida del foco · base: vida de la base propia · pace: separación del goteo de enemigos (menor = más seguido)
 * hz: segundos hasta el primer fenómeno y entre fenómenos · wave: segundos hasta la primera oleada y entre oleadas
 * waveAdd y waveMax: tamaño de la oleada n = n + waveAdd, con tope waveMax
 */
const BATTLE_DIFFS = {
    facil:  { n: 'Fácil',  focus: 0.8,  base: 1.3, pace: 1.35, hz: [34, 34], wave: [56, 56], waveAdd: 0, waveMax: 5,
              tip: 'Fácil: tu base aguanta más, las oleadas llegan más despacio y los fenómenos son menos frecuentes.' },
    normal: { n: 'Normal', focus: 1,    base: 1,   pace: 1,    hz: [26, 24], wave: [45, 45], waveAdd: 1, waveMax: 6,
              tip: 'Normal: la partida equilibrada.' },
    reto:   { n: 'Reto',   focus: 1.5,  base: 1,   pace: 0.75, hz: [14, 13], wave: [30, 30], waveAdd: 2, waveMax: 7,
              tip: 'Reto: el foco aguanta más, las oleadas llegan antes y los fenómenos se repiten más.' }
};
const BATTLE_DIFF_KEY = 'lu4d_battle_diff';
function battleDiff() {
    try { const d = localStorage.getItem(BATTLE_DIFF_KEY); return BATTLE_DIFFS[d] ? d : 'normal'; } catch (e) { return 'normal'; }
}
/**
 * Niveles del modo batalla. Cada uno define sus unidades (en el orden en que se desbloquean),
 * su paso final y sus textos; el motor (makeBattle) es el mismo.
 */
const BATTLE_LEVELS = {
    battle: {
        kicker: 'Modo batalla · nivel 1',
        title: 'Estrella contra el desorden',
        // Unidades: los elementos que tu estrella ya sabe fabricar. Más pesado = más lento y más resistente.
        U: {
            H:  { n: 'hidrógeno', c: '#8fd8ff', r: 9,  cost: 15,  hp: 40,  dmg: 8,  per: 0.7, sp: 0.085, rng: 0.035, cd: 1.2 },
            He: { n: 'helio',     c: '#ffd166', r: 11, cost: 35,  hp: 120, dmg: 13, per: 0.8, sp: 0.070, rng: 0.035, cd: 2.5 },
            C:  { n: 'carbono',   c: '#eef1f6', r: 12, cost: 70,  hp: 110, dmg: 26, per: 1.1, sp: 0.060, rng: 0.14,  cd: 4 },
            O:  { n: 'oxígeno',   c: '#5cc8ff', r: 14, cost: 120, hp: 460, dmg: 20, per: 0.9, sp: 0.050, rng: 0.035, cd: 7 },
            Si: { n: 'silicio',   c: '#b8c0d0', r: 16, cost: 200, hp: 420, dmg: 75, per: 1.6, sp: 0.042, rng: 0.05,  cd: 11, area: 0.06 }
        },
        ORDER: ['H', 'He', 'C', 'O', 'Si', 'Fe'], finalColor: '#ff5a3c',
        E: BATTLE_FOES(['calor', 'ruido', 'turbulencia', 'chispa'], ['flame', 'burst', 'vortex', 'bolt']),   // metáfora del desorden
        bg: 'stars', hazards: ['rogue', 'magnetar', 'anti'], // se alternan: agujero negro errante, llamaradas de un magnetar (lo que deja otra estrella al morir) y antimateria (lo que casi no quedó tras el Big Bang)
        QS: BATTLE_QS, bestKey: 'lu4d_battle_best',
        hole: true,                    // agujero negro: el tiempo corre más lento cerca de él
        pace: 1.7, hzGap: 1.8,         // nivel de iniciación: enemigos y fenómenos más espaciados (el agujero negro errante se lleva casi la mitad del carril en cada pasada)
        focusHp: 1250, finalCost: 150, finalFocusDmg: 0.35, stopIncome: true,
        L: { chain: 'NÚCLEO', home: 'TU ESTRELLA', foe: 'DESORDEN', locked: 'fusiona', done: 'Estrella apagada' },
        goal: 'Envía átomos por el carril y apaga el foco de desorden antes de que alcance tu estrella.',
        introMsg: 'Hecho: la fusión y el tiempo lento junto al agujero negro son reales. Metáfora: el desorden dibujado como enemigos.',
        startMsg: 'Toca un átomo para enviarlo. «Fusionar» mejora el núcleo de tu estrella.',
        upLabel: (el, cost) => `Fusionar → ${el} · ${cost}`,
        finalLabel: cost => `Hierro: supernova · ${cost}`,
        upMsg: (el, u, last) => `Tu estrella ya fusiona ${u.n}: más energía por segundo y una unidad nueva (${el}).` + (last ? ' El siguiente paso es el hierro: piénsalo bien.' : ''),
        finalMsg: '¡Supernova! Fusionar hierro no da energía: tu estrella estalló. Ya no produce más; usa bien la que te queda.',
        bossMsg: 'El foco de desorden reacciona: ¡llega una turbulencia!',
        pauseMsg: 'La batalla está en pausa. Si aciertas, un destello de luz golpea al desorden.',
        flashMsg: 'Destello de luz: daño a todo el desorden y +40 de energía.',
        winGoal: 'Foco de desorden apagado en',
        winText: 'Mantuviste el orden gastando energía, como hace una estrella. Recuerda: el desorden como enemigo es una metáfora; la fusión y el tiempo lento junto al agujero negro son hechos.',
        loseGoal: 'El desorden alcanzó tu estrella.',
        loseHint: 'Pista: mejora el núcleo pronto para ganar más energía, y guarda la supernova para el golpe final.',
        special: { n: 'Llamarada solar', kind: 'blast', reach: 0.6, dmg: 70, stun: 1.5,
                   info: 'HECHO · Llamarada solar: las estrellas liberan de golpe energía magnética acumulada. La tuya daña y aturde al desorden que esté en su mitad del carril.' },
        foeSpecial: { n: 'Estallido de entropía', info: 'METÁFORA DEL JUEGO · El foco de desorden contraataca: empuja y daña a tus átomos y manda refuerzos. En la física real el desorden no «ataca»: simplemente es lo más probable.' },
        hard: { pace: 0.7, focus: 1.15, hz: 0.6 },   // en reto se retira el trato de iniciación: enemigos y fenómenos vuelven a apretar y el foco aguanta más
        short: 'Nivel 1: la estrella', home: 'star'
    },
    battle2: {
        kicker: 'Modo batalla · nivel 2',
        title: 'La vida contra la extinción',
        // Unidades: seres vivos en el orden en que aparecieron. Las fechas coinciden con la línea de tiempo del nivel 2.
        U: {
            Ba: { n: 'bacterias',                   when: 'Hace al menos 3 500 millones de años', c: '#34d399', r: 10, cost: 15,  hp: 40,  dmg: 8,  per: 0.7, sp: 0.085, rng: 0.035, cd: 1.2 },
            Eu: { n: 'células con núcleo',          when: 'Hace unos 2 000 millones de años',     c: '#6ee7b7', r: 11, cost: 35,  hp: 120, dmg: 13, per: 0.8, sp: 0.070, rng: 0.035, cd: 2.5 },
            Tr: { n: 'trilobites',                  when: 'Hace unos 520 millones de años',       c: '#ffd166', r: 12, cost: 70,  hp: 110, dmg: 26, per: 1.1, sp: 0.060, rng: 0.14,  cd: 4 },
            An: { n: 'anfibios',                    when: 'Hace unos 370 millones de años',       c: '#5cc8ff', r: 14, cost: 120, hp: 460, dmg: 20, per: 0.9, sp: 0.050, rng: 0.035, cd: 7 },
            Di: { n: 'dinosaurios',                 when: 'Hace 230 millones de años',            c: '#ff9d85', r: 16, cost: 200, hp: 420, dmg: 75, per: 1.6, sp: 0.042, rng: 0.05,  cd: 11, area: 0.06 },
            Ma: { n: 'mamíferos grandes',           when: 'Hace 66 millones de años',             c: '#eef1f6', r: 15, cost: 130, hp: 400, dmg: 55, per: 1.2, sp: 0.055, rng: 0.05,  cd: 6,  area: 0.05 }
        },
        ORDER: ['Ba', 'Eu', 'Tr', 'An', 'Di', 'Ma'], finalColor: '#eef1f6',
        E: BATTLE_FOES(['frío', 'ceniza', 'gran extinción', 'plaga'], ['snow', 'ash', 'meteor', 'germ']),   // metáfora: las extinciones no son un ejército
        bg: 'ocean', hazards: ['ice'],              // glaciaciones globales: la vida produce menos energía
        QS: BATTLE_QS2, quizLevel: 2, bestKey: 'lu4d_battle2_best',
        hole: false,
        pace: 2.5,                     // sin agujero negro los enemigos no se frenan al salir: sus oleadas van más espaciadas
        focusHp: 1100, finalCost: 120, finalFocusDmg: 0.15, stopIncome: false,
        finalKills: 'Di', finalSwap: { Di: 'Ma' },   // el asteroide acaba con los dinosaurios; su lugar lo ocupan los mamíferos
        L: { chain: 'ERA', home: 'LA VIDA', foe: 'EXTINCIÓN', locked: 'avanza', done: 'Era de los mamíferos' },
        goal: 'Envía seres vivos por el carril y apaga el foco de extinción antes de que acabe con la vida.',
        introMsg: 'Hecho: el orden y las fechas en que apareció cada grupo. Metáfora: las extinciones dibujadas como enemigos.',
        startMsg: 'Toca un ser vivo para enviarlo. «Avanzar» te lleva a la siguiente era de la historia de la vida.',
        upLabel: (el, cost) => `Avanzar → ${el} · ${cost}`,
        finalLabel: cost => `Hace 66 Ma: asteroide · ${cost}`,
        upMsg: (el, u, last) => `${u.when}: aparecen ${u.n} (${el}).` + (last ? ' Lo siguiente es el asteroide: perderás a los dinosaurios.' : ''),
        finalMsg: 'Hace 66 millones de años cayó un asteroide: se extinguen los dinosaurios (menos las aves) y los mamíferos ocupan su lugar.',
        bossMsg: 'El foco reacciona: ¡llega una gran extinción!',
        pauseMsg: 'La batalla está en pausa. Si aciertas, un destello golpea a todas las amenazas.',
        flashMsg: 'Destello: daño a todas las amenazas y +40 de energía.',
        winGoal: 'Foco de extinción apagado en',
        winText: 'La vida lleva más de 3 500 millones de años sin interrumpirse, aunque ha pasado por varias grandes extinciones. Recuerda: aquí son enemigos solo como metáfora; el orden y las fechas son hechos.',
        loseGoal: 'La extinción alcanzó a la vida.',
        loseHint: 'Pista: avanza de era pronto para tener seres más resistentes; el asteroide elimina a tus dinosaurios, pero trae a los mamíferos.',
        special: { n: 'Campo magnético', kind: 'shield', dur: 7,
                   info: 'HECHO · Campo magnético terrestre: desvía el viento solar y protege la atmósfera. Durante 7 segundos la base no recibe daño.' },
        foeSpecial: { n: 'Erupción masiva', info: 'HECHO · Erupciones masivas: hace 252 millones de años los volcanes de Siberia provocaron la mayor extinción conocida. Tus seres vivos retroceden y pierden vida, y llegan más amenazas.' },
        hard: { pace: 0.6, focus: 1.2 },   // en reto el goteo de enemigos se acerca al de los demás niveles y el foco aguanta más
        short: 'Nivel 2: la vida', home: 'earth'
    },
    battle3: {
        kicker: 'Modo batalla · nivel 3',
        title: 'Viajeros contra el desorden',
        // Unidades: viajeros a distinta velocidad (v, en fracciones de c). Todos viven 90 años de su propio reloj (life: 26 s de juego):
        // visto desde lejos, el reloj del más rápido avanza más lento, así que dura más y también actúa más despacio (per va en tiempo propio).
        U: {
            v10: { sym: '.1',  n: 'viajero a 0.1c',  v: 0.10, life: 26, c: '#8fd8ff', r: 10, cost: 15,  hp: 40,  dmg: 8,  per: 0.70,  sp: 0.050, rng: 0.035, cd: 1.2 },
            v50: { sym: '.5',  n: 'viajero a 0.5c',  v: 0.50, life: 26, c: '#5cc8ff', r: 11, cost: 35,  hp: 120, dmg: 13, per: 0.70,  sp: 0.062, rng: 0.035, cd: 2.5 },
            v80: { sym: '.8',  n: 'viajero a 0.8c',  v: 0.80, life: 26, c: '#ffd166', r: 12, cost: 70,  hp: 110, dmg: 26, per: 0.66,  sp: 0.072, rng: 0.14,  cd: 4 },
            v95: { sym: '.95', n: 'viajero a 0.95c', v: 0.95, life: 26, c: '#ff9d85', r: 14, cost: 120, hp: 460, dmg: 20, per: 0.28,  sp: 0.082, rng: 0.035, cd: 7 },
            v99: { sym: '.99', n: 'viajero a 0.99c', v: 0.99, life: 26, c: '#eef1f6', r: 16, cost: 200, hp: 420, dmg: 75, per: 0.225, sp: 0.090, rng: 0.05,  cd: 11, area: 0.06 }
        },
        ORDER: ['v10', 'v50', 'v80', 'v95', 'v99', 'c'], finalColor: '#8fd8ff',
        E: BATTLE_FOES(['calor', 'ruido', 'turbulencia', 'chispa'], ['flame', 'burst', 'vortex', 'bolt']),
        bg: 'warp', hazards: ['worm', 'rogue', 'quasar'],   // se alternan: atajo hipotético, agujero negro errante y chorro de cuásar
        QS: BATTLE_QS3, quizLevel: 3, bestKey: 'lu4d_battle3_best',
        hole: true, noFinal: true,     // el último paso (la velocidad de la luz) no se puede dar
        pace: 1.7,                     // los viajeros envejecen y se pierden: las oleadas van algo más espaciadas
        focusHp: 1000, finalCost: 0, finalFocusDmg: 0, stopIncome: false,
        agedMsg: 'Un viajero cumplió 90 años de su propio reloj antes de llegar. Los rápidos envejecen más despacio vistos desde lejos.',
        L: { chain: 'VELOCIDAD', home: 'TU BASE', foe: 'DESORDEN', locked: 'acelera', done: 'c: inalcanzable con masa' },
        goal: 'Envía viajeros por el carril y apaga el foco de desorden. Cada uno vive 90 años de su propio reloj.',
        introMsg: 'Hecho: un reloj que se mueve rápido o está junto a una gran masa avanza más lento. Metáfora: el desorden dibujado como enemigos; las velocidades están exageradas.',
        startMsg: 'Toca una velocidad para enviar un viajero. El aro que lo rodea es la vida que le queda.',
        upLabel: (el, cost) => `Acelerar → 0${BATTLE_LEVELS.battle3.U[el].sym}c · ${cost}`,
        finalLabel: () => 'c: inalcanzable con masa',
        upMsg: (el, u, last) => `Nuevo ${u.n}: visto desde lejos, su reloj avanza a ×${Math.sqrt(1 - u.v * u.v).toFixed(2)}.` + (last ? ' El siguiente paso sería la velocidad de la luz, pero nada con masa la alcanza: haría falta energía infinita.' : ''),
        finalMsg: '',
        bossMsg: 'El foco de desorden reacciona: ¡llega una turbulencia!',
        pauseMsg: 'La batalla está en pausa. Si aciertas, un destello de luz golpea al desorden.',
        flashMsg: 'Destello de luz: daño a todo el desorden y +40 de energía.',
        winGoal: 'Foco de desorden apagado en',
        winText: 'Es la paradoja de los gemelos: quien viaja rápido o pasa cerca de una gran masa envejece menos que quien se queda. Recuerda: las velocidades y el agujero negro están exagerados para que el efecto se vea.',
        loseGoal: 'El desorden alcanzó tu base.',
        loseHint: 'Pista: los viajeros lentos envejecen antes de llegar. Acelera pronto: los rápidos duran mucho más.',
        special: { n: 'Asistencia gravitatoria', kind: 'boost', dur: 7,
                   info: 'HECHO · Asistencia gravitatoria: una nave gana velocidad al pasar junto a un planeta, como hicieron las Voyager. Durante 7 segundos tus viajeros avanzan al doble de rápido.' },
        foeSpecial: { n: 'Tormenta de radiación', info: 'HECHO · Radiación cósmica: fuera del campo magnético de la Tierra, las partículas de alta energía son un riesgo real para quien viaja. Tus viajeros retroceden y pierden vida, y llega más desorden.' },
        hard: { pace: 0.8, focus: 1.12 },   // aquí los fenómenos frecuentes del reto ayudan al jugador: se compensa con más enemigos y más foco
        short: 'Nivel 3: tu vida', home: 'star'
    },
    battle4: {
        kicker: 'Modo batalla · nivel 4',
        title: 'Ideas contra la confusión',
        // Unidades: ideas con su etiqueta (tag). Las que no son hechos se dibujan con borde punteado y su efecto solo ilustra lo que proponen.
        U: {
            At: { n: 'átomos', tag: 'hecho', c: '#8fd8ff', r: 10, cost: 15, hp: 40, dmg: 8, per: 0.7, sp: 0.085, rng: 0.035, cd: 1.2,
                  info: 'Átomos (hecho): existen y se pueden medir. Borde liso = comprobado.' },
            Te: { n: 'nave de Teseo', tag: 'filosofía', c: '#ffd166', r: 12, cost: 35, hp: 120, dmg: 13, per: 0.8, sp: 0.070, rng: 0.035, cd: 2.5, regen: 7,
                  info: 'Nave de Teseo (filosofía): se repara cambiando sus piezas. ¿Sigue siendo la misma? Ningún experimento puede responderlo.' },
            Cu: { n: 'cuerda', tag: 'hipótesis sin comprobar', c: '#ff9d85', r: 12, cost: 70, hp: 110, dmg: 26, per: 1.1, sp: 0.060, rng: 0.14, cd: 4,
                  modes: [{ l: '∿', dmg: 0.6 }, { l: '∿∿', dmg: 1 }, { l: '∿∿∿', dmg: 1.5 }],
                  info: 'Cuerda (hipótesis sin comprobar): cada forma de vibrar sería una partícula distinta. Aquí cada cuerda sale con una vibración al azar.' },
            Mm: { n: 'muchos mundos', tag: 'interpretación', c: '#c4b5fd', r: 14, cost: 120, hp: 460, dmg: 20, per: 0.9, sp: 0.050, rng: 0.035, cd: 7, ghost: true,
                  info: 'Muchos mundos (interpretación): en otra rama habría otra copia. La ves pasar, pero no toca nada: por eso nadie ha podido comprobarla.' },
            Gp: { n: 'reloj de GPS', tag: 'hecho', c: '#eef1f6', r: 16, cost: 200, hp: 420, dmg: 75, per: 1.6, sp: 0.042, rng: 0.05, cd: 11, area: 0.06,
                  info: 'Reloj de GPS (hecho): corrige la dilatación del tiempo todos los días. Lo comprobado es lo más firme que tenemos.' }
        },
        ORDER: ['At', 'Te', 'Cu', 'Mm', 'Gp', '?'], finalColor: '#94a3b8',
        E: BATTLE_FOES(['rumor', 'mito', 'gran confusión', 'bulo'], ['rumor', 'myth', 'confusion', 'hoax']),   // metáfora: confundir hipótesis con hechos
        bg: 'board', hazards: ['worm', 'multi'],    // agujero de gusano y multiverso son hipótesis: encajan en este nivel
        QS: BATTLE_QS4, quizLevel: 4, bestKey: 'lu4d_battle4_best',
        hole: false, noFinal: true,    // el último paso sería el experimento que decida: todavía no existe
        pace: 1.35,                     // sin agujero negro ni paso final que ayude: oleadas más espaciadas
        focusHp: 1900, finalCost: 0, finalFocusDmg: 0, stopIncome: false,
        foot: 'BORDE LISO: HECHO · PUNTEADO: SIN COMPROBAR',
        L: { chain: 'IDEAS', home: 'LO QUE SABEMOS', foe: 'CONFUSIÓN', locked: 'explora', done: 'Falta el experimento' },
        goal: 'Envía ideas por el carril y apaga el foco de confusión. Fíjate en la etiqueta de cada una.',
        introMsg: 'Aquí hay hechos, hipótesis, una interpretación y una pregunta de filosofía. Lo que hace cada unidad solo ilustra la idea: no prueba nada.',
        startMsg: 'Toca una idea para enviarla. La primera vez verás qué tipo de idea es.',
        upLabel: (el, cost) => `Explorar → ${el} · ${cost}`,
        finalLabel: () => 'Falta el experimento',
        upMsg: (el, u, last) => `Nueva idea: ${u.n} (${u.tag}).` + (last ? ' El siguiente paso sería el experimento que decida entre estas ideas: todavía no existe.' : ''),
        finalMsg: '',
        bossMsg: 'El foco reacciona: ¡llega una gran confusión!',
        pauseMsg: 'La batalla está en pausa. Si aciertas, un destello aclara la confusión.',
        flashMsg: 'Destello: daño a toda la confusión y +40 de energía.',
        winGoal: 'Foco de confusión apagado en',
        winText: 'Distinguir un hecho de una hipótesis, una interpretación o una pregunta de filosofía es parte de pensar como científico. Las cuerdas y los muchos mundos siguen sin comprobarse; la nave de Teseo no se puede medir.',
        loseGoal: 'La confusión alcanzó lo que sabemos.',
        loseHint: 'Pista: explora pronto ideas nuevas. La nave de Teseo se repara sola y el reloj de GPS es la unidad más firme.',
        special: { n: 'Experimento decisivo', kind: 'blast', reach: 1, dmg: 55, stun: 1,
                   info: 'HECHO · Experimento decisivo: en 1919 un eclipse permitió medir cuánto desvía el Sol la luz de las estrellas, y la relatividad general pasó la prueba. Un buen experimento golpea a toda la confusión del carril.' },
        foeSpecial: { n: 'Ola de desinformación', info: 'METÁFORA DEL JUEGO · La confusión contraataca: tus ideas retroceden y pierden fuerza, y llegan más rumores. Se responde con evidencia, no con más ruido.' },
        hard: { pace: 0.8 },   // en reto las copias del multiverso favorecen a quien tiene más unidades: algo más de presión
        short: 'Nivel 4: ideas', home: 'star'
    }
};
