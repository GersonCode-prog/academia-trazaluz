# Estado de Academia Trazaluz

Lo más reciente va arriba. Cada entrada dice qué se hizo, qué se probó y qué quedó pendiente.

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
