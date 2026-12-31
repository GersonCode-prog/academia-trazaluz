# Pendientes del equipo

## Ronda actual

- Fecha y ronda: 31 de diciembre de 2026, ronda 2
- Programador: listo. Los diez errores de la lista (cuatro normales y seis leves) y el turno 2 de `PLAN.md`: ropa y guardarropa. No había mejoras pendientes.
  - Una pantalla recién abierta ignora los toques durante 350 ms (`montar` en `src/interfaz/capa.js`). En el duelo no se aplica; en las conversaciones solo cuenta al abrirse, no entre una línea y otra.
  - Halo alcanza hasta el golpe en los tres ritmos, y el ritmo que se elige en la pausa se aplica al seguir (`ponerRitmo` en `src/nucleo/combate.js`).
  - Mapa: botón nuevo "Ropa", entre el hechicero y el compañero. Abre el guardarropa: ocho conjuntos (los cuatro de los hechiceros más Farero, Vitral, Tormenta y Jardín de nubes). "Conjunto" pone todo; "Capa", "Túnica" y "Botas" se mezclan. Se guarda al tocar "Listo".
  - Cada hechicero recuerda su propia ropa. Se ve en el mapa, al elegir hechicero, en el salón y en el duelo.
  - Salón: ahora aparece el hechicero sobre un banco, frente a la pizarra.
  - Los hechiceros se arman por piezas en `src/arte/vestuario.js` y `src/arte/ropa.js`. Con su propia ropa salen iguales a los dibujos aprobados: una prueba lo compara.
- Qué revisar: los diez errores marcados abajo; mezclar piezas en los cuatro hechiceros, de frente y de espalda; "Volver" del guardarropa no guarda; cerrar y abrir conserva la ropa; partidas de la 0.1.0 (sin `personaje` ni `ropa`); "Empezar de cero" quita la ropa puesta; cambiar de ritmo en la pausa con un Halo puesto y con un ataque en camino; la fila de abajo del mapa con Coralia y Tizne en 375 x 553; el salón durante la lección y en práctica libre.
- QA: sin revisar
- Commit que revisó QA: ninguno
- Probador: sin revisar

## Errores para el programador

Formato: `- [ ] (grave | normal | leve) Título. Cómo repetirlo. Qué pasa. Qué debería pasar. Quién lo reportó.`

- [x] (normal) Un doble toque en "Seguir" se salta el nombre y el compañero. Partida nueva: "Empezar", elegir hechicero y tocar dos veces seguidas "Seguir" (probado con 60 a 250 ms entre toques, en 390 x 844). El segundo toque cae en "Listo" de la pantalla siguiente, que ya recibe toques mientras aparece: la partida queda con el nombre "Nima" y Tizne, sin haber visto dónde se escribe el nombre, y solo se arregla con "Empezar de cero". En la 0.1.0 no pasaba al empezar. La misma causa hace que un doble toque en "Volver" de "Tu primer día" regrese a la misma pantalla, y que un doble toque en los botones de hechicero o compañero del mapa abra y cierre la pantalla. Una pantalla recién abierta no debería aceptar el toque que sobró de la anterior: por ejemplo, ignorar toques los primeros 350 ms en `montar` de `src/interfaz/capa.js`, sin estorbar al duelo ni a las conversaciones. Lo reportó QA.
- [x] (leve) Si no se escribe nombre, al cambiar de hechicero queda el nombre del anterior. Partida nueva con Nima, dejar el nombre vacío y después elegir a Bruno en el mapa. Arriba del mapa y en el duelo sigue diciendo "Nima", y abajo dice "Bruno" (`src/interfaz/inicio.js`, líneas 68 y 115). Si el nombre salió del hechicero, debería cambiar con él; si lo escribió quien juega, debe quedarse igual. Lo reportó QA.
- [x] (leve) Al perder justo después de lanzar un hechizo, el brazo no se queda caído. Perder el duelo menos de medio segundo después de lanzar (se repitió en 2 de 3 intentos). El movimiento del lanzamiento termina después que el de la derrota y vuelve a subir el brazo (rotación 0.62 en vez de 2.3), ya sin luz en la mano. En `derrota` de `src/escenas/Duelo.js` (línea 272) falta detener antes los movimientos de `this.brazo`, como sí se hace en `lanzar`. Ya pasaba en la 0.1.0. Lo reportó QA.
- [x] (normal) En ritmo Tranquilo, cubrirse apenas sale el aviso no protege. Ajustes, "Tranquilo", entrar al duelo y dibujar Halo en cuanto aparece "Cúbrete con Halo". Halo dura 2.9 s, pero en Tranquilo el golpe llega 3.9 s después del aviso: si se lanza antes de 1 s, el escudo se acaba y el Polvo de alas quita los 12 completos (comprobado con `crearCombate` a 0.3, 0.6 y 0.9 s; en Normal y Difícil sí protege). El ritmo pensado para quien empieza castiga a quien responde rápido. Halo debería alcanzar hasta el golpe en los tres ritmos: por ejemplo, que su duración también dependa del ritmo en `src/nucleo/combate.js`, con una prueba. Ya pasaba en la 0.1.0. Lo reportó el Probador.
- [x] (normal) Cambiar "Ritmo del enemigo" en la pausa no cambia el duelo. Entrar al duelo en Difícil, pausar, elegir "Tranquilo" y tocar "Seguir". El botón queda marcado, pero el enemigo sigue a la misma velocidad (1.2) hasta empezar otro duelo, y nada lo avisa. Debería aplicarse al seguir: `crearCombate` recibe el ritmo una sola vez (`src/escenas/Duelo.js`, línea 78). Ya pasaba en la 0.1.0. Lo reportó el Probador.
- [x] (normal) En 375 x 553, los pisos cerrados del mapa se enciman al tocarlos. Mapa en 375 x 553, tocar "La gran lámpara" y "Sala de campanas" (y "Biblioteca", si todavía no se pasa por el salón). "Todavía no se construye" y "Primero pasa por el salón" ocupan dos líneas, la tarjeta crece unos 17 px y tapa parte del título de la de abajo ("Sala de campanas" queda a la mitad); se queda así hasta salir del mapa. En 390 x 844 y 412 x 915 sí caben. El mensaje debería caber sin que la tarjeta crezca: por ejemplo, un texto de una sola línea. Ya pasaba en la 0.1.0. Lo reportó el Probador.
- [x] (leve) Al tocar "Volver" en "Tu primer día" se pierde el compañero elegido. Partida nueva, elegir hechicero, escribir un nombre, elegir a Roco, "Volver" y otra vez "Seguir". El nombre se conserva, pero el compañero regresa a Tizne. Deberían conservarse los dos: `alCancelar` solo entrega el nombre (`src/interfaz/inicio.js`). Es de esta ronda. Lo reportó el Probador.
- [x] (leve) El cartel del ataque se quita antes del golpe. En el duelo, pausar cuando sale "Polvo de alas: Cúbrete con Halo", esperar 3 segundos y seguir: el anillo continúa, pero el cartel ya no está. También se va antes en Tranquilo (dura 2.3 s y el ataque se prepara en 3.3 s) y al dibujar, porque usa su propio reloj (`avisar` en `src/interfaz/duelo.js`). Debería quedarse hasta que el ataque salga. Ya pasaba en la 0.1.0. Lo reportó el Probador.
- [x] (leve) "Cadena ×10" o más toca el borde derecho y se corta. Duelo en 390 x 844 con diez aciertos seguidos: el letrero mide cerca de 238 y va centrado en 610, así que se sale unos 9 de los 720 de ancho. Debería caber completo, por ejemplo centrado en 590 (`src/escenas/Duelo.js`, en `lanzar`). Ya pasaba en la 0.1.0. Lo reportó el Probador.
- [x] (leve) En 375 x 553, el título "Salón de trazos" queda encima de las luces y se lee mal. Entrar al salón en esa medida. Debería tener un fondo o un borde oscuro detrás de las letras. Ya pasaba en la 0.1.0. Lo reportó el Probador.

## Mejoras para el programador

Máximo seis a la vez, de la más importante a la menos importante.
Formato: `- [ ] Título. Por qué ayuda. Cómo se sabe que quedó bien.`

Ninguna por ahora.

## Para decidir con Gerson

- [ ] **Proyecto de Supabase para el PvP en línea.** Hace falta antes de los turnos 8 y 9 de `PLAN.md`: la dirección del proyecto y la clave pública (publishable o anon). Nunca la clave secreta, porque este repositorio es público.
