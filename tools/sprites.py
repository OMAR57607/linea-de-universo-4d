#!/usr/bin/env python3
"""Limpia las imágenes de un generador y las deja como sprites del juego.

Uso:
    python3 tools/sprites.py <carpeta-con-las-imagenes> [--hoja hoja.png]

Lee `tools/sprites.json` (nombre del sprite -> archivo de entrada) y escribe un PNG por figura
en `assets/voyage/`: con transparencia las naves, las escoltas, los obstáculos, los jefes y los iconos; opacos los fondos. Solo hace falta para preparar los gráficos:
el juego no lo usa y la CI no lo ejecuta. Requiere Pillow y NumPy.

Qué espera de cada imagen (es lo que pide docs/guia-sprites.md):
  - cuadrada, con fondo magenta liso (#FF00FF);
  - dibujada como una rejilla de «píxeles» grandes y cuadrados. Lo normal es que esté alineada con el borde
    (16, 32, 64… celdas por lado); si no, se busca cualquier número de celdas y un posible desfase.

Pasos:
  1. Averigua de qué tamaño son los píxeles grandes (la rejilla más gruesa que sigue siendo lisa por dentro).
  2. Toma el color del centro de cada celda: así se quita el ruido de compresión de los bordes.
  3. Las celdas magenta pasan a ser transparentes.
  4. Recorta al contenido, lo centra en un lienzo cuadrado y reduce la paleta a 16 colores, sin tramado.

Los fondos (nombres que empiezan por `sky-`) siguen otro camino: son ilustraciones verticales sin magenta.
Se reducen a 180×320, se oscurecen hasta una luz media fija (para que las naves, los obstáculos y los
rótulos se lean encima) y se dejan en 32 colores. En la tabla pueden llevar su propia luz: ["archivo", 0.3].
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
TABLA = Path(__file__).resolve().with_name('sprites.json')
SALIDA = RAIZ / 'assets' / 'voyage'

REJILLAS = (16, 32, 64, 128, 256)   # celdas por lado que se prueban, de la más gruesa a la más fina
REJILLAS_LIBRES = range(16, 129)    # si ninguna encaja: cualquier número de celdas, aunque no divida al lado de la imagen
DESFASES = tuple(i / 8 for i in range(8))   # y la rejilla puede empezar corrida esta fracción de celda
ZONA_PRUEBA = 0.6                   # parte central de la celda que tiene que ser lisa para dar por buena una rejilla libre
MEZCLA_LIBRE = 0.02                 # y celdas mezcladas que se le toleran (un borde difuminado mancha unas pocas)
PUNTOS = 7                          # puntos por lado que se leen dentro de cada celda de una rejilla libre
COLORES = 16                        # tope de colores por sprite
MARGEN = 1                          # celdas transparentes alrededor de la figura
FONDO_HOJA = (5, 6, 12)             # el fondo de contraste alto del juego: ahí tienen que verse bien
FONDO_LADO = (180, 320)             # tamaño de los fondos: el juego los amplía sin suavizar
FONDO_COLORES = 32                  # tope de colores por fondo
FONDO_LUZ = 0.22                    # luz media (0 a 1) a la que se oscurece un fondo, salvo que la tabla diga otra


def es_magenta(px):
    """Fondo: rojo y azul altos, verde bajo. px: matriz (..., 3) de enteros."""
    r, g, b = px[..., 0], px[..., 1], px[..., 2]
    return (r > 170) & (b > 170) & (g < 100) & (np.abs(r - b) < 80)


def celdas(img, n):
    """Parte la imagen en n×n celdas y devuelve solo su interior (sin el borde, donde se mezclan los colores)."""
    lado = img.shape[0] // n
    borde = max(1, lado // 4)
    bloques = img[:n * lado, :n * lado].reshape(n, lado, n, lado, 3).transpose(0, 2, 1, 3, 4)
    return bloques[:, :, borde:lado - borde, borde:lado - borde, :]


def muestras(img, n, desfase, zona=0.5):
    """
    Como celdas(), para una rejilla que no divide exacto al lado de la imagen o que empieza corrida:
    en vez de recortar bloques, lee PUNTOS×PUNTOS puntos de la parte central de cada celda (zona: qué fracción).
    """
    lado = img.shape[0]
    dentro = (np.arange(PUNTOS) + 0.5) / PUNTOS * zona + (1 - zona) / 2
    pos = np.clip(((np.arange(n)[:, None] + desfase + dentro[None, :]) * lado / n).astype(int), 0, lado - 1)
    return img[pos[:, None, :, None], pos[None, :, None, :]].reshape(n, n, PUNTOS * PUNTOS, 3)


def mezcla(dentro):
    """Fracción de celdas que mezclan dos colores: delatan una rejilla demasiado gruesa o mal colocada."""
    return float((dentro.astype(np.float32).std(axis=2).max(axis=2) > 22).mean())


def rejilla(img):
    """
    La rejilla más gruesa cuyas celdas son lisas por dentro: devuelve (celdas por lado, interior de cada celda).
    Primero las rejillas exactas; si ninguna encaja, cualquier número de celdas y ocho desfases
    (hay generadores que entregan, por ejemplo, 48 celdas en 2048 píxeles, o la figura corrida un cuarto de celda).
    Ahí la prueba mira más de media celda: con solo la mitad, una rejilla el doble de gruesa pasaría por buena
    leyendo una de cada cuatro celdas de verdad.
    """
    for n in REJILLAS:
        if img.shape[0] % n:
            continue
        dentro = celdas(img, n).reshape(n, n, -1, 3)
        if mezcla(dentro) < 0.004:
            return n, dentro
    for n in REJILLAS_LIBRES:
        peor, desfase = min((mezcla(muestras(img, n, d, ZONA_PRUEBA)), d) for d in DESFASES)
        if peor < MEZCLA_LIBRE:
            return n, muestras(img, n, desfase)
    raise SystemExit('No se reconoce la rejilla de píxeles: ¿la imagen es pixel art con fondo liso?')


def limpiar(ruta):
    """Devuelve el sprite como imagen RGBA a tamaño real (una celda = un píxel) y la rejilla detectada."""
    original = Image.open(ruta).convert('RGB')
    if original.width != original.height:
        raise SystemExit(f'{ruta.name}: la imagen tiene que ser cuadrada ({original.width}×{original.height})')
    img = np.asarray(original).astype(np.int32)
    n, dentro = rejilla(img)
    color = np.median(dentro, axis=2).astype(np.int32)
    opaco = es_magenta(dentro).mean(axis=2) < 0.5
    # Borde rosado: celdas del contorno que quedaron a medio camino entre la figura y el fondo
    r, g, b = color[..., 0], color[..., 1], color[..., 2]
    rosado = (r > 200) & (b > 150) & (g < 90)
    vecino_vacio = np.zeros_like(opaco)
    vecino_vacio[1:, :] |= ~opaco[:-1, :]; vecino_vacio[:-1, :] |= ~opaco[1:, :]
    vecino_vacio[:, 1:] |= ~opaco[:, :-1]; vecino_vacio[:, :-1] |= ~opaco[:, 1:]
    opaco &= ~(rosado & vecino_vacio)
    if not opaco.any():
        raise SystemExit(f'{ruta.name}: no queda figura después de quitar el fondo')

    # Recorte al contenido y lienzo cuadrado, con la figura centrada
    ys, xs = np.where(opaco)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    alto, ancho = y1 - y0, x1 - x0
    lado = max(alto, ancho) + 2 * MARGEN
    lado += lado % 2
    oy, ox = (lado - alto) // 2, (lado - ancho) // 2

    # Paleta: se calcula solo con los píxeles de la figura
    figura = color[y0:y1, x0:x1][opaco[y0:y1, x0:x1]].astype(np.uint8)
    tira = Image.fromarray(figura.reshape(1, -1, 3), 'RGB')
    reducida = tira.quantize(colors=COLORES, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    lienzo = np.zeros((lado, lado, 4), np.uint8)
    zona = lienzo[oy:oy + alto, ox:ox + ancho]
    zona[opaco[y0:y1, x0:x1], :3] = np.asarray(reducida).reshape(-1, 3)
    zona[opaco[y0:y1, x0:x1], 3] = 255
    return Image.fromarray(lienzo, 'RGBA'), n


def fondo(ruta, luz):
    """Devuelve el fondo como imagen RGB de 180×320, oscurecido hasta la luz media pedida."""
    original = Image.open(ruta).convert('RGB')
    if abs(original.width / original.height - FONDO_LADO[0] / FONDO_LADO[1]) > 0.01:
        raise SystemExit(f'{ruta.name}: un fondo tiene que ser vertical, de proporción 9:16 ({original.width}×{original.height})')
    chico = np.asarray(original.resize(FONDO_LADO, Image.Resampling.BOX)).astype(np.float32) / 255
    media = float((chico @ np.array([0.2126, 0.7152, 0.0722], np.float32)).mean())
    if media > luz:
        chico *= luz / media
    plano = Image.fromarray((chico * 255).round().astype(np.uint8), 'RGB')
    return plano.quantize(colors=FONDO_COLORES, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')


def hoja(sprites, ruta):
    """Hoja de contactos: todos los sprites ampliados sin suavizar, sobre el fondo oscuro del juego."""
    casilla, columnas = 150, 7
    filas = -(-len(sprites) // columnas)
    lamina = Image.new('RGB', (columnas * casilla, filas * casilla), FONDO_HOJA)
    for i, (_, sprite) in enumerate(sprites):
        k = max(1, (casilla - 14) // sprite.width)
        if sprite.height > casilla - 14:   # los fondos son más altos que la casilla: se encogen
            k = (casilla - 14) / sprite.height
            grande = sprite.resize((round(sprite.width * k), casilla - 14), Image.Resampling.BOX)
        else:
            grande = sprite.resize((sprite.width * k, sprite.height * k), Image.Resampling.NEAREST)
        x = (i % columnas) * casilla + (casilla - grande.width) // 2
        y = (i // columnas) * casilla + (casilla - grande.height) // 2
        lamina.paste(grande, (x, y), grande if grande.mode == 'RGBA' else None)
    lamina.save(ruta)


def main():
    ap = argparse.ArgumentParser(description='Limpia las imágenes generadas y escribe los sprites en assets/voyage/.')
    ap.add_argument('carpeta', type=Path, help='carpeta donde están las imágenes originales')
    ap.add_argument('--hoja', type=Path, help='escribe además una hoja de contactos para revisarlos de un vistazo')
    args = ap.parse_args()

    tabla = json.loads(TABLA.read_text(encoding='utf-8'))
    SALIDA.mkdir(parents=True, exist_ok=True)
    hechos, faltan = [], []
    for nombre, valor in tabla.items():
        archivo, luz = valor if isinstance(valor, list) else (valor, FONDO_LUZ)
        entrada = args.carpeta / archivo
        if not entrada.is_file():
            faltan.append(f'{nombre} ({archivo})')
            continue
        destino = SALIDA / f'{nombre}.png'
        if nombre.startswith('sky-'):
            sprite = fondo(entrada, luz)
            sprite.save(destino, optimize=True)
            print(f'{nombre:14} fondo  luz {luz:.2f}  {sprite.width:3}×{sprite.height:<3}  {len(sprite.getcolors(1 << 16)):2} colores  {destino.stat().st_size:5} bytes')
        else:
            sprite, n = limpiar(entrada)
            sprite.save(destino, optimize=True)
            colores = len(sprite.convert('RGB').getcolors(1 << 16)) - 1
            print(f'{nombre:14} rejilla {n:3}  sprite {sprite.width:3}×{sprite.height:<3}  {colores:2} colores  {destino.stat().st_size:5} bytes')
        hechos.append((nombre, sprite))
    if args.hoja and hechos:
        hoja(hechos, args.hoja)
    if faltan:
        print('Faltan: ' + ', '.join(faltan), file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    main()
