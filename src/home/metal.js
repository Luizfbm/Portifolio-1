import * as THREE from 'three';
import { toque } from './nucleo.js';
/* "luiz" escrito num traço só */
export const TRACO = [[-3.9, -0.3, 0.1], [-3.35, -0.22, 0.06], [-2.78, 0.4, 0], [-2.42, 1.3, -0.1], [-2.6, 1.84, -0.14], [-2.96, 1.5, 0], [-2.98, 0.6, 0.14], [-2.78, -0.3, 0.2], [-2.38, -0.6, 0.12], [-1.98, -0.25, 0], [-1.84, 0.28, -0.1], [-1.66, 0.52, -0.06], [-1.48, 0.28, 0.06], [-1.46, -0.22, 0.12], [-1.16, -0.6, 0.1], [-0.8, -0.3, 0], [-0.68, 0.26, -0.1], [-0.5, 0.52, -0.06], [-0.32, 0.28, 0.06], [-0.3, -0.22, 0.12], [0, -0.6, 0.1], [0.36, -0.3, 0], [0.48, 0.26, -0.1], [0.66, 0.52, -0.06], [0.84, 0.28, 0.06], [0.86, -0.22, 0.12], [1.12, -0.58, 0.1], [1.46, -0.3, 0], [1.72, 0.3, -0.06], [2.1, 0.5, -0.04], [2.5, 0.36, 0.02], [2.42, 0.02, 0.1], [2.02, -0.34, 0.12], [2.08, -0.62, 0.1], [2.6, -0.58, 0.04], [3.2, -0.4, -0.04], [3.8, 0.12, -0.1]];
export function ambiente(r) {
  const c = new THREE.Scene(); c.background = new THREE.Color('#1c2026');
  const luz = (w, h, x, y, z, cor, f) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(f), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); c.add(m); };
  luz(7, 1.2, 0, 6, 1.5, '#ffffff', 9); luz(0.7, 6, -6, 1.5, 2, '#d9ecff', 6); luz(0.7, 6, 6, 1, 1, '#ffe3cc', 5); luz(5, 0.6, 1, -5, 3, '#c9c4ff', 2.4); luz(2, 0.4, 2, 3, 6, '#ffffff', 4);
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(c, 0.02).texture; p.dispose(); return t;
}
export const TAMBOR_V = /* glsl */ `uniform float uGiro, uR; uniform vec2 uTam; varying vec2 vUv; varying float vA;
void main(){ vUv = uv; float a = uGiro + (uv.y - 0.5) * uTam.y / uR; vA = a; vec3 p = vec3((uv.x - 0.5) * uTam.x, sin(a) * uR + uR * 0.09, uR * (1.0 - cos(a)) - uR * 0.12 + 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
export const TAMBOR_F = /* glsl */ `uniform sampler2D uMapa; uniform float uVel, uForca; uniform vec2 uMouse; varying vec2 vUv; varying float vA;
void main(){ float b = smoothstep(0.34, 0.95, abs(vA)); vec2 d = vUv - uMouse; float m = exp(-dot(d, d) * 9.0) * uForca;
 vec2 ab = vec2((vUv.x - 0.5) * 0.026 * b, 0.016 * b * sign(vA) + uVel * 0.0003) + d * m * 0.035; vec2 uv = vUv - d * m * 0.07; vec3 c = vec3(0.0), w = vec3(0.0);
 for (int i = 0; i < 8; i++) { float t = float(i) / 7.0; vec3 k = clamp(1.0 - abs(t - vec3(0.0, 0.5, 1.0)) * 2.0, 0.0, 1.0); c += texture2D(uMapa, clamp(uv + ab * (t - 0.5), 0.0, 1.0)).rgb * k; w += k; }
 c /= w; float g = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(c, vec3(g), b * 0.85) * (1.0 - smoothstep(0.35, 1.15, abs(vA)) * 0.88);
 gl_FragColor = vec4(c, 1.0);
 #include <colorspace_fragment>
}`;


export function fazMetal() {
  const curva = new THREE.CatmullRomCurve3(TRACO.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const mat = new THREE.MeshPhysicalMaterial({ color: '#eef0f3', metalness: 1, roughness: 0.16, iridescence: 0.55, iridescenceIOR: 1.7, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 420, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.7 });
  const u = { uT: { value: 0 }, uToque: { value: new THREE.Vector3(99, 99, 0) }, uEmp: { value: 0 } };
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT, uEmp; uniform vec3 uToque;').replace('#include <begin_vertex>', `vec3 transformed = vec3(position);
    transformed.y += sin(position.x * 1.3 + uT * 1.1) * 0.05; transformed.z += cos(position.x * 1.7 + uT * 0.9) * 0.07;
    vec3 dd = transformed - uToque; float ff = exp(-dot(dd.xy, dd.xy) * 1.5) * uEmp; transformed.xy += normalize(dd.xy + 0.0001) * ff * 0.32; transformed.z += ff * 0.55;`); };
  const nome = new THREE.Group(); nome.add(new THREE.Mesh(new THREE.TubeGeometry(curva, toque ? 260 : 460, 0.19, toque ? 14 : 24), mat));
  for (const p of [TRACO[0], TRACO.at(-1)]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 18), mat); e.position.set(...p); nome.add(e); }
  return { nome, u };
}
