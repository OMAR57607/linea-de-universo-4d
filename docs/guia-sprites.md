# Guía para generar el pixel art y los sprites

Todo lo necesario para producir los gráficos del juego **Línea de Universo 4D** con un generador de imágenes (Gemini, ChatGPT u otro), **sin saber de diseño ni de programación**.

- **Usted solo tiene que hacer la sección 1.** Son seis pasos y se hacen desde el teléfono.
- El resto del archivo lo lee el generador de imágenes (sección 2 en adelante) o quien programa el juego (secciones 6 a 9). No hace falta que usted lo entienda.

---

## 1. Empiece aquí: qué hacer, paso a paso

**Paso 1. Abra una conversación nueva** en su generador de imágenes. Tiene que ser nueva: si usa una antigua, mezclará instrucciones.

**Paso 2. Adjunte este archivo completo** y escriba solo esto:

```
Empieza
```

El generador empezará a crear las imágenes por su cuenta, en orden, y pondrá encima de cada una su código (por ejemplo «N-02 · avión cohete de 1947»). **No tiene que elegir nada.**

**Paso 3. Cada vez que se detenga, escriba:**

```
Sigue
```

Repítalo hasta que diga que ha terminado. En total son **21 imágenes**: 8 naves, 5 obstáculos y 8 jefes.

**Paso 4. Mire cada imagen y hágase cuatro preguntas:**

1. ¿Se ve **desde arriba**, con la punta de la nave hacia **arriba**?
2. ¿El fondo es **rosa fuerte liso**, sin nada más?
3. ¿Está **sin letras, números ni banderas**?
4. ¿Se **parece en estilo** a las anteriores?

Si alguna respuesta es «no», pida que la repita diciendo qué falla, por ejemplo:

```
Repite N-03: el fondo no es rosa liso
```

No hace falta que queden perfectas: los detalles pequeños se corrigen después.

**Paso 5. Descargue cada imagen.** Toque la imagen y use el botón de descargar o guardar. **No haga captura de pantalla**: pierde calidad y se cuela el resto de la pantalla.

**Paso 6. Entregue las imágenes a quien programa el juego.** Si trabaja con un asistente de programación, súbalas a la conversación del proyecto y diga qué son («estas son las naves»). Desde ahí ya no le toca nada: quitar el fondo rosa, reducirlas al tamaño exacto, ajustar los colores y hacer que el juego las muestre es trabajo de programación.

**Consejos:**

- **Pruebe primero con una sola.** Tras la primera imagen (N-02), descárguela y entréguela antes de seguir. Así se comprueba que todo el proceso funciona sin haber generado las 21.
- **Hágalo todo en la misma conversación.** Si abre otra a mitad, el estilo cambia.
- Las imágenes salen **grandes y cuadradas** aunque la guía hable de 32×32. Es lo esperado.
- Si el generador le hace una pregunta en vez de crear la imagen, responda «No preguntes, genera la imagen siguiendo el archivo».

**Qué pasa en el juego.** La campaña ya muestra estas imágenes: cada nave, obstáculo y jefe usa su sprite de `assets/voyage/`, y también están puestos los cuatro iconos de mejoras, los fondos de los capítulos y cuatro naves de escolta (una por cada par de épocas). Si alguna imagen falta, el juego pinta la figura antigua, dibujada por programa, así que nunca se queda sin figura. Para cambiar una figura basta con generar la imagen de nuevo y entregarla.

---

## 2. Órdenes para el asistente que genera las imágenes

Si eres un asistente con generador de imágenes y has recibido este archivo, este es tu encargo. **El usuario no es técnico: no le pidas que elija códigos, tamaños, estilos ni opciones.** Todo lo que necesitas está en este archivo.

### 2.1 Cómo trabajar

1. **Empieza a generar de inmediato**, sin hacer preguntas y sin resumir el archivo, en cuanto lo recibas o cuando el usuario escriba «Empieza».
2. Sigue el **orden de producción** de la sección 2.2, de principio a fin.
3. **Una imagen por recurso.** En cada respuesta genera tantas como puedas; si solo puedes una, genera una.
4. Encima de cada imagen escribe **una línea con su código y su nombre**, por ejemplo «N-02 · avión cohete de 1947». El código va en el texto de tu respuesta, **nunca dentro de la imagen**.
5. Al final de cada respuesta di qué recurso toca después y pide al usuario que escriba «Sigue».
6. Si el usuario escribe **«Sigue»**, continúa por donde ibas. Si escribe **«Repite»** y un código, vuelve a generar ese recurso corrigiendo lo que indique, y después continúa.
7. Para cada imagen usa el **prompt maestro de la sección 4.1 completo y sin cambiarlo**. Sustituye solo `[SIZE]` por el lienzo del recurso y `[SUBJECT]` por su texto de la sección 5. Añade la lista de la sección 4.3 como cosas a evitar.
8. La imagen que entregues será grande (por ejemplo 1024×1024). Lo que importa es que **parezca una rejilla de `[SIZE]` píxeles grandes y cuadrados**, no que el archivo mida eso.
9. Cuando termines el lote 3, di que el trabajo está completo y recuerda al usuario los pasos 5 y 6 de la sección 1. **No generes los recursos opcionales** salvo que te los pida.

### 2.2 Orden de producción

| Lote | Recursos, en este orden | Lienzo |
|---|---|---|
| 1 · Naves | N-02, N-01, N-03, N-04, N-05, N-06, N-07, N-08 | 32×32 |
| 2 · Obstáculos | O-01, O-02, O-03, O-04, O-05 | 16×16, 16×16, 16×16, 24×24, 32×32 |
| 3 · Jefes | J-01, J-02, J-03, J-04, J-05, J-06, J-07, J-08 | 64×64 |

La primera es N-02 porque su forma es la más sencilla y fija el estilo de todas las demás.

Opcionales, solo si el usuario los pide: obstáculos por capítulo (sección 5.2, opción B), fondos (5.5), iconos (5.6), animaciones (6) y recursos de la batalla (12).

### 2.3 Reglas de cada imagen

1. Vista **desde arriba**, con la proa hacia **arriba**. Los obstáculos y jefes, simétricos respecto al centro.
2. **Un solo objeto**, centrado.
3. **Fondo liso magenta `#FF00FF`**, sin suelo, sin sombra proyectada y sin decorado.
4. **Nada de texto** dentro de la imagen: ni letras, ni números, ni firmas, ni insignias, ni banderas.
5. **Naves sin llama de motor**: la llama la pinta y la anima el juego.
6. **El mismo estilo en todas**: misma paleta (sección 3.3), mismo grosor de contorno, misma dirección de la luz. Toma como referencia la primera imagen aprobada.
7. En los recursos marcados como **HECHO**, el vehículo tiene que reconocerse como el real. No añadas piezas que no tenía (tabla de la sección 11).
8. No imites el estilo de ningún juego, película, libro o artista concreto, y no uses sus nombres.
9. Antes de entregar, comprueba la lista de la sección 10. Si la imagen no la cumple, vuelve a generarla en vez de entregarla.

---

## 3. Guía de estilo

### 3.1 Vista y orientación

| Modo | Vista | Orientación |
|---|---|---|
| Campaña, naves del jugador | Desde arriba (cenital) | Proa hacia **arriba** |
| Campaña, obstáculos y jefes | Desde arriba | Simétricos, o con el frente hacia **abajo** (vienen hacia el jugador) |
| Batalla, unidades propias | Lateral | Mirando a la **derecha** (salen de la izquierda) |
| Batalla, enemigos | Lateral | Mirando a la **izquierda** (salen de la derecha) |

### 3.2 Tamaños

El campo de la campaña mide 100 unidades de ancho. La nave del jugador ocupa unas 13 unidades; el resto de tamaños guarda esa proporción (1 unidad ≈ 2,5 píxeles de sprite).

| Recurso | Lienzo del sprite | Tamaño actual en el juego |
|---|---|---|
| Nave del jugador | 32×32 | radio de dibujo 4 unidades (unas 13 de envergadura) |
| Nave de escolta | 16×16 | la misma nave a la mitad de tamaño |
| Obstáculo `drift`, `zig`, `dive` | 16×16 | 5 a 7 unidades de diámetro |
| Obstáculo `hold` | 24×24 | 7,6 unidades de diámetro |
| Obstáculo `heavy` | 32×32 | 12 unidades de diámetro |
| Jefe | 64×64 | 18 unidades de diámetro, más satélites alrededor |
| Disparo del jugador | 4×8 | barra fina vertical |
| Disparo enemigo | 8×8 | punto redondo |
| Fondo (opcional) | 180×320 | cubre el campo y se repite en vertical |

- Cada sprite ocupa **alrededor del 80 % de su lienzo** y queda **centrado**. El punto de impacto de la nave es el centro del lienzo y es pequeño (radio de 2,3 unidades, menos de la quinta parte del sprite): la cabina o el cuerpo principal deben estar ahí, no desplazados.
- Entregue cada sprite a tamaño real y también **ampliado ×4** (por ejemplo 128×128), ampliado sin suavizar.

### 3.3 Paleta

Son los colores que ya usa el juego. Cada sprite debe limitarse a **16 colores como máximo**, tomados de aquí o muy próximos.

| Uso | Colores |
|---|---|
| Contorno y cristales | `#1c2233` |
| Fondo más oscuro | `#020308`, `#05060c` |
| Blancos y metal | `#ffffff`, `#eef1f6`, `#dfe6f2`, `#cbd5e1`, `#b8c0d0`, `#9aa6c0`, `#8b98b5`, `#6b7690` |
| Madera y tela (1903) | `#f1e3c4`, `#b9a57e`, `#6b5a3c`, `#3b3220` |
| Naranja (1947) | `#ff8a3c`, `#e06a1c` |
| Oro, luces y llama | `#ffd166` |
| Azul de energía y disparo propio | `#8fd8ff` |
| Violeta (futuro lejano, gravedad) | `#b79cff`, `#c9a6ff` |
| Peligro (obstáculos y jefes) | `#ffd9a0`, `#ff9d85`, `#ff5a3c`, `#c2331c`, `#7a2a1a`, `#7a1d10` |
| Vida en buen estado (solo interfaz) | `#6ee7b7` |

Reglas de color:

- **El rojo intenso es del peligro.** `#ff5a3c` y `#c2331c` solo aparecen en obstáculos, jefes y disparos enemigos. La nave naranja de 1947 usa `#ff8a3c`, más claro, y no lleva rojo.
- **El azul claro `#8fd8ff` es del jugador**: sus disparos y sus motores.
- Cada color con **tres tonos**: base, sombra y brillo. Sin degradados.

### 3.4 Línea, luz y forma

- Contorno exterior de **1 píxel** en `#1c2233`. Sin contorno interior salvo para separar piezas.
- Luz desde **arriba a la izquierda**: brillos arriba a la izquierda, sombras abajo a la derecha.
- Bordes duros: **sin suavizado, sin desenfoque, sin resplandor**.
- **Silueta primero.** Rellenada de un solo color, la figura debe reconocerse igualmente. Evite detalles de 1 píxel sueltos: a ese tamaño parecen ruido.
- El juego tiene un modo de **contraste alto** con fondo liso `#05060c`. Todos los sprites tienen que verse bien sobre ese fondo: nada de partes casi negras sin contorno claro.

---

## 4. Prompt maestro y prompt negativo

### 4.1 Prompt maestro (campaña, vista desde arriba)

Copie el bloque entero y sustituya `[SIZE]` y `[SUBJECT]`.

```
Pixel art game sprite, strict top-down view, nose pointing up, single object
centered on a plain flat magenta background (#FF00FF), no ground, no cast
shadow, no scenery.
Crisp hard-edged square pixels on a visible grid, no anti-aliasing, no
gradients, no blur, no glow.
Limited palette of at most 16 colors, 1-pixel dark navy outline (#1c2233),
light from the top-left, three flat shades per color (base, shadow, highlight).
Bold readable silhouette that still reads at very small size, retro 16-bit
arcade style, clean and friendly educational science tone.
Canvas [SIZE] pixels, the object fills about 80% of the canvas and is
perfectly centered, symmetrical left to right.
Subject: [SUBJECT]
```

### 4.2 Prompt maestro (batalla, vista lateral)

```
Pixel art game sprite, side view, facing [right/left], single object centered
on a plain flat magenta background (#FF00FF), no ground, no cast shadow, no
scenery.
Crisp hard-edged square pixels on a visible grid, no anti-aliasing, no
gradients, no blur, no glow.
Limited palette of at most 16 colors, 1-pixel dark navy outline (#1c2233),
light from the top-left, three flat shades per color (base, shadow, highlight).
Bold readable silhouette that still reads at very small size, retro 16-bit
arcade style, clean and friendly educational science tone.
Canvas [SIZE] pixels, the object fills about 80% of the canvas.
Subject: [SUBJECT]
```

### 4.3 Prompt negativo

Para el campo «negative prompt» o equivalente. Si la herramienta no lo tiene, añada al final del prompt maestro «Avoid:» seguido de esta lista.

```
text, letters, numbers, watermark, logo, signature, flag, insignia, UI, frame,
border, background scenery, ground, cast shadow, perspective view, isometric
view, 3D render, photo, realistic, smooth shading, soft edges, anti-aliasing,
blur, bloom, lens flare, gradient, extra objects, duplicate objects, cropped,
off-center, multiple views, character, pilot figure
```

---

## 5. Recursos de la campaña

Cada recurso tiene un **código** que lo identifica, el **identificador** que usa el código del juego, la etiqueta del capítulo (HECHO, HIPÓTESIS o FICCIÓN) y el texto que sustituye a `[SUBJECT]`.

### 5.1 Naves del jugador (32×32)

**N-01 · `flyer` · 1903 «Doce segundos» · HECHO**
Primer avión con motor. Biplano de madera y tela, piloto tumbado, sin ruedas.

```
1903 pioneer biplane seen from above: two long straight stacked wings of cream
canvas with thin wooden struts, a small double elevator held on two thin booms
in front of the wings, a small twin rudder behind, two wooden pusher propellers
behind the wings, open wooden frame with no cabin and no wheels. Colors: cream
#f1e3c4, tan #b9a57e, wood brown #6b5a3c, dark brown #3b3220.
```

Animación opcional: hélices girando (4 cuadros).

**N-02 · `x1` · 1947 «El muro invisible» · HECHO**
Avión cohete que superó la velocidad del sonido. Fuselaje con forma de bala, alas rectas y finas, sin hélice y sin toma de aire.

```
1947 experimental rocket plane seen from above: smooth bullet-shaped fuselage
with a pointed nose, short thin straight wings, small straight tailplane, a
small dark flush cockpit window near the nose, a small rocket nozzle at the
tail, no flame, no propeller and no air intake. Colors: bright orange #ff8a3c,
darker orange #e06a1c, navy glass #1c2233.
```

Animación: la llama la pinta el juego.

**N-03 · `capsule` · 1957–1961 «Caer sin tocar el suelo» · HECHO**
Primera cápsula tripulada: una esfera con un módulo de servicio cónico detrás y antenas.

```
Early 1960s crewed space capsule seen from above: a large silver-white sphere
with one small round dark porthole, a short gray conical service module behind
it, two thin whip antennas angled outward from the sphere, no flame. Colors:
white #dfe6f2, gray #8b98b5, light gray #cbd5e1, navy glass #1c2233.
```

Animación: la llama la pinta el juego.

**N-04 · `lander` · 1969 «Otra orilla» · HECHO**
En el juego esta nave es la de **mando y servicio** del viaje a la Luna, no el módulo de alunizaje: cono, cilindro y tobera. (El identificador `lander` es solo el nombre interno.)

```
1969 lunar mission command and service spacecraft seen from above: a small
silver cone-shaped crew module at the front with one tiny dark window, a white
cylindrical service module behind it with one gray band around it, one large
gray engine bell at the back, no flame. Colors: silver #b8c0d0, white #dfe6f2,
gray #8b98b5, dark gray #6b7690, navy glass #1c2233.
```

Animación: la llama la pinta el juego.

**N-05 · `probe` · 1977 «Mensajes en una botella» · HECHO**
Sonda interestelar: gran antena parabólica blanca, brazos largos y un disco dorado en el costado. No tiene motor visible ni paneles solares.

```
1977 deep space probe seen from above: one large round white dish antenna that
dominates the craft, a small hub in its center, two long thin gray booms
reaching out to the sides and slightly back with a small instrument box at the
end of each, one small golden disc on the body, no solar panels and no engine
flame. Colors: white #eef1f6, light gray #cbd5e1, gray #8b98b5, dark gray
#6b7690, gold #ffd166.
```

Animación: ninguna.

**N-06 · `sail` · Siglo XXII «Empujados por la luz» · HIPÓTESIS**
Vela de luz: una lámina enorme y finísima con una carga diminuta en el centro. Sin motor: la empuja la luz.

```
Hypothetical light sail spacecraft seen from above: one huge ultra-thin
diamond-shaped reflective sail, pale and slightly translucent, held by two
thin crossed gray masts, a tiny golden payload at the exact center, a soft
white sheen on the upper half of the sail, no engine and no flame. Colors:
pale white #dfe6f2, white #ffffff, gray #8b98b5, gold #ffd166.
```

Animación opcional: el brillo de la vela recorre la lámina (4 cuadros).

**N-07 · `ark` · Año 12 000 «Los que nacieron en el camino» · FICCIÓN**
Nave generacional inventada: un casco largo con un anillo habitado que gira.

```
Fictional generation starship seen from above: a long narrow gray hull with a
pointed bow and a row of four small dark windows along its spine, one wide
pale ring circling the middle of the hull with six tiny warm yellow lights on
it, small engine nozzles at the stern, no flame. Colors: blue-gray #9aa6c0,
pale white #dfe6f2, navy glass #1c2233, warm yellow #ffd166.
```

Animación opcional: las luces recorren el anillo (6 cuadros).

**N-08 · `seed` · Año 1 000 000 «Mil formas de ser humano» · FICCIÓN**
Nave inventada que ya no se fabrica: se cultiva. Cuerpo en forma de gota y filamentos que ondulan.

```
Fictional living starship seen from above: a smooth teardrop-shaped violet
body with its point forward, a pale oval core in the middle with a small warm
yellow heart inside it, three soft wavy filaments trailing behind like roots,
organic and calm, no metal parts and no flame. Colors: violet #b79cff, light
violet #c9a6ff, pale white #eef1f6, warm yellow #ffd166.
```

Animación opcional: los filamentos ondulan y el núcleo late (4 cuadros).

**Naves de escolta (16×16).** Son la misma nave del capítulo, a la mitad de tamaño. **No hay que generarlas**: quien programa las obtiene de la nave grande, quitándole detalle.

### 5.2 Obstáculos

Las reglas de los cinco obstáculos son las mismas en toda la campaña; cada capítulo solo les cambia el nombre. Hay dos formas de hacerlos.

**Opción A (mínima): un juego único de cinco figuras**, fiel al aspecto actual.

| Código | Id | Lienzo | Cómo se mueve | Aspecto actual |
|---|---|---|---|---|
| O-01 | `drift` | 16×16 | Baja despacio derivando | Círculo `#ff9d85` con un arco oscuro que gira |
| O-02 | `zig` | 16×16 | Baja en zigzag, girando sobre sí mismo | Cuadrado `#ff5a3c` con centro oscuro |
| O-03 | `dive` | 16×16 | Se lanza en picado, muy rápido | Triángulo `#ffd9a0` con la punta hacia donde va |
| O-04 | `hold` | 24×24 | Se queda arriba y dispara | Anillo `#ff5a3c` con núcleo claro que late |
| O-05 | `heavy` | 32×32 | Lento, resistente, dispara en abanico | Hexágono `#c2331c` con hexágono interior `#7a1d10` y núcleo claro |

Sujetos:

```
O-01: small round swirling gust, soft coral red #ff9d85 with one dark red
spiral arc #7a2a1a inside, radially symmetrical so it can spin.

O-02: small tumbling square shard, bright red #ff5a3c with a dark red square
center #7a2a1a, radially symmetrical so it can spin.

O-03: tiny fast dart-shaped fragment with its sharp point facing DOWN, pale
orange #ffd9a0 with a short darker tail behind it (at the top).

O-04: hovering ring-shaped hazard, a thick bright red ring #ff5a3c around a
glowing pale orange core #ffd9a0, radially symmetrical.

O-05: large heavy hexagonal mass, dark red #c2331c outer plate, darker
hexagonal core plate #7a1d10, a small pale orange eye #ffd9a0 in the center,
cracked and menacing, radially symmetrical.
```

Notas: O-01, O-02, O-04 y O-05 giran o laten por código, así que tienen que ser **simétricos respecto al centro**. O-03 se orienta por código hacia donde se mueve: dibújelo con la punta hacia **abajo**.

**Opción B (completa): un juego por capítulo**, con el tema de cada época. Mismos lienzos y mismas reglas de simetría; cambie solo el sujeto.

| Capítulo | Nombre en el juego | Idea para el sujeto (en inglés, para `[SUBJECT]`) |
|---|---|---|
| 1903 | ráfagas | `curled gust of wind made of pale swirling air lines` |
| 1947 | turbulencias | `knot of rough churning air, white and pale blue streaks` |
| 1957–1961 | restos | `tumbling piece of broken spacecraft debris, gray metal with a red warning glow` |
| 1969 | micrometeoritos | `tiny jagged rock fragment with a bright hot edge` |
| 1977 | radiación | `crackling ball of charged particles, red and pale orange sparks` |
| Siglo XXII | polvo interestelar | `dense clump of dark interstellar dust grains with a faint red rim` |
| Año 12 000 | averías | `sparking broken machine part, loose plate with a red fault light` |
| Año 1 000 000 | olvido | `fading shapeless blot that erases what it touches, dark red dissolving into nothing` |

En la opción B añada siempre al sujeto la forma del tipo: `round` (drift), `square and tumbling` (zig), `dart pointing down` (dive), `ring with a glowing core` (hold) o `large hexagonal mass` (heavy), para que el jugador siga distinguiendo cómo se comporta cada uno.

### 5.3 Jefes (64×64)

Hoy los ocho jefes comparten figura: un hexágono grande que gira, con seis puntos que orbitan a su alrededor. Deje **libre el borde del lienzo** (el sprite ocupa el 70 %) porque los puntos que orbitan los pinta el código.

| Código | Capítulo | Jefe | Sujeto |
|---|---|---|---|
| J-01 | 1903 | Viento cruzado | `huge spiral storm of crossing winds, a dark red eye in the center, pale curved air bands around it` |
| J-02 | 1947 | Muro del sonido | `massive shock-wave core, a dense dark red disc ringed by sharp white compression arcs` |
| J-03 | 1957–1961 | Pozo de gravedad | `enormous gravity well, a pitch-black center with a thin gold rim and bent violet rings of light around it` |
| J-04 | 1969 | Tormenta solar | `violent solar storm, a fiery red-orange ball with jagged flares bursting out in six directions` |
| J-05 | 1977 | Cinturón de Júpiter | `dense radiation belt knot, a dark red core wrapped in looping bands of orange charged particles` |
| J-06 | Siglo XXII | Nube de polvo | `vast dark dust cloud with a dull red heart, ragged edges and tiny bright grains inside` |
| J-07 | Año 12 000 | El largo silencio | `silent dead machine heart, a cold dark hexagonal block with a single dim red light, cracked plates` |
| J-08 | Año 1 000 000 | El olvido | `vast shapeless void that erases the stars around it, dark red edge fading into black, one pale orange eye` |

Todos: `radially symmetrical boss enemy, menacing, colors dark red #c2331c, deep red #7a1d10, bright red #ff5a3c, pale orange #ffd9a0`.

Opción mínima: un solo jefe **J-00**, `huge rotating hexagonal fortress core, dark red outer plate, deeper red inner plate, a pulsing pale orange eye in the center`.

### 5.4 Disparos y efectos (no hay que generarlos)

Son tan pequeños que un generador no los hace bien, y el juego ya los pinta por programa. Se quedan como están. La tabla solo describe cómo son, por si alguien quiere dibujarlos a mano.

| Código | Recurso | Lienzo | Sujeto |
|---|---|---|---|
| D-01 | Disparo del jugador | 4×8 | `thin vertical energy bolt, pale blue #8fd8ff with a white core` |
| D-02 | Disparo enemigo | 8×8 | `small round energy ball, bright red #ff5a3c with a pale orange center` |
| D-03 | Estallido al destruir | 16×16, 4 cuadros | `small explosion puff expanding and fading, pale orange to red` |
| D-04 | Onda del pulso | 64×64, 4 cuadros | `thin expanding ring of pale blue energy #8fd8ff` |

**Se recomienda dejar por código** los fenómenos de cada capítulo (rayas de viento, onda de choque con hueco, anillos del pozo de gravedad, columna de aviso del polvo): cambian de tamaño y de posición en cada partida y un sprite fijo no los representa bien.

### 5.5 Fondos (opcional, 180×320)

El juego ya pinta un fondo por capítulo: degradado de dos colores más nubes, estrellas, estelas, la curva de la Tierra o la Luna. Si se sustituyen, tienen que **repetirse en vertical sin costura** y ser **poco contrastados**, para no competir con las naves.

**Estado actual.** Siete capítulos ya usan una ilustración (`sky-1`, `sky-2`, `sky-3`, `sky-5`, `sky-6`, `sky-7` y `sky-8`). No hace falta que se repita sin costura: el juego la desliza una sola vez, de abajo arriba, a lo largo del capítulo. Tampoco hace falta entregarla oscura: `tools/sprites.py` la reduce a 180×320 y la oscurece para que las naves y los rótulos se lean encima. El capítulo de 1969 conserva el cielo negro con la Luna dibujados por programa, y el fondo de la tormenta solar (`sky-4-boss`) entra solo con su obstáculo final.

| Código | Capítulo | Colores del cielo | Sujeto |
|---|---|---|---|
| F-01 | 1903 | `#16233b` a `#8a5f4a` | `dawn sky seen from above, soft thin clouds, dusky blue fading to warm brown` |
| F-02 | 1947 | `#0b1a33` a `#3f6f9a` | `high-altitude sky, deep blue, a few thin cloud streaks far below` |
| F-03 | 1957–1961 | `#05060c` a `#1b3a6b` | `edge of space, black sky with sparse stars over a faint blue glow` |
| F-04 | 1969 | `#020308` a `#0b1020` | `deep black space with sparse small stars` |
| F-05 | 1977 | `#020308` a `#080a14` | `deep space with very sparse faint stars` |
| F-06 | Siglo XXII | `#020308` a `#0d0a1f` | `deep violet-black space with thin vertical star streaks` |
| F-07 | Año 12 000 | `#020308` a `#14091a` | `dark purple-black interstellar space with sparse dim stars` |
| F-08 | Año 1 000 000 | `#020308` a `#1a0b14` | `dark wine-black space with thin vertical star streaks` |

Prompt para fondos (no use el maestro):

```
Seamless vertically tileable pixel art background, 180x320 pixels, top-down
view, very low contrast, dark and calm, no objects in the foreground, no text,
hard pixels, no anti-aliasing, at most 8 colors. Subject: [SUBJECT]
```

### 5.6 Iconos de mejoras (opcional, 16×16)

Vista frontal y plana, sin perspectiva. Use el prompt maestro cambiando `strict top-down view, nose pointing up` por `flat front-facing icon`.

| Código | Id | Mejora | Sujeto |
|---|---|---|---|
| M-01 | `rate` | Cadencia | `three short pale blue bolts stacked close together` |
| M-02 | `guns` | Cañones | `two parallel gun barrels firing upward, gray with pale blue tips` |
| M-03 | `wing` | Escolta | `one large ship silhouette with two small ones at its sides` |
| M-04 | `hull` | Casco | `a sturdy shield plate, pale gray with a green center #6ee7b7` |

---

## 6. Animación y hojas de sprites (opcional y avanzado)

**No hace falta para la producción normal.** Con una imagen fija por figura basta: las llamas, los giros y los latidos los hace el juego por programa.

- Una hoja de sprites es **una sola imagen con los cuadros en fila horizontal**, todos del mismo tamaño y con la figura **en la misma posición** en cada cuadro. Una nave de 32×32 con 4 cuadros es una imagen de 128×32.
- Entre cuadro y cuadro solo cambia la parte que se mueve (la llama, la hélice). El resto de la nave no debe moverse ni un píxel.

Añada este párrafo al final del prompt maestro:

```
Sprite sheet: [N] frames in one single horizontal row, every frame exactly
[SIZE] pixels, the object identical and in the same position in every frame,
evenly spaced, only this part changes between frames: [MOTION].
```

| Recurso | Cuadros | `[MOTION]` |
|---|---|---|
| N-01 | 4 | `the two propellers spinning` |
| N-06 | 4 | `a white sheen sliding across the sail` |
| N-08 | 4 | `the trailing filaments waving and the core pulsing` |
| O-04, O-05, jefes | 4 | `the central core pulsing brighter and dimmer` |

**Inclinación al girar (opcional).** Al moverse de lado, el juego inclina un poco la nave girando el dibujo. Un sprite de pixel art girado unos grados se ve dentado; queda mejor con tres cuadros propios: `banking left`, `level`, `banking right`.

**Destello al recibir un golpe.** No hace falta dibujarlo: el juego puede pintar la silueta de blanco por código.

Los generadores fallan a menudo con las hojas: desalinean los cuadros o cambian la nave de uno a otro. Lo más fiable es generar **un cuadro bueno** y dibujar los demás a mano copiando ese cuadro y retocando solo la parte que se mueve.

---

## 7. Consejos según la herramienta (referencia)

Si usa un asistente como Gemini o ChatGPT, le basta con la sección 1. Esto es para quien use otras herramientas.

Las opciones de estas herramientas cambian con frecuencia: compruebe los nombres exactos en la documentación de la que use.

- **Asistentes con generador de imágenes integrado.** Adjunte este archivo y escriba «Empieza»: el asistente sigue las órdenes de la sección 2. Si el estilo se desvía, adjunte la primera nave que le haya gustado y diga «mismo estilo que esta». Algunos admiten fondo transparente si se pide; en ese caso sustituya el fondo magenta.
- **Generadores con parámetros en el prompt.** Use proporción cuadrada (1:1) para los sprites y 9:16 para los fondos, una semilla fija para toda la serie, la lista negativa de la sección 4.3 y, si existe, la opción de imagen de referencia de estilo con su primera nave buena. Para los fondos, la opción de mosaico sin costura.
- **Modelos de difusión que se ejecutan en local.** Use un modelo o un complemento entrenado para pixel art, semilla fija y el campo de prompt negativo. La función de imagen a imagen sirve para partir de una captura de la figura actual del juego y conservar su forma y su tamaño.
- **Herramientas especializadas en pixel art.** Algunas generan directamente a 32×32 o 64×64 con rejilla exacta y paleta limitada; si tiene acceso a una, es la opción que menos limpieza exige.

Para la coherencia entre las ocho naves: mismo prompt maestro sin tocar, misma semilla, misma imagen de referencia y **todas generadas en la misma sesión**.

---

## 8. Limpieza después de generar (para quien programa)

**Usted no tiene que hacer esta parte**: es el trabajo de quien recibe las imágenes en el paso 6 de la sección 1.

Lo que sale del generador es una imagen grande (2048×2048 en las pruebas), en JPG, con fondo magenta y cientos de colores por el ruido de compresión. La herramienta `tools/sprites.py` la convierte en el sprite que usa el juego:

1. **Detecta la rejilla**: el tamaño de los «píxeles» grandes de la imagen.
2. **Toma el color del centro de cada celda**, con lo que desaparece el ruido de los bordes.
3. **Quita el fondo magenta** y el borde rosado, y los deja transparentes.
4. **Recorta al contenido**, centra la figura en un lienzo cuadrado y **reduce la paleta a 16 colores**, sin tramado.
5. **Guarda un PNG con transparencia** en `assets/voyage/`.

Cómo se usa (requiere Python 3 con Pillow y NumPy):

```
python3 tools/sprites.py carpeta-con-las-imagenes --hoja hoja.png
```

- `tools/sprites.json` dice qué archivo de entrada corresponde a cada sprite. Para cambiar una figura, ponga ahí el nombre del archivo nuevo y vuelva a ejecutar la herramienta.
- `--hoja` escribe además una lámina con todos los sprites ampliados sobre el fondo oscuro del juego, para revisarlos de un vistazo.
- Las imágenes originales no se guardan en el repositorio (pesan unos 6 MB en total); consérvelas aparte.
- La herramienta espera una imagen cuadrada con la rejilla alineada al borde, que es lo que entrega el generador cuando sigue esta guía. Si no lo está (por ejemplo, 48 celdas en una imagen de 2048 píxeles, o la figura corrida un cuarto de celda), prueba con cualquier número de celdas y varios desfases. Si aun así no reconoce la rejilla, lo dice y no escribe nada.
- Los sprites conservan la rejilla original, aunque sea más fina que la pedida (64×64 celdas para las naves en lugar de 32×32): el juego los escala al tamaño de la figura que sustituyen.

Después de cambiar un sprite hay que subir la versión de `CACHE` en `sw.js`, para que los teléfonos que ya tienen el juego guardado reciban el nuevo.

Si un sprite necesita retoque a mano (un píxel suelto, un contorno abierto), sirven Aseprite (de pago), LibreSprite y Piskel (gratuitos), o cualquier editor con lápiz de 1 píxel y sin suavizado.

---

## 9. Nombres de archivo y carpetas (para quien programa)

**Usted no tiene que renombrar nada**: basta con decir qué es cada imagen al entregarla.

Los nombres coinciden con los identificadores del código, y `js/voyage-art.js` los carga de `assets/voyage/`:

```
assets/
  voyage/
    ship-flyer.png      ship-x1.png       ship-capsule.png   ship-lander.png
    ship-probe.png      ship-sail.png     ship-ark.png       ship-seed.png
    foe-drift.png       foe-zig.png       foe-dive.png       foe-hold.png
    foe-heavy.png       boss-1.png ... boss-8.png
    escort-1.png ... escort-4.png
    icon-rate.png       icon-guns.png     icon-wing.png      icon-hull.png
    sky-1.png  sky-2.png  sky-3.png  sky-4-boss.png  sky-5.png ... sky-8.png
```

Las naves de escolta tienen sprite propio: `escort-1` acompaña en los capítulos 1 y 2, `escort-2` en el 3 y el 4, `escort-3` en el 5 y el 6, y `escort-4` en el 7 y el 8 (son una licencia del juego, no historia). Si su imagen falta, la escolta es la nave del capítulo a la mitad de tamaño.

Lo demás sigue por programa: las llamas de los motores, los disparos, los fenómenos y la interfaz. La batalla todavía no usa sprites; si los llega a usar, irían en `assets/battle/` con el mismo criterio de nombres.

Reglas:

- Solo minúsculas, sin espacios, sin tildes y sin «ñ»; palabras separadas por guion.
- Formato **PNG con transparencia** (los fondos, PNG opaco). Nada de JPG: destroza los bordes.
- Todo sprite, icono o fondo nuevo se añade a tres sitios: la lista `NAMES` de `js/voyage-art.js`, `tools/sprites.json` y la lista `LOCAL` de `sw.js`. En la tabla, un fondo (nombre que empieza por `sky-`) puede llevar su propia luz: `["archivo.jpg", 0.15]`. Una prueba automática comprueba que los tres coinciden.
- Peso: los 21 sprites, las 4 escoltas y los 4 iconos suman unos 100 kB (cada uno, menos de 20 kB) y los 8 fondos, unos 400 kB (cada uno, menos de 80 kB). El juego funciona sin conexión y guarda todo en caché, así que conviene mantenerlo en ese orden.

---

## 10. Lista de control antes de dar un sprite por bueno

Los puntos sobre tamaño exacto, transparencia y número de colores se comprueban después de la limpieza (sección 8). El generador debe cumplir los demás.

- [ ] Tiene el tamaño exacto de la sección 3.2.
- [ ] Fondo transparente, sin restos magenta en el borde.
- [ ] 16 colores o menos, tomados de la paleta.
- [ ] Contorno de 1 píxel cerrado, sin huecos.
- [ ] Sin suavizado: ningún píxel semitransparente ni de color intermedio en los bordes.
- [ ] Centrado; en la campaña, proa hacia arriba y simétrico de izquierda a derecha.
- [ ] Se reconoce en silueta y a tamaño real, sin ampliar.
- [ ] Se distingue sobre fondo `#05060c` (contraste alto) y sobre el cielo de su capítulo.
- [ ] No lleva texto, números, insignias ni banderas.
- [ ] Solo los obstáculos y jefes usan rojo intenso; solo el jugador usa azul claro.
- [ ] Hace juego con los demás: misma luz, mismo grosor de línea, mismo nivel de detalle.
- [ ] Si es de un capítulo HECHO, se parece al vehículo real y no tiene piezas inventadas.
- [ ] Si es una hoja, la figura no se desplaza entre cuadros.

---

## 11. Rigor histórico, originalidad y licencias

El juego es educativo y marca cada capítulo como HECHO, HIPÓTESIS o FICCIÓN. Los gráficos tienen que respetar esa distinción.

**Capítulos HECHO (1903 a 1977).** El vehículo debe reconocerse y no llevar anacronismos. Errores frecuentes de los generadores:

| Recurso | Lo que suele inventar el generador | Lo correcto |
|---|---|---|
| N-01 | Cabina, ruedas, una sola hélice delante | Sin cabina, sin ruedas, dos hélices **detrás** de las alas y el timón de profundidad **delante** |
| N-02 | Toma de aire, alas en flecha, hélice | Alas **rectas**, motor cohete, sin toma de aire |
| N-03 | Cápsula cónica, paneles solares | Cápsula **esférica**, sin paneles |
| N-04 | Patas de alunizaje, alas | Cono, cilindro y una tobera grande; sin patas |
| N-05 | Paneles solares, llama de motor | Antena parabólica grande, brazos largos, disco dorado; sin paneles |

**Capítulo HIPÓTESIS (Siglo XXII).** La vela de luz es una idea en estudio: debe verse sencilla y verosímil, sin motores ni armas.

**Capítulos FICCIÓN (Año 12 000 y Año 1 000 000).** Son inventados y tienen que ser **originales**: no copie naves, criaturas ni diseños de libros, películas, series u otros juegos, y no ponga sus nombres en el prompt.

**Licencias.**

- Antes de usar una imagen generada, lea las condiciones de la herramienta: si permite el uso en un proyecto publicado y si exige atribución.
- No use nombres de artistas ni de obras para «copiar un estilo».
- Si usa paquetes de arte de terceros, guarde su licencia y la atribución que pida en el repositorio.
- Las imágenes generadas pueden parecerse sin querer a obras existentes. Si un resultado le recuerda mucho a algo conocido, descártelo.

---

## 12. Apéndice: recursos de la batalla

Vista **lateral**. Use el prompt maestro de la sección 4.2. Las unidades propias miran a la derecha y los enemigos a la izquierda. Lienzo según el tamaño de la unidad: 24×24 las pequeñas, 32×32 las medianas y 48×48 las grandes. El color indicado es el que ya identifica a cada unidad en el juego: úselo como color principal.

### Nivel 1 · Estrella contra el desorden

| Id | Unidad | Color | Lienzo | Sujeto |
|---|---|---|---|---|
| `H` | hidrógeno | `#8fd8ff` | 24×24 | `simple atom: one small nucleus with one electron on one orbit ring` |
| `He` | helio | `#ffd166` | 24×24 | `atom with a slightly larger nucleus and two electrons on one orbit ring` |
| `C` | carbono | `#eef1f6` | 32×32 | `atom with a medium nucleus and two orbit rings` |
| `O` | oxígeno | `#5cc8ff` | 32×32 | `sturdy atom with a large nucleus and two orbit rings` |
| `Si` | silicio | `#b8c0d0` | 48×48 | `heavy atom with a big dense nucleus and three orbit rings` |

Enemigos (miran a la izquierda): `calor` → `small living flame`; `ruido` → `jagged burst of static`; `turbulencia` → `large spinning vortex`; `chispa` → `small fast lightning bolt`. Colores `#ff9d85`, `#ff5a3c`, `#c2331c`, `#ffd9a0`, en ese orden.

### Nivel 2 · La vida contra la extinción

| Id | Unidad | Color | Lienzo | Sujeto |
|---|---|---|---|---|
| `Ba` | bacterias | `#34d399` | 24×24 | `rod-shaped bacterium with tiny hair-like flagella` |
| `Eu` | células con núcleo | `#6ee7b7` | 24×24 | `round cell with a visible darker nucleus inside` |
| `Tr` | trilobites | `#ffd166` | 32×32 | `trilobite with a segmented oval shell and two antennae` |
| `An` | anfibios | `#5cc8ff` | 32×32 | `early amphibian with four short legs and a long tail` |
| `Di` | dinosaurios | `#ff9d85` | 48×48 | `two-legged dinosaur with a long tail and small arms` |
| `Ma` | mamíferos grandes | `#eef1f6` | 48×48 | `large woolly mammoth with curved tusks` |

Enemigos: `frío` → `snowflake crystal`; `ceniza` → `drifting cloud of volcanic ash`; `gran extinción` → `large falling meteor with a fiery trail`; `plaga` → `spiky round germ`.

### Nivel 3 · Viajeros contra el desorden

Cinco cohetes iguales en forma y distintos en color y tamaño, uno por velocidad.

| Id | Unidad | Color | Lienzo |
|---|---|---|---|
| `v10` | viajero a 0.1c | `#8fd8ff` | 24×24 |
| `v50` | viajero a 0.5c | `#5cc8ff` | 24×24 |
| `v80` | viajero a 0.8c | `#ffd166` | 32×32 |
| `v95` | viajero a 0.95c | `#ff9d85` | 32×32 |
| `v99` | viajero a 0.99c | `#eef1f6` | 48×48 |

Sujeto común: `small rocket ship flying to the right, round porthole, two fins, exhaust flame behind`. Para los más rápidos añada `longer flame and motion streaks`. Enemigos: los mismos cuatro del nivel 1.

### Nivel 4 · Ideas contra la confusión

| Id | Unidad | Color | Lienzo | Sujeto |
|---|---|---|---|---|
| `At` | átomos | `#8fd8ff` | 24×24 | `atom with a nucleus and two orbit rings` |
| `Te` | nave de Teseo | `#ffd166` | 32×32 | `small ancient wooden sailing ship with one square sail` |
| `Cu` | cuerda | `#ff9d85` | 32×32 | `vibrating loop of glowing string, a closed wavy line` |
| `Mm` | muchos mundos | `#c4b5fd` | 32×32 | `one line that splits into several branches like a small tree` |
| `Gp` | reloj de GPS | `#eef1f6` | 48×48 | `navigation satellite with two flat solar panels and a small dish` |

Enemigos: hoy son bocadillos de diálogo con un signo dentro. Los generadores escriben mal los signos: pida solo el bocadillo vacío (`empty speech bubble, slightly crumpled, red`) y dibuje el signo a mano. `rumor` lleva «…», `mito` lleva «?», `bulo` lleva «!» y `gran confusión` es un vórtice con «?».

Las dos bases de cada nivel y los fenómenos espaciales (agujero negro errante, magnetar, chorro de cuásar, glaciación, agujero de gusano, multiverso) conviene dejarlos por código, por la misma razón que los de la campaña.

---

## 13. Límites de este método

- Lo que entrega el generador **no se puede usar directamente**: la limpieza de la sección 8 es obligatoria.
- **La coherencia entre imágenes no está garantizada.** Cuente con varios intentos por recurso y con retoque a mano para que las ocho naves parezcan del mismo juego.
- **Los tamaños muy pequeños (16×16) salen mal generados.** Suele ser más rápido dibujarlos a mano tomando como referencia el sprite grande.
- **Las animaciones generadas rara vez sirven tal cual.** Genere un cuadro y dibuje el resto.
- **Reparto del trabajo:** el generador hace las 21 imágenes; la persona solo las revisa, las descarga y las entrega; la limpieza y la programación son de quien mantiene el código.
