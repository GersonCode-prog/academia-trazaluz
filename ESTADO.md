# Estado de Academia Trazaluz

Lo más reciente va arriba. Cada entrada dice qué se hizo, qué se probó y qué quedó pendiente.

## Turno 8b: retar a un amigo, las pantallas (1 de enero de 2027, ronda 3)

**Hecho**
- **Retar a un amigo**, desde "Duelo de magos": una sala con código de cinco lentes de faro y enlace para copiar o compartir, o entrar escribiendo (o pegando) el código. Con el enlace se entra directo.
- El duelo entre dos personas en la misma azotea, sin pausa ni cámara lenta. Del otro se ve una luz inquieta mientras dibuja, sin saber qué; Eco se la corta.
- Cuatro gestos, "Esperando a..." si el otro cambia de aplicación, y revancha si los dos la piden. Sin monedas ni racha.
- Quien se va más de 15 segundos pierde. Se corrigieron los cuatro errores leves que había en la lista.

**Probado**
- 8 pruebas automáticas nuevas (181 en total).
- En navegador, con dos ventanas de medidas distintas (390 x 844 con 375 x 553, y 412 x 915 con 393 x 671): duelo con trazos, Eco, choque, gestos, ausencia corta y larga, salir, ganar y perder de los dos lados, y revancha. También sala que no existe, cancelar, irse en la presentación y alguien nuevo con enlace. Duelo contra el juego y pausa en 375 x 553. Sin errores en la consola.

**Pendiente**
- Las salas solo conectan **dos ventanas del mismo navegador**. Para jugar entre dos teléfonos falta el turno 8c, que necesita los datos de Supabase. La pantalla lo avisa.
- Probar compartir el enlace en un teléfono real.

## Turno 8a: conexión para retar a un amigo, y correcciones (1 de enero de 2027, ronda 2)

**Hecho**
- Se corrigieron los dos errores normales y los seis leves de la lista.
- **Lazo descansa 15 segundos** después de usarse, dibujado o tocado. Mientras tanto no sale ni gasta luz, y su ficha se vuelve a trazar sola. Cura lo mismo que antes (de 6 a 27).
- **Salirse de un duelo de magos cuenta como perdido:** corta la racha y no paga. La pausa lo dice.
- Los letreros que saltan en los duelos y en el salón se hacen a un lado si ya hay otro en su lugar (`src/nucleo/sitio.js`).
- El turno 8 se dividió en tres. La primera parte, 8a, es la conexión: salas con código (`src/nucleo/red.js`) y el duelo entre dos teléfonos (`src/nucleo/enlinea.js`), con las mismas reglas de siempre. Todavía no hay botón para usarlo: eso es 8b.

**Probado**
- 31 pruebas automáticas nuevas (165 en total). Entre ellas, duelos completos entre dos personas simuladas, con mensajes que tardan y se pierden.
- Con duelos simulados contra el difícil y el mismo pulso (0.75), curarse sin parar gana 51% con Latón y 47% con Nube. La misma defensa con Eco en vez de Lazo gana 61% y 53%.
- En navegador: los errores corregidos en 390 x 844; los letreros también en 375 x 553; la ventana de hechizos, la pausa y un tramo de duelo en 375 x 553, 393 x 671 y 412 x 915. La conexión, con un duelo corto entre dos ventanas. Sin errores en la consola.

**Pendiente**
- Las pantallas (8b) y el canal por internet (8c), que necesita los datos de Supabase.

## Turno 5: Lazo y los cuatro hechizos (1 de enero de 2027, ronda 1)

**Hecho**
- **Lazo**, un infinito que cura según la precisión y gasta 30 de luz. Una cinta de luz le da vuelta a quien se cura. El rival se ve dibujarlo, y Eco se lo corta.
- Lección corta en el salón con la maestra Ocre. La práctica libre ahora tiene los cinco.
- Al duelo de magos se llevan cuatro de los cinco: Chispa siempre, y de los demás se queda uno. Se eligen en "Hechizos", junto a "¡A duelo!", donde también se ve qué trae el rival. Queda guardado en `partida.hechizos` y `partida.sabeLazo`.
- Los bots lo usan cuando están heridos. Los avisos y los consejos hablan solo de los hechizos que se llevan.
- Un infinito ya no vale por Halo ni por Eco donde Lazo no se usa.

**Probado**
- 16 pruebas automáticas nuevas (127 en total): la figura contra las otras cuatro, Lazo, los cuatro que se llevan, los bots, el consejo y las partidas de antes.
- Con duelos simulados: llevar Lazo no da ventaja ni estorba, y los rivales que lo traen no son más difíciles.
- En navegador: la ventana de hechizos en las cuatro medidas; lección completa, duelo ganado y revancha con Lazo en 375 x 553, 393 x 671 y 390 x 844. Sin errores en la consola.

**Pendiente**
- Probar el infinito en un teléfono real: es el trazo más largo de los cinco.

## Versión 0.2.0: duelo de magos, varitas y mercado (31 de diciembre de 2026, de día)

Turnos 4, 6 y 7, el mercado (7b) y Prisma, todo de una vez y fuera de las rondas, porque Gerson lo pidió así.

**Hecho**
- **Duelo de magos** contra bots, en la azotea. Botón "Duelo de magos" en el mapa. Tres rivales (fácil, normal y difícil) y uno sorpresa, con su ropa, varita, accesorio y animal. Pagan 40, 70 y 110 monedas, y 5 más por cada victoria seguida, hasta 25.
- **Choque de luz:** dos Chispas que se encuentran en el aire. Cada quien traza la figura que se le pide y la luz se va contra quien dibuja peor. A los 90 segundos hay un último choque que decide.
- **Prisma**, un cuadrado que rompe el Halo del rival. Solo se usa entre magos; en el salón se practica en modo libre.
- **Varitas:** Latón, Coral, Vidrio, Nube y Tormenta, con los dibujos aprobados. Se ven en la mano y pintan el trazo de su color.
- **Mercado** con cuatro tiendas: ropa, accesorios, animales y varitas. Se abre con el contador de monedas del mapa. Tocar "Te faltan" deja lo que se prueba como **meta**, y al terminar cada duelo se ve cuánto falta.
- **Diseños nuevos:** los conjuntos Polilla de luna, Medusa, Farol y Constelación; diez accesorios; y tres animales, Lana (oveja de nube), Lumbre (rana farol) y Vela (raya cometa).
- **Fichas:** al tocar una en vez de dibujar, descansa cinco segundos. Contra la polilla todavía se puede ganar solo tocando y respondiendo a tiempo, pero tarda más y la nota queda debajo de 60.
- Se corrigieron los cuatro errores que había en la lista: la polilla que no se veía después de ganar, "Te falta 1", el "+36" sobre "Marea" y el daño encima del porcentaje.

**Probado**
- 44 pruebas automáticas nuevas (111 en total): reglas entre magos, bots, varitas, mercado, meta, monedas, figuras y partidas de antes.
- Equilibrio con duelos simulados. Quien empieza le gana al fácil 8 de cada 10 veces; quien dibuja regular le gana al normal 8 de cada 10 y al difícil 1 de cada 10; quien dibuja bien le gana al difícil 8 de cada 10. Solo tocando fichas se le gana al fácil 1 de cada 4. Ninguna varita ni animal decide el duelo.
- En un navegador con medidas de celular (375 x 553, 393 x 671, 390 x 844 y 412 x 915): partida nueva completa, duelos ganados y perdidos, choque, último choque, pausa, salir, girar la pantalla, las cuatro tiendas con dobles toques, y partidas de la 0.1.0 y de los turnos 2 y 3. Sin errores en la consola.

**Pendiente**
- Probarlo en teléfonos reales: que el choque responda bien al dedo y que la azotea se mueva fluida. Dibuja más cosas a la vez que la biblioteca.
- Duelos en línea (turnos 8 y 9): faltan los datos de Supabase.
- Lazo, que era parte del turno 5.

## Turno 3: monedas y tienda (31 de diciembre de 2026, ronda 3)

**Hecho**
- Monedas con dibujo de lente de faro. Un duelo ganado da tantas como la nota (25 como mínimo), perder da 15 y ganar un piso por primera vez suma 50.
- Contador en el mapa y conteo animado en el boletín.
- El guardarropa ahora es también la tienda: todo se prueba gratis y se compra por pieza o por conjunto. De 160 a 320 monedas la pieza. La ropa propia de cada hechicero es gratis para él; lo comprado les sirve a los cuatro.
- Las partidas de antes se quedan con lo que llevaban puesto y reciben el premio de los pisos que ya habían ganado.
- Se corrigieron el error normal de la Coraza de Roco y los seis leves de la lista.

**Probado**
- Pruebas automáticas nuevas: monedas, compras, partidas de antes y Coraza en los tres ritmos.
- En navegador, en las tres medidas: mapa, tienda, compra y duelo ganado y perdido. En 375 x 553: dobles toques, comprar y volver, cerrar y abrir, y empezar de cero. En 390 x 844 y 375 x 553: la lección.

**Pendiente**
- Las varitas (turno 4) también se compran con monedas: `comprar` en `src/nucleo/monedas.js` ya sirve para cualquier artículo con clave y precio.

## Turno 2: ropa y guardarropa (31 de diciembre de 2026, ronda 2)

**Hecho**
- Guardarropa desde el mapa: ocho conjuntos que se mezclan por capa, túnica y botas, y les quedan a los cuatro. Conjuntos nuevos: Farero, Vitral, Tormenta y Jardín de nubes.
- La ropa puesta se ve en los menús, en el salón y en el duelo. Cada hechicero recuerda la suya.
- Se corrigieron los diez errores que reportaron QA y el Probador en la ronda 1.

**Probado**
- Pruebas automáticas nuevas: ropa, nombre, duración de Halo y cambio de ritmo.
- En navegador, en las tres medidas: guardarropa, mapa y salón. En 390 x 844: partida nueva, duelo ganado y perdido, pausa y empezar de cero.

**Pendiente**
- Por ahora toda la ropa está abierta. En el turno 3 se compra con monedas: la ropa propia de cada hechicero debe seguir libre, y hay que decidir qué pasa con lo que alguien ya lleve puesto (`partida.ropa`).

## Turno 1: cuatro hechiceros (31 de diciembre de 2026, ronda 1)

**Hecho**
- Nima, Coralia, Tadeo y Bruno se eligen al inicio, antes del compañero, y se cambian desde el mapa. Solo cambian cómo te ves.
- El elegido aparece en el duelo. Se cargan solo sus texturas; los datos están en `src/datos/personajes.js`.
- Las partidas guardadas de antes siguen como Nima, con su progreso.
- Se quitó `estudiante-brazo.svg`: lo reemplaza `personajes/nima-brazo.svg`. Mientras llegan las varitas (turno 4), la mano lleva una luz.

**Probado**
- Pruebas automáticas de los dibujos y de las partidas de antes.
- En navegador, en las tres medidas: primer día, cambio de hechicero, duelo ganado y perdido, y empezar de cero.

**Pendiente**
- Nada de este turno. La ropa se separa del cuerpo en el turno 2.

## Versión 0.1.0: la base (30 de diciembre de 2026)

**Hecho**
- Portada, nombre y elección de compañero (Tizne, Gota y Roco, cada uno con su poder).
- Mapa del faro con cuatro pisos: dos abiertos y dos a oscuras.
- Salón de trazos: lección de Chispa, Halo y Eco (una vez con guía y otra de memoria) y práctica libre.
- Biblioteca: duelo contra la Polilla tragaluz, con segunda fase a oscuras.
- Calificación, mejor nota guardada y ventanas del faro que se encienden al ganar.
- Música y efectos generados por el juego, con espacio para canciones propias.
- Tres ritmos de dificultad, pausa, vibración y ajustes.
- Instalable desde el navegador y sin conexión.

**Probado**
- Pruebas automáticas de trazos, combate y calificación.
- Partida completa en un navegador con medidas de celular y de computadora.

**Pendiente**
- Probarlo en teléfonos reales: qué tan bien responde el dedo, fluidez y volumen.
- Activar GitHub Pages en los ajustes del repositorio.
