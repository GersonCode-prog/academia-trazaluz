# Academia Trazaluz

Juego original de magia para celular. Dibujas trazos de luz con el dedo: mientras más preciso el trazo, más fuerte el hechizo.

La Academia Trazaluz es una escuela dentro de un faro, sobre un mar de nubes. Los tragaluces suben por la noche y se comen todo lo que brilla. Hay que recuperar el faro piso por piso.

## Jugar en tu computadora

Necesitas [Node.js](https://nodejs.org) 22.12 o superior.

```bash
npm install
npm run dev
```

Abre la dirección que aparece en la terminal. Para probarlo en tu celular, conéctalo a la misma red wifi y usa la dirección que dice "Network".

| Comando | Qué hace |
|---|---|
| `npm run dev` | Abre el juego y se actualiza al guardar cambios |
| `npm test` | Prueba los trazos, el combate, la calificación, los hechiceros, la ropa y las monedas |
| `npm run build` | Crea la versión final en `dist/` |
| `npm run preview` | Abre la versión final |

## Publicar en GitHub Pages

1. En el repositorio: **Settings > Pages > Source: GitHub Actions**.
2. En **Actions**, corre "Publicar en GitHub Pages". Después se publica solo con cada cambio en `main`.

Desde el celular, "Agregar a pantalla de inicio" lo instala como app y funciona sin conexión.

## Cómo se juega

| Hechizo | Trazo | Para qué sirve |
|---|---|---|
| Chispa | Triángulo | Ataca |
| Halo | Círculo | Te cubre. Si lo haces justo antes del golpe, además devuelve daño |
| Eco | Onda, como una W | Corta los zumbidos y deja mareado al enemigo |

- Mientras dibujas, el tiempo va más lento.
- Los trazos precisos cargan a tu compañero. Cuando brille, tócalo.
- También puedes tocar las fichas de abajo en vez de dibujar, pero salen con menos fuerza.
- Cada duelo terminado da monedas: tantas como tu nota, algo menos si pierdes y un premio la primera vez que ganas un piso. No se venden con dinero real.
- En el mapa, "Ropa" o el contador de monedas abren la tienda: ocho conjuntos que se prueban gratis, se compran por piezas y se mezclan. Solo cambian cómo te ves.
- En computadora: mouse para dibujar, `1` `2` `3` para las fichas, `Espacio` para el compañero y `Esc` para la pausa.

## Dónde está cada cosa

```
src/
  nucleo/      reglas sin dibujos: trazos, combate, calificación, monedas, guardado, sonido
  datos/       hechizos, hechiceros, ropa, compañeros, pisos, enemigos y música
  escenas/     pantallas del juego (Phaser): Faro, Salon, Duelo
  interfaz/    menús y textos (HTML)
  estilos/     CSS de los menús
  arte/        dibujos en SVG; vestuario.js arma a los hechiceros con la ropa de ropa.js
herramientas/  programas que generan los escenarios, la polilla y los íconos
pruebas/       pruebas automáticas
```

- **Cambiar el equilibrio:** vida, daño y tiempos están en `src/datos/pisos.js` y en `REGLAS`, dentro de `src/nucleo/combate.js`.
- **Cambiar precios y premios:** lo que cuesta la ropa está en `src/datos/ropa.js` y lo que da un duelo, en `PAGO`, dentro de `src/nucleo/monedas.js`.
- **Poner tu música:** copia el archivo en `public/musica/` y escribe la ruta en `src/datos/musica.js`.
- **Agregar ropa:** dibuja las tres piezas en `src/arte/ropa.js` y ponles nombre y precio en `src/datos/ropa.js`, con la misma clave.
- **Agregar un piso:** los pasos están al inicio de `src/datos/pisos.js`.

El plan de lo que sigue está en [PLAN.md](PLAN.md) y lo ya hecho en [ESTADO.md](ESTADO.md). El equipo se organiza como dice [EQUIPO.md](EQUIPO.md).

## Créditos

- Historia, personajes, arte y música: originales de este proyecto.
- Motor: [Phaser 4](https://phaser.io) (licencia MIT).
- Letras: [Dela Gothic One](https://fonts.google.com/specimen/Dela+Gothic+One) y [Zen Maru Gothic](https://fonts.google.com/specimen/Zen+Maru+Gothic) (licencia SIL Open Font).
