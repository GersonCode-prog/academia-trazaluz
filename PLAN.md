# Plan de Academia Trazaluz

Lista de trabajo por turnos. Cada turno se hace completo antes de pasar al siguiente. Lo terminado se anota en [ESTADO.md](ESTADO.md). Quién hace qué está en [EQUIPO.md](EQUIPO.md).

## Reglas para cada turno

1. Atender primero los errores de `PENDIENTES.md`. Después, leer `ESTADO.md` y tomar **el primer turno sin marcar** de esta lista. Uno solo.
2. Tocar únicamente lo que ese turno necesita.
3. Todo debe ser original: nombres, personajes, dibujos, música y textos. Nada de marcas ni personajes conocidos.
4. Respetar el estilo: SVG en `src/arte`, colores de `src/config.js`, textos en español neutro (tú), sin emojis.
5. Todo debe verse bien en 375 x 553, 393 x 671, 390 x 844 y 412 x 915. La segunda es como se ve en el teléfono de Gerson, con las barras del navegador.
6. `npm test` y `npm run build` deben pasar. Si algo falla y no se puede arreglar, **no se sube nada** del juego: solo se anota el problema en `PENDIENTES.md`.
7. Phaser está fijado en la 4.3.0. No usar funciones de Phaser 3 (`setTintFill`, `preFX`, `setMask`): ver `node_modules/phaser/skills/`.
8. Al terminar: marcar el turno aquí, escribir el resumen en `ESTADO.md` y subir a `desarrollo`. A `main` solo pasa lo que aprueban QA y el Probador.
9. Si no quedan turnos sin marcar, no hacer cambios.

## Hacia dónde va el juego

Lo pidió Gerson: **personajes con distintas ropas, monedas, hechizos, varitas y duelos entre jugadores (PvP)**. Eso va primero; los pisos nuevos del faro vienen después.

- **El estilo es el de siempre: dibujos en 2D, como están hoy.** El 31 de diciembre de 2026, después de ver otras opciones (también en 3D), Gerson pidió seguir con el que está y agregarle mejoras y **diseños más únicos**. No cambiar a 3D ni a otro aspecto. Por ahí van los conjuntos Polilla de luna, Medusa, Farol y Constelación.
- **Jugar, ganar, ahorrar, retar:** cada duelo da monedas, las monedas compran ropa, accesorios, animales y varitas, y eso se luce en los duelos contra otros magos.
- **Gana quien dibuja mejor, no quien compra más.** La ropa y los accesorios no ayudan en el duelo. Cada varita tiene una ventaja y un costo parecido, y los animales que se venden no son más fuertes que los tres primeros.
- **Las monedas se ganan jugando.** No se venden con dinero real ni hay cajas sorpresa.
- **Todo con diseño propio.** La ropa y las varitas salen del mundo del faro: vidrio, latón, coral, nubes y tormenta. Nada de uniformes, varitas, escudos ni casas que recuerden a otra escuela de magia.
- **Las partidas guardadas de versiones anteriores siguen abriendo**, con su progreso.

## Turnos

- [x] **1. Cuatro hechiceros.** Usar los dibujos que ya están en `src/arte/personajes/` (`*-frente.svg` de 300 x 440, `*-espalda.svg` de 250 x 350 y `*-brazo.svg`), hechos con `herramientas/dibujar-personajes.mjs`. Gerson aprobó estos diseños el 30 de diciembre de 2026: usarlos tal como están, sin rehacerlos. Dos hechiceras, **Nima** (capelina naranja y moño menta) y **Coralia** (abrigo turquesa y rizos coral), y dos hechiceros, **Tadeo** (media capa gris y copete azul) y **Bruno** (poncho de hojas y barba). La espalda de Nima es `src/arte/estudiante-cuerpo.svg`. Elegirlos al inicio, antes del compañero, viéndolos de frente; cambiarlos desde el mapa; y que el elegido aparezca en el duelo. Quien ya tiene partida queda como Nima y conserva su progreso. Cargar solo las texturas del personaje elegido.
- [x] **2. Ropa y guardarropa.** Usar los grupos con nombre de los dibujos (`tunica`, `prenda`, `peinado`...) para separar la ropa del cuerpo. Las cuatro prendas de los hechiceros más cuatro conjuntos originales: Farero (latón y lona), Vitral (vidrios de colores), Tormenta (gris con remolinos de viento) y Jardín de nubes (hojas y algodón). Pantalla de guardarropa con el personaje de frente, donde las piezas se mezclan y le quedan bien a los cuatro. Lo puesto se ve en el salón y en el duelo.
- [x] **3. Monedas y tienda.** Moneda propia con dibujo de lente de faro. Se gana al terminar un duelo según la nota, más un premio la primera vez que se gana un piso. Contador en el mapa y conteo animado en el boletín. Tienda para comprar la ropa del turno 2: la primera compra debe alcanzarse en dos o tres duelos. Reglas aparte, en `src/nucleo/monedas.js`, con pruebas: nunca saldo negativo ni compras dobles.
- [x] **4. Varitas.** Se usan los dibujos de `src/arte/varitas/` que Gerson aprobó el 30 de diciembre de 2026: no rehacerlos. Se ven en la mano, y su color en el trazo. **Latón** (la inicial, sin cambios), **Coral** (Chispa pega más, Halo cubre menos), **Vidrio** (premia los trazos de 85% o más, castiga los malos), **Nube** (recupera luz más rápido, pega menos) y **Tormenta** (Eco marea más, los hechizos gastan más). Datos en `src/datos/varitas.js`.
- [x] **5. Lazo.** Hechizo nuevo con forma de infinito: cura según la precisión y gasta 30 de luz. Agregar la figura a `trazos.js` sin que se confunda con las otras, con pruebas. Lección corta en el salón. Con él serían cinco hechizos: se llevan cuatro al duelo de magos y se eligen antes de entrar. Los bots también lo usan. (Prisma, el cuadrado que rompe el Halo, ya está.) Chispa va siempre, así que se elige cuál de los otros cuatro se queda.
- [x] **6. PvP: reglas.** `src/nucleo/pvp.js` tiene las mismas reglas para los dos lados y no sabe si enfrente hay un bot o una persona. Duelos de 90 segundos con último choque de desempate. Lo especial es el **choque de luz**: dos Chispas que se encuentran en el aire. Tres niveles de bot en `src/nucleo/bot.js`.
- [x] **7. PvP: la Arena.** Azotea del faro (`src/escenas/Arena.js`), con el aspecto que Gerson eligió el 31 de diciembre de 2026. Tres rivales y uno sorpresa, presentación, choque de luz, resultado, racha y monedas. Entrada desde el mapa con "Duelo de magos".
- [x] **7b. Mercado.** Cuatro tiendas en una: ropa (12 conjuntos), accesorios (10), animales (3 nuevos) y varitas (4). Todo lo que se vende sale de `src/datos/catalogo.js`. Lo que no alcanza se deja como meta.
- [x] **8a. Retar a un amigo: conexión y reglas.** Salas con código de cinco letras y enlace (`src/nucleo/red.js`), y el duelo entre dos teléfonos (`src/nucleo/enlinea.js`): quien abre la sala lleva las reglas, y el otro manda sus trazos y recibe el estado. Funciona entre dos ventanas del mismo navegador. Maneja mala señal, silencios, cambiar de aplicación y salirse. Todavía no se ve en el juego.
- [ ] **8b. Retar a un amigo: pantallas.** Botón "Retar a un amigo" en "Duelo de magos": abrir sala (código grande, copiar y compartir el enlace, esperar) o escribir el código; un enlace con `?sala=` entra directo. Usar la misma Arena con `crearDueloEnLinea` en lugar de `crearDuelo` y sin bot. Lo que cambia ahí: llamar a `listo()` al terminar la presentación y empezar con el aviso `empieza`; llamar a `actualizar` siempre, también antes de empezar; sin cámara lenta al dibujar; `trazar('yo', null)` al poner el dedo y `soltarTrazo` o `fallar` si no sale nada; `al_traza` con `id` en null (solo se sabe que está dibujando); sin pausa (el botón pregunta si quiere salir); `sala.ausente()` al cambiar de aplicación y `sala.salir()` al cerrar la página; "Esperando a..." cuando la sala está en `inquieto`, y `abandonar('rival')` cuando se cierra. Los cuatro gestos de `src/datos/gestos.js`. Revancha en la misma sala, con `ronda` más uno, si los dos la piden. El nombre del otro se escribe con `textContent`. Por ahora no da monedas ni cambia la racha: con dos ventanas serían monedas gratis.
- [ ] **8c. Retar a un amigo: por internet.** Un canal de Supabase Realtime que cumpla lo mismo que `canalLocal` (`mandar`, `alRecibir`, `cerrar`), con los datos de `src/datos/conexion.js`. Necesita Supabase: si no está, saltar este turno y seguir con el siguiente.
- [ ] **9. PvP: buscar rival y ligas.** Botón "Buscar rival" que empareja por nivel; si en 15 segundos no hay nadie, ofrece un rival automático y lo dice claramente. Ligas con nombres del faro (Mecha, Farol, Fanal y Gran Lámpara). Necesita Supabase: si no está, saltar este turno y seguir con el siguiente.
- [ ] **10. Sala de campanas: enemigo y reglas.** El Apagavelas, un guardián de cera con cabeza de campana. Ataque "Campanazo", que se responde con Eco en los últimos 0.8 segundos. Dibujo por partes, datos y pruebas.
- [ ] **11. Sala de campanas: abrir el piso.** Fondo de la sala, duelo que sirva para cualquier enemigo, ventanas que se encienden al ganar y una prenda única de premio.
- [ ] **12. Historia y sonido.** Diálogos por piso y por compañero, tema para la Sala de campanas y una frase de cada rival según cómo va la racha. (La Arena, el mercado y las monedas ya tienen su sonido.)
- [ ] **13. Pulido.** Jugar todo en las cuatro medidas, ajustar precios y dificultad, y revisar que alguien nuevo entienda monedas, mercado, varitas y duelos de magos sin ayuda. Actualizar README y versión.

## Después (decidir con Gerson)

- La gran lámpara: jefe final con tres fases y el cierre de la historia.
- Retos diarios y ropa de temporada.
- Animales que suben de nivel de cariño mientras más juegas con ellos, con premios que solo se ven.
- App para Android con Capacitor, y después iOS.
