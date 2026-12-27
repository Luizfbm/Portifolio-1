import * as THREE from 'three';
import { calmo } from './nucleo.js';
import { CASA } from './cores.js';
/** Cetim escuro: dobras diagonais lentas. A luz acompanha o mouse. Some conforme a página rola. */
export function criaFundo(cena, inicial = CASA) {
  const v3 = (a) => ({ value: new THREE.Vector3(...a) });
  const U = { uT: { value: 0 }, uF: { value: 0 }, uP: { value: new THREE.Vector2(1, 1) }, uM: { value: new THREE.Vector2(0, 0) }, uEsc: v3(inicial.esc), uCla: v3(inicial.cla), uBri: v3(inicial.bri), uToq: v3(inicial.toq), uPar: { value: inicial.par || 0 }, uCanto: { value: inicial.canto }, uPe: { value: inicial.pe } }, alvo = new THREE.Vector3();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }',
    fragmentShader: `uniform float uPar, uT, uF, uCanto, uPe; uniform vec3 uEsc, uCla, uBri, uToq; uniform vec2 uP, uM; varying vec2 vUv;
      float acaso(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float dobra(vec2 p) {
        p = mat2(0.819, 0.574, -0.574, 0.819) * p; p += 0.16 * sin(p.yx * vec2(1.7, 2.3) + vec2(uT, -uT * 0.7));
        float x = p.y * 3.1 + 0.95 * sin(p.x * 1.15 + uT * 0.8) + 0.34 * sin(p.x * 2.7 - uT * 0.6 + p.y * 1.4);
        return sin(x) * 0.62 + sin(x * 1.9 + p.x * 0.8 + 1.2) * 0.26;
      }
      void main() {
        vec2 p = (vUv - 0.5) * vec2(uP.x / uP.y, 1.0), m = uM; float e = 0.012, h = dobra(p); vec2 g = vec2(dobra(p + vec2(e, 0.0)) - h, dobra(p + vec2(0.0, e)) - h) / e;
        vec3 n = normalize(vec3(-g * 0.30, 1.0)), l = normalize(vec3(m * 1.1 + vec2(-0.35, 0.5) - p * 0.35, 0.72));
        float d = clamp(dot(n, l), 0.0, 1.0), s = pow(clamp(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 9.0);
        vec3 c = mix(uEsc, uCla, smoothstep(0.22, 1.0, d) * (0.55 + 0.45 * h)); c = mix(c + uBri * s, mix(c, uBri, clamp(s * 1.25, 0.0, 1.0)), uPar); // par: a segunda cor cobre, em vez de somar e sujar
       
        float dm = length(p - m); float tq = exp(-dm * dm * 5.5) * 0.30; c = mix(c + uToq * tq, mix(c, uToq, tq), uPar);
        c *= 1.0 - uCanto * smoothstep(0.35, 1.05, length(p * vec2(0.72, 1.05)));               // cantos caem para o preto
        c *= mix(uPe, 1.0, smoothstep(0.0, 0.34, vUv.y));                                        // pé mais fechado, para o título
        float L = dot(c, vec3(0.2126, 0.7152, 0.0722)); if (L > 0.27) c *= (0.27 + 0.15 * (1.0 - exp((0.27 - L) / 0.15))) / L; // teto de luz: o texto branco continua legível
        c = mix(vec3(0.051, 0.055, 0.063), c, uF); c += (acaso(vUv * uP + fract(uT)) - 0.5) * 0.022 * uF;
        gl_FragColor = vec4(c, 1.0);
      }` }));
  m.frustumCulled = false; m.renderOrder = -20; cena.add(m); const a = new THREE.Vector2();
  return { anda({ t, V, ponteiro: p, dt }, forca, ativo, tom) { m.visible = forca > 0.003; if (!m.visible) return; if (tom) { const k = calmo ? 1 : 1 - Math.exp(-3.4 * dt); for (const [u, c] of [['uEsc', 'esc'], ['uCla', 'cla'], ['uBri', 'bri'], ['uToq', 'toq']]) U[u].value.lerp(alvo.set(...tom[c]), k); U.uPar.value += ((tom.par || 0) - U.uPar.value) * k; U.uCanto.value += (tom.canto - U.uCanto.value) * k; U.uPe.value += (tom.pe - U.uPe.value) * k; }
    U.uT.value = calmo ? 2 : 2 + t * 0.085; U.uF.value = forca; U.uP.value.set(V.w, V.h); a.set(ativo ? p.sx / V.h : 0.1, ativo ? p.sy / V.h : 0.15); U.uM.value.lerp(a, 1 - Math.exp(-3.2 * dt)); } };
}
