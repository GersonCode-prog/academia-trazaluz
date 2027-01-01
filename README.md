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
| `npm test` | Prueba los trazos, los dos tipos de duelo, los bots, la calificación, los dibujos, el mercado, las monedas y las partidas guardadas |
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
| Eco | Onda, como una W | Corta lo que el otro prepara y lo deja mareado |
| Prisma | Cuadrado | Rompe el Halo de otro mago. Solo se usa en los duelos de magos |
| Lazo | Infinito, como un ocho acostado | Te devuelve vida: mientras más limpio, más cura. Después descansa 15 segundos. Se aprende en el salón y solo se usa en los duelos de magos |

- Mientras dibujas, el tiempo va más lento.
- Los trazos precisos cargan a tu compañero. Cuando brille, tócalo.
- También puedes tocar las fichas de abajo en vez de dibujar, pero salen con menos fuerza y la ficha descansa cinco segundos.
- En computadora: mouse para dibujar, `1` `2` `3` `4` para las fichas, `Espacio` para el compañero y `Esc` para la pausa.

### Duelo de magos

En el mapa, "Duelo de magos" abre la azotea. Hay tres rivales (fácil, normal y difícil) y uno sorpresa, manejados por el juego: dibujan, se cubren y llaman a su animal con las mismas reglas que tú.

- Llevas cuatro de los cinco hechizos. Con el botón "Hechizos", antes de entrar, eliges cuál se queda y ves cuáles trae tu rival. Chispa va siempre.
- Mira la varita del rival: lo que dibuja se ve antes de que salga.
- **Choque de luz:** si dos Chispas se encuentran en el aire, los dos empujan la misma luz. Traza la figura que aparece, limpio y seguido: la luz se va contra quien dibuja peor.
- El duelo dura 90 segundos. Si nadie ha caído, hay un último choque y quien lo gane, gana.

### Retar a un amigo

En "Duelo de magos", "Retar a un amigo" abre una sala. Quien la abre le pasa el código de cinco letras o el enlace a quien va a entrar.

- **Por ahora solo conecta dos ventanas del mismo navegador.** Para jugar entre dos teléfonos faltan los datos de Supabase en `src/datos/conexion.js`.
- Son las mismas reglas, sin pausa ni cámara lenta. Ves cuándo el otro está dibujando, pero no qué.
- Toca tu cara en el tablero para mandar un gesto.
- Si alguien cambia de aplicación, el duelo espera 15 segundos. Si no vuelve, pierde.
- No da monedas ni cambia la racha.

### Monedas y mercado

Las monedas se ganan jugando y no se venden con dinero real. Contra la polilla son tantas como tu nota; contra otro mago, 40, 70 o 110 según el rival, y un poco más por cada victoria seguida. Perder también da algunas.

El contador de monedas del mapa abre el mercado, con cuatro tiendas. Todo se prueba antes de comprar, y lo que no alcanza se puede dejar como meta.

| Tienda | Qué vende | Qué cambia |
|---|---|---|
| Ropa | 12 conjuntos por piezas, que se mezclan | Solo cómo te ves |
| Accesorios | 10, uno por lugar: cabeza, hombros y espalda | Cómo te ves, y algunos dan unas monedas más o un efecto |
| Animales | 3 libres y 3 a la venta | El poder que te ayuda en los duelos. Todos tienen una fuerza parecida |
| Varitas | La de latón y 4 a la venta | Cada una tiene una ventaja y un costo parecido |

## Dónde está cada cosa

```
src/
  nucleo/      reglas sin dibujos: trazos, combate, pvp, bot, calificación, monedas, guardado, sonido,
               y red y enlinea (duelos entre dos personas)
  datos/       hechizos, hechiceros, rivales, ropa, accesorios, varitas, compañeros, catálogo, pisos y música
  escenas/     pantallas del juego (Phaser): Faro, Salon, Duelo (la polilla) y Arena (otros magos)
  interfaz/    menús y textos (HTML); sala.js es la de retar a un amigo
  estilos/     CSS de los menús
  arte/        dibujos en SVG; vestuario.js arma a los hechiceros con ropa.js, accesorios.js y varitas/
herramientas/  programas que generan los escenarios, la polilla y los íconos
pruebas/       pruebas automáticas
```

- **Cambiar el equilibrio:** contra la polilla, en `src/datos/pisos.js` y en `REGLAS`, dentro de `src/nucleo/combate.js`. Entre magos, en `PVP`, dentro de `src/nucleo/pvp.js`. Qué tan buenos son los bots, en `NIVELES`, dentro de `src/nucleo/bot.js`.
- **Cambiar precios y premios:** cada cosa trae su precio en su archivo de `src/datos/`. Lo que da un duelo está en `PAGO`, dentro de `src/nucleo/monedas.js`, y lo que paga cada rival, en `NIVELES`.
- **Poner tu música:** copia el archivo en `public/musica/` y escribe la ruta en `src/datos/musica.js`.
- **Agregar ropa:** dibuja las tres piezas en `src/arte/ropa.js` y ponles nombre y precio en `src/datos/ropa.js`, con la misma clave.
- **Agregar un accesorio, una varita o un animal:** el dibujo va en `src/arte/` (`accesorios.js`, `varitas/` o un SVG con su nombre) y sus datos en `src/datos/`. En su tienda se ve sin tocar nada más.
- **Agregar un piso:** los pasos están al inicio de `src/datos/pisos.js`.

El plan de lo que sigue está en [PLAN.md](PLAN.md) y lo ya hecho en [ESTADO.md](ESTADO.md). El equipo se organiza como dice [EQUIPO.md](EQUIPO.md).

## Créditos

- Historia, personajes, arte y música: originales de este proyecto.
- Motor: [Phaser 4](https://phaser.io) (licencia MIT).
- Letras: [Dela Gothic One](https://fonts.google.com/specimen/Dela+Gothic+One) y [Zen Maru Gothic](https://fonts.google.com/specimen/Zen+Maru+Gothic) (licencia SIL Open Font).
