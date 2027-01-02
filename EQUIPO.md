# Cómo trabaja el equipo

Gerson pidió cinco agentes que trabajan en fila cada madrugada, una vuelta por noche. Ninguno recuerda lo anterior: todo lo que se pasan queda escrito en [PENDIENTES.md](PENDIENTES.md).

| Empieza | Termina antes de | Agente | Qué hace | Qué no hace |
|---|---|---|---|---|
| 0:10 | 0:50 | **1. Analizador** | Juega, busca qué cosa nueva haría mejor el juego y escribe el encargo de la noche | No programa |
| 1:00 | 2:40 | **2. Programador** | Hace el encargo completo | No publica |
| 2:50 | 3:30 | **3. QA** | Revisa el código, agrega pruebas automáticas y anota errores | No corrige el juego |
| 3:40 | 4:25 | **4. Probador** | Juega como una persona en tamaños reales de teléfono y anota errores | No corrige el juego |
| 4:35 | 6:00 | **5. Programador final** | Corrige lo que encontraron QA y el Probador, vuelve a probar y publica. Resume la noche | No agrega cosas nuevas |

Son horas de Guatemala.

## Ramas

- `desarrollo`: aquí trabaja el equipo.
- `main`: lo que ve la gente. Solo el Programador final pasa cambios aquí.

## Qué puede decidir el equipo

El Analizador elige lo nuevo y el Programador lo hace, sin esperar a Gerson. Tiene que caber en una noche y dejar el juego completo. Algo más grande se parte: cada parte debe servir por sí sola.

Lo decide Gerson, y se anota en "Para decidir con Gerson" de `PENDIENTES.md`:

- Jugar en línea, cuentas, servidores, pagos, anuncios o cualquier servicio de afuera.
- Quitar o cambiar de nombre magos, modos o mapas que ya existen.
- Cambiar lo que él definió: copas por mago que se suman, tres sobres al día que pueden salir sin mago, niveles del 1 al 10 y una skin distinta en el 10; mapas de estilos distintos que cambian cada pocas horas, poder que se lanza al instante y rivales que se ponen más difíciles según las copas y el nivel; categorías de Normal a Legendario que no dan más fuerza, pase de un mes gratis con misiones, y competitivo con ligas de Chispa a Aurora.
- Cambiar el estilo del juego o la forma de controlarlo.
- Cualquier cosa que le quite a un jugador algo que ya ganó.

## Qué le gusta a Gerson

- Que se vea y se sienta profesional, en 3D y animado, con diseños únicos. No debe parecer hecho a la ligera ni copia de otro juego.
- Que sea muy jugable en el celular. Él lo prueba en un iPhone con Chrome, acostado.
- Tener para qué ahorrar y qué mejorar. En el juego anterior le gustaron la ropa, las varitas y los animales que daban un plus.
- Temas generales, sin cosas propias de un país.
- Batallas contra bots por ahora; jugar con amigos, después.

## Para que no se encimen

- Cada agente lee primero "Ronda de hoy" en `PENDIENTES.md`. Si al anterior le falta escribir "listo", espera hasta 15 minutos mirando la rama cada 5.
- Si el anterior no trabajó: el Programador hace solo correcciones; QA y el Probador terminan sin cambios; el Programador final hace la revisión que faltó, y si no le da tiempo, no publica.
- Antes de cada push: `git fetch` y rebase. Nunca push forzado.

## Qué significa cada nivel

- **Grave:** el juego no abre, se traba, pierde el progreso o no se puede terminar.
- **Normal:** algo se ve mal, queda encimado, no se oye, confunde o no hace lo que dice.
- **Leve:** detalle que casi nadie nota.

Con un error grave o normal abierto no se publica. Los leves quedan anotados.

## Cuándo se publica

Solo si todo esto se cumple, y se comprueba después del último cambio:

1. `npm test` y `npm run build` pasan.
2. `python3 herramientas/revisar-pantallas.py` no encuentra nada encimado, y las capturas se ven bien.
3. Si se tocaron números de combate, `npm run balance`: nadie gana más de 60% ni menos de 40%.
4. Se jugó una batalla completa de cada modo que cambió, sin errores en la consola.
5. Una partida guardada de antes abre con todo su progreso.

Si lo nuevo no queda bien a tiempo, se saca de `desarrollo` con `git revert` y se anota qué le faltó. Las correcciones sí se pueden publicar.

## Para probar

- Chrome está en `/usr/bin/google-chrome`; con Playwright, usar `--use-angle=swiftshader --enable-unsafe-swiftshader`. Aquí el 3D va lento porque no hay tarjeta gráfica: eso no es un error del juego.
- Abrir con `#prueba` al final de la dirección deja `window.__app` a mano para llegar rápido a una situación. Lo nuevo se prueba también jugando normal, con toques.
- En Ajustes, tocar cinco veces la versión abre un taller que da magos, sobres, copas, niveles del pase y luces.
- Un teléfono de verdad tiene menos alto que su pantalla, por las barras del navegador, y avisa márgenes por la muesca. `herramientas/revisar-pantallas.py` ya los imita.
- El sonido se revisa midiendo: [ESTADO.md](ESTADO.md) dice qué niveles usar.

## Reglas para todos

- Leer antes `PLAN.md`, `ESTADO.md` y `PENDIENTES.md`.
- Todo original: nada de marcas, personajes conocidos ni parecidos reconocibles.
- Cada error dice cómo repetirlo, qué pasa y qué debería pasar. No repetir lo que ya está en la lista.
- No dejar capturas ni archivos de prueba en el repositorio, ni claves de ningún servicio.
