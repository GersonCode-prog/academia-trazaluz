# Pendientes

Aquí se pasan el trabajo los cinco agentes de [EQUIPO.md](EQUIPO.md).

## Ronda de hoy

Fecha: 2 de enero de 2027

**Encargo:** Misiones de hoy

**Qué es:** Tres misiones cortas que cambian cada día y se cumplen jugando normal: una de cualquier modo, una de un modo y una de uno de tus magos. Cada una da monedas. Con las tres hechas se encienden «las tres luces»: dan comodines y el faro del inicio gira con luz dorada el resto del día.

**Por qué:** Hoy, después de jugar una batalla y ganar otra, el inicio dice «Mañana hay más» y ya no queda nada que perseguir en el día. Las misiones dan de 3 a 4 batallas con propósito, empujan a probar otros modos y otros magos, y dan monedas para ahorrar. No regañan: lo cumplido nunca se pierde y una misión que no gusta se puede cambiar.

**Antes de empezar:** corregir el error normal de la lista (la cámara en la orilla de arriba). Es un solo número.

### Cómo funciona

Cada día hay tres misiones, una de cada grupo:

| Grupo | Clave | Texto | Meta | Qué suma |
|---|---|---|---|---|
| A, cualquier modo | `vence` | Vence a 8 rivales | 8 | `yo.cuenta.derrotas` |
| A | `trazos` | Dibuja bien 5 poderes | 5 | Poderes lanzados con figura reconocida y precisión mayor de 0.5 («¡Bien!» o «¡Perfecto!»). Con el dibujo apagado en Ajustes el texto es «Lanza 5 poderes» y cuenta cada uno |
| A | `dano` | Haz 30 mil de daño | 30000 | `yo.cuenta.dano` |
| A | `juega` | Juega 3 batallas | 3 | 1 por batalla terminada |
| B, un modo | `faro` | Enciende el faro 30 segundos | 30 | `yo.cuenta.meta` en «Encender el faro» |
| B | `estrellas` | Lleva 5 estrellas a tu base | 5 | Eventos `entrega` donde `e.m` eres tú. No usar `cuenta.meta`: también suma robos |
| B | `llamas` | Consigue 5 llamas | 5 | `yo.cuenta.meta` en «Último mago en pie» |
| C, un mago tuyo | `conmago` | Juega 2 batallas con (nombre) | 2 | 1 por batalla terminada con ese mago |
| C | `ganacon` | Gana 1 batalla con (nombre) | 1 | 1 si la batalla fue buena: ganar, o quedar entre los 3 primeros en «Último mago en pie» |

Las metas salen de simular 840 batallas: por batalla de equipos se vence a entre 4 y 6 rivales, se hacen unos 30 mil de daño, 19 segundos de faro y 3 estrellas; en la de niebla, 3 llamas. Una persona que empieza hace menos.

- **Cuáles tocan.** Con el número de día `n = Date.UTC(año, mes, día) / 864e5` de la fecha del teléfono (`diaDe`): A es la `n % 4`, B la `n % 3`, C la `n % 2`, y el mago es `mios[Math.floor(n / 2) % mios.length]` en el orden de `ORDEN`. Así nunca se repite la de ayer, salvo que la hayas cambiado a mano. El 2 de enero de 2027 tocan `vence`, `faro` y `conmago`.
- **Premios.** 40 monedas por misión. Al cobrar la tercera se dan además 15 comodines, en el mismo toque. **No dan sobres:** son tres al día y eso lo definió Gerson.
- **Cambiar.** Una vez al día, gratis, se cambia una misión sin terminar por la siguiente de su grupo, desde cero. En C pasa al siguiente mago; con un solo mago, cambia de clave.
- **Cuándo suma.** Al terminar la batalla, ganando o perdiendo. Si sales desde la pausa no suma, igual que las copas. Nunca pasa de la meta.
- **Cambio de día.** Al abrir el inicio o la pantalla de misiones con otra fecha salen tres nuevas. Lo cumplido y no cobrado se paga solo, con los 15 comodines si eran las tres, y avisa: «Cobramos tus misiones de ayer: +80 monedas». Una batalla que cruza la medianoche suma a las misiones con las que empezó.
- **Guardado.** `partida.misiones = { dia, lista: [{ k, mago, va, cobrada }], cambio, luces }`, sin cambiar `version`. `revisar()` la limpia: si falta, si una clave no existe o si el mago no es tuyo, queda vacía y se crean las del día. Quien ya jugaba conserva todo.

### Cómo se ve y se oye

Medidas en unidades `--u`. Se probaron con una maqueta en los diez tamaños de `revisar-pantallas.py` y nada queda encimado.

1. **Inicio.** Cuarta señal en la cuerda, debajo de «Premios»: «Misiones», verde `#2f9a4e`, con un cuarto de círculo claro en la esquina como dibujo de fondo. Mismo tamaño que las otras. Lleva el globo rojo «!» solo si hay una por cobrar. Icono nuevo `i-mision`: un pergamino crema con las orillas enrolladas, cinta coral y una estrella de latón, hecho con `iconos3d.py` (`pip install bpy` funciona aquí y cada icono tarda unos 4 segundos).
2. **Pantalla «Misiones de hoy».** Fondo `#23804a`, con `tope`, `bolsa` y la misma estructura de Sobres: tres tarjetas a la izquierda (deja 226 a la derecha) y un panel crema de 198.
   - **Tarjeta:** dibujo de 78 arriba (58 en `.angosto`), texto en letra de título de 14.5 en dos o tres líneas, barra de 17 con «3/5», «40» con la moneda, y el botón. Dibujos: copa en `vence` y `juega`, ficha en `trazos` y `dano`, el del modo en B y la cara del mago en C. El daño se escribe «24/30 mil», en una sola línea.
   - **Botón:** «Ir» turquesa si falta: pone el modo o el mago que pide y vuelve al inicio, listo para tocar Jugar. «Cobrar» amarillo si está cumplida, con borde amarillo de 4 en la tarjeta. Cobrada dice «¡Hecha!» y la tarjeta baja a 62% de opacidad.
   - **Cambiar:** botón de 44 con dos flechas en círculo, en la esquina de arriba a la derecha de las tarjetas sin terminar. Pide confirmar: «¿Cambiar esta misión? Puedes cambiar una al día.» Después de usarlo desaparece de las tres.
   - **Panel crema:** título «Las tres luces», el faro, tres focos redondos de 24 que pasan de beige a `#ffd23a` con resplandor por cada misión cobrada, «15 comodines» y abajo «Nuevas en 5 h 12 min».
   - **Al cobrar:** suena `compra`, la tarjeta da un salto corto, el foco se enciende y las monedas de arriba suben contando durante medio segundo. Con la tercera: suena `mago`, y 0.9 segundos después se vuelve al inicio con el mago festejando, el faro ya dorado y el aviso «¡Las tres luces! +15 comodines».
3. **Faro dorado.** Con las tres cobradas, `inicio3d.js` enciende un segundo haz opuesto al de siempre (misma forma, girado media vuelta, colores `#ffe45c` y `#ff9d2e`) y salen chispas doradas junto a la linterna. Dura hasta el cambio de día. El haz blanco de siempre se queda igual.
4. **En la batalla.** Al cumplirse una misión sale un aviso en la lista de la derecha (`.avisos-k`), con fondo amarillo y letra tinta: «¡Misión lista! Vence a 8 rivales». Una vez por misión. Sonido nuevo `mision`: cuatro notas que suben (79, 83, 86, 91), cada una a 0.06 segundos, nivelado como los otros.
5. **En el resultado.** Abajo a la izquierda, sobre el piso, una tira con las misiones que avanzaron en esa batalla, **dos como máximo** (tres no caben): primero las cumplidas y luego la que va más adelante. Cajas de 118 por 40 con el dibujo y la barra, que crece de lo que llevaba a lo nuevo en 0.8 segundos. La cumplida se vuelve amarilla y dice «¡Lista!». Tocar la tira sale del resultado y abre las misiones. Si ninguna avanzó, no aparece.

Con «Menos movimiento» no hay saltos ni conteo: los números y las barras aparecen ya puestos.

### Dónde va

- `src/nucleo/misiones.js` (nuevo): las reglas puras, sin nada de pantalla: renovar, avanzar, cobrar y cambiar. Reciben la fecha para poder probarse.
- `src/nucleo/progreso.js`: `partidaNueva` y `revisar`.
- `src/interfaz/misiones.js` (nuevo) para la pantalla; `menus.js` para la señal y `PANTALLAS`; `juego.js` para contar, avisar y la tira; estilos en `menus.css` y `batalla.css`.
- `src/vista/inicio3d.js` (haz dorado) y `src/sonido/sonido.js` (`mision`).
- `herramientas/modelos/iconos3d.py` y `public/imagenes/i-mision.webp`.
- `herramientas/revisar-pantallas.py`: abrir también Misiones, con el caso normal y el peor, y la tira en el resultado.
- `pruebas/misiones.test.js` (nuevo), y una línea en `README.md` y `ESTADO.md`.

Cuidado: `#aviso` se crea después del primer `inicio()` en `main.js`. El aviso de las misiones de ayer tiene que esperar a que exista, o el juego no abre.

### Está listo cuando

- [x] Una partida nueva muestra la señal «Misiones» y tres misiones, una de cada grupo.
- [x] Una partida guardada de antes abre con todos sus magos, copas, monedas y sobres, y con misiones.
- [x] Al terminar una batalla suben las que tocan, también si se pierde; al salir desde la pausa no sube ninguna.
- [x] Cobrar suma 40 monedas exactas y no se puede cobrar dos veces, ni tocando rápido ni recargando la página.
- [x] La tercera da 15 comodines una sola vez y el faro queda dorado, también después de recargar.
- [x] «Cambiar» funciona una vez al día y «Ir» deja puesto el modo o el mago.
- [x] Al cambiar la fecha salen tres nuevas, distintas a las de ayer, y se paga lo que quedó sin cobrar.
- [x] Los sobres siguen siendo tres al día.
- [x] El aviso en la batalla sale una vez por misión y no tapa nada.
- [x] `npm test`, `npm run build` y `revisar-pantallas.py` pasan, y todo junto sigue debajo de 8 MB.

**Si el tiempo no alcanza,** se deja para después en este orden: el faro dorado y luego el botón «Cambiar» (se quitan también sus textos). El resto va completo.

**No incluye:** racha de días, misiones de la semana, sobres como premio ni avisos fuera del juego. No cambia ningún número de combate.

1. Analizador: listo. Revisé una partida nueva y una avanzada a 725x331 y los tres modos; encargo Misiones de hoy y dejé un error normal y dos leves.
2. Programador: listo. Hice el encargo completo, con el faro dorado y el botón «Cambiar», y corregí los tres errores de la lista. Además, en el resultado quité la niebla que tapaba al mago, un rayo ajeno que se quedaba congelado y el choque de un nombre muy ancho con su daño. 83 pruebas automáticas pasan (23 nuevas) y `revisar-pantallas.py` sale bien en los diez tamaños; ahora también abre Misiones, el aviso de la batalla y la tira del resultado. No toqué números de combate. Conviene revisar: jugar de corrido un día entero de misiones sin trucos (las probé terminando las batallas más rápido); que el aviso «¡Misión lista!» no estorbe en una pelea con muchos avisos; el volumen del sonido `mision` en un teléfono; y el resultado parado junto a bloques, plantas o el faro del centro, que ahora se hunden para dejar ver al mago.
3. QA: listo. Revisé el commit d53120f y dejé 5 errores: 0 graves, 2 normales y 3 leves. Ninguno es de las misiones en sí: contar (también los dibujos bien hechos), cobrar (con toques repetidos y al recargar), cambiar, «Ir», la tercera luz, el cambio de día, la medianoche en plena batalla, salir desde la pausa, una partida de la versión publicada y abrir sin internet funcionan bien. Los errores están en el resultado de «Último mago en pie» y en la cámara con Tadeo. Una batalla completa de cada modo, con un bot llevando a tu mago, avanzó lo que debía y sin errores en la consola; no queda memoria sin soltar y el sonido `mision` tiene la misma fuerza que los otros. `npm test` (88 pruebas, 5 nuevas de misiones), `npm run build` y `revisar-pantallas.py` en los diez tamaños pasan. La descarga real es de 7.4 MB. No hizo falta `npm run balance`: no cambió ningún número de combate.
4. Probador: pendiente
5. Programador final: pendiente

Cada agente cambia su línea por "listo" y un resumen. QA y el Probador agregan "sin errores" o cuántos dejaron en la lista. El Programador final agrega si se publicó y el commit.

## Errores

Formato: `- [ ] (grave, normal o leve) Qué pasa. Cómo repetirlo. Qué debería pasar. Quién lo encontró y cuándo.`

- [x] (normal) Al caminar por la orilla de arriba del mapa, tu nombre y tu barra de vida quedan escondidos detrás del marcador, en los tres modos. Cómo repetirlo: a 725x331, en cualquier batalla, camina hasta la baranda de arriba, al centro. Debería verse siempre tu barra completa. Causa: en `src/vista/batalla.js` la cámara no sube de la casilla 4.2 (`z = tope(z, 4.2, H - 3.6)`). Con 2.6 la barra queda libre en «Encender el faro» y en «Último mago en pie» a 725x331; falta verlo en «Robo de estrellas» y en los demás tamaños. Analizador, 2 de enero de 2027.
- [x] (leve) En el resultado, los bloques o las cajas pueden tapar a tu mago. Cómo repetirlo: termina «Último mago en pie» parado justo detrás de un bloque. El mago debería verse completo, por ejemplo escondiendo lo que queda entre él y la cámara. Analizador, 2 de enero de 2027.
- [x] (leve) En «¿Qué jugamos?» el botón de volver casi no se nota: es del mismo color que el fondo y solo se ve la flecha. Debería distinguirse como en las otras pantallas. Analizador, 2 de enero de 2027.
- [x] (leve) En el resultado, si tu nombre es muy ancho (por ejemplo `WWWWWWMMMMMM`) y quedas destacado, la palabra «Destacado» choca con la cifra de daño. Cómo repetirlo: con ese nombre, termina una batalla como destacado a 725x331. Debería cortarse el nombre o bajar la palabra. Programador, 2 de enero de 2027.
- [ ] (normal) En el resultado de «Último mago en pie», la llama que sueltas al caer queda justo delante de tu mago y le tapa las piernas y medio cuerpo. Salió en todas las batallas que revisé en que no quedé en primer lugar; el farol también lo tapa si caes detrás de uno. Cómo repetirlo: juega «Último mago en pie», deja que te venzan y mira el resultado, en cualquier tamaño. El mago debería verse completo, como ya pasa con los bloques. Causa: `alCaer` en `src/nucleo/modos.js` pone la primera llama en `z + 0.6`, y `despeja` en `src/vista/batalla.js` esconde bloques, plantas, niebla y faro, pero no las llamas (`mLlama` y su brillo, que se dibujan en cada cuadro en `dibujaModo`) ni los faroles (`f0` y `f1`). Ya estaba en la versión publicada. QA, 2 de enero de 2027.
- [ ] (normal) Al ganar «Último mago en pie» en el iPhone con Chrome (725x331), el título «¡Último en pie!» se mete debajo del panel morado y se corta el signo final. Cómo repetirlo: a 725x331, queda en primer lugar y mira el resultado. Debería verse completo. Medido: el título llega a 367 px y el panel empieza en 352; en 852x340, 667x325 y 800x312 sí cabe. Está en `.veredicto` de `src/estilos/batalla.css`. `revisar-pantallas.py` no lo ve porque en ese modo nunca queda en primer lugar: conviene que también lo revise. Ya estaba en la versión publicada. QA, 2 de enero de 2027.
- [ ] (leve) En el resultado de «Último mago en pie», la palabra «Destacado» baja a un segundo renglón que no cabe y sale cortada por abajo. Cómo repetirlo: a 852x340 con los márgenes de la muesca (iPhone con Safari) pasa hasta con un nombre corto como «Nova»; a 725x331, solo con uno muy ancho como `WWWWWWMMMMMM`. Hay que quedar destacado. Debería leerse completa: en la tabla de ocho las filas son más bajas (`.tabla.ocho` en `src/estilos/batalla.css`), así que ahí conviene dejar todo en un renglón y recortar el nombre. QA, 2 de enero de 2027.
- [ ] (leve) Con Tadeo, que es el más alto, su nombre sigue escondido detrás del marcador al caminar por la orilla de arriba en pantallas muy bajas. Cómo repetirlo: a 852x340 o a 800x312, en «Encender el faro», camina con Tadeo hasta la baranda de arriba, al centro (la cámara es la misma en los otros modos). A 800x312 también se tapa el borde de la barra de vida, aunque el número se lee. Con Coralia, y a 725x331 con los dos, se ve bien. Debería verse siempre el nombre y la barra. Es lo que faltó del primer error de esta lista: el límite 2.6 de `mueveCamara` en `src/vista/batalla.js` no alcanza para él. QA, 2 de enero de 2027.
- [ ] (leve) Si te vencen en «Último mago en pie» y tocas Pausa antes de que pase un segundo, el juego deja salir con «No ganas ni pierdes copas», pero la batalla ya terminó y se cobra igual: cambian las copas y las monedas, y avanzan las misiones. Si además alcanzas a salir en ese mismo segundo, en el inicio queda corriendo para siempre la función del resultado (`cadaCuadro` se queda con 1). Debería no abrirse la pausa después de caer. Causa: `pausar` en `src/interfaz/juego.js` revisa `this.acabo` pero no `this.saliendo`, y `termina` no revisa `this.fuera` al empezar. Ya estaba en la versión publicada. QA, 2 de enero de 2027.

## Por confirmar en un teléfono de verdad

- Velocidad en 3D en celulares de gama media.
- Que los dos pulgares lleguen cómodos a los controles.
- Volumen de la música contra los efectos.

## Para decidir con Gerson

- ¿Quieres que completar las tres misiones del día dé un cuarto sobre en lugar de los 15 comodines? Por ahora no da sobres, porque definiste tres al día. (2 de enero de 2027)
