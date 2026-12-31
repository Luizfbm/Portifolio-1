/**
 * Motor dos três protótipos: Lenis + uma cena WebGL atrás do HTML.
 * O HTML continua sendo a fonte do texto; a cena desenha imagens ([data-gl="imagem"])
 * e títulos ([data-gl="texto"]) como planos presos à parede interna de um cilindro.
 */
import * as THREE from 'three';
import Lenis from 'lenis';

export const D = 1000; // distância da câmera, em px: em z=0, 1 unidade = 1 px
const GX = 40, GY = 24;
export const mq = (q) => matchMedia(q).matches;
/** Celular em pé, tablet em pé ou celular deitado: a mesma condição do home.css. */
export const ESTREITO = matchMedia('(max-width: 820px), (max-height: 500px)');
/** Celular deitado: baixo demais para o tambor, os projetos viram lista. */
export const DEITADO = matchMedia('(max-height: 500px)');
export const calmo = mq('(prefers-reduced-motion: reduce)');
export const toque = !mq('(hover: hover) and (pointer: fine)');
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const suave = (t) => t * t * (3 - 2 * t);
/** Amortecimento que não depende da taxa de quadros. */
export const amortece = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));

const VERT = /* glsl */ `
uniform vec2 uTam, uPos; uniform float uAlt, uRaio, uVel, uOnda, uDobra;
varying vec2 vUv; varying vec2 vTela; varying float vBorda;
void main() {
  vUv = uv;
  vec3 p = vec3(position.xy * uTam + uPos, 0.0);
  float ang = p.y / uRaio;
  float borda = smoothstep(0.42, 1.05, abs(p.y) / (uAlt * 0.5));
  p.z += uRaio * (1.0 - cos(ang)) * (0.35 + borda * 1.15) * uDobra;
  p.y += sin(uv.x * 3.14159) * uVel * uOnda;
  vBorda = borda;
  vec4 c = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  vTela = c.xy / c.w * 0.5 + 0.5;
  gl_Position = c;
}`;

const FRAG = /* glsl */ `
uniform sampler2D uMapa, uRastro; uniform vec2 uTam, uImg; uniform float uVel, uCor, uAberra, uTexto, uCinza, uRaioCanto, uMostra, uEscuro, uAlfa, uAbR;
uniform vec3 uTinta, uFundo;
varying vec2 vUv; varying vec2 vTela; varying float vBorda;
vec2 cobre(vec2 uv) {
  float a = uTam.x / uTam.y, b = uImg.x / uImg.y;
  return a > b ? vec2(uv.x, (uv.y - 0.5) * b / a + 0.5) : vec2((uv.x - 0.5) * a / b + 0.5, uv.y);
}
vec4 pega(vec2 uv) { return texture2D(uMapa, uTexto > 0.5 ? uv : cobre(uv)); }
void main() {
  vec2 r = texture2D(uRastro, vTela).xy;
  vec2 desvio = r * 0.055 * vec2(min(1.0, 900.0 / uTam.x), min(3.0, 500.0 / uTam.y));
  float sentido = vTela.y - 0.5;
  vec2 ab = desvio * uAbR + vec2(0.0, uVel * 0.00016 * uAberra * min(3.0, 500.0 / uTam.y)) + vec2((vUv.x - 0.5) * 0.012, sentido * 0.02) * vBorda * uAberra;
  vec2 uv = vUv - desvio;
  vec4 soma = vec4(0.0); vec3 peso = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    float t = float(i) / 5.0;
    vec3 w = clamp(1.0 - abs(t - vec3(0.0, 0.5, 1.0)) * 2.0, 0.0, 1.0);
    vec4 c = pega(uv + ab * (t - 0.5) * 2.0);
    if (uTexto > 0.5) { soma.rgb += c.a * w; } else { soma.rgb += c.rgb * w; }
    peso += w;
  }
  vec3 cor = soma.rgb / peso;
  float saida = 1.0;
  if (uTexto > 0.5) {
    vec3 cob = cor * uMostra; cor = mix(uFundo, uTinta, cob);
    if (uAlfa > 0.5) { saida = max(cob.r, max(cob.g, cob.b)); if (saida < 0.004) discard; cor = clamp((cor - uFundo * (1.0 - saida)) / saida, 0.0, 1.0); }
  } else {
    float cinza = dot(cor, vec3(0.299, 0.587, 0.114));
    cor = mix(cor, vec3(cinza), clamp(uCinza * smoothstep(0.1, 1.0, vBorda), 0.0, 1.0));
    cor *= 1.0 - vBorda * uEscuro;
    vec2 q = abs((vUv - 0.5) * uTam) - (uTam * 0.5 - uRaioCanto);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRaioCanto;
    float mascara = (1.0 - smoothstep(-1.0, 0.5, d)) * uMostra;
    if (mascara < 0.01) discard;
    cor = mix(uFundo, cor, mascara);
  }
  gl_FragColor = vec4(cor, saida);
  #include <colorspace_fragment>
}`;

export function criarNucleo({ fundo, tinta, raio = 0.62, aberra = 1, cinza = 0, escuro = 0.35, canto = 6, onda = 0.6, dpr = 1.6, suavidade = 0.1, dobra = 1, dobraTexto = 0.42, alfa = false, grade = null, aberraTexto = aberra, aberraRastro = 0.85 }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'cena'; canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch { canvas.remove(); document.documentElement.classList.add('sem-gl'); }
  const lenis = new Lenis({ lerp: suavidade, smoothWheel: true, anchors: { offset: 0 }, autoRaf: false });
  const cena = new THREE.Scene();
  const corFundo = new THREE.Color(fundo), corTinta = new THREE.Color(tinta);
  cena.background = corFundo;
  const camera = new THREE.PerspectiveCamera(50, 1, 10, 5000); camera.position.z = D;

  const V = { w: innerWidth, h: innerHeight, raio: innerHeight * raio };
  const ponteiro = { x: 0, y: 0, sx: 0, sy: 0, vx: 0, vy: 0, dentro: false };
  const est = { y: scrollY, vel: 0, t: 0, dt: 0.016, V, ponteiro, fundo: corFundo, tinta: corTinta };

  /* Rastro do ponteiro: grade grossa de velocidades que relaxa a cada quadro. */
  const vel = new Float32Array(GX * GY * 2), dados = new Uint16Array(GX * GY * 4);
  const rastro = new THREE.DataTexture(dados, GX, GY, THREE.RGBAFormat, THREE.HalfFloatType);
  rastro.minFilter = rastro.magFilter = THREE.LinearFilter;
  let rastroVivo = 0;
  function moveRastro(dt) {
    const p = ponteiro, forca = Math.hypot(p.vx, p.vy);
    if (forca > 0.0005) rastroVivo = 1.6;
    if ((rastroVivo -= dt) < 0) return;
    const k = Math.exp(-4.2 * dt), cx = (p.x / V.w + 0.5) * GX, cy = (p.y / V.h + 0.5) * GY, R = 4.2;
    for (let j = 0, i = 0; j < GY; j++) for (let c = 0; c < GX; c++, i++) {
      const d = Math.hypot(c + 0.5 - cx, (j + 0.5 - cy) * (GX / GY) * (V.h / V.w));
      let vx = vel[i * 2] * k, vy = vel[i * 2 + 1] * k;
      if (d < R) { const f = (1 - d / R) ** 2 * 0.5; vx += clamp(p.vx * 26, -1.6, 1.6) * f; vy += clamp(p.vy * 26, -1.6, 1.6) * f; }
      vel[i * 2] = clamp(vx, -1.4, 1.4); vel[i * 2 + 1] = clamp(vy, -1.4, 1.4);
      dados[i * 4] = THREE.DataUtils.toHalfFloat(vel[i * 2]); dados[i * 4 + 1] = THREE.DataUtils.toHalfFloat(vel[i * 2 + 1]);
    }
    rastro.needsUpdate = true;
  }

  const geo = new THREE.PlaneGeometry(1, 1, 24, 24), carrega = new THREE.TextureLoader();
  const planos = [];
  const vazio = new THREE.DataTexture(new Uint8Array(4), 1, 1); vazio.needsUpdate = true;
  function novoPlano(el, texto) {
    const u = {
      uTam: { value: new THREE.Vector2(1, 1) }, uPos: { value: new THREE.Vector2() }, uImg: { value: new THREE.Vector2(16, 10) },
      uAlt: { value: V.h }, uRaio: { value: V.raio }, uVel: { value: 0 }, uOnda: { value: onda }, uDobra: { value: texto ? dobraTexto : dobra }, uAlfa: { value: alfa && texto ? 1 : 0 }, uMapa: { value: vazio }, uRastro: { value: rastro },
      uCor: { value: 1 }, uAberra: { value: texto ? aberraTexto : aberra }, uAbR: { value: texto ? Math.min(aberraRastro, aberraTexto) : aberraRastro }, uTexto: { value: texto ? 1 : 0 }, uCinza: { value: cinza }, uEscuro: { value: escuro },
      uRaioCanto: { value: canto }, uMostra: { value: 0 }, uTinta: { value: corTinta.clone() }, uFundo: { value: corFundo.clone() }
    };
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, depthWrite: false, depthTest: !texto, transparent: !!alfa }));
    mesh.frustumCulled = false; mesh.renderOrder = texto ? -2 : -1;
    cena.add(mesh);
    const pl = { el, mesh, u, texto, box: null, pronto: false, mostra: 0 };
    planos.push(pl); return pl;
  }

  /* Título: cada palavra é desenhada na posição exata em que o navegador a colocou. */
  function pintaTexto(pl) {
    const { el } = pl, b = el.getBoundingClientRect(), folga = 24, esc = Math.min(devicePixelRatio, 2);
    if (!b.width) return;
    const cv = document.createElement('canvas'); cv.width = (b.width + folga * 2) * esc; cv.height = (b.height + folga * 2) * esc;
    const x = cv.getContext('2d'); x.scale(esc, esc); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    const anda = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), faixa = document.createRange();
    for (let n; (n = anda.nextNode()); ) {
      const cs = getComputedStyle(n.parentElement);
      x.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if ('fontStretch' in x && cs.fontStretch !== '100%') { const m = { '125%': 'expanded', '112.5%': 'semi-expanded', '75%': 'condensed', '150%': 'extra-expanded' }[cs.fontStretch]; if (m) x.fontStretch = m; }
      x.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      const caixaAlta = cs.textTransform === 'uppercase';
      for (const m of n.data.matchAll(/\S+/g)) {
        faixa.setStart(n, m.index); faixa.setEnd(n, m.index + m[0].length);
        const r = faixa.getClientRects()[0]; if (!r) continue;
        const s = caixaAlta ? m[0].toUpperCase() : m[0], a = x.measureText(s), sobe = a.fontBoundingBoxAscent, desce = a.fontBoundingBoxDescent;
        x.fillText(s, r.left - b.left + folga, r.top - b.top + folga + (r.height - sobe - desce) / 2 + sobe);
      }
    }
    pl.u.uMapa.value?.dispose?.();
    const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    pl.u.uMapa.value = t; pl.folga = folga; pl.pronto = true;
  }

  /* Grade de caderno: colunas fixas, linhas horizontais e uma cruz em cada encontro. Cede ao ponteiro. */
  let malhaGrade = null; const UG = { uRes: { value: new THREE.Vector2() }, uM: { value: 40 }, uCol: { value: 400 }, uN: { value: 3 }, uLin: { value: 300 }, uTopo: { value: 0 }, uRol: { value: 0 }, uCorG: { value: corTinta.clone() }, uForcaG: { value: grade?.forca ?? 0.13 }, uCruz: { value: grade?.cruz ?? 0.42 }, uPuxa: { value: grade?.puxa ?? 22 }, uMouse: { value: new THREE.Vector2(-999, -999) }, uRastro: { value: rastro }, uRaio: { value: 1 }, uDobra: { value: grade?.dobra ?? dobraTexto * 0.5 }, uMostra: { value: 0 } };
  if (grade && renderer) {
    malhaGrade = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: UG, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }',
      fragmentShader: `uniform vec2 uRes, uMouse; uniform float uCruz, uPuxa, uM, uCol, uN, uLin, uTopo, uRol, uForcaG, uRaio, uDobra, uMostra; uniform vec3 uCorG; uniform sampler2D uRastro; varying vec2 vUv;
      float fio(float d) { return 1.0 - smoothstep(0.35, 1.15, d); }
      void main() {
        vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uRes, r = texture2D(uRastro, vUv).xy; float dm = distance(p, uMouse), luz = exp(-dm * dm / 62000.0);
        p -= r * vec2(uPuxa, -uPuxa);
        float yy = (vUv.y - 0.5) * uRes.y, b = smoothstep(0.42, 1.05, abs(yy) / (uRes.y * 0.5)), z = uRaio * (1.0 - cos(yy / uRaio)) * (0.35 + b * 1.15) * uDobra, s = 1000.0 / (1000.0 - z);
        p.x = (p.x - uRes.x * 0.5) / s + uRes.x * 0.5;
        float u = (p.x - uM) / uCol, iu = floor(u + 0.5), dx = abs(u - iu) * uCol; if (iu < -0.5 || iu > uN + 0.5) dx = 999.0;
        float v = (p.y - uTopo + uRol) / uLin, dy = abs(v - floor(v + 0.5)) * uLin;
        float cx = fio(dx), cy = fio(dy), a = 0.0;
        a = max(cx * smoothstep(13.0, 16.0, dy), cy * smoothstep(13.0, 16.0, dx)) * uForcaG * (1.0 + luz * 2.6);
        float cruz = max(cx * step(dy, 7.0), cy * step(dx, 7.0)); a = max(a, cruz * uCruz * (1.0 + luz * 1.3));
        gl_FragColor = vec4(uCorG, a * uMostra);
        #include <colorspace_fragment>
      }` }));
    malhaGrade.frustumCulled = false; malhaGrade.renderOrder = -6; cena.add(malhaGrade);
  }

  const rolos = [];
  function mede() {
    for (const e of rolos) e.el.style.transform = '';
    const y = scrollY;
    for (const pl of planos) { const b = pl.el.getBoundingClientRect(); pl.box = { x: b.left, y: b.top + y, w: b.width, h: b.height }; pl.fixo = pl.el.closest('[data-fixo]'); if (pl.texto) pintaTexto(pl); }
    for (const e of rolos) { const b = e.el.getBoundingClientRect(); e.box = { x: b.left, y: b.top + y, w: b.width, h: b.height }; e.ligado = false; }
    if (malhaGrade) { const cs = getComputedStyle(document.documentElement), m = parseFloat(getComputedStyle(document.querySelector('.pagina')).paddingLeft); est.cols = parseInt(cs.getPropertyValue('--cols')) || 3; est.m = m; est.col = (V.w - 2 * m) / est.cols; est.lin = grade.linha?.(V, est.col) ?? V.h / 3; UG.uRes.value.set(V.w, V.h); UG.uM.value = m; UG.uCol.value = est.col; UG.uN.value = est.cols; UG.uLin.value = est.lin; UG.uTopo.value = grade.topo?.(V) ?? 0; UG.uRaio.value = V.raio; }
    ganchos.mede.forEach((f) => f(est));
  }
  /* a altura vem do canvas (100lvh), que não muda quando a barra do navegador some: com innerHeight a cena esticava no celular */
  let medida = '';
  function dimensiona() {
    const w = document.documentElement.clientWidth, h = canvas.clientHeight || innerHeight, nova = `${w}x${h}`; if (nova === medida) return; medida = nova;
    V.w = w; V.h = h; V.raio = V.h * raio;
    if (renderer) { renderer.setPixelRatio(Math.min(devicePixelRatio, dpr)); renderer.setSize(V.w, V.h, false); }
    camera.aspect = V.w / V.h; camera.fov = (2 * Math.atan(V.h / 2 / D) * 180) / Math.PI; camera.updateProjectionMatrix();
    mede();
  }

  /** Mesma conta do shader, para o HTML acompanhar a parede do cilindro. */
  function noRolo(y) {
    const ang = clamp(y / V.raio, -1.25, 1.25), k = suave(clamp((Math.abs(y) / (V.h / 2) - 0.42) / 0.63));
    const z = V.raio * (1 - Math.cos(ang)) * (0.35 + k * 1.15) * 0.3 * dobra, s = D / (D - Math.min(z, D * 0.6));
    return { s, y: y * s, ang: ang * k * dobra, k };
  }

  const ganchos = { quadro: [], mede: [] };
  const usaPlanos = renderer && !calmo && !toque;
  document.documentElement.classList.toggle('com-planos', !!usaPlanos);

  function quadro(ms) {
    const t = ms / 1000; est.dt = Math.min(0.05, t - est.t || 0.016); est.t = t;
    lenis.raf(ms);
    est.y = lenis.scroll; est.vel = amortece(est.vel, clamp(lenis.velocity, -120, 120), 12, est.dt);
    const p = ponteiro, ax = p.sx, ay = p.sy;
    p.sx = amortece(p.sx, p.x, 9, est.dt); p.sy = amortece(p.sy, p.y, 9, est.dt);
    p.vx = (p.sx - ax) / V.w; p.vy = (p.sy - ay) / V.h;
    if (!calmo) moveRastro(est.dt);
    if (malhaGrade) { UG.uMostra.value = calmo ? 1 : amortece(UG.uMostra.value, 1, 2.2, est.dt); UG.uMouse.value.set(p.dentro && !calmo ? p.sx + V.w / 2 : -9999, V.h / 2 - p.sy); UG.uRol.value = grade.rola ? est.y : 0; }
    for (const pl of planos) {
      if (!pl.box || !pl.pronto) { pl.mesh.visible = false; continue; }
      let b = pl.box, topo = b.y - est.y;
      if (pl.fixo) { const r = pl.el.getBoundingClientRect(); b = { x: r.left, w: r.width, h: r.height }; topo = r.top; }
      const cy = V.h / 2 - (topo + b.h / 2), fora = Math.abs(cy) - b.h / 2 > V.h * 0.62;
      pl.mesh.visible = !fora && !pl.oculto; if (fora) continue;
      const f = pl.folga || 0;
      pl.u.uTam.value.set(b.w + f * 2, b.h + f * 2); pl.u.uPos.value.set(b.x + b.w / 2 - V.w / 2, cy);
      pl.u.uAlt.value = V.h; pl.u.uRaio.value = V.raio; pl.u.uVel.value = est.vel;
      pl.mostra = amortece(pl.mostra, pl.alvo ?? 1, 9, est.dt); pl.u.uMostra.value = pl.mostra;
    }
    if (!calmo) for (const e of rolos) {
      if (!e.box) continue;
      const cy = V.h / 2 - (e.box.y - est.y + e.box.h / 2);
      if (Math.abs(cy) - e.box.h / 2 > V.h * 0.6) { if (e.ligado) { e.el.style.transform = ''; e.ligado = false; } continue; }
      const r = noRolo(cy);
      if (r.k < 0.002) { if (e.ligado) { e.el.style.transform = ''; e.ligado = false; } continue; }
      const dx = (e.box.x + e.box.w / 2 - V.w / 2) * (r.s - 1) * 0.35;
      e.el.style.transform = `translate3d(${dx.toFixed(2)}px,${(cy - r.y).toFixed(2)}px,0) perspective(1000px) rotateX(${(-r.ang * 52).toFixed(2)}deg) scale(${r.s.toFixed(4)})`; e.ligado = true;
    }
    ganchos.quadro.forEach((f) => f(est));
    renderer?.render(cena, camera);
    requestAnimationFrame(quadro);
  }

  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; ponteiro.x = e.clientX - V.w / 2; ponteiro.y = V.h / 2 - e.clientY; if (!ponteiro.dentro) { ponteiro.sx = ponteiro.x; ponteiro.sy = ponteiro.y; } ponteiro.dentro = true; }, { passive: true });
  /* o dedo vale como mouse enquanto encosta, inclusive rolando (o pointermove é cancelado quando a rolagem começa) */
  const dedo = (e) => { const d = e.touches[0]; if (!d) return; ponteiro.x = d.clientX - V.w / 2; ponteiro.y = V.h / 2 - d.clientY; if (!ponteiro.dentro) { ponteiro.sx = ponteiro.x; ponteiro.sy = ponteiro.y; } ponteiro.dentro = true; };
  addEventListener('touchstart', dedo, { passive: true }); addEventListener('touchmove', dedo, { passive: true });
  for (const f of ['touchend', 'touchcancel']) addEventListener(f, (e) => { if (!e.touches.length) ponteiro.dentro = false; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => (ponteiro.dentro = false));

  async function liga() {
    await document.fonts.ready;
    if (usaPlanos) {
      document.querySelectorAll('[data-gl="texto"]').forEach((el) => novoPlano(el, true));
      document.querySelectorAll('[data-gl="imagem"]').forEach((el) => {
        const pl = novoPlano(el, false), img = el.querySelector('img');
        const poe = () => carrega.load(img.currentSrc || img.src, (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; pl.u.uMapa.value = tx; pl.u.uImg.value.set(tx.image.width, tx.image.height); pl.pronto = true; });
        new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { o.disconnect(); poe(); } }, { rootMargin: '120% 0px' }).observe(el);
      });
    }
    if (!toque && !calmo) document.querySelectorAll('[data-rolo]').forEach((el) => rolos.push({ el }));
    dimensiona();
    let espera; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(dimensiona, 120); });
    /* relógio próprio: com um só, girar o celular cancelava o dimensiona e a cena ficava esticada */
    let espera2; new ResizeObserver(() => { clearTimeout(espera2); espera2 = setTimeout(mede, 160); }).observe(document.body);
    document.documentElement.classList.add('pronto');
    requestAnimationFrame(quadro);
  }
  return { cena, camera, renderer, lenis, est, planos, ganchos, liga, mede, noRolo, V, usaPlanos, UG, rastro, planoDe: (el) => planos.find((p) => p.el === el) };
}

/** Posição de uma seção fixa: 0 quando encosta no topo, 1 quando solta. */
export function progresso(el, est) {
  if (!el._cx || el._cx.v !== est.V.h || el._cx.H !== document.body.scrollHeight) { const b = el.getBoundingClientRect(); el._cx = { y: b.top + scrollY, h: b.height, v: est.V.h, H: document.body.scrollHeight }; }
  return clamp((est.y - el._cx.y) / Math.max(1, el._cx.h - est.V.h));
}
