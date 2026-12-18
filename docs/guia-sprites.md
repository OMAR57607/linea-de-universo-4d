# Guía para generar el pixel art y los sprites

Instrucciones completas para producir los gráficos del juego **Línea de Universo 4D** con un generador de imágenes, con un ilustrador o a mano. Sirve de dos maneras:

- **Como guía para una persona**: siga las secciones en orden.
- **Como archivo de instrucciones para un asistente con generador de imágenes**: súbalo o péguelo entero como instrucciones del proyecto y después pida cada recurso por su código, por ejemplo «genera el recurso N-02». La sección 2 está escrita para que el asistente la obedezca.

Los textos que se envían al generador van **en inglés** porque los generadores responden mejor así. Todo lo demás está en español.

## Índice

1. Estado actual del juego
2. Instrucciones para el asistente generador
3. Guía de estilo
4. Prompt maestro y prompt negativo
5. Recursos de la campaña (naves, obstáculos, jefes, disparos, fondos, iconos)
6. Animación y hojas de sprites
7. Consejos según la herramienta
8. Limpieza después de generar
9. Nombres de archivo y carpetas
10. Lista de control antes de dar un sprite por bueno
11. Rigor histórico, originalidad y licencias
12. Apéndice: recursos de la batalla (los cuatro niveles)
13. Límites de este método

---

## 1. Estado actual del juego

- **Hoy el juego no usa ningún archivo de imagen para sus figuras.** Todas se dibujan por código sobre un lienzo: las naves en `js/voyage.js` (`VOYAGE_SHIPS`), los obstáculos en la función `drawFoe` del mismo archivo y las unidades de la batalla en `js/battle.js`.
- Por eso, **los sprites que se generen con esta guía no se verán en el juego hasta que se programe un cargador de imágenes**. Ese cargador no existe todavía. Los nombres de archivo de la sección 9 son una propuesta para cuando exista.
- La guía describe las figuras tal como son ahora en el código (forma, tamaño y color), para que los sprites nuevos las sustituyan sin cambiar las reglas del juego ni el tamaño de lo que se puede tocar o esquivar.

---

## 2. Instrucciones para el asistente generador

Si eres un asistente al que se le ha dado este archivo, sigue estas reglas en cada imagen:

1. Genera **un solo recurso por imagen**, salvo que se pida una hoja de sprites (sección 6).
2. Usa siempre el **prompt maestro** de la sección 4 completo y sin cambiarlo. Sustituye solo `[SIZE]` y `[SUBJECT]` con los datos del recurso pedido (sección 5 o 12).
3. Respeta la **vista y la orientación** del recurso: en la campaña, vista desde arriba con la proa hacia arriba; en la batalla, vista lateral.
4. **Nada de texto** dentro de la imagen: ni letras, ni números, ni firmas, ni marcas de agua, ni insignias, ni banderas.
5. **Fondo liso magenta `#FF00FF`**, sin suelo, sin sombra proyectada y sin decorado.
6. Mantén **el mismo estilo** que las imágenes anteriores de la conversación: misma paleta, mismo grosor de contorno, misma dirección de la luz.
7. En los recursos marcados como **HECHO**, el vehículo tiene que reconocerse como el real. No añadas piezas que no tenía (sección 11).
8. No imites el estilo de ningún juego, película, libro o artista concreto, y no uses sus nombres.
9. Si el resultado no cumple la lista de control de la sección 10, dilo y vuelve a generarlo en vez de darlo por bueno.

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

Cada recurso tiene un **código** para pedirlo, el **identificador** que usa el código del juego, la etiqueta del capítulo (HECHO, HIPÓTESIS o FICCIÓN) y el texto que sustituye a `[SUBJECT]`.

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

Animación: hélices girando (4 cuadros).

**N-02 · `x1` · 1947 «El muro invisible» · HECHO**
Avión cohete que superó la velocidad del sonido. Fuselaje con forma de bala, alas rectas y finas, sin hélice y sin toma de aire.

```
1947 experimental rocket plane seen from above: smooth bullet-shaped fuselage
with a pointed nose, short thin straight wings, small straight tailplane, a
small dark flush cockpit window near the nose, rocket exhaust flame at the
tail, no propeller and no air intake. Colors: bright orange #ff8a3c, darker
orange #e06a1c, navy glass #1c2233, flame yellow #ffd166 and white.
```

Animación: llama del motor parpadeando (4 cuadros).

**N-03 · `capsule` · 1957–1961 «Caer sin tocar el suelo» · HECHO**
Primera cápsula tripulada: una esfera con un módulo de servicio cónico detrás y antenas.

```
Early 1960s crewed space capsule seen from above: a large silver-white sphere
with one small round dark porthole, a short gray conical service module behind
it, two thin whip antennas angled outward from the sphere, a small pale blue
thruster flame at the back. Colors: white #dfe6f2, gray #8b98b5, light gray
#cbd5e1, navy glass #1c2233, pale blue flame #8fd8ff.
```

Animación: llama azul parpadeando (4 cuadros).

**N-04 · `lander` · 1969 «Otra orilla» · HECHO**
En el juego esta nave es la de **mando y servicio** del viaje a la Luna, no el módulo de alunizaje: cono, cilindro y tobera. (El identificador `lander` es solo el nombre interno.)

```
1969 lunar mission command and service spacecraft seen from above: a small
silver cone-shaped crew module at the front with one tiny dark window, a white
cylindrical service module behind it with one gray band around it, one large
gray engine bell at the back with an exhaust flame. Colors: silver #b8c0d0,
white #dfe6f2, gray #8b98b5, dark gray #6b7690, navy glass #1c2233, flame
yellow #ffd166 and white.
```

Animación: llama del motor parpadeando (4 cuadros).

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

Animación: ninguna, o un destello breve en el disco dorado (2 cuadros).

**N-06 · `sail` · Siglo XXII «Empujados por la luz» · HIPÓTESIS**
Vela de luz: una lámina enorme y finísima con una carga diminuta en el centro. Sin motor: la empuja la luz.

```
Hypothetical light sail spacecraft seen from above: one huge ultra-thin
diamond-shaped reflective sail, pale and slightly translucent, held by two
thin crossed gray masts, a tiny golden payload at the exact center, a soft
white sheen on the upper half of the sail, no engine and no flame. Colors:
pale white #dfe6f2, white #ffffff, gray #8b98b5, gold #ffd166.
```

Animación: el brillo de la vela recorre la lámina (4 cuadros).

**N-07 · `ark` · Año 12 000 «Los que nacieron en el camino» · FICCIÓN**
Nave generacional inventada: un casco largo con un anillo habitado que gira.

```
Fictional generation starship seen from above: a long narrow gray hull with a
pointed bow and a row of four small dark windows along its spine, one wide
pale ring circling the middle of the hull with six tiny warm yellow lights on
it, a pale blue engine flame at the stern. Colors: blue-gray #9aa6c0, pale
white #dfe6f2, navy glass #1c2233, warm yellow #ffd166, pale blue flame
#8fd8ff.
```

Animación: las luces recorren el anillo (6 cuadros) y la llama parpadea.

**N-08 · `seed` · Año 1 000 000 «Mil formas de ser humano» · FICCIÓN**
Nave inventada que ya no se fabrica: se cultiva. Cuerpo en forma de gota y filamentos que ondulan.

```
Fictional living starship seen from above: a smooth teardrop-shaped violet
body with its point forward, a pale oval core in the middle with a small warm
yellow heart inside it, three soft wavy filaments trailing behind like roots,
organic and calm, no metal parts and no flame. Colors: violet #b79cff, light
violet #c9a6ff, pale white #eef1f6, warm yellow #ffd166.
```

Animación: los filamentos ondulan y el núcleo late (4 cuadros).

**Naves de escolta (16×16).** Son la misma nave del capítulo, a la mitad de tamaño. No basta con reducir la de 32×32: a 16×16 hay que redibujarla quitando detalle (sin ventanas ni cables; solo silueta, dos tonos y la llama). Pídala así, añadiendo al sujeto de la nave: `simplified tiny version, only the main shapes, no small details`.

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

### 5.4 Disparos y efectos

| Código | Recurso | Lienzo | Sujeto |
|---|---|---|---|
| D-01 | Disparo del jugador | 4×8 | `thin vertical energy bolt, pale blue #8fd8ff with a white core` |
| D-02 | Disparo enemigo | 8×8 | `small round energy ball, bright red #ff5a3c with a pale orange center` |
| D-03 | Estallido al destruir | 16×16, 4 cuadros | `small explosion puff expanding and fading, pale orange to red` |
| D-04 | Onda del pulso | 64×64, 4 cuadros | `thin expanding ring of pale blue energy #8fd8ff` |

**Se recomienda dejar por código** los fenómenos de cada capítulo (rayas de viento, onda de choque con hueco, anillos del pozo de gravedad, columna de aviso del polvo): cambian de tamaño y de posición en cada partida y un sprite fijo no los representa bien.

### 5.5 Fondos (opcional, 180×320)

El juego ya pinta un fondo por capítulo: degradado de dos colores más nubes, estrellas, estelas, la curva de la Tierra o la Luna. Si se sustituyen, tienen que **repetirse en vertical sin costura** y ser **poco contrastados**, para no competir con las naves.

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

## 6. Animación y hojas de sprites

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
| N-02, N-04 | 4 | `the exhaust flame flickering longer and shorter` |
| N-03, N-07 | 4 | `the pale blue flame flickering` |
| N-06 | 4 | `a white sheen sliding across the sail` |
| N-08 | 4 | `the trailing filaments waving and the core pulsing` |
| O-04, O-05, jefes | 4 | `the central core pulsing brighter and dimmer` |

**Inclinación al girar (opcional).** Al moverse de lado, el juego inclina un poco la nave girando el dibujo. Un sprite de pixel art girado unos grados se ve dentado; queda mejor con tres cuadros propios: `banking left`, `level`, `banking right`.

**Destello al recibir un golpe.** No hace falta dibujarlo: el juego puede pintar la silueta de blanco por código.

Los generadores fallan a menudo con las hojas: desalinean los cuadros o cambian la nave de uno a otro. Lo más fiable es generar **un cuadro bueno** y dibujar los demás a mano copiando ese cuadro y retocando solo la parte que se mueve.

---

## 7. Consejos según la herramienta

Las opciones de estas herramientas cambian con frecuencia: compruebe los nombres exactos en la documentación de la que use.

- **Asistentes con generador de imágenes integrado.** Pegue este archivo como instrucciones y pida un recurso por mensaje. Para mantener el estilo, diga «mismo estilo que la imagen anterior» o adjunte la primera nave que le haya gustado. Algunos admiten fondo transparente si se pide; en ese caso sustituya el fondo magenta.
- **Generadores con parámetros en el prompt.** Use proporción cuadrada (1:1) para los sprites y 9:16 para los fondos, una semilla fija para toda la serie, la lista negativa de la sección 4.3 y, si existe, la opción de imagen de referencia de estilo con su primera nave buena. Para los fondos, la opción de mosaico sin costura.
- **Modelos de difusión que se ejecutan en local.** Use un modelo o un complemento entrenado para pixel art, semilla fija y el campo de prompt negativo. La función de imagen a imagen sirve para partir de una captura de la figura actual del juego y conservar su forma y su tamaño.
- **Herramientas especializadas en pixel art.** Algunas generan directamente a 32×32 o 64×64 con rejilla exacta y paleta limitada; si tiene acceso a una, es la opción que menos limpieza exige.

Para la coherencia entre las ocho naves: mismo prompt maestro sin tocar, misma semilla, misma imagen de referencia y **todas generadas en la misma sesión**.

---

## 8. Limpieza después de generar

Lo que sale de un generador casi nunca es pixel art exacto: los «píxeles» no caen en una rejilla regular y hay cientos de colores. Estos pasos lo arreglan.

1. **Quitar el fondo magenta** y dejarlo transparente.
2. **Reducir al tamaño real** (32×32, 16×16, etc.) con el método «vecino más cercano», nunca con suavizado.
3. **Reducir la paleta** a 16 colores o menos, sin tramado.
4. **Retocar a mano**: cerrar el contorno de 1 píxel, borrar píxeles sueltos, centrar la figura, igualar los colores con los de la sección 3.3 y comprobar la simetría.
5. **Exportar** en PNG con transparencia, a tamaño real y ampliado ×4.

Editores para el paso 4: Aseprite (de pago), LibreSprite y Piskel (gratuitos), o cualquier editor con lápiz de 1 píxel y sin suavizado.

Los pasos 1, 2, 3 y 5 se pueden hacer con ImageMagick. Estas órdenes están probadas con la versión 6; en la versión 7 se escribe `magick` en lugar de `convert`.

```
convert entrada.png -fuzz 12% -transparent "#FF00FF" sin-fondo.png
convert sin-fondo.png -sample 32x32 nave-32.png
convert nave-32.png -dither None -colors 16 nave-32.png
convert nave-32.png -scale 400% nave-128.png
```

Para unir cuadros sueltos en una hoja horizontal:

```
convert cuadro-1.png cuadro-2.png cuadro-3.png cuadro-4.png +append hoja.png
```

Si al quitar el fondo queda un borde rosado alrededor de la figura, suba el valor de `-fuzz` (hasta un 20 %) o bórrelo a mano en el paso 4.

---

## 9. Nombres de archivo y carpetas

**Propuesta para cuando exista el cargador de imágenes** (sección 1). Los nombres coinciden con los identificadores del código para que el cargador los encuentre sin una tabla aparte.

```
assets/
  voyage/
    ship-flyer.png      ship-x1.png       ship-capsule.png   ship-lander.png
    ship-probe.png      ship-sail.png     ship-ark.png       ship-seed.png
    wing-flyer.png      (una por nave, 16x16)
    foe-drift.png       foe-zig.png       foe-dive.png       foe-hold.png
    foe-heavy.png       boss.png          (o boss-1.png ... boss-8.png)
    shot.png            bolt.png          burst.png          pulse.png
    bg-1.png ... bg-8.png
    up-rate.png         up-guns.png       up-wing.png        up-hull.png
  battle/
    unit-<id>.png       foe-<figura>.png
```

Reglas:

- Solo minúsculas, sin espacios, sin tildes y sin «ñ»; palabras separadas por guion.
- Formato **PNG con transparencia**. Nada de JPG: destroza los bordes.
- Las hojas de sprites llevan los cuadros en fila horizontal. Anote cuántos cuadros tiene cada una.
- Opción B de obstáculos: `foe-drift-1.png` a `foe-drift-8.png`, con el número del capítulo.
- Peso orientativo: un sprite de 32×32 pesa menos de 1 kB. El juego funciona sin conexión y guarda todo en caché, así que conviene no pasar de unos 200 kB en total.

---

## 10. Lista de control antes de dar un sprite por bueno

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

- Un generador **no entrega pixel art exacto**: la limpieza de la sección 8 es obligatoria.
- **La coherencia entre imágenes no está garantizada.** Cuente con varios intentos por recurso y con retoque a mano para que las ocho naves parezcan del mismo juego.
- **Los tamaños muy pequeños (16×16) salen mal generados.** Suele ser más rápido dibujarlos a mano tomando como referencia el sprite grande.
- **Las animaciones generadas rara vez sirven tal cual.** Genere un cuadro y dibuje el resto.
- Esta guía no cambia el juego: hasta que se programe el cargador de imágenes, el juego seguirá dibujando sus figuras por código.
