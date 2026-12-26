import * as THREE from 'three';

// Cephe türleri: [kat m, aks m, dikme m, parapet m], cam rengi, yanma oranı, camın aynalığı
export const TUR = [
  [[4, 4, 0, 0], '#000000', 0, 0],            // 0 düz yüzey
  [[4.2, 1.5, 0.12, 0.9], '#7f9f9b', 0.3, 0.86],  // 1 TCMB yeşilimsi cam
  [[4.1, 1.6, 0.07, 0.5], '#9caab2', 0.34, 0.9],  // 2 Ziraat gri mavi cam
  [[4.1, 1.55, 0.1, 0.45], '#6f8c98', 0.32, 0.88],  // 3 Halkbank çelik mavisi
  [[4.1, 1.7, 0.08, 0.35], '#66807d', 0.26, 0.66],  // 4 VakıfBank gri yeşil
  [[4, 2.9, 1.0, 1.1], '#6f8596', 0.42, 0.8],      // 5 taş ızgara ofis
  [[4.4, 3.2, 0.7, 0.8], '#6d8a9c', 0.55, 0.82],   // 6 kaide
  [[3.1, 3.6, 1.9, 1.5], '#5b6b78', 0.24, 0.55],    // 7 konut
  [[3.6, 1.8, 0.16, 0.9], '#64839a', 0.34, 0.85],  // 8 şehir ofisi
  [[1.25, 1.6, 0.09, 0.09], '#8fb0b8', 0.22, 0.75], // 9 ışıklık
  [[4.6, 1.9, 0.1, 0.12], '#7d8d98', 0.7, 0.7],   // 10 zemin kat vitrini
  [[4.1, 1.5, 0.05, 0.3], '#4a5a5c', 0.34, 0.8],   // 11 D, E, F koyu yeşil gri cam
  [[3.6, 1.45, 0.08, 0.5], '#4b7a7e', 0.3, 0.7],   // 12 C turkuaz cam
  [[4.1, 1.6, 0.12, 0.4], '#4b586c', 0.32, 0.85],  // 13 B koyu mavi cam
];
export const ortak = { uGece: { value: 0 }, uZaman: { value: 0 }, uFar: { value: new THREE.Vector4() }, uFarY: { value: 0 } };

export function cepheMalzemesi() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 });
  const u = { uK: { value: TUR.map((t) => new THREE.Vector4(...t[0])) }, uC: { value: TUR.map((t) => new THREE.Color(t[1])) }, uL: { value: TUR.map((t) => new THREE.Vector2(t[2], t[3])) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, ortak, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aF; attribute vec3 aS; varying vec3 vF; varying vec3 vS; varying vec3 vW; varying vec3 vNW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = aF; vS = aS; vW = position; vNW = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
      #define NT ${TUR.length}
      varying vec3 vF; varying vec3 vS; varying vec3 vW; varying vec3 vNW;
      uniform vec4 uK[NT]; uniform vec3 uC[NT]; uniform vec2 uL[NT]; uniform float uGece;
      float cam = 0.0, uzak = 0.0; vec2 oda = vec2(0.0); vec3 isima = vec3(0.0); vec2 lk = vec2(0.0);
      float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      // x ekseninde, periyodu 1 olan [0,w] bandının piksel genişliğine göre süzülmüş kapsaması
      float serit(float x, float w, float fw) { fw = max(fw, 1e-4); float a = x - fw * .5, b = x + fw * .5;
        return clamp(((floor(b) * w + min(fract(b), w)) - (floor(a) * w + min(fract(a), w))) / fw, 0., 1.); }`)
      .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
      int tur = int(vS.x + .5);
      if (tur > 0) {
        vec4 k = uK[tur]; lk = uL[tur];
        float aks = vF.z / max(1., floor(vF.z / k.y + .5));     // aks cepheye tam bölünür
        vec2 p = vec2(vF.x / aks, vF.y / k.x), fw = fwidth(p);
        uzak = smoothstep(.35, 1.1, max(fw.x, fw.y));
        float dm = serit(p.x + .5 * k.z / aks, k.z / aks, fw.x), sp = serit(p.y, k.w / k.x, fw.y);
        cam = (1. - dm) * (1. - sp); oda = floor(p);
        vec2 f = fract(p); vec3 tint = uC[tur];
        // iç mekân: bakış ışını oda kutusuyla kesişir
        vec3 T = normalize(cross(vec3(0., 1., 0.), vNW)), V = normalize(vW - cameraPosition);
        vec3 r = vec3(dot(V, T), V.y, max(.02, -dot(V, vNW)));
        vec2 grup = vec2(floor(oda.x / 3.), oda.y);
        vec3 o = vec3((fract(p.x / 3.)) * 3. * aks, f.y * k.x, 0.), B = vec3(3. * aks, k.x, 6.);
        vec3 t3 = (mix(vec3(0.), B, step(0., r)) - o) / r; t3.z = B.z / r.z;
        float t = min(t3.x, min(t3.y, t3.z)); vec3 q = o + r * t;
        float a = h21(grup + vS.y * 17.3), yan = step(h21(grup * 1.7 + vS.y * 5.1 + 3.), lk.x * (.25 + 1.5 * h21(vec2(floor(oda.y / 2.), vS.y))));
        vec3 ic = mix(vec3(1., .47, .13), vec3(1., .74, .38), h21(grup + 9.));
        float yuz = t == t3.y ? (r.y > 0. ? 1.15 + 1.6 * step(.72, fract(q.x / 1.8)) * step(.3, fract(q.z / 1.5)) : .32) : (t == t3.z ? .62 - .22 * step(q.y, 1.1) * step(.4, h21(floor(q.xx * 1.4) + grup)) : .5);
        yuz *= mix(1., .55, t * .08);
        float perde = step(.78, h21(oda + vS.y)) * step(.45, f.y);
        float yak = mix(yan * mix(yuz, .8, perde), lk.x * .55, uzak);
        isima = ic * yak * cam * uGece * 1.5 * (.35 + 1. * a);
        diffuseColor.rgb = mix(diffuseColor.rgb, tint * (.8 + .35 * mix(h21(oda + 4.), .5, uzak)), cam);
        // gündüz camın ardındaki açık tonlu oda, dik bakışta sezilir
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (.55 + .8 * yuz), cam * (1. - uzak) * .45 * r.z);
      }
      // gece cephe aydınlatması: tabandan yukarı sönen sıcak ışık
      isima += diffuseColor.rgb * (1. - cam) * vec3(1., .56, .2) * vS.z * uGece * 1.5 * (tur > 0 || vNW.y < .5 ? exp(-max(0., vF.y) / 22.) : .12);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .07 + .1 * uzak, cam);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = cam * lk.y;')
      .replace('#include <normal_fragment_maps>', /* glsl */`
        if (cam > .01) { vec2 e = (vec2(h21(oda + vS.y), h21(oda.yx + 7. + vS.y)) - .5) * .022 * (1. - uzak); normal = normalize(normal + cam * (viewMatrix * vec4(e.x, e.y, e.x, 0.)).xyz); }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += isima;');
  };
  return m;
}
