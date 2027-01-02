# Plan de Academia Trazaluz

Lo terminado se anota en [ESTADO.md](ESTADO.md). Quién hace qué está en [EQUIPO.md](EQUIPO.md).

## Reglas para cada cambio

1. Primero los errores de `PENDIENTES.md`; después, el encargo de la noche. Uno solo.
2. Todo debe ser original: nombres, magos, dibujos, mapas, modos, música y textos. El género es conocido; lo nuestro no se debe parecer a ningún juego en particular.
3. Textos en español neutro (tú), cortos y sin emojis.
4. Debe verse bien en todos los tamaños de `herramientas/revisar-pantallas.py`, acostado y parado.
5. `npm test` y `npm run build` deben pasar. Si se tocan números de combate, `npm run balance`: nadie debe ganar más de 60% ni menos de 40%. Si se toca a los bots o la dificultad, `npm run reto`: quien nunca ha jugado debe ganar casi todas al principio y bajar poco a poco.
6. Nada se compra con dinero real. Los sobres se ganan jugando y sus probabilidades se muestran.
7. Quien ya jugaba conserva todo su progreso.
8. Que siga siendo liviano: todo lo que se descarga pesa menos de 8 MB.
9. El poder se lanza al instante: nada de dibujar ni de frenar la batalla para usarlo. Así lo pidió Gerson.

10. La categoría de un mago solo cambia qué tan difícil es conseguirlo y cómo se ve su carta. Nunca su fuerza.
11. El pase y el competitivo son gratis y duran un mes. Lo que alguien ya ganó no se le quita al cambiar de mes.

## De dónde escoge el Analizador

Una cosa por noche. Conviene alternar para que el juego crezca parejo:

- **Para jugar:** mapas, modos, magos, poderes, amuletos, ropa.
- **Para volver:** misiones del día y de la semana, pase, racha, metas por mago, sorpresas de fin de semana.
- **Para que se sienta mejor:** controles, cámara, golpes, bots más vivos, lección para quien empieza, velocidad en el celular.

Ideas anotadas, sin orden:

- Animales que acompañan al mago y varitas distintas, cada uno con un plus pequeño. Se puede partir: primero tres animales que te siguen en la batalla y se compran con monedas; después las varitas.
- Más magos. Un mago nuevo se puede hacer en dos noches: primero el modelo y el ataque, después los poderes y la ropa. Lleva su categoría (`cat`); hoy solo hay un épico y una legendaria.
- Ropa exclusiva para el pase de julio en adelante. La lista (`TEMPORADAS`, en `src/datos/pase.js`) llega hasta junio y después se repite; quien ya la tenga recibe cinco sobres. Una ropa son sus colores y su foto, y cabe en una noche junto con otra cosa.
- Racha de luces: se cuentan los días con las tres misiones hechas y hay premio al llegar a 3, 7 y 14. Si faltas un día la cuenta se queda donde iba, no vuelve a cero. Las misiones ya están.
- Gestos en la batalla: un toque muestra un dibujo sobre la cabeza de tu mago (risa, ayuda, enojo, gracias) y los bots contestan. Hace que se sientan vivos y da algo más para coleccionar.

## Lo que decide Gerson

- Jugar con amigos en línea. Necesita un servidor para batallas en tiempo real.
