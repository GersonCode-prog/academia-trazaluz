# Estado

## Categorías, pase del mes y competitivo (2 de enero de 2027, tarde)

Lo pidió Gerson y aprobó los bocetos.

- **Categorías:** Normal (Bruno y Tadeo), Raro (Nima y Coralia), Épico (Fanal) y Legendario (Lúa). Se ven en la carta: marco, fondo y cinta. Solo cambian qué tan difícil es conseguir al mago; nadie pega más fuerte por su categoría. Si un sobre trae un mago, la pantalla de sobres dice qué tan seguido es de cada categoría entre los que te faltan. En el camino de premios se elige hasta raro con 30 y 120 copas, hasta épico con 300 y 500, y cualquiera con 700; si ya tienes a todos los de abajo, se abre la que sigue. Quien ya tenía a Fanal o a Lúa los conserva.
- **Pase:** uno por mes, gratis, con 30 niveles de 35 puntos. Las misiones del día dan 10 puntos (y sus 40 monedas de siempre) y las de la semana 50. Con todas las de la semana bastan unos quince días de misiones para terminarlo. El último premio es una ropa exclusiva; si te falta ese mago, también te lo llevas. Ya hay ropa para seis meses: de enero a junio. Las misiones dejaron su pantalla y ahora viven aquí: un toque cobra o cuenta de qué va, con «Cambiar» e «Ir a jugar».
- **Competitivo:** se abre con 60 copas en total. Ganar da una luz, desde la tercera victoria seguida dos, y perder quita una. Son seis ligas: Chispa, Vela, Farol, Faro, Estrella y Aurora, las primeras cinco con tres pasos de tres luces. Perder no te saca de la liga a la que ya llegaste ese mes. Todos pelean como si fueran de nivel 10 y no cambian las copas. Cada día toca uno de los dos modos de equipos. Salir a media batalla cuenta como derrota.
- **Cambio de mes:** lo que quedó sin cobrar se entrega solo, se paga la liga más alta del mes y se empieza una liga más abajo. El inicio lo cuenta una vez.
- **Partidas de antes:** abren igual y reciben su pase, sus misiones de la semana y su liga. Si el reloj del teléfono se atrasa, no se reinicia nada.

Simulando tres meses de 150 batallas para cada tipo de jugador: quien nunca ha jugado llega a Faro, quien ya le agarró la onda se mueve dentro de Faro y quien juega muy bien llega a Estrella o Aurora. Todos ganan cerca de la mitad. `npm run reto liga` lo vuelve a medir.

**Cómo se probó:** 124 pruebas automáticas; `revisar-pantallas.py` en los diez tamaños, que ahora también abre el pase, el competitivo, el anuncio de que subiste, el cierre del mes y la ropa ganada; los menús completos con toques desde una partida nueva; y batallas del competitivo en el navegador.


## Mapas que rotan, poder al instante y rivales a tu medida (2 de enero de 2027)

Lo pidió Gerson después de probar el juego en su teléfono.

- **Mapas:** doce, cuatro por modo. Los seis nuevos son Cumbre nevada, Caldera de brasas, Arrecife de luz, Ruinas del oasis, Lago helado y Jardín hundido. Cambian cada dos horas, igual para todos, y en cada vuelta salen todos una vez. El inicio dice cuánto falta y «¿Qué jugamos?» enseña la foto del que toca y el nombre del que sigue. Ya no se ganan en el camino de premios; quien los tenía recibe una vez los premios que quedaron en su lugar.
- **Poder:** cuando se llena se lanza con un toque, o arrastrando para apuntar. Ya no se dibuja nada ni se frena la batalla. El botón de pausa se queda solo para salir o ver los ajustes.
- **Rivales:** dependen de las copas y del nivel del mago que llevas. Los primeros casi no aciertan, pegan menos y aguantan menos. Perder varias seguidas los afloja un poco. La presentación de la batalla dice de qué grado son.
- **Fondos:** mar, nieve, lava, arrecife, dunas, bosque y nubes, con islas, barcos, montañas, aves o peces que se mueven. El inicio muestra el mismo lugar que el mapa de la hora. Cuesta lo mismo que antes: los mismos triángulos y el mismo tiempo por cuadro. Y los modelos se guardan de otra forma, sin perder nada, así que con todo lo nuevo la descarga completa bajó de 7.1 a 6.4 MB.
- **Corregido:** el lado izquierdo, que es el del jugador, ganaba solo 4 de cada 10 batallas parejas en algunos mapas; ahora los dos lados son iguales. Al bajar la nitidez en un celular lento ya no parpadea en negro.

Cuánto gana alguien que nunca ha jugado, medido con `npm run reto`: todas las primeras, 8 de 10 con 140 copas, 7 de 10 con 220 y la mitad con 350. En «Último mago en pie», donde ganar es quedar entre los tres primeros de ocho, empieza en 7 de 10.

## Publicado: misiones de hoy y 22 correcciones (2 de enero de 2027, madrugada)

- Se publicaron las misiones de hoy (abajo está cómo funcionan).
- En el resultado ya nada tapa a tu mago: se esconden bloques, plantas, llamas, faroles y bases. Sale entero aunque estuvieras en un arbusto, y al perder se le ve la cara. El título cabe siempre y «Destacado» no se corta.
- En la batalla: el marcador no tapa el nombre de ningún mago, «Regresas en» se lee, y al salir con una misión cumplida el juego avisa que no cuenta. En «Último mago en pie», quien sigue peleando dice «En pie».
- En los menús: la escalera de un mago que no tienes se ve completa, Amuletos dice desde qué nivel, y «¡Nivel 2!» sale sobre el mago.
- Las cuentas de la cámara están en `src/vista/camara.js` y se prueban en `pruebas/vista.test.js`.
- `herramientas/revisar-pantallas.py` ahora también gana «Último mago en pie», abre un mago que no tienes y avisa si algo no cabe.

## Misiones de hoy (2 de enero de 2027)

- Tres misiones que cambian cada día, con pantalla propia, señal en el inicio, aviso en la batalla y una tira en el resultado. Dan monedas; las tres juntas dan 15 comodines y el faro del inicio gira con luz dorada.
- Lo cumplido nunca se pierde: si no se cobró, se paga solo al día siguiente. Una misión al día se puede cambiar gratis.
- Las reglas están en `src/nucleo/misiones.js` y los números en `src/datos/misiones.js`. Se guardan en `partida.misiones`; una partida de antes abre igual y recibe las suyas.
- Para probar otro día basta cambiar la fecha del teléfono, o `misiones.dia` en la partida guardada.
- Corregido: la cámara ya deja ver tu barra de vida en la orilla de arriba, el mago sale completo en el resultado y el botón de volver se nota en «¿Qué jugamos?».

## Sonido y pantallas en iPhone (1 de enero de 2027, noche)

Gerson lo probó en su iPhone: no se oía nada y los sobres tapaban el nombre del mago.

- El sonido ya se oye con el iPhone en silencio y al volver de otra app. Todo está nivelado para el parlante de un celular, que no reproduce los graves.
- Canciones nuevas: «Mañana en el faro» en el inicio y «A toda vela» en la batalla. La batalla arranca al ritmo del 3, 2, 1 y se acelera al final.
- Chrome en iPhone ya aparta la página de la muesca y el juego la apartaba otra vez. `src/interfaz/marco.js` lo detecta.
- En pantallas angostas `#marco` lleva la clase `angosto`, que esconde o achica lo que es un extra.
- `herramientas/revisar-pantallas.py` abre todas las pantallas en diez tamaños reales y avisa si algo queda encimado.

## Versión 1.0: la arena de magos (1 de enero de 2027)

Gerson pidió cambiar el juego: batallas de magos con poder propio, copas por mago que se suman, varios modos, tres sobres al día y niveles del 1 al 10 con una skin especial en el 10. Es un juego nuevo; el anterior queda en el historial de git.

**Listo**

- Seis magos en 3D: Bruno, Tadeo, Nima y Coralia, más Fanal y Lúa. Cada uno con ataque, tres poderes, dos ropas que se compran y una skin maestra.
- 18 poderes.
- Tres modos. Los rivales y compañeros son bots.
- Copas por mago, camino de premios, sobres diarios, niveles, amuletos, mercado y ofertas del día.
- Dos canciones y dos finales con instrumentos grabados, y 56 efectos hechos al momento. Funciona sin conexión después de abrirlo una vez.
- Quien ya jugaba conserva nombre, mago y monedas.

**Cómo se probó**

- Pruebas automáticas de reglas, mapas, poderes, progreso y archivos.
- Cientos de batallas simuladas: cada mago gana entre 45% y 60% con destreza media.
- Batallas completas en el navegador en 844 x 390, 667 x 375, 1024 x 768 y con el teléfono parado en 390 x 844, con toques reales.
- Falta probarlo en teléfonos de verdad: la velocidad en 3D no se puede medir aquí.

## Datos que conviene saber

- La batalla (`src/nucleo/mundo.js`) avanza en pasos de 1/60 y avisa lo que pasa en `eventos`; la vista solo dibuja.
- Los modelos se guardan como diferencias entre un número y el siguiente (`herramientas/modelos/empaque.py`) y el juego los abre con `abrirMalla`, en `src/vista/modelos.js`.
- Cada vértice guarda su material y su sombra, y los colores salen de una paleta: la ropa nueva no necesita otro modelo.
- Si el celular va lento, `src/vista/motor.js` baja la nitidez y actualiza menos las sombras.
- Lo que se ve alrededor de la batalla (`src/vista/fondo.js`) se pinta después de lo sólido, para no gastar en lo que queda tapado. Nada se pone delante del mapa: taparía a los magos.
- Con `#prueba`, `__app.jugar('caldera')` abre ese mapa aunque no le toque.
- En Ajustes, tocar cinco veces la versión abre un taller para probar rápido: da magos, sobres, copas, niveles del pase y luces.
- La partida se guarda en `trazaluz.arena.v1`. Lo que cambia con la fecha pasa todo por `ponAlDia` (`src/nucleo/calendario.js`).
- Para probar otro mes basta cambiar la fecha del teléfono, o `pase.mes` y `liga.mes` en la partida guardada por uno anterior.
- El volumen se mide en LUFS. Filtrando desde 400 Hz se sabe qué se oye en un celular: la música anda por -19 y los golpes entre -23 y -15. Un efecto nuevo necesita sonido entre 400 y 4000 Hz.
