# Pendientes del equipo

## Ronda actual

- Fecha y ronda: 1 de enero de 2027, ronda 2
- Programador: listo. Se corrigieron los dos errores normales y los seis leves de la lista, y se hizo la primera parte del turno 8 de `PLAN.md`, que se dividió en 8a, 8b y 8c. No había mejoras en la lista.
  - "Duelo de magos" siempre abre la lista de rivales, sin ventanas ni duelos de la vez anterior.
  - Lazo cura igual, pero descansa 15 segundos después de usarse, dibujado o tocado. Mientras descansa no gasta luz, avisa "Lazo está descansando" y su ficha se vuelve a trazar sola. En el choque sí se puede dibujar.
  - "Salir al faro" a medio duelo de magos cuenta como perdido: corta la racha y no paga. Lo dice la pausa.
  - Cada duelo empieza con el animal en su lugar, el rival vencido se queda apagado, la maestra habla solo de los hechizos que se llevan, los letreros ya no se enciman y la flecha del salón sirve aunque hable la maestra.
  - Turno 8a: `src/nucleo/red.js` (salas con código) y `src/nucleo/enlinea.js` (el duelo entre dos teléfonos). No se ve en el juego ni lo usa ninguna pantalla todavía.
- Qué revisar:
  - Lazo: si con 15 segundos de descanso sigue dando ganas de llevarlo, y que se entienda por qué no sale. La simulación no dibuja: lanza en el instante.
  - Salir de la pausa con racha, a medio choque y recién empezado el duelo; y dobles toques en "Salir al faro".
  - Letreros con muchas cosas a la vez, también contra la polilla y en el salón.
  - La flecha del salón en la primera lección (partida nueva), en la de Lazo y en el último diálogo; y volver a entrar después.
  - QA: las reglas de `red.js` y `enlinea.js`, sobre todo lo que llega dañado o tarde. El Probador no tiene nada que jugar de esa parte.
- QA: sin revisar
- Commit que revisó QA: ninguno
- Probador: sin revisar
- Publicado en main: no

## Para la próxima ronda

- [ ] **QA y Probador: revisar también lo del 31 de diciembre de día.** Es un cambio grande y solo lo revisó quien lo hizo. Ya está en `main`, así que no sale al comparar las ramas: se ve completo con `git diff 81fbdf2 fa294af`. Lo que más conviene mirar: duelos de magos completos con cada nivel, con trazos de verdad; el último choque a los 90 segundos; los seis animales y las cinco varitas en los dos tipos de duelo; comprar, dejar metas y dobles toques en las cuatro tiendas; y partidas guardadas de la 0.1.0 y de los turnos 2 y 3. Al terminar, borrar esta sección. **QA ya lo revisó el 1 de enero, ronda 1** (código, duelos completos con los seis animales y las cinco varitas, el último choque, las cuatro tiendas con dobles toques y partidas de la 0.1.0 y de los turnos 2 y 3); lo que encontró está en la lista de errores. No revisó en el navegador el duelo contra la polilla con cada animal y varita. **El Probador avanzó el 1 de enero, ronda 1**, con trazos de verdad: duelos contra el fácil (ganado y perdido) y el difícil (perdido), el último choque, las cuatro tiendas con dobles toques y una meta, y una partida de la 0.1.0. Todo bien, salvo lo que está en la lista de errores. Contra el normal solo probó perder sin dibujar. Le falta jugar con las varitas Coral, Vidrio y Tormenta y con los animales Gota, Roco, Lana, Lumbre y Vela en la azotea, el duelo completo contra la polilla con cada varita y animal (solo lo ganó con Gota y Latón), y partidas de los turnos 2 y 3.

## Errores para el programador

Formato: `- [ ] (grave | normal | leve) Título. Cómo repetirlo. Qué pasa. Qué debería pasar. Quién lo reportó.`

- [x] (normal) "Duelo de magos" recuerda cómo se entró la vez anterior. Cómo repetirlo: (a) con una partida que no sabe Lazo, mapa, "Duelo de magos", "Hechizos", "Aprender Lazo", terminar la lección, "Listo", flecha al faro y otra vez "Duelo de magos"; (b) ganar o perder un duelo, "Revancha", terminarlo, "Volver al faro" y "Duelo de magos". Qué pasa: en (a) la ventana "Tus hechizos" se abre sola cada vez; en (b) se salta la elección y empieza el duelo contra el mismo rival, así que tampoco se pueden cambiar los hechizos hasta terminarlo y tocar "Otro rival" o recargar. Qué debería pasar: desde el mapa siempre se ve la lista de rivales, sin ventanas abiertas. Causa: `Faro.js:159` llama `irA('Arena')` sin datos, y Phaser conserva los de la vez anterior si no recibe otros (`Systems.js`, `start`: `if (data) settings.data = data`). Se arregla en `Base.irA`, pasando `{}` cuando no hay datos. (a) es de esta ronda; (b) ya estaba en `main`. QA. El Probador repitió las dos en 390 x 844. **Corregido el 1 de enero, ronda 2:** `Base.irA` siempre manda datos.
- [x] (normal) Curarse con Lazo sin parar le gana casi siempre al rival difícil. Cómo repetirlo: llevar Lazo sin Eco, cubrirse con Halo de cada Chispa, dibujar Lazo cada vez que falten más de 25 de vida y atacar solo con la vida casi llena. Qué pasa, en 300 duelos simulados por caso contra el difícil y con el mismo pulso (0.75): con Latón se gana 45% con esa defensa sin Lazo y 93% con él; con Nube, 51% y 100%. Aun si el infinito tarda medio segundo más y sale 12 puntos menos limpio, queda en 71% y 93%. Quien dibuja regular (0.65) con Nube pasa de 31% a 81%. Qué debería pasar: que Lazo sea otra manera de jugar y no la mejor siempre ("gana quien dibuja mejor, no quien compra más", `PLAN.md`). La prueba "Llevar Lazo es otra manera de jugar" no lo ve porque ahí solo se cura con menos de 140 de vida y la mitad de las veces. Ayuda a que pase: el rival no puede cortar el Lazo de quien juega, y cura hasta 27 por 30 de luz. Es simulado: conviene que el Probador lo intente con el dedo. QA. El Probador lo intentó con Nube contra Coralia: con 21 Lazos recuperó 461 de vida en un duelo (casi dos vidas completas) y llegó vivo a los 90 segundos con una sola Chispa; perdió en el último choque. No sirve para saber cuánto se gana, porque en ese navegador cada trazo tarda mucho más que con el dedo. **Corregido el 1 de enero, ronda 2:** Lazo descansa 15 segundos después de cada uso. En la misma simulación queda en 51% con Latón y 47% con Nube.
- [x] (leve) Salir de un duelo de magos que se va perdiendo no corta la racha. Con una racha de 3 o más y poca vida: pausa, "Salir al faro". Qué pasa: la racha sigue igual y el siguiente triunfo paga el premio completo. Qué debería pasar: salir con el duelo empezado cuenta como perdido, o al menos corta la racha. QA. **Corregido el 1 de enero, ronda 2:** cuenta como perdido, y la pausa lo avisa.
- [x] (leve) El animal se queda quieto en el duelo siguiente. Llamar al compañero en la azotea, pausar mientras salta, "Salir al faro" y empezar otro duelo. Qué pasa: ya no se mece ni brilla cuando está cargado, hasta que se le llama otra vez. Qué debería pasar: cada duelo empieza de cero. Causa: `Arena.create` no reinicia `saltando` ni `saltaRival` (`Duelo.create` sí lo hace). QA. **Corregido el 1 de enero, ronda 2.**
- [x] (leve) El rival vencido pierde su color apagado. Ganar un duelo de magos con un golpe. Qué pasa: el tono gris de `caerRival` dura un instante y el rival vuelve a sus colores normales, porque el `clearTint` de 80 ms de `al_golpe` (`Arena.js:561`) llega después. Qué debería pasar: que se quede apagado hasta el resultado. QA. **Corregido el 1 de enero, ronda 2.**
- [x] (leve) La maestra habla de hechizos que no se llevan en el primer duelo de magos. Cómo repetirlo: partida que no ha jugado ningún duelo de magos, aprender Lazo, dejar fuera Halo (o Prisma) y tocar "¡A duelo!". Qué pasa: Ocre dice "Prisma, un cuadrado, le rompe el Halo" y "cúbrete con Halo" aunque ese hechizo se haya quedado, y no está entre las cuatro fichas (visto en 375 x 553 sin Prisma y en 412 x 915 sin Halo). Qué debería pasar: que hable solo de los que se llevan, como ya hacen los avisos y el consejo. Está en `Arena.explicar`. De esta ronda. Probador. **Corregido el 1 de enero, ronda 2.**
- [x] (leve) Letreros encimados en la azotea. Cómo repetirlo: (a) curarse con Lazo y recibir un golpe en el mismo segundo; (b) que el compañero se cargue con una cadena de 3 o más. Qué pasa: en (a) el número de lo que cura Lazo queda tapado por el "−31" y el porcentaje del trazo, y no se sabe cuánto curó (visto en 390 x 844); en (b) "Cadena ×4" sale sobre "¡Llamarada!" y no se lee ninguno (visto en 375 x 553). Qué debería pasar: que cada letrero tenga su lugar. Causa: `al_lazo` y `al_golpe` usan casi el mismo punto, y en `lanzar` y `al_listo` pasa igual. (a) es de esta ronda; (b) ya estaba en `main`. Probador. **Corregido el 1 de enero, ronda 2:** el que llega después se hace a un lado, en todas las pantallas.
- [x] (leve) La flecha del salón no responde mientras habla la maestra. Cómo repetirlo: entrar al salón desde el mapa sin saber Lazo y tocar la flecha antes de cerrar el diálogo. Qué pasa: la flecha se ve activa, pero no hace nada hasta pasar los dos diálogos. Ahora se nota más, porque la lección de Lazo empieza sola cuando alguien solo iba a practicar. Qué debería pasar: que salga, o que la flecha no se vea mientras tanto. Probador. **Corregido el 1 de enero, ronda 2:** sale de inmediato.

## Mejoras para el programador

Máximo seis a la vez, de la más importante a la menos importante.
Formato: `- [ ] Título. Por qué ayuda. Cómo se sabe que quedó bien.`

Sin mejoras pendientes.

## Para decidir con Gerson

- [ ] **Proyecto de Supabase para el PvP en línea.** Gerson dijo el 31 de diciembre que lo manda después. Hace falta para los turnos 8c y 9 de `PLAN.md`: la dirección del proyecto y la clave pública (publishable o anon). Nunca la clave secreta, porque este repositorio es público.
- [ ] **¿Los duelos entre amigos dan monedas?** En el turno 8b quedan sin monedas ni racha, porque alguien podría jugar contra sí mismo con dos ventanas y ganar sin límite. Otra opción es dar un premio solo por el primer duelo del día.
