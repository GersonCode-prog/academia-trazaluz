// Los mapas se dibujan con letras. Se escribe la mitad izquierda y el juego la voltea,
// así los dos equipos tienen exactamente lo mismo.
//   .  piso      #  muro       =  caja (la rompen algunos poderes)
//   ,  arbusto   ~  nubes (no se camina, pero los ataques pasan)
//   A  salida del equipo   a  base   F  faro   *  salen estrellas   o  farol   1-4 salidas sueltas
const voltear = (c) => ({ A: 'B', a: 'b', 1: '5', 2: '6', 3: '7', 4: '8' })[c] || c;
// Giro de media vuelta: la parte de arriba de un lado es la de abajo del otro.
// La columna de en medio se copia de arriba hacia abajo para que también quede pareja.
const girar = (mitad) => mitad.map((f, i) => { const o = mitad[mitad.length - 1 - i]; return f.slice(0, -1) + (i > mitad.length - 1 - i ? voltear(o.at(-1)) : f.at(-1)) + [...o.slice(0, -1)].reverse().map(voltear).join(''); });

export const MAPAS = {
  terraza: {
    nombre: 'Terraza del alba', modo: 'faro', tema: 'alba',
    filas: girar([
      '~~~~~~~~~~~~~~~~',
      '~......,,....=..',
      '~......,,.......',
      '~..##......##...',
      '~..#.......,,...',
      '~......=...,,...',
      '~A.....=........',
      '~...............',
      '~....,,...##....',
      '~A...,,...#....F',
      '~....,,.........',
      '~...............',
      '~A.....~~.......',
      '~......~~..=....',
      '~..#.......=.,,.',
      '~..##........,,.',
      '~......,,..##...',
      '~..=...,,.......',
      '~~~~~~~~~~~~~~~~',
    ]),
  },
  invernadero: {
    nombre: 'Invernadero abierto', modo: 'faro', tema: 'verde',
    filas: girar([
      '~~~~~~~~~~~~~~~~',
      '~,,........,,...',
      '~,,...##...,,...',
      '~.....#.........',
      '~..=......##....',
      '~.........#.....',
      '~A..,,..........',
      '~...,,....,,....',
      '~......#..,,....',
      '~A.....#.......F',
      '~......#........',
      '~...,,..........',
      '~A..,,....~~....',
      '~.........~~....',
      '~..=...,,.......',
      '~......,,..##...',
      '~,,..#......#...',
      '~,,.........,,..',
      '~~~~~~~~~~~~~~~~',
    ]),
  },
  muelle: {
    nombre: 'Muelle del ocaso', modo: 'estrellas', tema: 'ocaso',
    filas: girar([
      '~~~~~~~~~~~~~~~~',
      '~~~....,,.......',
      '~......,,...=...',
      '~...........=...',
      '~...##..........',
      '~...#.....,,..~~',
      '~A........,,..~~',
      '~......#........',
      '~......#...=....',
      '~Aa........=...*',
      '~......#........',
      '~......#........',
      '~A..........##..',
      '~....,,.........',
      '~...#,,.........',
      '~...##....,,....',
      '~.........,,....',
      '~~~....=........',
      '~~~~~~~~~~~~~~~~',
    ]),
  },
  biblioteca: {
    nombre: 'Patio de los libros', modo: 'estrellas', tema: 'alba',
    filas: girar([
      '~~~~~~~~~~~~~~~~',
      '~..............,',
      '~..##......#...,',
      '~..........#....',
      '~.....,,...#....',
      '~.....,,........',
      '~A..........==..',
      '~....##.........',
      '~.........,,....',
      '~Aa.......,,...*',
      '~.........,,....',
      '~....##.........',
      '~A..........=...',
      '~.....~~........',
      '~.....~~...#....',
      '~..........#....',
      '~..##,,....#....',
      '~....,,........,',
      '~~~~~~~~~~~~~~~~',
    ]),
  },
  niebla: {
    nombre: 'Jardín de la niebla', modo: 'ultimo', tema: 'noche',
    filas: girar([
      '~~~~~~~~~~~~~~~~~~~',
      '~~~......,,........',
      '~~.......,,...o....',
      '~..1..##...........',
      '~......#......,,...',
      '~..o.......##.,,...',
      '~..........#.......',
      '~,,.............=..',
      '~,,..##............',
      '~....#.....,,....o.',
      '~...........,......',
      '~......o...........',
      '~.3..........#.....',
      '~.......~~...#.....',
      '~.......~~.........',
      '~..,,..............',
      '~..,,.....o...##...',
      '~............2#..,,',
      '~...#............,,',
      '~...##...,,........',
      '~........,,..=.....',
      '~..o.........=.....',
      '~......#...........',
      '~..4..##.....,,..o.',
      '~~...........,,....',
      '~~~......o.........',
      '~~~~~~~~~~~~~~~~~~~',
    ]),
  },
  faroles: {
    nombre: 'Plaza de los faroles', modo: 'ultimo', tema: 'ocaso',
    filas: girar([
      '~~~~~~~~~~~~~~~~~~~',
      '~..........,,......',
      '~..1..,,...,,...o..',
      '~.....,,...........',
      '~...........##.....',
      '~..##........#..,,.',
      '~...#..o........,,.',
      '~..................',
      '~.......=....2.....',
      '~,,.....=........=.',
      '~,,..........,,....',
      '~......##....,,....',
      '~.3.....#..........',
      '~..............~~..',
      '~...o..........~~..',
      '~........,,........',
      '~..=.....,,..#....o',
      '~..=.........##....',
      '~......o...........',
      '~,,............,,..',
      '~,,..##...o....,,..',
      '~.....#............',
      '~..........=.......',
      '~..4.......=...o...',
      '~.....,,...........',
      '~.....,,....,,.....',
      '~~~~~~~~~~~~~~~~~~~',
    ]),
  },
};

// Convierte las letras en una cuadrícula con la que se puede calcular.
export const PISO = 0, MURO = 1, CAJA = 2, ARBUSTO = 3, NUBE = 4, BAJO = 5, TORRE = 6; // BAJO: no se pisa pero los ataques pasan. TORRE: el faro del centro.
export function leerMapa(id) {
  const { filas, ...datos } = MAPAS[id];
  const H = filas.length, W = filas[0].length;
  const celdas = new Uint8Array(W * H);
  const m = { id, ...datos, W, H, celdas, salidas: {}, bases: {}, faroles: [], centro: { x: W / 2, z: H / 2 }, cae: null };
  filas.forEach((f, z) => [...f].forEach((c, x) => {
    const p = { x: x + 0.5, z: z + 0.5 };
    celdas[z * W + x] = { '#': MURO, '=': CAJA, ',': ARBUSTO, '~': NUBE, a: BAJO, b: BAJO, F: TORRE }[c] ?? PISO;
    if (c === 'A') (m.salidas[0] ??= []).push(p);
    else if (c === 'B') (m.salidas[1] ??= []).push(p);
    else if (c >= '1' && c <= '8') m.salidas[+c - 1] = [p];
    else if (c === 'a') m.bases[0] = p;
    else if (c === 'b') m.bases[1] = p;
    else if (c === 'F') m.faro = p;
    else if (c === '*') m.cae = p;
    else if (c === 'o') m.faroles.push(p);
  }));
  return m;
}
