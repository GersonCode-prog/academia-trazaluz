# Plan de Academia Trazaluz

Lista de trabajo por turnos. Cada turno se hace completo antes de pasar al siguiente. Lo terminado se anota en [ESTADO.md](ESTADO.md). Quién hace qué está en [EQUIPO.md](EQUIPO.md).

## Reglas para cada turno

1. Atender primero los errores de `PENDIENTES.md`. Después, leer `ESTADO.md` y tomar **el primer turno sin marcar** de esta lista. Uno solo.
2. Tocar únicamente lo que ese turno necesita.
3. Todo debe ser original: nombres, personajes, dibujos, música y textos. Nada de marcas ni personajes conocidos.
4. Respetar el estilo: SVG en `src/arte`, colores de `src/config.js`, textos en español neutro (tú), sin emojis.
5. Todo debe verse bien en 375 x 553, 390 x 844 y 412 x 915.
6. `npm test` y `npm run build` deben pasar. Si algo falla y no se puede arreglar, **no se sube nada** del juego: solo se anota el problema en `PENDIENTES.md`.
7. Phaser está fijado en la 4.3.0. No usar funciones de Phaser 3 (`setTintFill`, `preFX`, `setMask`): ver `node_modules/phaser/skills/`.
8. Al terminar: marcar el turno aquí, escribir el resumen en `ESTADO.md` y subir a `desarrollo`. A `main` solo pasa lo que aprueban QA y el Probador.
9. Si no quedan turnos sin marcar, no hacer cambios.

## Hacia dónde va el juego

Lo pidió Gerson: **personajes con distintas ropas, monedas, hechizos, varitas y duelos entre jugadores (PvP)**. Eso va primero; los pisos nuevos del faro vienen después.

- **Jugar, ganar, vestirse, retar:** cada duelo da monedas, las monedas compran ropa y varitas, y eso se luce en los duelos contra otros.
- **Gana quien dibuja mejor, no quien compra más.** La ropa solo cambia cómo te ves. Cada varita tiene una ventaja y un costo parecido.
- **Las monedas se ganan jugando.** No se venden con dinero real ni hay cajas sorpresa.
- **Todo con diseño propio.** La ropa y las varitas salen del mundo del faro: vidrio, latón, coral, nubes y tormenta. Nada de uniformes, varitas, escudos ni casas que recuerden a otra escuela de magia.
- **Las partidas guardadas de versiones anteriores siguen abriendo**, con su progreso.

## Turnos

- [x] **1. Cuatro hechiceros.** Usar los dibujos que ya están en `src/arte/personajes/` (`*-frente.svg` de 300 x 440, `*-espalda.svg` de 250 x 350 y `*-brazo.svg`), hechos con `herramientas/dibujar-personajes.mjs`. Gerson aprobó estos diseños el 30 de diciembre de 2026: usarlos tal como están, sin rehacerlos. Dos hechiceras, **Nima** (capelina naranja y moño menta) y **Coralia** (abrigo turquesa y rizos coral), y dos hechiceros, **Tadeo** (media capa gris y copete azul) y **Bruno** (poncho de hojas y barba). La espalda de Nima es `src/arte/estudiante-cuerpo.svg`. Elegirlos al inicio, antes del compañero, viéndolos de frente; cambiarlos desde el mapa; y que el elegido aparezca en el duelo. Quien ya tiene partida queda como Nima y conserva su progreso. Cargar solo las texturas del personaje elegido.
- [x] **2. Ropa y guardarropa.** Usar los grupos con nombre de los dibujos (`tunica`, `prenda`, `peinado`...) para separar la ropa del cuerpo. Las cuatro prendas de los hechiceros más cuatro conjuntos originales: Farero (latón y lona), Vitral (vidrios de colores), Tormenta (gris con remolinos de viento) y Jardín de nubes (hojas y algodón). Pantalla de guardarropa con el personaje de frente, donde las piezas se mezclan y le quedan bien a los cuatro. Lo puesto se ve en el salón y en el duelo.
- [x] **3. Monedas y tienda.** Moneda propia con dibujo de lente de faro. Se gana al terminar un duelo según la nota, más un premio la primera vez que se gana un piso. Contador en el mapa y conteo animado en el boletín. Tienda para comprar la ropa del turno 2: la primera compra debe alcanzarse en dos o tres duelos. Reglas aparte, en `src/nucleo/monedas.js`, con pruebas: nunca saldo negativo ni compras dobles.
- [ ] **4. Varitas.** Usar los dibujos que ya están en `src/arte/varitas/` (100 x 330, punta en 50,40 y agarre en 50,262). Gerson aprobó estos diseños el 30 de diciembre de 2026: usarlos tal como están, sin rehacerlos. Se toman en (243, 212) del dibujo de frente y en (84, 72) del brazo, con la mano por encima. Cambian el color y la estela del trazo: **Latón** (equilibrada, la inicial de todos), **Coral** (Chispa pega más, Halo dura menos), **Vidrio** (premia trazos de más de 85%, castiga los malos), **Nube** (recupera luz más rápido, pega menos) y **Tormenta** (Eco marea más, gasta más luz). Datos en `src/datos/varitas.js`, pruebas y simulación para que ninguna gane mucho más que las demás. Se compran con monedas.
- [ ] **5. Hechizos nuevos.** Lazo (forma de infinito, cura según la precisión, gasta 30 de luz) y Prisma (un cuadrado, rompe el escudo del rival y pega poco si no tiene). Agregar las figuras a `trazos.js` sin que se confundan con las otras, con pruebas. Lección corta en el salón. Se llevan cuatro al duelo y se eligen antes de entrar.
- [ ] **6. PvP: reglas.** Duelo entre dos jugadores con las mismas reglas para ambos, en `src/nucleo/pvp.js`: sin dibujos ni red, a partir de una lista de acciones con su tiempo, para que los dos teléfonos lleguen al mismo resultado. Partidas de 60 a 90 segundos con desempate. Tres rivales automáticos (fácil, normal y difícil) que usan ropa y varitas. Pruebas y equilibrio.
- [ ] **7. PvP: la Arena.** Pantalla nueva en la azotea del faro, sobre las nubes. El rival se ve de frente con su ropa y su varita, y sus hechizos llegan volando con tiempo para responder. Se juega contra los tres rivales automáticos y da monedas. Entrada desde el mapa.
- [ ] **8. PvP: retar a un amigo.** Sala con código de cinco letras y enlace para compartir, en tiempo real. La conexión va separada en `src/nucleo/red.js`: primero funciona entre dos pestañas del mismo navegador, para poder probarla, y con Supabase Realtime si ya están los datos del proyecto en `src/datos/conexion.js`. Si faltan, dejar todo listo y anotarlo en "Para decidir con Gerson". Manejar bien si alguien se desconecta. Sin chat: solo cuatro gestos ya hechos.
- [ ] **9. PvP: buscar rival y ligas.** Botón "Buscar rival" que empareja por nivel; si en 15 segundos no hay nadie, ofrece un rival automático y lo dice claramente. Ligas con nombres del faro (Mecha, Farol, Fanal y Gran Lámpara). Necesita Supabase: si no está, saltar este turno y seguir con el siguiente.
- [ ] **10. Sala de campanas: enemigo y reglas.** El Apagavelas, un guardián de cera con cabeza de campana. Ataque "Campanazo", que se responde con Eco en los últimos 0.8 segundos. Dibujo por partes, datos y pruebas.
- [ ] **11. Sala de campanas: abrir el piso.** Fondo de la sala, duelo que sirva para cualquier enemigo, ventanas que se encienden al ganar y una prenda única de premio.
- [ ] **12. Historia y sonido.** Diálogos por piso y por compañero, tema para la Arena y para la Sala de campanas, y sonidos de monedas, tienda y varitas.
- [ ] **13. Pulido.** Jugar todo en las tres medidas, ajustar precios y dificultad, y revisar que alguien nuevo entienda monedas, ropa, varitas y PvP sin ayuda. Actualizar README y versión.

## Después (decidir con Gerson)

- La gran lámpara: jefe final con tres fases y el cierre de la historia.
- Retos diarios y ropa de temporada.
- App para Android con Capacitor, y después iOS.
