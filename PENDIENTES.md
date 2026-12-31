# Pendientes del equipo

## Ronda actual

- Fecha y ronda: 31 de diciembre de 2026, ronda 3
- Programador: listo. El error normal de la Coraza de Roco, los seis leves de la lista y el turno 3 de `PLAN.md`: monedas y tienda. No había mejoras pendientes.
  - Un duelo ganado da tantas monedas como la nota (25 como mínimo), perder da 15 y ganar un piso por primera vez suma 50. Salir desde la pausa no da nada. Las reglas están en `src/nucleo/monedas.js`.
  - Mapa: contador de monedas arriba a la derecha. Tocarlo abre lo mismo que "Ropa".
  - Tienda (`src/interfaz/tienda.js`, antes `guardarropa.js`): todo se prueba gratis. Lo que no es tuyo lleva su precio y el botón dice "Comprar" o "Te faltan". En "Conjunto" se cobran solo las piezas que faltan; en "Capa", "Túnica" y "Botas", solo esa pieza.
  - Lo comprado se guarda y queda puesto en ese momento, aunque después se toque "Volver". Lo que solo se probó vuelve a la percha al tocar "Listo".
  - La ropa propia de cada hechicero es gratis para él, y los otros la compran. Lo comprado les sirve a los cuatro.
  - Partidas de antes (0.1.0 y turno 2): conservan lo que llevaban puesto como comprado y reciben 50 por cada piso ya ganado, una sola vez.
  - Coraza de Roco: dura hasta el golpe del ataque que frena, también si se llama antes del aviso. Un Halo lanzado encima ya no la quita: queda debajo y sigue cuando ella se acaba.
- Qué revisar: ganar por primera vez, repetir y perder, y que el total del boletín coincida con el del mapa; comprar una pieza, un conjunto y un conjunto con piezas ya compradas; doble toque en "Comprar"; saldo justo y saldo que no alcanza; comprar y "Volver"; cambiar de hechicero con ropa comprada; partidas de la 0.1.0 y del turno 2; "Empezar de cero" deja 0 monedas; Roco en los tres ritmos, solo y con Halo; los letreros del duelo y el hechicero del salón en 375 x 553; doble toque en "Listo" de Ajustes.
- QA: aprobado
- Commit que revisó QA: eaeaf06
- Probador: aprobado. Se jugó en 375 x 553, 390 x 844 y 412 x 915: compras por pieza y por conjunto, saldo justo y corto, dobles toques, cambio de hechicero, duelos ganados y repetidos, y empezar de cero. En 390 x 844, también partida nueva, lección, derrota, pausa y cerrar y abrir; en 412 x 915, partidas de antes y Roco en los tres ritmos, solo y con Halo. Las monedas del boletín y del mapa coinciden. Sin errores en la consola. El error normal que queda abierto (la polilla que no se ve) no es de esta ronda: ya está en `main` desde la 0.1.0.
- Publicado en main: sí, 31 de diciembre de 2026

## Errores para el programador

Formato: `- [ ] (grave | normal | leve) Título. Cómo repetirlo. Qué pasa. Qué debería pasar. Quién lo reportó.`

- [ ] (leve) En la tienda, si falta una sola moneda, el botón dice "Te faltan 1". Mapa con 159 monedas (o cualquier saldo a una moneda del precio), "Ropa", pestaña "Botas" y elegir "Botas de huerto", que cuestan 160. El botón dice "Te faltan 1" y el lector de pantalla lee "Te faltan 1 moneda". Debería decir "Te falta 1": elegir la palabra según `falta` en las dos líneas de `pintar` donde aparece "Te faltan" (`src/interfaz/tienda.js`, líneas 69 y 70). Es de esta ronda. Lo reportó QA.
- [ ] (normal) Después de ganar un duelo, la polilla ya no se ve en los siguientes. Ganar en la Biblioteca y entrar otra vez, con "Repetir" o desde el mapa, sin recargar la página (repetido con los dos caminos en 390 x 844). La polilla queda diminuta arriba de la ventana, con el anillo y los golpes alrededor de casi nada, y sigue así en todos los duelos hasta cerrar y abrir el juego. Se puede jugar y ganar, pero sin enemigo a la vista. Debería aparecer completa en cada duelo: `this.vuelo` se crea en `victoria` y nunca se borra, porque Phaser reutiliza la escena. Falta `this.vuelo = null` en `create` de `src/escenas/Duelo.js`, junto a los demás valores que se reinician. No es de esta ronda: ya pasaba en la 0.1.0 y pasa en `main`. Con las monedas se nota más, porque ahora conviene repetir duelos. Lo reportó el Probador.
- [ ] (leve) Con Gota, el "+36" queda pegado a la palabra "Marea". Compañero Gota, medallón lleno y tocarlo. Los dos letreros salen a la misma altura y el 6 toca la M (visto en 390 x 844). Deberían quedar separados: por ejemplo, mostrar el "+36" un poco más abajo en `al_companero` (`src/escenas/Duelo.js`). Ya pasaba en la 0.1.0. Lo reportó el Probador.
- [ ] (leve) Al dibujar Chispa sobre la polilla, el daño se encima con el porcentaje. Duelo en 390 x 844, dibujar el triángulo con el centro entre 39% y 45% de la altura de la pantalla, que es donde está la polilla (8 de 8 veces; en 412 x 915, 8 de 8 al 39%). Los dos letreros son amarillos y salen casi juntos: un "21" sobre "94%" se lee "214%". Más abajo, del 52% en adelante, no pasa. La precisión debería leerse siempre: por ejemplo, sacar el daño hacia un lado de la polilla en `al_golpe` (`src/escenas/Duelo.js`) cuando el porcentaje esté a esa altura. Lo reportó Mejoras.

## Mejoras para el programador

Máximo seis a la vez, de la más importante a la menos importante.
Formato: `- [ ] Título. Por qué ayuda. Cómo se sabe que quedó bien.`

- [ ] **Las fichas tocadas descansan 5 segundos.** Hoy se puede ganar sin dibujar ni un trazo: solo tocando las fichas se gana en los tres ritmos (en el juego, "Bien, 61" y 111 monedas en Normal; en simulación, 100% de victorias con Tizne, Gota y Roco), casi la misma nota que quien dibuja regular. Eso va contra "gana quien dibuja mejor", y conviene arreglarlo antes de equilibrar las varitas. Al tocar una ficha, su figura se borra y se vuelve a trazar sola durante 5 segundos; mientras tanto no se puede tocar otra vez. Cada ficha descansa por su cuenta, con el tiempo del duelo, y las teclas `1` `2` `3` siguen la misma regla. Dibujar nunca espera ni hace descansar a la ficha, así que el toque queda para una emergencia. Además, si más de la mitad de los hechizos fueron toques, el consejo del boletín debe invitar a dibujar; hoy le dice "Dibuja un poco más grande y sin apuro" a quien no dibujó nada. Cómo se sabe que quedó bien: la regla vive en `src/nucleo/combate.js` con pruebas; jugando solo con toques, el duelo dura cerca del doble y la nota en Normal baja de 60 con los tres compañeros (simulado: de 62, 59 y 63 a 50, 36 y 41), pero en Tranquilo todavía se gana; quien dibuja Chispa y toca solo para defenderse saca casi lo mismo que hoy (menos de 3 puntos de diferencia).
- [ ] **Una prenda como meta.** Un conjunto cuesta de 560 a 760 monedas, unos 7 a 12 duelos, y nada recuerda para qué se juntan: te pruebas la Capa de vitral, dice "Te faltan", sales y el juego la olvida. Al tocar "Te faltan" en la tienda, lo que se está probando queda como meta (hoy ese toque solo sacude el saldo) y el texto de abajo lo dice: "Es tu meta". En el boletín, el renglón de monedas muestra el dibujo de esa prenda con una barra que avanza junto con el conteo y "Te faltan 120"; cuando alcanza, dice "¡Ya te alcanza!" y tocarlo abre la tienda con la prenda puesta. Una sola meta a la vez; se cambia tocando otra y se borra al comprarla. Guardarla con las mismas claves de `partida.armario`, para que después sirva con las varitas. Cómo se sabe que quedó bien: la meta sigue ahí al cerrar y abrir; ganar y perder mueven la barra lo mismo que las monedas; comprar una pieza suelta de un conjunto meta baja lo que falta; sin meta, el boletín queda como hoy; las partidas de antes abren igual; y en 375 x 553 el boletín cabe completo. Con pruebas para lo guardado.

## Para decidir con Gerson

- [ ] **Proyecto de Supabase para el PvP en línea.** Hace falta antes de los turnos 8 y 9 de `PLAN.md`: la dirección del proyecto y la clave pública (publishable o anon). Nunca la clave secreta, porque este repositorio es público.
