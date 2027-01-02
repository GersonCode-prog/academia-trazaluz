# Academia Trazaluz

Batallas de magos en 3D para celular, sobre un mar de nubes. Cada mago tiene su ataque y sus poderes, sube del nivel 1 al 10 y junta sus propias copas. El poder especial se lanza **dibujando una figura con el dedo**: mejor trazo, poder más fuerte.

Todo es original: magos, modelos, mapas, música y textos.

## Jugar en tu computadora

Necesitas [Node.js](https://nodejs.org) 22.12 o superior.

```bash
npm install
npm run dev
```

Para probarlo en tu celular, conéctalo a la misma red wifi y usa la dirección que dice "Network". El juego va acostado; si el teléfono está parado, la pantalla se gira sola.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Abre el juego y se actualiza al guardar |
| `npm test` | Pruebas de reglas, batallas, progreso y archivos |
| `npm run build` | Arma la versión final en `dist/` |
| `npm run balance` | Juega cientos de batallas entre bots y dice quién gana de más |

## Cómo se juega

| | Celular | Computadora |
|---|---|---|
| Caminar | Pulgar izquierdo | W A S D o flechas |
| Atacar | Arrastrar a la derecha y soltar; un toque apunta solo | Ratón |
| Poder especial | Botón amarillo y luego dibujar la figura | Clic derecho o E |

- **Encender el faro** (3 contra 3): mantener encendido el faro del centro 45 segundos.
- **Robo de estrellas** (3 contra 3): llevar 12 estrellas a la base. También se roban.
- **Último mago en pie** (8 magos): una vida, niebla que se cierra y faroles que dan fuerza.

Las copas son de cada mago; la suma abre el camino de premios. Hay tres sobres al día: por entrar, por jugar y por ganar. Las probabilidades se ven dentro del juego, hay un mago nuevo seguro cada 30 sobres como máximo y nada se compra con dinero real.

## Dónde está cada cosa

| Carpeta | Qué hay |
|---|---|
| `src/datos` | Magos, poderes, ropa y colores. Aquí se ajustan los números |
| `src/nucleo` | Las reglas: batalla, modos, mapas, bots, progreso y trazos. Sin nada de dibujo, por eso se prueban con Node |
| `src/vista` | Lo que se ve en 3D, con [three.js](https://threejs.org) |
| `src/interfaz` | Menús, controles y marcador |
| `src/sonido` | Efectos y música, hechos al momento con WebAudio |
| `public/modelos`, `public/imagenes` | Modelos y dibujos ya listos para el juego |
| `herramientas/modelos` | Los modelos, hechos con Python y Blender |

### Cambiar algo

- **Un número** (vida, daño, alcance): `src/datos/magos.js`, y después `npm run balance`.
- **Un mapa:** `src/nucleo/mapas.js`. Se dibuja la mitad izquierda con letras y la otra se hace sola.
- **Una ropa:** agregar sus colores en `src/datos/skins.js`.
- **Un modelo:** `pip install bpy` y luego, en `herramientas/modelos`:

```bash
python3 magos3d.py ver bruno seguro pillo salida.png   # foto rápida
python3 magos3d.py exportar bruno                      # lo pasa al juego
python3 objetos.py                                     # bloques, plantas, faroles
python3 iconos3d.py                                    # iconos; con "retratos" salen los magos
```

`herramientas/vitrina.html` y `herramientas/prueba.html` sirven para ver magos, objetos y batallas sin pasar por los menús (con `npm run dev` abierto).
