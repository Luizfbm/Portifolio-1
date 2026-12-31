import * as THREE from 'three';
import { calmo, toque } from './nucleo.js';
import { tubo } from './tubo.js';

const RAIO = 0.19, TEMPO = 2; // na altura do x; segundos de escrita
const VERT = /* glsl */ `attribute float aS; attribute vec2 aDesl; uniform float uCorte, uPilha; varying vec3 vN, vV;
void main() {
  /* escrita: o tubo termina numa ponta redonda que anda com a caneta */
  float falta = clamp((uCorte - aS) / ${RAIO.toFixed(3)}, 0.0, 1.0), k = sqrt(max(0.0, 1.0 - (1.0 - falta) * (1.0 - falta)));
  vec4 mv = modelViewMatrix * vec4(position + vec3(aDesl * uPilha, 0.0) + normal * k * ${RAIO.toFixed(3)}, 1.0);
  vN = normalize(mat3(modelViewMatrix) * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */ `uniform sampler2D uFundo; uniform vec2 uTela, uLuz; uniform float uPasse; varying vec3 vN, vV;
float janela(vec3 r, vec3 d, float a, float b) { return smoothstep(a, b, dot(r, normalize(d))); }
void main() {
  vec3 n = normalize(vN), v = normalize(vV), r = reflect(-v, n); float nv = clamp(dot(n, v), 0.0, 1.0), f = 0.04 + 0.96 * pow(1.0 - nv, 4.2);
  vec2 tela = gl_FragCoord.xy / uTela; vec3 fundo = vec3(0.0);
  if (uPasse > 0.5) {
    /* cada cor dobra um pouco diferente: é daí que vem o arco-íris fino na borda */
    vec3 peso = vec3(0.0); float dobra = 0.16 * (0.25 + 0.75 * (1.0 - nv));
    for (int i = 0; i < 6; i++) { float t = float(i) / 5.0; vec3 w = clamp(1.0 - abs(t - vec3(0.0, 0.5, 1.0)) * 2.0, 0.0, 1.0); fundo += texture2D(uFundo, clamp(tela - n.xy * vec2(uTela.y / uTela.x, 1.0) * dobra * (1.0 + 0.42 * (t - 0.5)), 0.002, 0.998)).rgb * w; peso += w; }
    fundo /= peso;
  }
  float alto = 0.5 + 0.5 * n.y, beira = 1.0 - nv;
  vec3 c = fundo * mix(vec3(0.95, 1.12, 1.55), vec3(0.55, 0.68, 1.05), smoothstep(0.25, 0.72, beira));   /* miolo limpo, parede mais funda */
  c += mix(vec3(0.012, 0.035, 0.12), vec3(0.055, 0.135, 0.36), smoothstep(0.0, 1.0, alto)) * (0.55 + 0.45 * nv);   /* safira: a cor está no vidro, não no reflexo */
  /* a luz entra pelo lado da lâmpada e se junta do outro, dentro do tubo */
  float caustica = pow(clamp(dot(n, normalize(vec3(-uLuz * 0.95, 0.5))), 0.0, 1.0), 5.0); c = mix(c, vec3(1.0, 0.67, 0.20), clamp(caustica * 1.05, 0.0, 0.92));
  /* segunda parede: o fio claro que todo tubo de vidro tem perto da borda */
  float parede = smoothstep(0.60, 0.70, beira) * (1.0 - smoothstep(0.72, 0.84, beira)), lado = 0.5 + 0.5 * dot(normalize(n.xy + 1e-4), uLuz);
  c += mix(vec3(0.55, 0.40, 0.18), vec3(0.62, 0.72, 0.95), lado) * parede * 0.34;
  c = mix(c, vec3(1.0, 0.94, 0.82), clamp(f * (0.42 + 0.95 * lado * lado), 0.0, 1.0));
  /* janelas de estúdio refletidas */
  float br = janela(r, vec3(uLuz * 0.86, 0.62), 0.950, 0.968) + 0.40 * janela(r, vec3(-uLuz.x * 0.9 + 0.35, uLuz.y * 0.35, 0.75), 0.972, 0.988) + 0.16 * janela(r, vec3(uLuz * 0.9, 0.45), 0.55, 1.0);
  c += vec3(1.0, 0.98, 0.94) * br;
  gl_FragColor = vec4(uPasse > 0.5 ? c : c * 0.7, 1.0);
}`;

/**
 * O hello world e o Luiz em vidro safira: o fundo aparece dobrado lá dentro, a luz dourada se junta de um lado e a borda
 * acende do outro. A letra fica parada; o mouse é a lâmpada, a luz corre para o lado dele e a palavra vira de leve.
 */
export function criaLetra(nome, depois = Promise.resolve()) {
  const grupo = new THREE.Group(), u = { uCorte: { value: calmo ? 1e4 : -1 }, uPilha: { value: 0 }, uFundo: { value: null }, uTela: { value: new THREE.Vector2(1, 1) }, uPasse: { value: 0 }, uLuz: { value: new THREE.Vector2(-0.42, 0.91) } };
  const foto = new THREE.WebGLRenderTarget(4, 4), tam = new THREE.Vector2(), clara = new THREE.Vector2(), e = { rx: 0, ry: 0, vx: 0, vy: 0, inicio: -1 };
  let malha = null;
  depois.then(() => { malha = tubo(nome, RAIO); const m = new THREE.Mesh(malha.g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG })); m.frustumCulled = false; m.renderOrder = 3; grupo.add(m); });
  return {
    grupo,
    /** Largura e altura da palavra em alturas do x, em uma ou duas linhas. Nulo enquanto a malha não existe. */
    medida: (pilha) => malha && (pilha ? malha.duasLinhas : malha.umaLinha),
    /** Quase toda escrita: a palavra já dá para ler. */
    escrita: () => !!malha && u.uCorte.value > malha.total * 0.8,
    /** Escreve de novo na próxima vez que aparecer. */
    apaga() { if (!calmo) { e.inicio = -1; u.uCorte.value = -1; } },
    anda({ t, dt, V, ponteiro: p }, { x, y, escala, tomba, ativo, pilha = false }) {
      if (!malha) return;
      const ax = ativo ? -(p.y - y) / V.h * 0.5 : 0, ay = ativo ? (p.x - x) / V.w * 0.75 : 0;
      if (!calmo) {
        const c = Math.exp(-13 * dt); e.vx = (e.vx + (ax - e.rx) * 90 * dt) * c; e.vy = (e.vy + (ay - e.ry) * 90 * dt) * c; e.rx += e.vx * dt; e.ry += e.vy * dt;
        if (u.uCorte.value < malha.total + 1) { if (e.inicio < 0) e.inicio = t + 0.25; const k = Math.min(1, Math.max(0, (t - e.inicio) / TEMPO)); u.uCorte.value = k <= 0 ? -1 : (malha.total + 1) * (0.35 * k + 0.65 * k * k * (3 - 2 * k)); }
      }
      u.uPilha.value = pilha ? 1 : 0; grupo.scale.setScalar(escala); grupo.position.set(x, y, 40); grupo.rotation.set(e.rx + tomba, e.ry, 0);
      const luz = u.uLuz.value; clara.set(-0.42, 0.91); if (ativo) { clara.set(p.sx - x, p.sy - y); if (clara.length() < 1) clara.set(0, 1); clara.normalize(); }
      luz.lerp(clara, 1 - Math.exp(-6 * dt)); if (luz.length() < 0.05) luz.set(-clara.y, clara.x); luz.normalize();
    },
    /** Último passo do quadro: fotografa a cena em resolução menor, com o vidro cru, e devolve para o vidro dobrar. */
    fotografa(renderer, cena, camera) {
      if (!malha || !grupo.visible) return;
      renderer.getDrawingBufferSize(tam); const k = toque ? 0.35 : 0.5, w = Math.max(2, Math.round(tam.x * k)), h = Math.max(2, Math.round(tam.y * k)); if (foto.width !== w || foto.height !== h) foto.setSize(w, h);
      u.uPasse.value = 0; u.uFundo.value = null; u.uTela.value.set(w, h); renderer.setRenderTarget(foto); renderer.render(cena, camera); renderer.setRenderTarget(null);
      u.uPasse.value = 1; u.uFundo.value = foto.texture; u.uTela.value.copy(tam);
    }
  };
}
