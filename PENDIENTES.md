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
- Probador: sin revisar

## Errores para el programador

Formato: `- [ ] (grave | normal | leve) Título. Cómo repetirlo. Qué pasa. Qué debería pasar. Quién lo reportó.`

- [ ] (normal) Un doble toque en "Seguir" se salta el nombre y el compañero. Partida nueva: "Empezar", elegir hechicero y tocar dos veces seguidas "Seguir" (probado con 60 a 250 ms entre toques, en 390 x 844). El segundo toque cae en "Listo" de la pantalla siguiente, que ya recibe toques mientras aparece: la partida queda con el nombre "Nima" y Tizne, sin haber visto dónde se escribe el nombre, y solo se arregla con "Empezar de cero". En la 0.1.0 no pasaba al empezar. La misma causa hace que un doble toque en "Volver" de "Tu primer día" regrese a la misma pantalla, y que un doble toque en los botones de hechicero o compañero del mapa abra y cierre la pantalla. Una pantalla recién abierta no debería aceptar el toque que sobró de la anterior: por ejemplo, ignorar toques los primeros 350 ms en `montar` de `src/interfaz/capa.js`, sin estorbar al duelo ni a las conversaciones. Lo reportó QA.
- [ ] (leve) Si no se escribe nombre, al cambiar de hechicero queda el nombre del anterior. Partida nueva con Nima, dejar el nombre vacío y después elegir a Bruno en el mapa. Arriba del mapa y en el duelo sigue diciendo "Nima", y abajo dice "Bruno" (`src/interfaz/inicio.js`, líneas 68 y 115). Si el nombre salió del hechicero, debería cambiar con él; si lo escribió quien juega, debe quedarse igual. Lo reportó QA.
- [ ] (leve) Al perder justo después de lanzar un hechizo, el brazo no se queda caído. Perder el duelo menos de medio segundo después de lanzar (se repitió en 2 de 3 intentos). El movimiento del lanzamiento termina después que el de la derrota y vuelve a subir el brazo (rotación 0.62 en vez de 2.3), ya sin luz en la mano. En `derrota` de `src/escenas/Duelo.js` (línea 272) falta detener antes los movimientos de `this.brazo`, como sí se hace en `lanzar`. Ya pasaba en la 0.1.0. Lo reportó QA.

## Mejoras para el programador

Máximo seis a la vez, de la más importante a la menos importante.
Formato: `- [ ] Título. Por qué ayuda. Cómo se sabe que quedó bien.`

Ninguna por ahora.

## Para decidir con Gerson

- [ ] **Proyecto de Supabase para el PvP en línea.** Hace falta antes de los turnos 8 y 9 de `PLAN.md`: la dirección del proyecto y la clave pública (publishable o anon). Nunca la clave secreta, porque este repositorio es público.
