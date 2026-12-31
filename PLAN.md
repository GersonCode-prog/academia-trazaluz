# Plan de Academia Trazaluz

Lista de trabajo por turnos. Cada turno se hace completo antes de pasar al siguiente. Lo terminado se anota en [ESTADO.md](ESTADO.md). Quién hace qué está en [EQUIPO.md](EQUIPO.md).

## Reglas para cada turno

1. Atender primero los errores de `PENDIENTES.md`. Después, leer `ESTADO.md` y tomar **el primer turno sin marcar** de esta lista. Uno solo.
2. Tocar únicamente lo que ese turno necesita.
3. Todo debe ser original: nombres, personajes, dibujos, música y textos. Nada de marcas ni personajes conocidos.
4. Respetar el estilo: SVG en `src/arte`, colores de `src/config.js`, textos en español neutro (tú), sin emojis.
5. Todo debe verse bien en 375 x 553, 390 x 844 y 412 x 915.
6. `npm test` y `npm run build` deben pasar. Si algo falla y no se puede arreglar, **no se sube nada** del juego: solo se anota el problema en `PENDIENTES.md`.
7. Phaser está fijado en la 4.3.0. No usar funciones de Phaser 3 (`setTintFill`, `preFX`, `setMask`): ver `node_modules/phaser/skills/`.
8. Al terminar: marcar el turno aquí, escribir el resumen en `ESTADO.md` y subir a `desarrollo`. A `main` solo pasa lo que aprueban QA y el Probador.
9. Si no quedan turnos sin marcar, no hacer cambios.

## Turnos

- [ ] **1. Hechizos: Lazo.** Cuarto hechizo, con forma de infinito (∞): cura según la precisión y gasta 30 de luz. Se aprende al ganar la biblioteca, con una lección corta en el salón. Agregar la figura a `trazos.js` sin que se confunda con las otras, con sus pruebas. Acomodar cuatro fichas en el tablero.
- [ ] **2. Combate: Sala de campanas.** Reglas del segundo enemigo, el Apagavelas: un guardián de cera con cabeza de campana que apaga lo que toca. Ataque nuevo: "Campanazo", que se responde con Eco en los últimos 0.8 segundos. Datos en `pisos.js`, pruebas y equilibrio. Todavía sin abrir el piso.
- [ ] **3. Arte: Sala de campanas.** Dibujar al Apagavelas por partes (cuerpo, campana, brazos y tres pares de ojos) y el fondo de la sala con campanas y cuerdas, sobre el mismo suelo. Ventanas encendidas del piso para el faro.
- [ ] **4. Interfaz: abrir la Sala de campanas.** Hacer que `Duelo.js` sirva para cualquier enemigo y fondo, abrir el piso en el mapa y encender sus ventanas al ganar.
- [ ] **5. Historia.** Diálogos antes y después de cada piso, con una pista de por qué los tragaluces suben: abajo de las nubes, su nido se quedó sin luz. Que cada compañero tenga sus propias líneas.
- [ ] **6. Sonido.** Sonidos propios del Apagavelas y un tema para la Sala de campanas. Revisar volúmenes entre música y efectos.
- [ ] **7. Pruebas.** Jugar los pisos completos en las tres medidas de celular, corregir errores y ajustar la dificultad para que alguien nuevo gane en ritmo normal en uno a tres intentos.
- [ ] **8. Publicación.** Revisar todo, actualizar README y versión, y confirmar que la web quedó publicada.

## Después (decidir con Gerson)

- La gran lámpara: jefe final con tres fases y el cierre de la historia.
- Retos diarios y ranking con Supabase.
- App para Android con Capacitor, y después iOS.
