# Pendientes del equipo

## Ronda actual

- Fecha y ronda: 1 de enero de 2027, ronda 1
- Programador: listo. Turno 5 de `PLAN.md`: Lazo y los cuatro hechizos que se llevan al duelo de magos. No había errores ni mejoras en la lista.
  - Lazo es un infinito, gasta 30 de luz y cura de 6 a 27 según la precisión. Sin heridas no sale ni gasta luz.
  - Se aprende en el salón (dos trazos). La lección sale sola al entrar al salón desde el mapa, o con "Aprender Lazo" en la ventana de hechizos, y de ahí regresa a la azotea.
  - En "Duelo de magos", el botón "Hechizos" abre la ventana para elegir. Chispa va siempre; al tocar uno de los otros, cambia de lugar con el que se había quedado.
  - Nima y Bruno traen Lazo; Tadeo y Coralia, los de siempre; el rival sorpresa, cuatro al azar. En el choque, a cada quien se le piden solo figuras que trae.
- Qué revisar: que el infinito se entienda con el dedo de verdad (grande, chico, torcido, sin cerrar) y no se confunda con Halo ni Eco; los avisos "No tienes heridas" y "Hoy no llevas..."; cortarle el Lazo al rival con Eco; duelos completos dejando fuera cada hechizo; dobles toques en la ventana de hechizos; salir a media lección con la flecha; y partidas guardadas de antes, que deben entrar con los cuatro de siempre y "Nuevo" en el botón. También cambió cómo se leen los trazos contra la polilla: un infinito ya no pasa por Halo ni por Eco.
- QA: rechazado. Al volver de aprender Lazo, la ventana de hechizos se abre sola cada vez que se entra a la azotea; y curarse con Lazo sin parar le gana casi siempre al rival difícil.
- Commit que revisó QA: bae5cd5
- Probador: sin revisar
- Publicado en main: todavía no

## Para la próxima ronda

- [ ] **QA y Probador: revisar también lo del 31 de diciembre de día.** Es un cambio grande y solo lo revisó quien lo hizo. Ya está en `main`, así que no sale al comparar las ramas: se ve completo con `git diff 81fbdf2 fa294af`. Lo que más conviene mirar: duelos de magos completos con cada nivel, con trazos de verdad; el último choque a los 90 segundos; los seis animales y las cinco varitas en los dos tipos de duelo; comprar, dejar metas y dobles toques en las cuatro tiendas; y partidas guardadas de la 0.1.0 y de los turnos 2 y 3. Al terminar, borrar esta sección. **QA ya lo revisó el 1 de enero, ronda 1** (código, duelos completos con los seis animales y las cinco varitas, el último choque, las cuatro tiendas con dobles toques y partidas de la 0.1.0 y de los turnos 2 y 3); lo que encontró está en la lista de errores. No revisó en el navegador el duelo contra la polilla con cada animal y varita. Falta el Probador, con trazos de verdad.

## Errores para el programador

Formato: `- [ ] (grave | normal | leve) Título. Cómo repetirlo. Qué pasa. Qué debería pasar. Quién lo reportó.`

- [ ] (normal) "Duelo de magos" recuerda cómo se entró la vez anterior. Cómo repetirlo: (a) con una partida que no sabe Lazo, mapa, "Duelo de magos", "Hechizos", "Aprender Lazo", terminar la lección, "Listo", flecha al faro y otra vez "Duelo de magos"; (b) ganar o perder un duelo, "Revancha", terminarlo, "Volver al faro" y "Duelo de magos". Qué pasa: en (a) la ventana "Tus hechizos" se abre sola cada vez; en (b) se salta la elección y empieza el duelo contra el mismo rival, así que tampoco se pueden cambiar los hechizos hasta terminarlo y tocar "Otro rival" o recargar. Qué debería pasar: desde el mapa siempre se ve la lista de rivales, sin ventanas abiertas. Causa: `Faro.js:159` llama `irA('Arena')` sin datos, y Phaser conserva los de la vez anterior si no recibe otros (`Systems.js`, `start`: `if (data) settings.data = data`). Se arregla en `Base.irA`, pasando `{}` cuando no hay datos. (a) es de esta ronda; (b) ya estaba en `main`. QA.
- [ ] (normal) Curarse con Lazo sin parar le gana casi siempre al rival difícil. Cómo repetirlo: llevar Lazo sin Eco, cubrirse con Halo de cada Chispa, dibujar Lazo cada vez que falten más de 25 de vida y atacar solo con la vida casi llena. Qué pasa, en 300 duelos simulados por caso contra el difícil y con el mismo pulso (0.75): con Latón se gana 45% con esa defensa sin Lazo y 93% con él; con Nube, 51% y 100%. Aun si el infinito tarda medio segundo más y sale 12 puntos menos limpio, queda en 71% y 93%. Quien dibuja regular (0.65) con Nube pasa de 31% a 81%. Qué debería pasar: que Lazo sea otra manera de jugar y no la mejor siempre ("gana quien dibuja mejor, no quien compra más", `PLAN.md`). La prueba "Llevar Lazo es otra manera de jugar" no lo ve porque ahí solo se cura con menos de 140 de vida y la mitad de las veces. Ayuda a que pase: el rival no puede cortar el Lazo de quien juega, y cura hasta 27 por 30 de luz. Es simulado: conviene que el Probador lo intente con el dedo. QA.
- [ ] (leve) Salir de un duelo de magos que se va perdiendo no corta la racha. Con una racha de 3 o más y poca vida: pausa, "Salir al faro". Qué pasa: la racha sigue igual y el siguiente triunfo paga el premio completo. Qué debería pasar: salir con el duelo empezado cuenta como perdido, o al menos corta la racha. QA.
- [ ] (leve) El animal se queda quieto en el duelo siguiente. Llamar al compañero en la azotea, pausar mientras salta, "Salir al faro" y empezar otro duelo. Qué pasa: ya no se mece ni brilla cuando está cargado, hasta que se le llama otra vez. Qué debería pasar: cada duelo empieza de cero. Causa: `Arena.create` no reinicia `saltando` ni `saltaRival` (`Duelo.create` sí lo hace). QA.
- [ ] (leve) El rival vencido pierde su color apagado. Ganar un duelo de magos con un golpe. Qué pasa: el tono gris de `caerRival` dura un instante y el rival vuelve a sus colores normales, porque el `clearTint` de 80 ms de `al_golpe` (`Arena.js:561`) llega después. Qué debería pasar: que se quede apagado hasta el resultado. QA.

## Mejoras para el programador

Máximo seis a la vez, de la más importante a la menos importante.
Formato: `- [ ] Título. Por qué ayuda. Cómo se sabe que quedó bien.`

Sin mejoras pendientes.

## Para decidir con Gerson

- [ ] **Proyecto de Supabase para el PvP en línea.** Gerson dijo el 31 de diciembre que lo manda después. Hace falta para los turnos 8 y 9 de `PLAN.md`: la dirección del proyecto y la clave pública (publishable o anon). Nunca la clave secreta, porque este repositorio es público.
