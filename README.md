# Línea de Universo 4D

Juego educativo gratuito sobre relatividad, entropía y el origen estelar de los átomos. El modo principal es una batalla de defensa en un carril, con cuatro niveles en los que la física es la regla del juego. Además incluye un recorrido en 3D: tu vida de 0 a 90 años en un diagrama de espacio-tiempo, para descubrir cuánto tiempo propio acumulas frente a un reloj lejano (la paradoja de los gemelos).

- **Jugar:** https://omar57607.github.io/linea-de-universo-4d/
- **Guía para docentes:** https://omar57607.github.io/linea-de-universo-4d/#docentes
- **Copia alterna en claude.ai:** https://claude.ai/artifact/7h3a2YswLznr2no7zcsXZk

## Qué incluye

- **Recorrido 3D (modo secundario):** se abre con la tarjeta «Recorrido 3D» o con el botón «3D» de cada nivel. Cuatro niveles que se juegan por separado: 1 El universo, 2 La Tierra y la vida, 3 Tu vida, 4 Ideas en la frontera (la nave de Teseo, cuerdas y multiverso, siempre etiquetadas como filosofía o hipótesis). El avance se guarda en el dispositivo.
- Cada etapa tiene su propia mecánica: fábrica de estrellas (fusión nuclear), ordenar la historia de la Tierra, conectar neuronas, cono de luz, honda gravitacional, mantener el orden (energía y calor), memorama de recuerdos y más.
- Cuatro prólogos en orden cronológico (el Big Bang, el cosmos, el origen estelar de los átomos y la historia de la Tierra y la vida) y 6 etapas de vida, con una decisión a los 29 años.
- **Modo batalla (modo principal, 4 niveles):** es lo que abre la tarjeta «Batalla» y cada nivel de la portada. Defensa en un carril; al ganar un nivel se ofrece el siguiente y se guarda el mejor tiempo, aparte del avance del recorrido 3D. Contestar bien una pregunta lanza un destello. Los enemigos (desorden, extinción, confusión) son metáforas y así se indica en pantalla.
  - Nivel 1: tu estrella fusiona H → He → C → O → Si para ganar energía; cerca del agujero negro todo va más lento con `√(1 − r_s/r)`; llegar al hierro provoca la supernova y apaga la producción.
  - Nivel 2: los seres vivos se desbloquean en orden cronológico y el asteroide de hace 66 millones de años releva a los dinosaurios por mamíferos.
  - Nivel 3: viajeros de 0.1c a 0.99c que viven 90 años de su propio reloj, con `√(1 − v²/c²) · √(1 − r_s/r)`; los lentos envejecen antes de llegar y la velocidad de la luz es inalcanzable.
  - Nivel 4: ideas con etiqueta (hecho, filosofía, hipótesis, interpretación); las no comprobadas llevan borde punteado y el «experimento» final aún no existe.
- **Campaña (pilotar una nave):** «Campaña» abre un juego vertical con mando solo táctil: la nave se mueve arrastrando el dedo por cualquier parte del campo (o con el teclado en un ordenador), dispara sola, y el pulso se lanza tocando el botón «PULSO» dibujado sobre el campo. No hay botones debajo: el campo ocupa todo el alto. Son ocho capítulos narrados por un cronista del futuro: 1903 primer vuelo, 1947 barrera del sonido, 1961 órbita, 1969 Luna y 1977 sondas (**hecho**); velas de luz (**hipótesis**); naves generacionales y humanidad dispersa (**ficción**, con el dato real en que se apoya). Cada época tiene su mecánica: viento que empuja, ondas de choque con un hueco, pozos de gravedad que curvan los disparos y polvo relativista con aviso. Cada capítulo dura entre 70 y 96 segundos más su obstáculo final, y está partido en tres etapas: al cerrar cada una se lee un dato comprobado, se repara parte del casco y llega una formación. Al acabar hay una pregunta que cuenta en el informe y da energía para mejoras. Además de las cuatro mejoras de la nave, cada época ofrece una **idea** de quienes la hicieron posible (los hermanos Wright, Mach, Tsiolkovski, Margaret Hamilton, Minovitch y Flandro, Maxwell, Lébedev y Forward, Bernal y O’Neill, Einstein): se lee quién la tuvo y qué dice, se adopta con energía y cambia el vuelo con un efecto que se presenta siempre como metáfora. El **arsenal** ofrece ocho **complementos de armas conceptuales**, uno por época y desbloqueados al llegar a su capítulo (hélices, estampido sónico, satélite en órbita, rayo láser, corrección de rumbo, carga de antimateria, escudo magnético y microagujero negro): cada uno explica el concepto real en que se basa y si es hecho, hipótesis o ficción, se compra una vez y la nave lleva uno equipado, que dispara solo junto a los cañones. Las naves, sus escoltas, los obstáculos, los jefes, los iconos de las mejoras y los fondos son pixel art (`assets/voyage/`); si una imagen falta, se pinta la figura dibujada por código.
- **Figuras temáticas:** cada unidad y cada enemigo se dibuja según su nivel, sin imágenes externas: átomos con órbitas, bacterias, células, trilobites, anfibios, dinosaurios y mamíferos, naves con estela, velero de Teseo, cuerda que vibra, ramas de «muchos mundos» y satélite de GPS; los enemigos son llamas, remolinos y rayos, copos, ceniza, asteroide y microbios, o globos de rumor, mito y bulo.
- **Música y detalle:** cada nivel tiene su propio tema musical, generado en el navegador con Web Audio (sin archivos de audio), que sube de intensidad con las oleadas y cuando la base está en peligro; se apaga aparte de los efectos. La batalla tiene fondo propio por nivel, partículas en golpes y bajas, proyectiles, sombras, números de daño, temblor de pantalla en los golpes fuertes y la figura de cada unidad en su botón. Con «reducir movimiento» activado en el sistema no hay temblor ni fondo en movimiento.
- **Informe, logros y reto del día:** «Progreso e informe» resume aciertos por tema, marca los temas a reforzar y lista las preguntas falladas con su explicación; se imprime, se guarda como PDF o se copia. Los datos no salen del dispositivo. Hay doce logros y un reto diario (un nivel con una condición especial, igual para todos ese día).
- **Tutorial y accesibilidad:** la primera partida del nivel 1 es guiada en cuatro pasos. El modo de contraste alto aclara textos y bordes y marca el bando de cada figura con una flecha, sin depender del color.
- **Preguntas ligadas a lo que pasa:** tras un fenómeno, un movimiento especial o un contraataque, la siguiente pregunta trata de eso. Cada nivel tiene al menos once preguntas y no las repite hasta agotarlas.
- **Fenómenos, oleadas y dificultad:** durante la batalla pasan agujeros negros errantes que frenan los relojes y la producción de energía (hecho; niveles 1 y 3) y cuyo centro puede tragar una unidad de cualquier bando (hecho) o cambiarla de bando (licencia del juego, y así se indica), glaciaciones globales (hecho; nivel 2) y agujeros de gusano que acortan el camino en los dos sentidos (hipótesis; niveles 3 y 4). Además: llamaradas de un magnetar que dañan y aturden a todo el carril (hecho; nivel 1), un chorro de cuásar que cruza el carril a pulsos (hecho; nivel 3), antimateria que aniquila por pares a la unidad y al enemigo más adelantados y devuelve energía (hecho, con licencia del juego en la forma; nivel 1) y una invasión del multiverso que duplica un momento a los combatientes de los dos bandos (hipótesis, con licencia del juego; nivel 4). Todos avisan antes y dicen si son hecho o hipótesis. La base tiene un movimiento especial por nivel (llamarada solar, campo magnético, asistencia gravitatoria, experimento decisivo) y el foco enemigo contraataca con aviso previo (una vez en fácil, dos en normal y reto). Hay oleadas numeradas, un enemigo veloz, calificación de una a tres estrellas (la tercera exige acertar al menos dos de cada tres preguntas), selector de dificultad (fácil, normal y reto) que se recuerda en el dispositivo, con mejor tiempo guardado por dificultad, y efectos de sonido sintetizados (despliegue, golpes, alarmas, oleadas, victoria) que se pueden apagar antes de empezar.
- Textos en lenguaje sencillo, pensados para todas las edades.
- Cada idea se etiqueta como hecho, interpretación, metáfora o hipótesis (por ejemplo, el «universo de la nada» y la teoría de cuerdas aparecen como hipótesis sin confirmar).
- Dilatación del tiempo calculada con fórmulas reales: `dτ/dt = √(1 − v²/c²) · √(1 − r_s/r)`.
- Modo laboratorio: eliges velocidad y distancia a un agujero negro, predices tu edad y la compruebas.
- Tres preguntas antes y después de jugar, para ver cuánto se aprendió.
- Guía científica que separa hechos, interpretaciones y metáforas.
- Guía didáctica con vinculación a programas de la SEP y dos secuencias de clase de 50 minutos: la principal con la batalla (hoja de predicciones antes y después) y una alternativa con el recorrido 3D (cuestionario del propio juego).

## Diseño

La interfaz usa una sola dirección visual en todas las pantallas:

- **Dos colores con significado:** ámbar para ti (tu línea de universo y tu reloj, τ) y azul para la luz y el reloj lejano (t). El rojo anaranjado se reserva para el agujero negro y las advertencias.
- **Tipografía:** Syne para titulares, IBM Plex Sans para el texto e IBM Plex Mono para rótulos, cifras y fórmulas.
- **Superficies planas:** fondo `#05060c`, paneles con un filete fino (`#1c2233`) y un solo botón principal en ámbar por pantalla.
- **Avance por segmentos:** las etapas, los cuestionarios y la presentación muestran el progreso con la misma barra segmentada.
- **Marca:** el diagrama de la portada (reloj lejano recto, línea de universo curva y agujero negro) es también el icono y el favicon. La imagen para compartir (`social.png`) muestra la batalla con las figuras del juego: una por nivel (átomos, vida, naves, ideas), tu estrella, los átomos frente al desorden en el carril y el agujero negro.

## Cómo usarlo

No necesita instalación ni compilación para jugarse: basta con servir la carpeta (por ejemplo, `python3 -m http.server 8080`) y abrir `index.html`. Three.js r128 y el CSS de Tailwind se sirven desde el propio sitio (`vendor/three` y `css/tailwind.css`); lo único externo son las fuentes, y si no cargan se usan las del sistema. El modo batalla no usa WebGL; el recorrido 3D sí.

### Estructura

| Ruta | Contenido |
|---|---|
| `index.html` | Marcado y estilos propios |
| `js/audio.js` | Música por nivel y sintetizador |
| `js/world-data.js`, `js/scene3d.js`, `js/game.js` | Recorrido 3D: datos, escena y flujo |
| `js/minis.js` | Motor de minijuegos 2D |
| `js/battle-data.js`, `js/battle.js` | Batalla: preguntas, niveles, fenómenos y motor |
| `js/voyage-data.js`, `js/voyage.js` | Campaña vertical: capítulos, hitos, ideas de época, armas conceptuales, narración, preguntas y motor |
| `js/voyage-art.js`, `assets/voyage/` | Sprites, escoltas, iconos y fondos en pixel art de la campaña, y su cargador |
| `js/progress.js` | Portada de la batalla, informe, logros, reto del día y contraste alto |
| `js/teachers.js`, `js/quiz-lab.js`, `js/main.js` | Guía docente, cuestionarios, laboratorio y arranque |
| `css/tailwind.css` | CSS compilado (no se edita a mano) |
| `vendor/three/` | Three.js r128 y su posprocesado |
| `tests/` | Pruebas automáticas |
| `tools/balance.js` | Simulación de equilibrio: dos bots juegan cada nivel y dificultad |
| `tools/sprites.py`, `tools/sprites.json` | Convierte las imágenes de un generador en los sprites, iconos y fondos de la campaña |
| `docs/guia-sprites.md` | Guía para generar los gráficos sin saber de diseño ni de programación |
| `sw.js`, `manifest.webmanifest` | Aplicación instalable y uso sin conexión |

Los archivos de `js/` son scripts clásicos que comparten el ámbito global; el orden de carga está en `index.html`.

### Desarrollo

```bash
npm ci                            # Playwright y Tailwind (solo para desarrollar)
npx playwright install chromium   # navegador de las pruebas
npm test                          # pruebas de datos y del juego en Chromium sin interfaz
npm run build:css                 # recompila css/tailwind.css tras cambiar clases en index.html o js/
node tools/balance.js 30          # simulación de equilibrio (tras tocar js/battle-data.js; tarda varios minutos)
python3 tools/sprites.py carpeta  # limpia las imágenes generadas y escribe assets/voyage/ (pide Pillow y NumPy)
```

Al cambiar cualquier archivo que el juego carga hay que subir la versión de `CACHE` en `sw.js` y, si es un archivo nuevo, añadirlo a su lista `LOCAL`. Las pruebas y la comprobación del CSS se ejecutan en cada *pull request* (`.github/workflows/ci.yml`).

En GitHub Pages funciona además como aplicación instalable: después de la primera visita se puede jugar sin conexión (`sw.js` y `manifest.webmanifest`). Las versiones nuevas llegan solas: la aplicación pregunta por ellas al abrirse o al volver a primer plano y, si está en la portada, se recarga una vez para mostrarlas (nunca a media partida). `social.png` es la imagen de vista previa al compartir el enlace.

## Limitaciones conocidas

- Las velocidades y el agujero negro están exagerados para que el efecto sea visible.
- El modelo es simplificado (agujero negro sin rotación; el índice de entropía es ilustrativo).
- El contenido aún no ha sido revisado por un especialista en física. Las correcciones son bienvenidas.

## Autor y contribuyentes

- **Omar Fuentes González** ([@OMAR57607](https://github.com/OMAR57607)): idea original, diseño del juego, dirección del proyecto y pruebas.
- Desarrollo asistido con Claude (Anthropic).

¿Aportaste algo? Agrega tu nombre a esta lista en tu *pull request*.

## Contribuir

Abre un *issue* o un *pull request*. Son especialmente útiles: revisión científica, traducciones, accesibilidad y pruebas en dispositivos de gama baja.

## Licencia

MIT. Consulta `LICENSE`.
