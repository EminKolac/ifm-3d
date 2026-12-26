import * as THREE from 'three';
import { ortak } from './cephe.js';

// Lastik dumanı, kıvılcım, fren izi ve boost ışık izi. Hepsi üç çizim çağrısı
const N = 220, IZ = 700, KUY = 22;
export function efekt() {
  const G = new THREE.Group(), g = new THREE.BufferGeometry(), at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(n * k), k); a.setUsage(THREE.DynamicDrawUsage); return a; };
  const K = Array.from({ length: N }, () => ({ o: 0 })), yer = at(N, 3), bil = at(N, 4); let sira = 0; g.setAttribute('position', yer); g.setAttribute('bil', bil);
  // bil: boy (m), örtme, tür (0 duman, 1 kıvılcım), sıcaklık
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uB: { value: 800 }, uGece: ortak.uGece },
    vertexShader: 'attribute vec4 bil; varying vec4 vB; uniform float uB; void main() { vB = bil; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = bil.y > 0. ? min(420., bil.x * uB * projectionMatrix[1][1] / max(.5, -p.z)) : 0.; }',
    fragmentShader: 'varying vec4 vB; uniform float uGece; void main() { vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1. || vB.y <= 0.) discard; float a = vB.y * (vB.z > .5 ? pow(1. - r, 3.) : (1. - r) * (1. - r)); if (vB.z > .5) gl_FragColor = vec4(vec3(1., .55, .18) * a * 16., 0.); else gl_FragColor = vec4(mix(vec3(2.2), vec3(.32, .29, .27), uGece) * a, a); }' });
  const nokta = new THREE.Points(g, pm); nokta.frustumCulled = false; nokta.renderOrder = 5;
  const at1 = (x, y, z, vx, vy, vz, boy, buyu, omur, ort, tur) => { Object.assign(K[sira], { x, y, z, vx, vy, vz, boy, buyu, o: omur, O: omur, ort, tur }); sira = (sira + 1) % N; };
  // fren izi: iki arka tekerlek için dörtgen şeritler, halka tampon
  const ig = new THREE.BufferGeometry(), ip = at(IZ * 8, 3), ia = at(IZ * 8, 1), ii = []; for (let i = 0; i < IZ * 2; i++) { const b = i * 4; ii.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } ig.setAttribute('position', ip); ig.setAttribute('al', ia); ig.setIndex(ii); let iz = 0, on = null;
  const im = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, vertexShader: 'attribute float al; varying float vA; void main() { vA = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float vA; void main() { gl_FragColor = vec4(.01, .01, .012, vA); }' }), izler = new THREE.Mesh(ig, im); izler.frustumCulled = false; izler.renderOrder = 3;
  // boost: stopların arkasında uzayan ışık şeritleri
  const kg = new THREE.BufferGeometry(), kp = at(KUY * 4, 3), ka = at(KUY * 4, 1), ki = []; for (let t = 0; t < 2; t++) for (let i = 0; i < KUY - 1; i++) { const b = (t * KUY + i) * 2; ki.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } kg.setAttribute('position', kp); kg.setAttribute('al', ka); kg.setIndex(ki); const gecmis = [];
  const km = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { g: { value: 0 } }, vertexShader: im.vertexShader, fragmentShader: 'varying float vA; uniform float g; void main() { gl_FragColor = vec4(vec3(1., .2, .05) * 3.2 * vA * vA * g, 1.); }' }), kuyruk = new THREE.Mesh(kg, km); kuyruk.frustumCulled = false; kuyruk.renderOrder = 6;
  G.add(izler, nokta, kuyruk); let boost = 0, birik = 0;
  function adim(dt, D, tekerY) {
    const s = Math.sin(D.a), c = Math.cos(D.a), P = (i, y, h = 0) => [D.p.x + s * i - c * y, D.p.y + h, D.p.z + c * i + s * y], kay = Math.abs(D.yan) + (D.el && D.v > 6 ? 4 : 0), kayar = !D.hava && kay > 2.6 && D.v > 4;
    birik += dt * (kayar && D.yol ? Math.min(110, 24 + kay * 7) : !D.yol && D.v > 7 && !D.hava ? 22 : 0); while (birik > 1) { birik--; const [x, y, z] = P(-1.4 - Math.random() * 0.4, Math.random() < 0.5 ? 0.8 : -0.8, 0.12); at1(x, y, z, (Math.random() - 0.5) * 1.6 + s * D.v * 0.12, 0.5 + Math.random(), (Math.random() - 0.5) * 1.6 + c * D.v * 0.12, 0.8, 3.1, 0.9 + Math.random() * 0.8, D.yol ? 0.36 : 0.16, 0); }
    if (kayar && D.yol) { const yeni = [0.79, -0.79].map((y) => [P(-1.4, y - 0.1), P(-1.4, y + 0.1)].map(([x, , z]) => [x, tekerY(x, z) + 0.035, z])); if (on) for (let t = 0; t < 2; t++) { const b = iz * 4, a = Math.min(0.62, kay * 0.075); [on[t][0], on[t][1], yeni[t][0], yeni[t][1]].forEach((q, k) => { ip.setXYZ(b + k, ...q); ia.setX(b + k, a); }); iz = (iz + 1) % (IZ * 2); } on = yeni; ip.needsUpdate = ia.needsUpdate = true; } else on = null;
    for (let i = 0; i < N; i++) { const k = K[i]; if (k.o <= 0) { if (bil.getY(i)) bil.setY(i, 0); continue; } k.o -= dt; const f = Math.exp(-dt * (k.tur ? 0.6 : 2)); k.vx *= f; k.vz *= f; if (k.tur) k.vy -= 14 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; k.boy += k.buyu * dt; const t = Math.max(0, k.o / k.O); yer.setXYZ(i, k.x, k.y, k.z); bil.setXYZW(i, k.boy, k.ort * (k.tur ? t : t * Math.min(1, (1 - t) * 8)), k.tur, 0); } yer.needsUpdate = bil.needsUpdate = true;
    boost += ((D.boost ? 1 : 0) - boost) * Math.min(1, dt * 6); km.uniforms.g.value = boost; kuyruk.visible = boost > 0.02; gecmis.unshift([P(-2.3, 0.62, 0.82), P(-2.3, -0.62, 0.82)]); if (gecmis.length > KUY) gecmis.pop(); if (kuyruk.visible) { for (let t = 0; t < 2; t++) for (let i = 0; i < KUY; i++) { const q = (gecmis[i] ?? gecmis.at(-1))[t], b = (t * KUY + i) * 2, w = 0.03 * (1 - i / KUY) + 0.004; kp.setXYZ(b, q[0] - c * w, q[1], q[2] + s * w); kp.setXYZ(b + 1, q[0] + c * w, q[1], q[2] - s * w); ka.setX(b, 1 - i / (KUY - 1)); ka.setX(b + 1, 1 - i / (KUY - 1)); } kp.needsUpdate = ka.needsUpdate = true; }
  }
  const kivilcim = (x, y, z, n, vx = 0, vz = 0) => { for (let i = 0; i < n; i++) at1(x, y, z, vx + (Math.random() - 0.5) * 9, 1 + Math.random() * 5, vz + (Math.random() - 0.5) * 9, 0.03 + Math.random() * 0.035, 0, 0.3 + Math.random() * 0.45, 1, 1); };
  const sifirla = () => { on = null; gecmis.length = 0; boost = 0; for (const k of K) k.o = 0; };
  return { G, adim, kivilcim, sifirla, olcek: (h) => { pm.uniforms.uB.value = h / 2; } };
}
