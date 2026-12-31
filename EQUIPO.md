# Cómo trabaja el equipo

Cuatro agentes trabajan cada madrugada en **tres rondas**. En cada ronda se programa un turno de `PLAN.md`, se revisa, se juega y se publica. Al final de la noche, Mejoras propone y resume. Ninguno recuerda lo anterior: todo lo que se pasan queda escrito en [PENDIENTES.md](PENDIENTES.md).

| Horas (Guatemala) | Agente | Qué hace | Qué no hace |
|---|---|---|---|
| 0:10, 2:10 y 4:10 | **Programador** | Corrige lo que le reportaron y avanza un turno de `PLAN.md` | No publica |
| 1:05, 3:05 y 5:05 | **QA** | Revisa el código, agrega pruebas automáticas y aprueba o rechaza | No corrige el juego |
| 1:40, 3:40 y 5:40 | **Probador** | Juega en las medidas de celular de `PLAN.md`. Si todo está bien, publica | No corrige el juego |
| 6:20 | **Mejoras** | Busca qué haría mejor el juego y se lo pasa al programador | No programa |

## Ramas

- `desarrollo`: aquí trabaja el equipo.
- `main`: lo que ve la gente. Solo el Probador pasa cambios aquí, cuando QA y él aprueban.

## En qué se enfoca el equipo

Personajes con distintas ropas, monedas, hechizos, varitas y PvP, con el estilo 2D que ya tiene el juego. Al revisar, probar o proponer, preguntarse siempre: ¿se ve genial?, ¿es un diseño que no se ha visto en otro juego?, ¿dan ganas de conseguir lo siguiente?, ¿gana quien dibuja mejor?

## Para que las rondas no se encimen

- Cada agente revisa primero "Ronda actual" en `PENDIENTES.md`. Si el anterior no ha terminado, espera un poco y vuelve a mirar.
- Una ronda está **cerrada** cuando el Probador escribió "aprobado" o "rechazado".
- Si la ronda sigue abierta y el último commit de `desarrollo` tiene más de 100 minutos, se da por abandonada y el programador empieza otra.
- QA anota el commit exacto que revisó. El Probador solo publica si después de ese commit no cambió nada del juego.
- Antes de cada push: `git fetch` y rebase. Nunca push forzado.

## Orden de trabajo del programador

1. Errores **graves** y **normales** de `PENDIENTES.md`.
2. **Una** mejora de la lista: la primera.
3. El primer turno sin marcar de `PLAN.md`. Uno solo por ronda. Si los errores ocuparon la ronda, el turno queda para la siguiente.

## Qué significa cada nivel

- **Grave:** el juego no abre, se traba, pierde el progreso o no se puede terminar. No se publica.
- **Normal:** algo se ve mal, confunde o no hace lo que dice. No se publica si apareció en esta ronda.
- **Leve:** detalle que casi nadie nota. Se publica y queda anotado.

## Reglas para todos

- Leer antes `PLAN.md`, `ESTADO.md` y `PENDIENTES.md`.
- Todo original: nada de marcas, personajes conocidos ni parecidos reconocibles.
- Cada reporte dice cómo repetir el problema, qué pasa y qué debería pasar.
- No repetir un reporte o una mejora que ya está en la lista.
- Ideas grandes (piso nuevo, otra mecánica, cuentas, pagos) van a "Para decidir con Gerson", no a la cola.
- Si no hay nada que hacer, terminar sin cambios.
