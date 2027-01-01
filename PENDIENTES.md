# Pendientes del equipo

## Ronda actual

- Fecha y ronda: 1 de enero de 2027, ronda 1
- Programador: listo. Turno 5 de `PLAN.md`: Lazo y los cuatro hechizos que se llevan al duelo de magos. No había errores ni mejoras en la lista.
  - Lazo es un infinito, gasta 30 de luz y cura de 6 a 27 según la precisión. Sin heridas no sale ni gasta luz.
  - Se aprende en el salón (dos trazos). La lección sale sola al entrar al salón desde el mapa, o con "Aprender Lazo" en la ventana de hechizos, y de ahí regresa a la azotea.
  - En "Duelo de magos", el botón "Hechizos" abre la ventana para elegir. Chispa va siempre; al tocar uno de los otros, cambia de lugar con el que se había quedado.
  - Nima y Bruno traen Lazo; Tadeo y Coralia, los de siempre; el rival sorpresa, cuatro al azar. En el choque, a cada quien se le piden solo figuras que trae.
- Qué revisar: que el infinito se entienda con el dedo de verdad (grande, chico, torcido, sin cerrar) y no se confunda con Halo ni Eco; los avisos "No tienes heridas" y "Hoy no llevas..."; cortarle el Lazo al rival con Eco; duelos completos dejando fuera cada hechizo; dobles toques en la ventana de hechizos; salir a media lección con la flecha; y partidas guardadas de antes, que deben entrar con los cuatro de siempre y "Nuevo" en el botón. También cambió cómo se leen los trazos contra la polilla: un infinito ya no pasa por Halo ni por Eco.
- QA: sin revisar
- Commit que revisó QA: ninguno
- Probador: sin revisar
- Publicado en main: todavía no

## Para la próxima ronda

- [ ] **QA y Probador: revisar también lo del 31 de diciembre de día.** Es un cambio grande y solo lo revisó quien lo hizo. Ya está en `main`, así que no sale al comparar las ramas: se ve completo con `git diff 81fbdf2 fa294af`. Lo que más conviene mirar: duelos de magos completos con cada nivel, con trazos de verdad; el último choque a los 90 segundos; los seis animales y las cinco varitas en los dos tipos de duelo; comprar, dejar metas y dobles toques en las cuatro tiendas; y partidas guardadas de la 0.1.0 y de los turnos 2 y 3. Al terminar, borrar esta sección.

## Errores para el programador

Formato: `- [ ] (grave | normal | leve) Título. Cómo repetirlo. Qué pasa. Qué debería pasar. Quién lo reportó.`

Sin errores pendientes.

## Mejoras para el programador

Máximo seis a la vez, de la más importante a la menos importante.
Formato: `- [ ] Título. Por qué ayuda. Cómo se sabe que quedó bien.`

Sin mejoras pendientes.

## Para decidir con Gerson

- [ ] **Proyecto de Supabase para el PvP en línea.** Gerson dijo el 31 de diciembre que lo manda después. Hace falta para los turnos 8 y 9 de `PLAN.md`: la dirección del proyecto y la clave pública (publishable o anon). Nunca la clave secreta, porque este repositorio es público.
