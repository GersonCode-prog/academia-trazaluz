# Pendientes del equipo

## Ronda actual

- Fecha y ronda: 1 de enero de 2027, ronda 3
- Programador: listo. Se hizo el turno 8b de `PLAN.md` (las pantallas para retar a un amigo) y se corrigieron los cuatro errores leves de la lista. No había errores graves ni normales, ni mejoras.
  - "Duelo de magos" tiene el botón "Retar a un amigo": abrir sala (código, copiar y compartir el enlace) o entrar con el código. Un enlace con `?sala=` entra directo; quien todavía no pasa por el salón va primero ahí.
  - El duelo entre dos personas usa la misma azotea, sin pausa ni cámara lenta. Se ve cuándo el otro está dibujando, pero no qué. Hay cuatro gestos (tocando tu cara en el tablero, y en el resultado), "Esperando a..." si el otro cambia de aplicación, y revancha si los dos la piden. No da monedas ni cambia la racha.
  - Quien se queda fuera más de 15 segundos pierde, y el otro gana.
  - Mientras no haya Supabase las salas solo conectan **dos ventanas del mismo navegador**, y la pantalla lo dice. Cuando `src/datos/conexion.js` tenga datos, ese aviso se quita solo.
- Qué revisar:
  - Cómo probarlo: dos ventanas (no dos pestañas de la misma ventana: la que queda atrás cuenta como "cambió de aplicación"). Las dos comparten la partida guardada, así que salen con el mismo mago y nombre.
  - Los dos lados, quien abre y quien entra: duelo completo, choque, último choque, Eco cortando un trazo, gestos, salir con el botón de la esquina, cerrar una de las dos páginas en cada momento (esperando, en la presentación, a medio duelo y en el resultado) y la revancha varias veces seguidas.
  - Cambiar de aplicación menos y más de 15 segundos, también mientras se espera en la sala.
  - Códigos mal escritos, sala que no existe y una tercera ventana en la misma sala.
  - Los duelos contra el juego y contra la polilla: no debería haber cambiado nada, salvo los letreros, que ya no quedan detrás del tablero ni debajo de "¡Choque de luz!".
- QA: sin revisar
- Commit que revisó QA: ninguno
- Probador: sin revisar

## Para la próxima ronda

- [ ] **QA y Probador: revisar también lo del 31 de diciembre de día.** Es un cambio grande y solo lo revisó quien lo hizo. Ya está en `main`, así que no sale al comparar las ramas: se ve completo con `git diff 81fbdf2 fa294af`. Lo que más conviene mirar: duelos de magos completos con cada nivel, con trazos de verdad; el último choque a los 90 segundos; los seis animales y las cinco varitas en los dos tipos de duelo; comprar, dejar metas y dobles toques en las cuatro tiendas; y partidas guardadas de la 0.1.0 y de los turnos 2 y 3. Al terminar, borrar esta sección. **QA ya lo revisó el 1 de enero, ronda 1** (código, duelos completos con los seis animales y las cinco varitas, el último choque, las cuatro tiendas con dobles toques y partidas de la 0.1.0 y de los turnos 2 y 3); lo que encontró está en la lista de errores. En la ronda 2 completó lo que le faltaba: duelos ganados contra la polilla con cada uno de los seis animales y cada una de las cinco varitas, lanzando los hechizos desde el código y no con trazos, sin errores. A QA ya no le queda nada de esta sección. **El Probador avanzó el 1 de enero, rondas 1 y 2**, con trazos de verdad: duelos contra el fácil (ganado y perdido) y el difícil (perdido), el último choque, las cuatro tiendas con dobles toques y una meta, y una partida de la 0.1.0. Todo bien, salvo lo que está en la lista de errores. Contra el normal solo probó perder sin dibujar. En la ronda 2 abrió bien partidas como las de los turnos 2 y 3 y de la 0.2.0, y en la azotea ganó un duelo completo al fácil con Vidrio y Lumbre, perdió uno completo contra el difícil con Tormenta y Vela, y jugó medio duelo con Coral y Lana, sin errores. Solo le falta el duelo contra la polilla con cada varita y animal con trazos de verdad (lo ganó con Gota y Latón), y la azotea con Gota y Roco.

## Errores para el programador

Formato: `- [ ] (grave | normal | leve) Título. Cómo repetirlo. Qué pasa. Qué debería pasar. Quién lo reportó.`

- [x] (leve) Un letrero que se hace a un lado puede quedar detrás del tablero. Cómo repetirlo: en la azotea, con Lazo descansando y poca luz, tocar la ficha de Lazo y antes de un segundo la de otro hechizo que no alcance. También con "Espera, sigues mareado" después de otro aviso, y a veces con el número de un golpe. Qué pasa: el segundo letrero aparece debajo del borde del tablero y solo se le ve la mitad de arriba, así que no se lee por qué no salió el hechizo (visto en las cuatro medidas; en un duelo con muchos toques le pasó a 7 de 123 letreros, entre ellos un "−35"). Qué debería pasar: que se acomode arriba del tablero. Causa: `Base.letrero` llama a `buscarSitio` con `y1: this.alto`, que incluye lo que tapa el tablero, y si cuesta lo mismo subir que bajar, `sitio.js` prefiere bajar. En los duelos el límite debería ser el techo del tablero. De esta ronda. QA. **Corregido el 1 de enero, ronda 3:** en los duelos, el límite es el borde del tablero.
- [x] (leve) Conexión: si alguien deja el juego más de 15 segundos, los dos ven que ganaron. Hoy nadie lo ve porque no hay pantallas, pero **hay que corregirlo antes de terminar el turno 8b**: ahí sería normal. Cómo repetirlo: dos salas juntas con el duelo empezado, `ausente(true)` en una y esperar a que se cierre. Qué pasa: las dos reciben `cerrada` con el motivo `seFue` ("el otro"), también la que se fue; siguiendo el turno 8b (`abandonar('rival')` cuando se cierra), el duelo termina en `yo` en los dos teléfonos. Pasa igual si el teléfono congela la página y al volver `latir` ve que pasaron 15 segundos (`red.js:193`). Qué debería pasar: que quien se fue reciba un motivo distinto y su duelo cuente como perdido. La prueba "Si alguien cambia de aplicación el otro espera; si tarda, se acaba" hoy da por bueno ese motivo: hay que cambiarla también. De esta ronda. QA. **Corregido el 1 de enero, ronda 3:** quien se fue recibe el motivo `tardaste` y su duelo cuenta como perdido, también si el teléfono durmió la página.
- [x] (leve) Conexión: el trazo del invitado se queda "dibujando" si el aviso de que levantó el dedo no llega. Tampoco se ve todavía; conviene corregirlo con el turno 8b. Cómo repetirlo: el invitado empieza un trazo, cambia de aplicación (`ausente(true)`), se suelta el trazo y vuelve. Qué pasa: para quien lleva las reglas sigue dibujando (8 segundos después `trazo.t` iba en 8.2 de 3), y si lanza Eco marea al invitado aunque no esté trazando nada. Qué debería pasar: que el trazo se olvide cuando la sala pasa a `inquieto` o cuando dura mucho más de lo esperado (`ENLINEA.trazo`). De esta ronda. QA. **Corregido el 1 de enero, ronda 3:** se olvida cuando el otro no responde o a los 6 segundos (`ENLINEA.olvida`).
- [x] (leve) El cartel "¡Choque de luz!" tapa el porcentaje del trazo. Cómo repetirlo: en la azotea (visto en 375 x 553 y 412 x 915), estar dibujando o acabar de dibujar cuando dos Chispas se encuentran. Qué pasa: el cartel cae encima del porcentaje y solo se alcanza a ver el "%" por un lado. En los dos primeros choques dura más de dos segundos, así que tampoco se lee el del primer trazo del choque. Qué debería pasar: que el porcentaje se vea, por ejemplo haciéndose a un lado como ya hacen los demás letreros. El cartel es texto de la página y no del lienzo, por eso `buscarSitio` no lo toma en cuenta. Ya estaba en `main`. Probador. **Corregido el 1 de enero, ronda 3:** los letreros se hacen a un lado del cartel, los que ya estaban y los que llegan después.

## Mejoras para el programador

Máximo seis a la vez, de la más importante a la menos importante.
Formato: `- [ ] Título. Por qué ayuda. Cómo se sabe que quedó bien.`

Sin mejoras pendientes.

## Para decidir con Gerson

- [ ] **Proyecto de Supabase para el PvP en línea.** Gerson dijo el 31 de diciembre que lo manda después. Hace falta para los turnos 8c y 9 de `PLAN.md`, y para que "Retar a un amigo" funcione entre dos teléfonos (hoy solo conecta dos ventanas del mismo navegador): la dirección del proyecto y la clave pública (publishable o anon). Nunca la clave secreta, porque este repositorio es público.
- [ ] **¿Los duelos entre amigos dan monedas?** En el turno 8b quedan sin monedas ni racha, porque alguien podría jugar contra sí mismo con dos ventanas y ganar sin límite. Otra opción es dar un premio solo por el primer duelo del día.
