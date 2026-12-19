// Línea de Universo 4D · js/teachers.js
// Direcciones públicas y guía didáctica para docentes.
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

/**
 * GUÍA DIDÁCTICA PARA DOCENTES (contenido fijo; se abre con #docentes en la URL)
 */
// Cada copia enlaza a sí misma: en GitHub Pages usa su propia dirección; en claude.ai (marco aislado) usa la del artifact
const ON_PAGES = /\.github\.io$/.test(location.hostname);
const GAME_URL = ON_PAGES ? (location.origin + location.pathname) : 'https://claude.ai/artifact/7h3a2YswLznr2no7zcsXZk';
const TEACHERS_URL = GAME_URL + '#docentes';
const TEACHERS_HTML = `
    <h3>Ficha rápida</h3>
    <div class="card"><dl class="kv">
        <dt>Nivel</dt><dd>3.º de secundaria y bachillerato (15 a 18 años)</dd>
        <dt>Modos</dt><dd><b>Batalla</b> (modo principal, tarjeta «Batalla» de la portada): cuatro niveles de dos a tres minutos cada uno, con fenómenos que cambian las reglas, calificación de una a tres estrellas y tres dificultades (fácil, normal y reto). <b>Recorrido 3D</b> (tarjeta «Recorrido 3D» o «3D» junto a cada nivel): la vida de 0 a 90 años, con cuestionario antes y después.</dd>
        <dt>Duración</dt><dd>Batalla: 10 a 15 min los cuatro niveles. Recorrido 3D: 15 a 20 min por partida completa (10 sin prólogos). Sesión de 50 min.</dd>
        <dt>Dispositivos</dt><dd>Celular, tableta o computadora con navegador actualizado. Sin registro ni instalación.</dd>
        <dt>Niveles</dt><dd>1 El universo · 2 La Tierra y la vida · 3 Tu vida · 4 Ideas en la frontera (filosofía e hipótesis, para debate). Se pueden jugar por separado y el avance se guarda en el dispositivo.</dd>
        <dt>Organización</dt><dd>Individual o en parejas (una persona juega y la otra registra; se turnan en cada nivel).</dd>
        <dt>Enlace</dt><dd><a href="${GAME_URL}" target="_blank" rel="noopener">${GAME_URL.replace('https://', '')}</a></dd>
        <dt>Temas</dt><dd>Historia del universo, la Tierra y la vida; dilatación del tiempo, conos de luz, entropía, origen de los elementos</dd>
    </dl></div>
    <p>La secuencia didáctica principal usa la <b>batalla</b>, que es lo primero que encuentra el alumnado. Más abajo hay una secuencia alternativa con el <b>recorrido 3D</b>, el modo que incluye cuestionario antes y después. En el recorrido, el alumnado inicia con cuatro prólogos en orden cronológico (el Big Bang, el cosmos, el origen estelar de sus átomos y la historia de la Tierra y la vida) y recorre 6 etapas de vida (0 a 90 años). Si falta tiempo, el botón «Saltar al nacimiento» omite los prólogos. A los 29 elige la <b>vida veloz</b> (rápida, cerca de un agujero negro) o la <b>vida tranquila</b> (lenta, lejos). Al final compara su tiempo propio con los 90 años de un reloj lejano.</p>

    <h3>Objetivos de aprendizaje</h3>
    <ol>
        <li>Explicar que el tiempo propio depende de la velocidad y de la cercanía a una gran masa.</li>
        <li>Leer un diagrama de espacio-tiempo: vertical = tiempo, horizontal = espacio.</li>
        <li>Justificar por qué ninguna trayectoria sale de su cono de luz.</li>
        <li>Relacionar el orden de un ser vivo con la exportación de entropía (2.ª ley).</li>
        <li>Describir que los átomos del cuerpo se conservan y que casi todos se formaron en estrellas.</li>
        <li>Distinguir entre hecho comprobado, interpretación y metáfora.</li>
        <li>Explicar por qué una estrella gana energía al fusionar núcleos ligeros y deja de ganarla al llegar al hierro.</li>
        <li>Ordenar los grandes grupos de seres vivos según el momento en que aparecieron.</li>
    </ol>

    <h3>Vinculación curricular SEP</h3>
    <p>Refuerza contenidos oficiales de energía, movimiento, materia y Universo. La relatividad no está explícita en los programas fundamentales: úsese como ampliación o cierre.</p>
    <div class="card"><b>Secundaria 2.º (Física)</b> · <a href="https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/08/7.pdf" target="_blank" rel="noopener">Programa sintético Fase 6</a><br>
        Interacciones en fenómenos relacionados con la fuerza y el movimiento → <span class="muted">batalla, nivel 3 (viajeros); recorrido, Juventud: velocidad y dilatación</span><br>
        Composición del Universo y Sistema Solar → <span class="muted">batalla, nivel 1 (fusión y agujero negro); recorrido, prólogo del origen estelar de los átomos</span><br>
        Estructura, propiedades y características de la materia → <span class="muted">composición atómica del cuerpo</span></div>
    <div class="card"><b>Bachillerato 2.º semestre</b> · <a href="https://cdn.uach.mx/pe/2024/fen/1413/EGB0206.pdf" target="_blank" rel="noopener">Conservación de la energía y sus interacciones con la materia</a> (MCCEMS)<br>
        La energía no se crea ni se destruye; se degrada a formas de menor utilidad; cambios irreversibles → <span class="muted">Plenitud y Trascendencia</span></div>
    <div class="card"><b>Bachillerato 3.er semestre</b> · <a href="https://dgb.sep.gob.mx/storage/recursos/2023/08/guD5xPmdBe-Ecosistemas-interacciones-energia-y-dinamica-CNEYT-III.pdf" target="_blank" rel="noopener">Ecosistemas: interacciones, energía y dinámica</a> (MCCEMS)<br>
        La materia circula entre organismos vivos y no vivos → <span class="muted">batalla, nivel 2 (historia de la vida); recorrido, final: los átomos regresan a la biosfera</span></div>

    <h3>Los cuatro niveles de la batalla</h3>
    <p>Es lo que abre la tarjeta «Batalla» de la portada y cada nivel de la lista. Es un juego de defensa en un carril; su avance (niveles ganados y mejor tiempo) se guarda aparte del avance del recorrido 3D. Cada partida dura de dos a tres minutos. El botón «Pregunta» pausa el juego y, al terminar, la pantalla dice cuántas preguntas se acertaron. No incluye cuestionario antes y después: por eso la secuencia usa una hoja de predicciones.</p>
    <ol>
        <li><b>Nivel 1, la estrella:</b> hay que fusionar H → He → C → O → Si para ganar energía. Cerca del agujero negro todo se mueve más lento (dilatación gravitacional). Llegar al hierro provoca la supernova y la estrella deja de producir energía.</li>
        <li><b>Nivel 2, la vida:</b> los seres vivos se desbloquean en el orden en que aparecieron (bacterias, células con núcleo, trilobites, anfibios, dinosaurios). El asteroide de hace 66 millones de años elimina a los dinosaurios y da paso a los mamíferos.</li>
        <li><b>Nivel 3, tu vida:</b> viajeros a 0.1c, 0.5c, 0.8c, 0.95c y 0.99c. Cada uno vive 90 años de su propio reloj (el aro que lo rodea); los lentos envejecen antes de llegar y los rápidos duran mucho más, como en la paradoja de los gemelos. El último paso, la velocidad de la luz, aparece bloqueado: nada con masa la alcanza.</li>
        <li><b>Nivel 4, ideas en la frontera:</b> cada unidad lleva su etiqueta: átomos y reloj de GPS (hechos, borde liso), nave de Teseo (filosofía), cuerda (hipótesis) y muchos mundos (interpretación), estas tres con borde punteado. El último paso, «el experimento», aparece bloqueado porque todavía no existe.</li>
    </ol>
    <p><b>Fenómenos, oleadas y dificultad.</b> Durante la partida aparecen fenómenos que cambian las reglas unos segundos. Siempre avisan cuatro segundos antes y dicen entre paréntesis si son un hecho o una hipótesis:</p>
    <ul>
        <li><b>Agujero negro errante (hecho; niveles 1 y 3):</b> cruza el carril hacia la base. Cerca de él los relojes van hasta la mitad de rápido, y con ellos la producción de energía y el despliegue de unidades. Lo que toca su centro, sea del jugador o del enemigo, tiene tres salidas al azar: pasar rozando (55 %), ser tragado (25 %; deja un poco de energía) o cambiar de bando (20 %). Tragar es un hecho; el cambio de bando es una licencia del juego y el propio juego lo dice. Conviene no enviar unidades mientras el agujero negro pasa frente a la base.</li>
        <li><b>Magnetar (hecho; nivel 1):</b> lanza tres llamaradas, una cada 2.4 segundos. Cada una quita el 10 % de la vida máxima y aturde 0.7 segundos a todo el carril, de los dos bandos. Conviene guardar energía y desplegar justo después de una llamarada. Sirve para hablar de qué queda cuando muere una estrella.</li>
        <li><b>Antimateria (hecho, con licencia del juego; nivel 1):</b> dura 8.4 segundos y cada 2.6 se aniquila un par: la unidad más adelantada del jugador y el enemigo más adelantado desaparecen a la vez, valgan lo que valgan, y el jugador recibe 14 de energía. Si falta uno de los dos, no pasa nada. Conviene mandar por delante la unidad más barata. Son hechos que la antimateria existe (Dirac la predijo en 1928 y Anderson halló el positrón en 1932), que materia y antimateria se aniquilan y que su masa se convierte en energía; que caiga como lluvia sobre el carril es una licencia del juego. Sirve para hablar de E = mc², de la tomografía PET y de una pregunta abierta: por qué el universo quedó hecho de materia.</li>
        <li><b>Chorro de cuásar (hecho; nivel 3):</b> una franja del carril (se ve desde el aviso) brilla 1.8 segundos de cada 3. Lo que esté dentro mientras brilla pierde el 30 % de su vida máxima por segundo, sea de quien sea.</li>
        <li><b>Invasión del multiverso (hipótesis; nivel 4):</b> al abrirse, cada combatiente del carril (hasta ocho por bando) recibe una copia con la mitad de su vida; a los 10 segundos las copias se desvanecen. Favorece a quien tenga más unidades en el carril en ese momento. El multiverso es una hipótesis sin pruebas, y que las ramas se crucen es una licencia del juego: el aviso lo dice.</li>
        <li><b>Glaciación global (hecho; nivel 2):</b> la «Tierra bola de nieve» de hace entre 720 y 635 millones de años. La energía se produce a ×0.6 mientras dura.</li>
        <li><b>Agujero de gusano (hipótesis; niveles 3 y 4):</b> une un punto cercano al foco con otro cercano a la base. Funciona en los dos sentidos: el enemigo lo usa para llegar antes y las unidades propias para llegar al foco. Se dibuja con línea punteada porque nunca se ha observado ninguno.</li>
    </ul>
    <p><b>Movimientos especiales.</b> La base tiene uno por nivel, en un botón propio que no cuesta energía y se recarga en 40 segundos (el primero está listo a los 20): <b>Llamarada solar</b> (nivel 1; daña y aturde al desorden de la mitad cercana del carril), <b>Campo magnético</b> (nivel 2; la base no recibe daño 7 segundos), <b>Asistencia gravitatoria</b> (nivel 3; los viajeros avanzan al doble 7 segundos) y <b>Experimento decisivo</b> (nivel 4; golpea a toda la confusión). Los cuatro son hechos. El foco enemigo contraataca al bajar del 70 % y del 35 % de su vida (en fácil, una sola vez, al 40 %): avisa tres segundos antes y después empuja y daña a todas las unidades (12 %, 15 % o 20 % de su vida máxima en fácil, normal y reto) y manda refuerzos. En los niveles 2 y 3 el contraataque es un hecho (erupciones masivas, radiación cósmica); en los niveles 1 y 4 es una metáfora del juego, y el aviso lo dice.</p>
    <p><b>Informe del alumno.</b> En la portada, «Progreso e informe» (y «Ver informe» al terminar cada batalla) reúne lo jugado en ese dispositivo: batallas ganadas, aciertos por tema con la marca «a reforzar» (menos del 60 % con al menos dos respuestas), y cada pregunta fallada con su respuesta correcta y su explicación. Se puede imprimir o guardar como PDF, copiar como texto y borrar. El nombre es opcional. <b>Nada se envía a ningún servidor</b>: los datos viven solo en el navegador de ese dispositivo, así que conviene imprimir o copiar el informe antes de cambiar de equipo.</p>
    <p><b>Preguntas.</b> Cada nivel tiene al menos once preguntas propias y no repite ninguna hasta agotarlas. Cuando acaba de ocurrir un fenómeno, un movimiento especial o un contraataque, la siguiente pregunta trata de eso («Pregunta sobre lo que acaba de pasar»): es el mejor momento para pedirla.</p>
    <p><b>Tutorial, logros y reto del día.</b> La primera vez que se juega el nivel 1 hay un tutorial de cuatro pasos (enviar una unidad, mejorar, preguntar y usar el movimiento especial); mientras dura no llegan oleadas ni fenómenos. Hay doce logros (por ejemplo, ganar con la base al 90 % o acertar todas las preguntas) y un <b>reto del día</b>: un nivel con una condición especial que es la misma para todo el grupo ese día, útil como actividad de cierre. El reto del día no cambia los mejores tiempos ni las estrellas.</p>
    <p><b>Campaña «Del primer vuelo a las estrellas».</b> Es un modo aparte de la batalla: el alumno pilota una nave en vertical arrastrando el dedo por el campo (o con las flechas del teclado); la nave dispara sola y el «pulso» se lanza tocando su botón sobre el campo o con la tecla X, así que no hace falta mantener nada pulsado. Son ocho capítulos de entre 70 y 96 segundos más su obstáculo final, partidos en tres etapas que se cierran con un dato comprobado, y cada uno con una ficha que distingue tres clases de contenido: <b>hecho</b> (1903 primer vuelo, 1947 barrera del sonido, 1957–1961 órbita, 1969 Luna, 1977 sondas), <b>hipótesis</b> (velas de luz hacia otra estrella) y <b>ficción</b> (naves generacionales y una humanidad dispersa un millón de años después, siempre con el dato real en que se apoya). El narrador es un cronista inventado y los obstáculos convertidos en enemigos son una metáfora. Las naves de escolta que se compran como mejora son también una licencia del juego: ninguna de las naves históricas voló acompañada así. La mecánica de cada época enseña su física: el viento empuja el avión, la onda de choque solo se cruza por su hueco, los pozos de gravedad curvan los disparos y el polvo relativista llega casi sin aviso. Al terminar cada capítulo hay una pregunta que queda en el informe; acertarla da energía para mejoras y un «pulso». En la ficha, cada época ofrece además una <b>idea</b> de quienes la hicieron posible (los Wright, Mach, Tsiolkovski, Margaret Hamilton, Minovitch y Flandro, Maxwell y Lébedev, Bernal y O’Neill, Einstein): el alumno lee quién la tuvo y qué dice, y al adoptarla cambia el vuelo con un efecto que el juego presenta como metáfora; el informe cuenta cuántas adoptó. También hay un <b>arsenal</b> de ocho <b>complementos de armas conceptuales</b>, uno por época (hélices de los Wright, estampido sónico, satélite en órbita, láser, corrección de rumbo de las Voyager, antimateria, escudo magnético y un microagujero negro): cada uno se presenta con el concepto real en que se basa y su etiqueta (cinco hechos, dos hipótesis y una ficción), se compra una vez con energía y la nave lleva uno equipado. Su efecto es una metáfora: ninguna de esas naves llevó armas. Sirve para preguntar al grupo qué parte de cada arma es física comprobada y qué parte es licencia del juego. Si la nave cae se reintenta el capítulo con el casco reforzado. «Elegir capítulo» permite repetir en clase cualquiera ya alcanzado. Actividad sugerida: tras jugar, pedir al grupo que clasifique cinco frases de las fichas en hecho, hipótesis o ficción y justifique por qué.</p>
    <p><b>Contraste alto.</b> El botón «Contraste alto» de la portada (o la preferencia del sistema) aclara textos y bordes, quita el fondo animado de la batalla y añade una flecha blanca bajo cada figura (▶ propia, ◀ enemiga), para que el bando no dependa del color.</p>
    <p>Además llegan <b>oleadas numeradas</b>, cada una con un enemigo más, y un enemigo veloz que se cuela si no queda defensa cerca de la base. Al ganar se obtienen de una a tres <b>estrellas</b>: una por ganar, otra por conservar al menos la mitad de la base y otra por acertar al menos dos de cada tres preguntas (con un mínimo de tres preguntas). Antes de empezar cada batalla se elige la <b>dificultad</b>, que se recuerda en el dispositivo: en <b>fácil</b> la base aguanta un 30 % más, el foco un 20 % menos, y las oleadas y los fenómenos llegan más espaciados; <b>normal</b> es la partida equilibrada; en <b>reto</b> el foco aguanta un 50 % más, las oleadas llegan antes y los fenómenos se repiten más. Sugerencia: fácil para primaria o para una primera partida, normal para secundaria y bachillerato, y reto para quien ya ganó. Las estrellas se obtienen igual en las tres; el mejor tiempo se guarda por separado para cada dificultad y la portada muestra los tres. En la misma pantalla están los botones «Sonido: sí/no» y «Música: sí/no», que se pueden apagar por separado: útil si el grupo juega sin audífonos. La música se genera en el propio juego, cambia con cada nivel y se vuelve más intensa durante las oleadas y cuando la base está en peligro. La tercera estrella sirve como meta de clase: no se consigue sin contestar preguntas.</p>
    <p><b>Aclaración para el grupo:</b> el «desorden», la «extinción» y la «confusión» aparecen como enemigos solo como metáfora, y que el agujero negro errante cambie de bando a una unidad es una licencia del juego. La fusión, la dilatación del tiempo y el orden y las fechas de la historia de la vida sí son hechos. En el nivel 4, lo que hace cada unidad solo ilustra la idea: que la copia de «muchos mundos» se vea en pantalla no significa que exista.</p>

    <h3>Secuencia didáctica con la batalla (50 min)</h3>
    <p><b>Antes (10 min): hoja de predicciones</b></p>
    <ol>
        <li>Pregunta detonadora: «Si dos gemelos nacen el mismo día, ¿siempre tendrán la misma edad?». Anota respuestas sin corregir.</li>
        <li>Cada estudiante escribe en su cuaderno cuatro predicciones, una por nivel, sin consultar a nadie:
            <br>P1. ¿Hasta qué elemento puede una estrella ganar energía fusionando: helio, hierro u oro?
            <br>P2. Ordena del más antiguo al más reciente: dinosaurios, bacterias, mamíferos grandes, trilobites.
            <br>P3. Dos viajeros salen a la vez, uno a 0.1c y otro a 0.99c. ¿Cuál llega más lejos antes de cumplir 90 años de su propio reloj?
            <br>P4. ¿Cuáles de estas ideas son hechos medidos: los átomos, las cuerdas, los muchos mundos, el reloj de los satélites GPS?
            <br>P5 (opcional). Agujero negro y agujero de gusano: ¿cuál se ha observado?</li>
        <li>Acuerda con el grupo la dificultad (fácil, normal o reto; se elige antes de «Empezar batalla») para que los marcadores sean comparables. Forma parejas y explica los cuatro botones (enviar unidades, mejorar, «Pregunta» y el movimiento especial) y los avisos: cada fenómeno se anuncia cuatro segundos antes y dice si es hecho o hipótesis.</li>
    </ol>
    <p><b>Durante (20 min): cuatro batallas</b></p>
    <ol>
        <li>Juegan los niveles 1 a 4 en orden (tarjeta «Batalla»; al ganar aparece «Siguiente»). Si pierden, «Reintentar». Quien no juega, registra.</li>
        <li>En cada nivel usan «Pregunta» al menos tres veces y anotan el marcador final («Acertaste X de Y preguntas») y las estrellas. Al terminar, «Ver informe» muestra los temas a reforzar de cada pareja. Meta de clase: tres estrellas en al menos un nivel; la tercera solo se obtiene acertando dos de cada tres preguntas.</li>
        <li>Anotan una observación por nivel:
            <br>Nivel 1: el factor «su reloj ×…» de la unidad que llegó más cerca del agujero negro, y qué pasó con la energía al llegar al hierro.
            <br>Nivel 2: el orden en que se desbloquearon los seres vivos y qué cambió con el asteroide.
            <br>Nivel 3: qué viajeros desaparecieron antes de llegar y cuál duró más.
            <br>Nivel 4: qué unidades tenían borde liso y cuáles punteado.
            <br>Fenómenos: qué marcó «energía ×…» al pasar el agujero negro errante (niveles 1 y 3) y quién aprovechó mejor el agujero de gusano (niveles 3 y 4). También: cuándo convino desplegar frente al magnetar (nivel 1) o al chorro de cuásar (nivel 3), qué unidad convino mandar por delante durante la antimateria (nivel 1), y a quién ayudó la invasión del multiverso (nivel 4).</li>
        <li>Si falta tiempo, prioriza los niveles 1 y 3 (dilatación del tiempo). Quien termine antes repite en dificultad reto el nivel que ganó o abre la «Guía científica» y prepara la explicación de un concepto.</li>
    </ol>
    <p><b>Después (20 min): contrastar y explicar</b></p>
    <ol>
        <li>Cada pareja compara sus cuatro predicciones con lo que observó y marca cuáles cambiaría. Respuestas: P1 hierro; P2 bacterias, trilobites, dinosaurios, mamíferos grandes; P3 el de 0.99c; P4 los átomos y el reloj de GPS; P5 el agujero negro (el de gusano es una hipótesis).</li>
        <li>Puesta en común con las preguntas de reflexión de la batalla (abajo).</li>
        <li>Separen en el pizarrón lo que en el juego es hecho y lo que es metáfora (ver la aclaración de arriba).</li>
        <li>Regresa a la pregunta detonadora: ¿cambió alguna respuesta? Cierre: el efecto es real pero está exagerado; en la Tierra la gravedad resta unos 2 segundos en 90 años.</li>
    </ol>
    <p><b>Evidencia:</b> la hoja de predicciones con sus correcciones (antes → después), el registro de observaciones y los marcadores de preguntas y estrellas de cada nivel. Complementa con un párrafo que explique, con una observación propia del juego, por qué un reloj junto al agujero negro o a gran velocidad marca menos tiempo. La batalla no guarda respuestas por estudiante: el registro es en papel.</p>
    <p class="muted">Si prefieres evidencia registrada por el propio juego, usa la secuencia alternativa: el recorrido 3D hace tres preguntas antes y después de cada nivel y muestra los aciertos «antes → después».</p>

    <h3>Secuencia alternativa con el recorrido 3D (50 min)</h3>
    <p><b>Antes (10 min)</b></p>
    <ol>
        <li>Pregunta detonadora: «Si dos gemelos nacen el mismo día, ¿siempre tendrán la misma edad?». Anota respuestas sin corregir.</li>
        <li>Dibuja un eje vertical (tiempo) y uno horizontal (espacio); que tracen la línea de alguien sentado y la de alguien que corre.</li>
        <li>Divide el grupo: equipo Veloz y equipo Tranquilo (cada uno elegirá esa rama a los 29 años).</li>
    </ol>
    <p><b>Durante (20 min)</b></p>
    <ol>
        <li>Cada estudiante juega una partida y elige el camino de su equipo a los 29 años.</li>
        <li>Anotan v/c y dτ/dt de la barra superior en al menos tres edades.</li>
        <li>Anotan su tiempo propio τ de la pantalla final.</li>
        <li>Quien termine antes abre el botón «?» y explica un concepto al grupo.</li>
    </ol>
    <p><b>Después (20 min)</b></p>
    <ol>
        <li>Registra los τ de cada equipo y calcula el promedio por camino.</li>
        <li>Discute las preguntas de reflexión.</li>
        <li>Regresa a la pregunta detonadora: ¿cambió alguna respuesta?</li>
        <li>Cierre: el efecto es real pero exagerado; en la Tierra la gravedad resta unos 2 segundos en 90 años.</li>
    </ol>
    <p><b>Evidencia:</b> cada nivel hace 3 preguntas propias antes de jugarlo (con opción «No lo sé») y las repite al terminar; la pantalla muestra los aciertos «antes → después» de ese nivel. Complementa con un párrafo que explique, con sus datos, por qué su τ fue menor que 90 años.</p>

    <h3>Preguntas de reflexión</h3>
    <p class="muted">Toca cada pregunta para ver la respuesta esperada. Las nueve primeras son de la batalla; las demás, del recorrido 3D (valores aproximados: vida tranquila ≈ 78 años, vida veloz ≈ 58).</p>
    ${[
        ['Batalla, nivel 1: ¿por qué no convenía llegar al hierro demasiado pronto?', 'Porque fusionar hierro no da energía: la estrella estalla y deja de producir. Conviene hacerlo solo como golpe final, con energía guardada.'],
        ['Batalla, nivel 1: ¿por qué tus unidades tardaban tanto en rematar el foco?', 'Junto al agujero negro, visto desde lejos, todo ocurre más despacio: moverse y atacar. Es la dilatación gravitacional, √(1 − r_s/r).'],
        ['Batalla, nivel 2: ¿qué grupo apareció primero y qué cambió con el asteroide?', 'Primero las bacterias, hace al menos 3 500 millones de años. El asteroide de hace 66 millones de años acabó con los dinosaurios (salvo las aves) y los mamíferos ocuparon su lugar.'],
        ['Batalla, nivel 3: ¿por qué los viajeros lentos no llegaban?', 'Todos viven 90 años de su propio reloj. El reloj del viajero lento avanza casi al ritmo del reloj lejano y se le acaba la vida en el camino; el del rápido avanza mucho más despacio visto desde fuera.'],
        ['Batalla, nivel 3: ¿por qué el botón de la velocidad de la luz está bloqueado?', 'Nada con masa alcanza c: la energía necesaria crece sin límite al acercarse.'],
        ['Batalla, nivel 4: ¿qué unidades eran hechos y cómo lo sabes?', 'Los átomos y el reloj de GPS (borde liso): se han medido. La cuerda es una hipótesis, muchos mundos una interpretación y la nave de Teseo una pregunta de filosofía: ninguna tiene un experimento que la decida.'],
        ['Batalla, fenómenos: ¿por qué bajó tu producción de energía cuando pasó el agujero negro errante?', 'Porque la base quedó dentro de su pozo gravitacional: visto desde lejos, su reloj corrió más despacio, y con él todo lo que hace. Es la misma fórmula, √(1 − r_s/r). Los agujeros negros errantes existen: en 2022 se midió la masa de uno por microlente gravitacional.'],
        ['Batalla, fenómenos: el agujero negro errante tragó unas unidades y cambió de bando a otras. ¿Qué parte es física real?', 'Que las trague: lo que cruza el horizonte de sucesos no vuelve a salir, y la materia que cae se calienta y brilla (por eso el juego da un poco de energía). El cambio de bando no ocurre en la realidad: es una licencia del juego, igual que dibujar el desorden como enemigos.'],
        ['Batalla, fenómenos: magnetar, chorro de cuásar e invasión del multiverso. ¿Cuáles se han observado y cuál no?', 'El magnetar y el chorro de cuásar son hechos: se han medido llamaradas de magnetares (la de 2004 alteró la ionosfera terrestre) y se han fotografiado chorros como el de M87. El multiverso es una hipótesis sin ninguna observación; que sus copias entren al carril es una licencia del juego.'],
        ['Batalla, fenómenos: el agujero de gusano se dibuja con línea punteada. ¿Por qué? ¿A quién ayudó más?', 'Porque es una hipótesis: aparece en las ecuaciones de la relatividad general, pero nunca se ha observado ninguno. En el juego funciona en los dos sentidos: ayuda al enemigo si no queda defensa cerca de la base, y a quien lo aprovecha para llegar al foco.'],
        ['¿Qué camino acumuló menos tiempo propio y por qué?', 'La vida veloz: se mueve más rápido (hasta 0.84c) y pasa más cerca del agujero negro; ambas cosas hacen que su reloj avance más lento.'],
        ['¿Por qué ambos equipos tienen el mismo τ hasta los 29 años?', 'Comparten la misma trayectoria hasta la bifurcación: el tiempo propio depende del camino recorrido.'],
        ['Si dτ/dt = 0.80, ¿cuántos años vives mientras el reloj lejano avanza 10?', '8 años: 10 × 0.80.'],
        ['¿Por qué la línea nunca sale del cono de luz?', 'Nada con masa alcanza la velocidad de la luz; el borde del cono representa v = c.'],
        ['En la Adolescencia, ¿por qué no pudiste tocar algunos eventos?', 'Estaban fuera de tu cono de luz futuro: llegar a ellos exigiría una señal más rápida que la luz. Son eventos causalmente desconectados de ti.'],
        ['En el Big Bang del juego, ¿qué pasos son hechos y cuáles hipótesis? ¿Cómo lo sabes?', 'Hechos: la formación de hidrógeno y helio y el fondo cósmico de microondas, porque se han medido. Hipótesis: la fluctuación del vacío («de la nada») y las cuerdas, porque no hay experimentos que las confirmen. La inflación tiene apoyo indirecto.'],
        ['En la fábrica de estrellas, ¿por qué empiezas con hidrógeno en lugar de fabricarlo?', 'Porque el hidrógeno no se forjó en estrellas: se formó en el Big Bang. Las estrellas lo usan como combustible.'],
        ['¿Por qué la fábrica de estrellas termina en el hierro?', 'Fusionar hierro no libera energía: la consume. La estrella deja de sostenerse, colapsa y estalla como supernova.'],
        ['¿Quién es «el gemelo que envejece menos» en la vida real?', 'Los astronautas y los relojes de los satélites GPS, que se corrigen porque sin ajuste se desfasarían unos 38 microsegundos por día.'],
        ['¿Cómo mantiene un ser vivo su orden sin violar la 2.ª ley?', 'Exporta entropía al entorno (calor, desechos); la entropía total del universo aumenta.'],
        ['¿Qué pasa con tus átomos al final? ¿Desaparecen?', 'No: se conservan y se dispersan; vuelven a la biosfera. El hidrógeno viene del Big Bang y casi todo lo demás, de estrellas.'],
        ['Señala una metáfora del juego y explica por qué no es un hecho.', 'La bifurcación a los 29 años (las decisiones humanas no son mediciones cuánticas) o el teseracto (decoración, no el espacio-tiempo real).']
    ].map(([q, a]) => `<details class="card"><summary>${q}</summary><p>${a}</p></details>`).join('')}

    <h3>Errores comunes del alumnado</h3>
    ${[
        ['«El tiempo es igual para todos.»', 'Cada objeto tiene su propio tiempo, según su velocidad y la gravedad.', 'Comparar los τ de ambos equipos.'],
        ['«La dilatación es solo una teoría.»', 'Se ha medido con muones, relojes atómicos en aviones y satélites GPS.', 'Botón «?» → Dilatación gravitacional.'],
        ['«El viajero siente su tiempo lento.»', 'Nadie siente su reloj distinto; la diferencia aparece al comparar relojes.', 'τ es una cifra, no cámara lenta.'],
        ['«Con suficiente energía se supera la luz.»', 'La energía necesaria crece sin límite al acercarse a c.', 'Conos de luz y modo taquión («imaginario»).'],
        ['«Al morir, los átomos se destruyen.»', 'Materia y energía se conservan; los átomos se dispersan.', 'Etapa 5 y pantalla final.'],
        ['«El Big Bang fue una explosión en un punto del espacio.»', 'No hubo un centro: se expandió el espacio mismo, en todas partes a la vez.', 'Prólogo I y botón «?» → El Big Bang.'],
        ['«La ciencia ya sabe que el universo salió de la nada.»', 'Es una hipótesis. La «nada» de los físicos es un vacío cuántico con leyes, y no hay evidencia.', 'Etiqueta «Hipotético» en la guía «?».'],
        ['«El teseracto es el espacio-tiempo.»', 'Es un hipercubo de 4 dimensiones espaciales; el tiempo no es una dimensión espacial más.', 'Etiqueta «Metáfora» en la guía «?».']
    ].map(([idea, fis, uso]) => `<div class="card"><b>${idea}</b><br>${fis}<br><span class="muted">En el juego: ${uso}</span></div>`).join('')}

    <h3>Actividad de laboratorio (15 min)</h3>
    <p>El botón «Laboratorio» de la portada deja elegir velocidad y distancia al agujero negro, <b>predecir</b> el tiempo propio y comprobarlo con la fórmula.</p>
    <ol>
        <li>Reto 1: ¿a qué velocidad envejeces exactamente la mitad (45 años)? (Respuesta: v ≈ 0.866c.)</li>
        <li>Reto 2: sin moverte, ¿a qué distancia del agujero negro envejeces la mitad? (Respuesta: r ≈ 1.33 r_s.)</li>
        <li>Reto 3: encuentra dos combinaciones distintas que den el mismo τ y explica por qué.</li>
    </ol>

    <h3>Reto extra: Modo Taquión</h3>
    <p>Modo secreto para quien termine antes. No lo reveles al inicio: funciona mejor como descubrimiento.</p>
    <ol>
        <li><b>Activación:</b> en la pantalla de inicio, tocar 5 veces la etiqueta «Simulación Relativista • 4D».</li>
        <li><b>Qué cambia:</b> dτ/dt muestra «imaginario» y aparece un botón para retroceder en el tiempo.</li>
        <li><b>Por qué:</b> con v &gt; c, √(1 − v²/c²) es la raíz de un número negativo.</li>
    </ol>
    <p><b>Para investigar:</b> ¿qué son los taquiones y se han observado? (Hipotéticos; nunca detectados.) Si enviaras un mensaje más rápido que la luz, ¿qué paradoja ocurriría? (El efecto llegaría antes que la causa.)</p>

    <h3>Fuentes</h3>
    <ol>
        <li>SEP. <a href="https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/08/7.pdf" target="_blank" rel="noopener">Programa Sintético de la Fase 6 (secundaria)</a>.</li>
        <li>SEP, MCCEMS. <a href="https://cdn.uach.mx/pe/2024/fen/1413/EGB0206.pdf" target="_blank" rel="noopener">Conservación de la energía y sus interacciones con la materia</a>.</li>
        <li>SEP, MCCEMS. <a href="https://dgb.sep.gob.mx/storage/recursos/2023/08/guD5xPmdBe-Ecosistemas-interacciones-energia-y-dinamica-CNEYT-III.pdf" target="_blank" rel="noopener">Ecosistemas: interacciones, energía y dinámica</a>.</li>
    </ol>`;

/** Copia texto desde un clic (API moderna con respaldo) */
function copyText(text, okMsg) {
    const fallback = () => {
        const t = document.createElement('textarea');
        t.value = text; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); showToast(okMsg, 'text-amber-300'); }
        catch (e) { showToast('Copia la dirección manualmente', 'text-amber-300'); }
        document.body.removeChild(t);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(okMsg, 'text-amber-300')).catch(fallback);
    } else {
        fallback();
    }
}

let teachersReady = false;
function setupTeachers() {
    if (teachersReady) return;
    teachersReady = true;
    const modal = document.getElementById('modal-teachers');
    document.getElementById('teachers-body').innerHTML = TEACHERS_HTML;
    document.getElementById('teachers-url').textContent = TEACHERS_URL;
    let pausedByTeachers = false;
    let returnFocus = null;

    const open = (fromHash) => {
        returnFocus = document.activeElement;
        pausedByTeachers = !isPaused;
        isPaused = true;
        document.getElementById('screen-intro').classList.add('hidden');
        modal.classList.remove('hidden');
        document.getElementById('teachers-body').scrollTop = 0;
        if (!fromHash) { try { location.hash = 'docentes'; } catch (e) { /* marco sin hash */ } }
        document.getElementById('btn-close-teachers').focus();
    };
    const close = () => {
        modal.classList.add('hidden');
        if (pausedByTeachers) isPaused = false;
        pausedByTeachers = false;
        try { if (location.hash === '#docentes') location.hash = ''; } catch (e) { /* marco sin hash */ }
        if (returnFocus && returnFocus.focus) returnFocus.focus();
    };

    document.querySelectorAll('[data-open-teachers]').forEach(b => b.addEventListener('click', () => open(false)));
    document.getElementById('btn-close-teachers').addEventListener('click', close);
    document.getElementById('btn-teachers-play').addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    modal.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    const copyUrl = () => copyText(TEACHERS_URL, '¡Enlace de la guía docente copiado!');
    document.getElementById('btn-copy-teachers-url').addEventListener('click', copyUrl);
    document.getElementById('btn-teachers-copy').addEventListener('click', copyUrl);

    // Dirección propia: abrir con #docentes al cargar y al cambiar el hash
    const route = () => {
        if (location.hash === '#docentes' && modal.classList.contains('hidden')) open(true);
        else if (location.hash !== '#docentes' && !modal.classList.contains('hidden')) close();
    };
    window.addEventListener('hashchange', route);
    route();
}
