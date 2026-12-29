/* Os mesmos blocos se rearrumam em cada forma. '#' = tinta, 'o' = cor. */
export const MAPAS = {
  /* aponta para cima e para a esquerda, de volta para o hello world */
  seta: ['oooooooo...', 'oooooooo...', 'oooo.......', 'ooooo......', 'oo.ooo.....', 'oo..ooo....', 'oo...ooo...', 'oo....ooo..', '.......ooo.', '........ooo', '.........oo'],
  engrenagem: ['.....###.....', '..#..###..#..', '.###########.', '..#########..', '..###ooo###..', '####ooooo####', '####ooooo####', '####ooooo####', '..###ooo###..', '..#########..', '.###########.', '..#..###..#..', '.....###.....'],
  servidor: ['#############', '#oo.......###', '#############', '.............', '#############', '#o........###', '#############', '.............', '#############', '#ooo......###', '#############'],
  celular: ['.#########.', '##..###..##', '#.........#', '#.ooooooo.#', '#.ooooooo.#', '#.........#', '#.#####...#', '#.###.....#', '#.........#', '#.ooooooo.#', '#.........#', '#....#....#', '.#########.'],
  banco: ['...#######...', '.###########.', '.###########.', '.oo#######oo.', '...ooooooo...', '.##.......##.', '.###########.', '.oo#######oo.', '...ooooooo...', '.##.......##.', '.###########.', '.###########.', '...#######...'],
  cursor: ['##..........', '###.........', '#o##........', '#oo##.......', '#ooo##......', '#oooo##.....', '#ooooo##....', '#oooooo##...', '#ooo######..', '#o##oo#.....', '###.#oo#....', '##...#oo#...', '......##....'],
  carta: ['###############', '##...........##', '#.##.......##.#', '#...##...##...#', '#.....###.....#', '#......o......#', '#.....ooo.....#', '#......o......#', '#.............#', '###############']
};
const FUNDO = { seta: 3, engrenagem: 3, servidor: 6, celular: 2, banco: 1, cursor: 3, carta: 2 };
export function pontos(nome) {
  if (nome === 'capelo') {
    const p = [];
    for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) p.push([x, 2, z, 0]);                                                            // tampo
    for (let y = 1; y >= -2; y--) for (let a = -3; a <= 3; a++) for (const [x, z] of [[a, 3], [a, -3], [3, a], [-3, a]]) if (Math.abs(a) < 3 || x === a) p.push([x, y, z, y === -2 ? 1 : 0]); // copa, com a barra dourada
    for (let k = 0; k <= 5; k++) p.push([k, 3, k, 1]);                                                                                          // cordão
    for (let y = 2; y >= -2; y--) p.push([6, y, 6, 1]);
    for (const [x, z] of [[5, 6], [6, 5], [7, 6], [6, 7], [6, 6]]) for (let y = -3; y >= -4; y--) p.push([x, y, z, 1]);                          // borla
    return p;
  }
  const m = MAPAS[nome], h = m.length, w = m[0].length, p = [];
  if (nome === 'banco') { for (let y = 0; y < 13; y++) { if (y === 4 || y === 8) continue; for (let a = 0; a < 26; a++) { const t = (a / 26) * 6.283; p.push([Math.cos(t) * 4.6, 6 - y, Math.sin(t) * 4.6, y === 3 || y === 7 ? 1 : 0]); } if (y === 0) for (let r = 0; r < 4; r++) for (let a = 0; a < 1 + r * 6; a++) { const t = (a / (1 + r * 6)) * 6.283; p.push([Math.cos(t) * r, 6, Math.sin(t) * r, 0]); } } return p; }
  for (let z = 0; z < FUNDO[nome]; z++) m.forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.' || (nome === 'servidor' && z === FUNDO[nome] - 1 && l.includes('o'))) p.push([x - (w - 1) / 2, (h - 1) / 2 - y, z - (FUNDO[nome] - 1) / 2, c === 'o' ? 1 : 0]); }));
  return p;
}
