import * as THREE from 'three';
import { escreve, INCLINA } from './alfabeto.js';
import { toque } from './nucleo.js';

/* A curva entre os pontos da letra sai do algoritmo de Hobby, o do METAFONT. */
const RAD = Math.PI / 180, R5 = Math.sqrt(5);
const forca = (a, b) => (2 + Math.SQRT2 * (Math.sin(a) - Math.sin(b) / 16) * (Math.sin(b) - Math.sin(a) / 16) * (Math.cos(a) - Math.cos(b))) / (3 * (1 + 0.5 * (R5 - 1) * Math.cos(a) + 0.5 * (3 - R5) * Math.cos(b)));
const gira = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

function curva(p, q, n) {
  const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy), c = Math.atan2(dy, dx), a = p[2] * RAD, b = q[2] * RAD;
  const t = gira(a - c), f = gira(c - b), r = Math.min(1.4, forca(t, f)) * d, s = Math.min(1.4, forca(f, t)) * d;
  const x1 = p[0] + Math.cos(a) * r, y1 = p[1] + Math.sin(a) * r, x2 = q[0] - Math.cos(b) * s, y2 = q[1] - Math.sin(b) * s, saida = [];
  for (let i = 0; i < n; i++) { const k = i / n, m = 1 - k, A = m * m * m, B = 3 * m * m * k, C = 3 * m * k * k, E = k * k * k; saida.push([A * p[0] + B * x1 + C * x2 + E * q[0], A * p[1] + B * y1 + C * y2 + E * q[1]]); }
  return saida;
}

/** Pontos -> polilinhas com espaçamento igual, já inclinadas. */
function traca(tracos, passo) {
  const k = Math.tan(INCLINA * RAD);
  return tracos.map(({ pts, ...resto }) => {
    const fino = []; for (let i = 0; i < pts.length - 1; i++) fino.push(...curva(pts[i], pts[i + 1], 48)); fino.push(pts.at(-1).slice(0, 2));
    const p = fino.map(([x, y]) => [x + y * k, y]), ac = [0]; for (let i = 1; i < p.length; i++) ac.push(ac[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = ac.at(-1), n = Math.max(2, Math.round(L / passo)), pontos = []; for (let i = 0, j = 0; i <= n; i++) { const s = L * i / n; while (j < ac.length - 2 && ac[j + 1] < s) j++; const f = (s - ac[j]) / Math.max(1e-6, ac[j + 1] - ac[j]); pontos.push([p[j][0] + (p[j + 1][0] - p[j][0]) * f, p[j][1] + (p[j + 1][1] - p[j][1]) * f]); }
    return { pontos, comprimento: L, ...resto };
  });
}

/** Onde o traço passa por cima dele mesmo, o segundo sobe e o primeiro desce. */
function profundidade(tracos, raio) {
  const segs = []; tracos.forEach((t, ti) => { for (let i = 0; i + 2 < t.pontos.length; i += 2) segs.push([ti, i, ...t.pontos[i], ...t.pontos[i + 2]]); });
  const marcas = tracos.map(() => []);
  for (let a = 0; a < segs.length; a++) for (let b = a + 2; b < segs.length; b++) {
    const p = segs[a], q = segs[b]; if (Math.abs(p[2] - q[2]) > 0.2 || Math.abs(p[3] - q[3]) > 0.2) continue;
    const rx = p[4] - p[2], ry = p[5] - p[3], sx = q[4] - q[2], sy = q[5] - q[3], den = rx * sy - ry * sx, seno = den / (Math.hypot(rx, ry) * Math.hypot(sx, sy)); if (Math.abs(seno) < 0.3) continue;
    const t = ((q[2] - p[2]) * sy - (q[3] - p[3]) * sx) / den, u = ((q[2] - p[2]) * ry - (q[3] - p[3]) * rx) / den; if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
    marcas[p[0]].push([p[1], -1]); marcas[q[0]].push([q[1], 1]);
  }
  return tracos.map((t, ti) => { const passo = t.comprimento / (t.pontos.length - 1); return t.pontos.map((_, i) => { let z = 0; for (const [k, s] of marcas[ti]) { const d = (i - k) * passo / 0.42; z += s * Math.exp(-d * d); } return Math.max(-1.4, Math.min(1.4, z)) * raio * 0.95; }); });
}

/**
 * A palavra em tubo. Cada vértice guarda o centro do traço e para que lado sai dele (a normal): é isso que deixa
 * escrever pela ponta da caneta no shader. `aS` é a distância já percorrida; `aDesl`, o lugar da palavra em duas linhas.
 */
export function tubo(nome, raio) {
  const passo = toque ? 0.055 : 0.034, L = toque ? 18 : 28;
  const tracos = traca(escreve(nome), passo), zs = profundidade(tracos, raio);
  const caixa = (ts) => { const c = [1e9, -1e9, 1e9, -1e9]; ts.forEach((t) => t.pontos.forEach(([x, y]) => { c[0] = Math.min(c[0], x); c[1] = Math.max(c[1], x); c[2] = Math.min(c[2], y); c[3] = Math.max(c[3], y); })); return c; };
  const tudo = caixa(tracos), cx = (tudo[0] + tudo[1]) / 2, cy = (tudo[2] + tudo[3]) / 2, r2 = raio * 2;
  const palavras = [0, 1].map((k) => tracos.filter((t) => t.palavra === k)).filter((t) => t.length), caixas = palavras.map(caixa);
  const altos = caixas.map((c) => c[3] - c[2] + r2), alto2 = altos.reduce((a, b) => a + b, 0) + 0.28 * (altos.length - 1);
  let topo = alto2 / 2; const desl = caixas.map((c, i) => { const y = topo - altos[i] / 2; topo -= altos[i] + 0.28; return [cx - (c[0] + c[1]) / 2, y - ((c[2] + c[3]) / 2 - cy)]; });
  const P = [], N = [], S = [], D = [], I = []; let s0 = 0;
  tracos.forEach((t, ti) => {
    const n = t.pontos.length, z = zs[ti], ds = t.comprimento / (n - 1), base = P.length / 3, d = desl[t.palavra] ?? [0, 0]; let anel = 0;
    const poe = (i, sai, k) => {
      const a = t.pontos[Math.max(0, i - 1)], b = t.pontos[Math.min(n - 1, i + 1)], za = z[Math.max(0, i - 1)], zb = z[Math.min(n - 1, i + 1)], tg = new THREE.Vector3(b[0] - a[0], b[1] - a[1], zb - za).normalize();
      const a1 = new THREE.Vector3(-tg.y, tg.x, 0).normalize(), a2 = new THREE.Vector3().crossVectors(tg, a1), nn = new THREE.Vector3();
      for (let j = 0; j <= L; j++) {
        const u = (j / L) * Math.PI * 2; nn.set(0, 0, 0).addScaledVector(a1, Math.cos(u) * k).addScaledVector(a2, Math.sin(u) * k).addScaledVector(tg, sai); // na ponta fecha em meia esfera
        P.push(t.pontos[i][0] - cx, t.pontos[i][1] - cy, z[i]); N.push(nn.x, nn.y, nn.z); S.push(s0 + i * ds); D.push(d[0], d[1]);
      }
      if (anel++) { const o = base + (anel - 2) * (L + 1), p = o + L + 1; for (let j = 0; j < L; j++) I.push(o + j, o + j + 1, p + j, o + j + 1, p + j + 1, p + j); }
    };
    for (let c = 5; c > 0; c--) poe(0, -Math.sin(c / 5 * Math.PI / 2), Math.cos(c / 5 * Math.PI / 2));
    for (let i = 0; i < n; i++) poe(i, 0, 1);
    for (let c = 1; c <= 5; c++) poe(n - 1, Math.sin(c / 5 * Math.PI / 2), Math.cos(c / 5 * Math.PI / 2));
    s0 += t.comprimento;
  });
  const g = new THREE.BufferGeometry(), f = (nome, arr, k) => g.setAttribute(nome, new THREE.BufferAttribute(new Float32Array(arr), k));
  f('position', P, 3); f('normal', N, 3); f('aS', S, 1); f('aDesl', D, 2); g.setIndex(I);
  return { g, total: s0, umaLinha: { w: tudo[1] - tudo[0] + r2, h: tudo[3] - tudo[2] + r2 }, duasLinhas: { w: Math.max(...caixas.map((c) => c[1] - c[0])) + r2, h: alto2 } };
}
