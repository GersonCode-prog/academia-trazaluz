# Estado

## Versión 1.0: la arena de magos (1 de enero de 2027)

Gerson pidió cambiar el juego: batallas de magos con poder propio, copas por mago que se suman, varios modos, tres sobres al día y niveles del 1 al 10 con una skin especial en el 10. Es un juego nuevo; el anterior queda en el historial de git.

**Listo**

- Seis magos en 3D: Bruno, Tadeo, Nima y Coralia, más Fanal y Lúa. Cada uno con ataque, tres poderes, dos ropas que se compran y una skin maestra.
- 18 poderes que se lanzan dibujando una figura. En Ajustes se puede apagar el dibujo.
- Tres modos y seis mapas con cuatro ambientes. Los rivales y compañeros son bots que se ajustan a las copas.
- Copas por mago, camino de premios, sobres diarios, niveles, amuletos, mercado y ofertas del día.
- Música y efectos hechos por código. Funciona sin conexión después de abrirlo una vez.
- Quien ya jugaba conserva nombre, mago y monedas.

**Cómo se probó**

- Pruebas automáticas de reglas, mapas, poderes, progreso y archivos.
- Cientos de batallas simuladas: cada mago gana entre 45% y 60% con destreza media.
- Batallas completas en el navegador en 844 x 390, 667 x 375, 1024 x 768 y con el teléfono parado en 390 x 844, con toques reales.
- Falta probarlo en teléfonos de verdad: la velocidad en 3D no se puede medir aquí.

## Datos que conviene saber

- La batalla (`src/nucleo/mundo.js`) avanza en pasos de 1/60 y avisa lo que pasa en `eventos`; la vista solo dibuja.
- Cada vértice guarda su material y su sombra, y los colores salen de una paleta: la ropa nueva no necesita otro modelo.
- Si el celular va lento, `src/vista/motor.js` baja la nitidez y actualiza menos las sombras.
- En Ajustes, tocar cinco veces la versión abre un taller para probar rápido: da magos, sobres y copas.
- La partida se guarda en `trazaluz.arena.v1`.
