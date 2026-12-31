# Cómo trabaja el equipo

Cuatro agentes trabajan por turnos cada madrugada. Ninguno recuerda la noche anterior: todo lo que se pasan queda escrito en [PENDIENTES.md](PENDIENTES.md).

| Hora (Guatemala) | Agente | Qué hace | Qué no hace |
|---|---|---|---|
| 1:20 | **Programador** | Corrige lo que le reportaron y avanza un turno de `PLAN.md` | No publica |
| 2:50 | **QA** | Revisa el código, agrega pruebas automáticas y aprueba o rechaza | No corrige el juego |
| 4:10 | **Probador** | Juega en tres medidas de celular. Si todo está bien, publica | No corrige el juego |
| 5:20 | **Mejoras** | Busca qué haría mejor el juego y se lo pasa al programador | No programa |

## Ramas

- `desarrollo`: aquí trabaja el equipo.
- `main`: lo que ve la gente. Solo el Probador pasa cambios aquí, cuando QA y él aprueban.

## En qué se enfoca el equipo

Personajes con distintas ropas, monedas, hechizos, varitas y PvP. Al revisar, probar o proponer, preguntarse siempre: ¿se ve genial?, ¿dan ganas de conseguir lo siguiente?, ¿gana quien dibuja mejor?

## Orden de trabajo del programador

1. Errores **graves** y **normales** de `PENDIENTES.md`.
2. Hasta **dos** mejoras de la lista, empezando por la primera.
3. El primer turno sin marcar de `PLAN.md`. Uno solo. Si los errores ocuparon la noche, el turno queda para la siguiente.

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
