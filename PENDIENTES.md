# Pendientes del equipo

## Ronda actual

- Fecha y ronda: 31 de diciembre de 2026, ronda 1
- Programador: listo. Turno 1 de `PLAN.md`: cuatro hechiceros (Nima, Coralia, Tadeo y Bruno). No había errores ni mejoras pendientes.
  - Partida nueva: primero se elige hechicero, visto de frente; después, el nombre y el compañero. "Volver" regresa al hechicero sin perder el nombre escrito. Si no se escribe nombre, se usa el del hechicero.
  - Mapa: abajo hay dos botones, uno para cambiar de hechicero y otro para cambiar de compañero.
  - Duelo: aparece el elegido, de espalda, con su brazo y una luz en la mano.
  - Las partidas de antes quedan como Nima y conservan todo.
- Qué revisar: abrir con una partida guardada de la 0.1.0 (sin `personaje`); cambiar varias veces de hechicero y entrar al duelo; que solo existan las texturas `heroe-espalda` y `heroe-brazo`; "Empezar de cero"; el brazo al lanzar, al recibir un golpe y al perder; las pantallas en 375 x 553, 390 x 844 y 412 x 915.
- QA: rechazado. Un doble toque en "Seguir" se salta la pantalla del nombre y el compañero. Lo demás del turno 1 cumple el plan.
- Commit que revisó QA: fed3a85
- Probador: rechazado. QA no aprobó la ronda y el doble toque en "Seguir" se repite jugando (390 x 844, 120 ms entre toques). Lo demás del turno 1 funciona y se ve bien en 375 x 553, 390 x 844 y 412 x 915: partida nueva, cambio de hechicero, partida de la 0.1.0, duelo ganado y perdido, pausa, ajustes, y cerrar y abrir. Los tres errores normales que agregó el Probador ya estaban en la 0.1.0.
- Publicado en `main`: no (31 de diciembre de 2026)

## Errores para el programador

Formato: `- [ ] (grave | normal | leve) Título. Cómo repetirlo. Qué pasa. Qué debería pasar. Quién lo reportó.`

- [ ] (normal) Un doble toque en "Seguir" se salta el nombre y el compañero. Partida nueva: "Empezar", elegir hechicero y tocar dos veces seguidas "Seguir" (probado con 60 a 250 ms entre toques, en 390 x 844). El segundo toque cae en "Listo" de la pantalla siguiente, que ya recibe toques mientras aparece: la partida queda con el nombre "Nima" y Tizne, sin haber visto dónde se escribe el nombre, y solo se arregla con "Empezar de cero". En la 0.1.0 no pasaba al empezar. La misma causa hace que un doble toque en "Volver" de "Tu primer día" regrese a la misma pantalla, y que un doble toque en los botones de hechicero o compañero del mapa abra y cierre la pantalla. Una pantalla recién abierta no debería aceptar el toque que sobró de la anterior: por ejemplo, ignorar toques los primeros 350 ms en `montar` de `src/interfaz/capa.js`, sin estorbar al duelo ni a las conversaciones. Lo reportó QA.
- [ ] (leve) Si no se escribe nombre, al cambiar de hechicero queda el nombre del anterior. Partida nueva con Nima, dejar el nombre vacío y después elegir a Bruno en el mapa. Arriba del mapa y en el duelo sigue diciendo "Nima", y abajo dice "Bruno" (`src/interfaz/inicio.js`, líneas 68 y 115). Si el nombre salió del hechicero, debería cambiar con él; si lo escribió quien juega, debe quedarse igual. Lo reportó QA.
- [ ] (leve) Al perder justo después de lanzar un hechizo, el brazo no se queda caído. Perder el duelo menos de medio segundo después de lanzar (se repitió en 2 de 3 intentos). El movimiento del lanzamiento termina después que el de la derrota y vuelve a subir el brazo (rotación 0.62 en vez de 2.3), ya sin luz en la mano. En `derrota` de `src/escenas/Duelo.js` (línea 272) falta detener antes los movimientos de `this.brazo`, como sí se hace en `lanzar`. Ya pasaba en la 0.1.0. Lo reportó QA.
- [ ] (normal) En ritmo Tranquilo, cubrirse apenas sale el aviso no protege. Ajustes, "Tranquilo", entrar al duelo y dibujar Halo en cuanto aparece "Cúbrete con Halo". Halo dura 2.9 s, pero en Tranquilo el golpe llega 3.9 s después del aviso: si se lanza antes de 1 s, el escudo se acaba y el Polvo de alas quita los 12 completos (comprobado con `crearCombate` a 0.3, 0.6 y 0.9 s; en Normal y Difícil sí protege). El ritmo pensado para quien empieza castiga a quien responde rápido. Halo debería alcanzar hasta el golpe en los tres ritmos: por ejemplo, que su duración también dependa del ritmo en `src/nucleo/combate.js`, con una prueba. Ya pasaba en la 0.1.0. Lo reportó el Probador.
- [ ] (normal) Cambiar "Ritmo del enemigo" en la pausa no cambia el duelo. Entrar al duelo en Difícil, pausar, elegir "Tranquilo" y tocar "Seguir". El botón queda marcado, pero el enemigo sigue a la misma velocidad (1.2) hasta empezar otro duelo, y nada lo avisa. Debería aplicarse al seguir: `crearCombate` recibe el ritmo una sola vez (`src/escenas/Duelo.js`, línea 78). Ya pasaba en la 0.1.0. Lo reportó el Probador.
- [ ] (normal) En 375 x 553, los pisos cerrados del mapa se enciman al tocarlos. Mapa en 375 x 553, tocar "La gran lámpara" y "Sala de campanas" (y "Biblioteca", si todavía no se pasa por el salón). "Todavía no se construye" y "Primero pasa por el salón" ocupan dos líneas, la tarjeta crece unos 17 px y tapa parte del título de la de abajo ("Sala de campanas" queda a la mitad); se queda así hasta salir del mapa. En 390 x 844 y 412 x 915 sí caben. El mensaje debería caber sin que la tarjeta crezca: por ejemplo, un texto de una sola línea. Ya pasaba en la 0.1.0. Lo reportó el Probador.
- [ ] (leve) Al tocar "Volver" en "Tu primer día" se pierde el compañero elegido. Partida nueva, elegir hechicero, escribir un nombre, elegir a Roco, "Volver" y otra vez "Seguir". El nombre se conserva, pero el compañero regresa a Tizne. Deberían conservarse los dos: `alCancelar` solo entrega el nombre (`src/interfaz/inicio.js`). Es de esta ronda. Lo reportó el Probador.
- [ ] (leve) El cartel del ataque se quita antes del golpe. En el duelo, pausar cuando sale "Polvo de alas: Cúbrete con Halo", esperar 3 segundos y seguir: el anillo continúa, pero el cartel ya no está. También se va antes en Tranquilo (dura 2.3 s y el ataque se prepara en 3.3 s) y al dibujar, porque usa su propio reloj (`avisar` en `src/interfaz/duelo.js`). Debería quedarse hasta que el ataque salga. Ya pasaba en la 0.1.0. Lo reportó el Probador.
- [ ] (leve) "Cadena ×10" o más toca el borde derecho y se corta. Duelo en 390 x 844 con diez aciertos seguidos: el letrero mide cerca de 238 y va centrado en 610, así que se sale unos 9 de los 720 de ancho. Debería caber completo, por ejemplo centrado en 590 (`src/escenas/Duelo.js`, en `lanzar`). Ya pasaba en la 0.1.0. Lo reportó el Probador.
- [ ] (leve) En 375 x 553, el título "Salón de trazos" queda encima de las luces y se lee mal. Entrar al salón en esa medida. Debería tener un fondo o un borde oscuro detrás de las letras. Ya pasaba en la 0.1.0. Lo reportó el Probador.

## Mejoras para el programador

Máximo seis a la vez, de la más importante a la menos importante.
Formato: `- [ ] Título. Por qué ayuda. Cómo se sabe que quedó bien.`

Ninguna por ahora.

## Para decidir con Gerson

- [ ] **Proyecto de Supabase para el PvP en línea.** Hace falta antes de los turnos 8 y 9 de `PLAN.md`: la dirección del proyecto y la clave pública (publishable o anon). Nunca la clave secreta, porque este repositorio es público.
