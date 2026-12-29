import * as THREE from 'three';
import { calmo, clamp, ESTREITO } from './nucleo.js';
/* Adesivos caindo: nascem acima da seção, descem girando e balançando, somem embaixo e voltam por cima com outro desenho.
   Ficam dentro da cena para passar atrás do título, dos blocos e da letra. Clique solta mais três. */
const NOMES = ['sabbath', 'prisma', 'monster', 'macintosh', 'vix', 'codigo', 'sabbath-verde', 'monster-holo', 'vix-rosa'];
const SECOES = { contato: { n: 11, cel: 6, ritmo: 0.1 } };
/* sem animação: lugares fixos, longe do texto */
const PARADOS = { contato: [[0.26, 0.15], [0.55, 0.16], [0.6, 0.78], [0.84, 0.72]] };
const LIMITE = 26, sorte = (a, b) => a + Math.random() * (b - a);
/** sorteio sem repetir até o monte acabar */
const monte = (n) => { let m = []; return () => { if (!m.length) m = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5); return m.pop(); }; };

export function criaChuva({ cena, ganchos, V }, ocupado = () => false, depois = Promise.resolve()) {
  const carrega = new THREE.TextureLoader(), geo = new THREE.PlaneGeometry(1, 1), tex = NOMES.map((n) => { const t = new THREE.Texture(); depois.then(() => carrega.load(`/assets/home/adesivos/${n}.webp`, (x) => { t.image = x.image; t.needsUpdate = true; t.userData.prop = x.image.width / x.image.height; })); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t; });
  const grupos = Object.entries(SECOES).map(([id, c]) => ({ id, ...c, el: document.getElementById(id), lista: [], desenho: monte(NOMES.length), faixa: null, comecou: false }));
  const novo = (g, avulso) => {
    const U = { uMapa: { value: tex[0] }, uA: { value: 0 } };
    /* opaco na ordem de desenho (sai antes da letra e dos blocos), mas com mistura própria para a borda ficar macia */
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D uMapa; uniform float uA; varying vec2 vUv; void main(){ vec4 c = texture2D(uMapa, vUv); gl_FragColor = vec4(c.rgb, c.a * uA); }' }));
    m.renderOrder = -15; m.frustumCulled = false; cena.add(m); const q = { m, U, avulso, x: 0, y: 0, vx: 0, k: 0, e: 1, l: 1 }; g.lista.push(q); return q;
  };
  const nasce = (g, q, y) => { q.i = g.desenho(); q.U.uMapa.value = tex[q.i]; q.x = (g.faixa() + sorte(0.15, 0.85)) / g.total * V.w; q.y = y; q.v = sorte(0.6, 1.4); q.r = sorte(-0.7, 0.7); q.vr = sorte(-0.4, 0.4); q.fase = sorte(0, 6.283); q.vento = sorte(0.3, 1); q.vx = 0; q.k = 0; q.e = 1; };
  const comeca = (g) => { g.total = ESTREITO.matches ? g.cel : g.n; g.faixa = monte(g.total); if (calmo) g.total = Math.min(4, g.total);
    for (let i = 0; i < g.total; i++) { const q = novo(g); nasce(g, q, calmo ? 0 : V.h * (0.35 - (i + Math.random()) / g.total * 1.35)); if (calmo) { const [x, y] = PARADOS[g.id][i]; q.x = x * V.w; q.y = y * V.h; q.r *= 0.35; } } g.comecou = true; };
  ganchos.mede.push(() => grupos.forEach((g) => { const b = g.el.getBoundingClientRect(); g.topo = b.top + scrollY; g.h = b.height;
    /* na tela estreita o adesivo não tem por onde desviar: ele apaga enquanto passa atrás de um texto */
    g.textos = ESTREITO.matches ? [...g.el.querySelectorAll('.g > p, h2, .rodape .mail, .rodape ul')].map((e) => { const f = document.createRange(); f.selectNodeContents(e); /* só onde há letra, não a linha inteira */ const r = (e.matches('p, h2') ? f : e).getBoundingClientRect(); return [r.left, r.right, r.top - b.top, r.bottom - b.top]; }) : []; }));
  addEventListener('click', (e) => { if (calmo || e.target.closest('a,button,dialog') || ocupado(e.clientX - V.w / 2, V.h / 2 - e.clientY)) return;
    const g = grupos.find((s) => s.comecou && e.clientY > s.topo - scrollY && e.clientY < s.topo - scrollY + s.h); if (!g || g.lista.length > LIMITE - 3) return;
    for (let i = 0; i < 3; i++) { const q = novo(g, true); nasce(g, q, e.clientY - g.topo + scrollY + sorte(-20, 20)); q.x = e.clientX + sorte(-20, 20); q.vx = (i - 1) * sorte(160, 300); q.vy = sorte(-420, -260); q.vr = sorte(-2, 2); q.e = 0; } });
  ganchos.quadro.push(({ y, t, dt, ponteiro: p }) => {
    const lado = clamp(V.w * 0.082, 70, 132), mx = p.sx + V.w / 2, my = V.h / 2 - p.sy;
    for (const g of grupos) {
      const topo = g.topo - y, visivel = g.topo !== undefined && topo < V.h * 0.75 && topo + g.h > 0;
      if (!visivel) { if (g.aceso) { g.aceso = false; g.lista.forEach((q) => { q.m.visible = false; }); } continue; }
      if (!g.comecou) comeca(g); g.aceso = true;
      for (let i = g.lista.length - 1; i >= 0; i--) {
        const q = g.lista[i], prop = tex[q.i].userData.prop; if (!prop) { q.m.visible = false; continue; }
        const w = lado * Math.sqrt(prop) * 1.12, h = w / prop, raio = Math.max(w, h) * 0.6;
        if (!calmo) {
          q.vy = (q.vy || 0) * Math.exp(-2.6 * dt); q.y += (g.ritmo * V.h * q.v + q.vy) * dt; q.r += q.vr * dt;
          if (p.dentro) { const dx = q.x - mx, dy = topo + q.y - my, d = Math.hypot(dx, dy) + 1; if (d < raio * 1.7) { const f = (1 - d / (raio * 1.7)) * dt; q.vx += dx / d * f * 900; q.vy += dy / d * f * 700; q.vr = clamp(q.vr + dx / d * f * 3, -2.4, 2.4); } }
          q.vx *= Math.exp(-1.9 * dt); q.vr += (clamp(q.vr, -0.4, 0.4) - q.vr) * (1 - Math.exp(-0.8 * dt)); q.x += (q.vx + Math.sin(t * 0.45 + q.fase) * 16 * q.vento) * dt; q.e += (1 - q.e) * (1 - Math.exp(-14 * dt));
          if (q.y - raio > g.h || q.x < -raio * 2 || q.x > V.w + raio * 2) { if (q.avulso) { cena.remove(q.m); q.m.material.dispose(); g.lista.splice(i, 1); continue; } nasce(g, q, -raio - Math.random() * V.h * 0.12); }
        }
        q.m.visible = true; q.m.position.set(q.x - V.w / 2, V.h / 2 - topo - q.y, 0); q.m.rotation.z = -q.r; q.m.scale.set(w * (0.6 + 0.4 * q.e), h * (0.6 + 0.4 * q.e), 1);
        /* fora da seção não aparece: some nos últimos pixels das bordas */
        const perto = g.textos.some(([a, b, c, d]) => q.x > a - w * 0.5 && q.x < b + w * 0.5 && q.y > c - Math.max(w, h) * 0.5 - 14 && q.y < d + h * 0.5) || (g.textos.length && topo + q.y < 76 && (q.x < 200 || q.x > V.w - 90)); q.l = calmo ? 1 : q.l + ((perto ? 0.2 : 1) - q.l) * (1 - Math.exp(-9 * dt));
        q.U.uA.value = q.l * clamp((q.y + raio) / (raio * 0.8)) * clamp((g.h + raio - q.y) / (raio * 0.8)) * clamp((V.h * 0.75 - topo) / (V.h * 0.25)) * clamp(q.e * 1.6);
      }
    }
  });
  return grupos;
}
