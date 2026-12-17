# Línea de Universo 4D

Juego educativo gratuito sobre relatividad, entropía y el origen estelar de los átomos. El modo principal es una batalla de defensa en un carril, con cuatro niveles en los que la física es la regla del juego. Además incluye un recorrido en 3D: tu vida de 0 a 90 años en un diagrama de espacio-tiempo, para descubrir cuánto tiempo propio acumulas frente a un reloj lejano (la paradoja de los gemelos).

- **Jugar:** https://omar57607.github.io/linea-de-universo-4d/
- **Guía para docentes:** https://omar57607.github.io/linea-de-universo-4d/#docentes
- **Copia alterna en claude.ai:** https://claude.ai/artifact/7h3a2YswLznr2no7zcsXZk

## Qué incluye

- **Recorrido 3D (modo secundario):** se abre con «Recorrido 3D completo» o con el botón «3D» de cada nivel. Cuatro niveles que se juegan por separado: 1 El universo, 2 La Tierra y la vida, 3 Tu vida, 4 Ideas en la frontera (la nave de Teseo, cuerdas y multiverso, siempre etiquetadas como filosofía o hipótesis). El avance se guarda en el dispositivo.
- Cada etapa tiene su propia mecánica: fábrica de estrellas (fusión nuclear), ordenar la historia de la Tierra, conectar neuronas, cono de luz, honda gravitacional, mantener el orden (energía y calor), memorama de recuerdos y más.
- Cuatro prólogos en orden cronológico (el Big Bang, el cosmos, el origen estelar de los átomos y la historia de la Tierra y la vida) y 6 etapas de vida, con una decisión a los 29 años.
- **Modo batalla (modo principal, 4 niveles):** es lo que abre el botón «Jugar» y cada nivel de la portada. Defensa en un carril; al ganar un nivel se ofrece el siguiente y se guarda el mejor tiempo, aparte del avance del recorrido 3D. Contestar bien una pregunta lanza un destello. Los enemigos (desorden, extinción, confusión) son metáforas y así se indica en pantalla.
  - Nivel 1: tu estrella fusiona H → He → C → O → Si para ganar energía; cerca del agujero negro todo va más lento con `√(1 − r_s/r)`; llegar al hierro provoca la supernova y apaga la producción.
  - Nivel 2: los seres vivos se desbloquean en orden cronológico y el asteroide de hace 66 millones de años releva a los dinosaurios por mamíferos.
  - Nivel 3: viajeros de 0.1c a 0.99c que viven 90 años de su propio reloj, con `√(1 − v²/c²) · √(1 − r_s/r)`; los lentos envejecen antes de llegar y la velocidad de la luz es inalcanzable.
  - Nivel 4: ideas con etiqueta (hecho, filosofía, hipótesis, interpretación); las no comprobadas llevan borde punteado y el «experimento» final aún no existe.
- **Figuras temáticas:** cada unidad y cada enemigo se dibuja según su nivel, sin imágenes externas: átomos con órbitas, bacterias, células, trilobites, anfibios, dinosaurios y mamíferos, naves con estela, velero de Teseo, cuerda que vibra, ramas de «muchos mundos» y satélite de GPS; los enemigos son llamas, remolinos y rayos, copos, ceniza, asteroide y microbios, o globos de rumor, mito y bulo.
- **Música y detalle:** cada nivel tiene su propio tema musical, generado en el navegador con Web Audio (sin archivos de audio), que sube de intensidad con las oleadas y cuando la base está en peligro; se apaga aparte de los efectos. La batalla tiene fondo propio por nivel, partículas en golpes y bajas, proyectiles, sombras, números de daño, temblor de pantalla en los golpes fuertes y la figura de cada unidad en su botón. Con «reducir movimiento» activado en el sistema no hay temblor ni fondo en movimiento.
- **Fenómenos, oleadas y dificultad:** durante la batalla pasan agujeros negros errantes que frenan los relojes y la producción de energía (hecho; niveles 1 y 3) y cuyo centro puede tragar una unidad de cualquier bando (hecho) o cambiarla de bando (licencia del juego, y así se indica), glaciaciones globales (hecho; nivel 2) y agujeros de gusano que acortan el camino en los dos sentidos (hipótesis; niveles 3 y 4). Además: llamaradas de un magnetar que dañan y aturden a todo el carril (hecho; nivel 1), un chorro de cuásar que cruza el carril a pulsos (hecho; nivel 3) y una invasión del multiverso que duplica un momento a los combatientes de los dos bandos (hipótesis, con licencia del juego; nivel 4). Todos avisan antes y dicen si son hecho o hipótesis. La base tiene un movimiento especial por nivel (llamarada solar, campo magnético, asistencia gravitatoria, experimento decisivo) y el foco enemigo contraataca con aviso previo (una vez en fácil, dos en normal y reto). Hay oleadas numeradas, un enemigo veloz, calificación de una a tres estrellas (la tercera exige acertar al menos dos de cada tres preguntas), selector de dificultad (fácil, normal y reto) que se recuerda en el dispositivo, con mejor tiempo guardado por dificultad, y efectos de sonido sintetizados (despliegue, golpes, alarmas, oleadas, victoria) que se pueden apagar antes de empezar.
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

El juego es un solo archivo: `index.html`. La primera vez necesita conexión para cargar Three.js r128, Tailwind y las fuentes desde sus CDN. El modo batalla no usa WebGL; el recorrido 3D sí.

En GitHub Pages funciona además como aplicación instalable: después de la primera visita se puede jugar sin conexión (`sw.js` y `manifest.webmanifest`). `social.png` es la imagen de vista previa al compartir el enlace.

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
