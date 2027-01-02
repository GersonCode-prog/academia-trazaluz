# Academia Trazaluz

Batallas de magos en 3D para celular, sobre un mar de nubes. Cada mago tiene su ataque y sus poderes, sube del nivel 1 al 10 y junta sus propias copas. Hay doce mapas en ocho lugares distintos, del amanecer sobre las nubes a una caldera de lava, y **cambian cada dos horas**.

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
| `npm run reto` | Juega como una persona contra los rivales de cada etapa y dice cuánto ganaría |

## Cómo se juega

| | Celular | Computadora |
|---|---|---|
| Caminar | Pulgar izquierdo | W A S D o flechas |
| Atacar | Arrastrar a la derecha y soltar; un toque apunta solo | Ratón |
| Poder especial | Cuando se llena, tocar el botón amarillo; arrastrarlo apunta | Clic derecho o E |

- **Encender el faro** (3 contra 3): mantener encendido el faro del centro 45 segundos.
- **Robo de estrellas** (3 contra 3): llevar 12 estrellas a la base. También se roban.
- **Último mago en pie** (8 magos): una vida, niebla que se cierra y faroles que dan fuerza.

Los rivales son bots. Empiezan fáciles y se ponen más difíciles según las copas y el nivel del mago que llevas: Novatos, Aprendices, Expertos, Maestros y Leyendas.

Las copas son de cada mago; la suma abre el camino de premios. Hay tres sobres al día: por entrar, por jugar y por ganar. Las probabilidades se ven dentro del juego, hay un mago nuevo seguro cada 30 sobres como máximo y nada se compra con dinero real.

Cada día hay además tres misiones cortas: una de cualquier modo, una de un modo y una de uno de tus magos. Cada una da 40 monedas; al cobrar las tres se encienden «las tres luces», que dan 15 comodines y ponen dorado el faro del inicio hasta el día siguiente.

## Dónde está cada cosa

| Carpeta | Qué hay |
|---|---|
| `src/datos` | Magos, poderes, ropa, misiones y colores. Aquí se ajustan los números |
| `src/nucleo` | Las reglas: batalla, modos, mapas y sus turnos, bots y qué tan difíciles son, progreso y misiones. Sin nada de dibujo, por eso se prueban con Node |
| `src/vista` | Lo que se ve en 3D, con [three.js](https://threejs.org) |
| `src/interfaz` | Menús, controles y marcador |
| `src/sonido` | Efectos, hechos al momento con WebAudio, y lo que toca la música |
| `public/modelos`, `public/imagenes`, `public/musica` | Modelos, dibujos y canciones ya listos para el juego |
| `herramientas/modelos` | Los modelos, hechos con Python y Blender |
| `herramientas/musica` | Las canciones: la partitura en texto y la mezcla, hechas con Python |

### Cambiar algo

- **Un número** (vida, daño, alcance): `src/datos/magos.js`, y después `npm run balance`.
- **Una misión:** `src/datos/misiones.js` tiene la meta, el texto y los premios; cómo suma está en `src/nucleo/misiones.js`.
- **Un mapa:** `src/nucleo/mapas.js`. Se dibuja la mitad izquierda con letras y la otra se hace sola; los huecos de en medio se llenan de agua, hielo o lava. Después de `npm run build`, `python3 herramientas/fotos-mapas.py nombre` le toma la foto que sale en «¿Qué jugamos?». Entra solo a la rotación.
- **Cada cuánto cambian los mapas:** `HORAS` en `src/nucleo/turnos.js`.
- **La dificultad:** `src/nucleo/rivales.js`, y después `npm run reto`.
- **Un lugar nuevo:** los colores, bloques y piso están en `TEMAS` (`src/vista/pintura.js`); lo que se ve alrededor, en `PAISAJES` e `INICIOS` (`src/vista/fondo.js`); y lo que anda en el aire, en `src/vista/aires.js`.
- **Una ropa:** agregar sus colores en `src/datos/skins.js`.
- **Una canción:** la partitura está en `herramientas/musica/canciones.py`. `python3 herramientas/musica/canciones.py vela` la vuelve a grabar (arriba del archivo dice qué instalar).
- **Una pantalla:** después del cambio, `npm run build` y `python3 herramientas/revisar-pantallas.py`, que la abre en tamaños reales de teléfono y avisa si algo queda encimado.
- **Un modelo:** `pip install bpy` y luego, en `herramientas/modelos`:

```bash
python3 magos3d.py ver bruno seguro pillo salida.png   # foto rápida
python3 magos3d.py exportar bruno                      # lo pasa al juego
python3 objetos.py                                     # bloques, plantas, faroles
python3 paisaje.py                                     # lo propio de cada lugar: hielo, coral, islas, barcos
python3 nubes.py                                       # las nubes del fondo
python3 iconos3d.py                                    # iconos; con "retratos" salen los magos
```

`herramientas/vitrina.html`, `herramientas/objetos.html` y `herramientas/prueba.html` sirven para ver magos, objetos y batallas sin pasar por los menús (con `npm run dev` abierto).

## Créditos

La música es original. Los instrumentos son grabaciones de [FluidR3 GM](https://packages.debian.org/fluid-soundfont-gm) (Frank Wen y colaboradores) y [MuseScore General](https://packages.debian.org/musescore-general-soundfont) (S. Christian Collins y colaboradores), con licencia MIT. Las letras son Dela Gothic One y Zen Maru Gothic, con licencia OFL.
