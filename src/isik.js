import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { ortak } from './cephe.js';

const RAD = Math.PI / 180, EN = 41;
// Gerçek enlem, 20 Ağustos civarı güneş yolu (yükselim 12 derece). saat: güneş saati
export function gunes(saat, dek = 12) { const H = (saat - 12) * 15 * RAD, f = EN * RAD, d = dek * RAD, sy = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H), dogu = -Math.cos(d) * Math.sin(H), kuzey = Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(H); return new THREE.Vector3(dogu, sy, -kuzey).normalize(); }
const ara = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const SIS = [[-0.3, '#17141a'], [-0.1, '#1f2130'], [-0.02, '#5b4d58'], [0.06, '#cfa487'], [0.2, '#bccad4'], [0.6, '#b4cbdd'], [1, '#b0cbe0']].map(([a, c]) => [a, new THREE.Color(c)]);

export class Isik {
  constructor(r, sahne, az) {
    this.r = r; this.sahne = sahne; const g = (this.g = new THREE.DirectionalLight('#fff', 3)); g.castShadow = true; g.shadow.mapSize.setScalar(az ? 2048 : 4096); Object.assign(g.shadow.camera, { left: -620, right: 620, top: 520, bottom: -520, near: 100, far: 2600 }); g.shadow.bias = -0.0004; g.shadow.normalBias = 0.6; g.shadow.radius = 2.2;
    r.shadowMap.autoUpdate = false; g.target.position.set(-120, 0, -60); this.gok = new Sky(); this.gok.scale.setScalar(8000);
    // gece göğü: ufukta şehir parıltısı, yukarıda koyu mavi ve yıldızlar
    const f = this.gok.material; f.uniforms.uGece = ortak.uGece; f.fragmentShader = f.fragmentShader.replace('void main() {', 'uniform float uGece;\nvoid main() {').replace('#include <tonemapping_fragment>', `{ float y = max(0., direction.y); vec3 g = mix(vec3(.11, .075, .07), vec3(.013, .026, .072), 1. - exp(-y * 7.)); vec2 q = direction.xz / (y + .35) * 190.; vec2 c = floor(q); float s = step(.9965, hash(c)) * smoothstep(.35, .0, length(fract(q) - .5)) * smoothstep(.08, .4, y);
      gl_FragColor.rgb += uGece * (g + s * .55 * hash(c + 3.)); }\n#include <tonemapping_fragment>`); const u = this.gok.material.uniforms; u.rayleigh.value = 1.5; u.mieCoefficient.value = 0.004; u.cloudCoverage.value = 0.36; u.cloudDensity.value = 0.45; u.cloudElevation.value = 0.5;
    this.dolgu = new THREE.HemisphereLight('#c3cbd8', '#8a7660', 0); sahne.add(g, g.target, this.gok, this.dolgu); sahne.fog = new THREE.FogExp2('#b9cbd8', 0.00019); this.pm = new THREE.PMREMGenerator(r); this.sis = new THREE.Color(); this.pozlama = 0.6; this.son = null;
  }
  // tam = true: gölge ve yansıma haritası da yenilenir (pahalı)
  ayarla(saat, tam = true) {
    const s = gunes(saat), e = s.y, gun = ara(e, -0.06, 0.12), gece = 1 - ara(e, -0.09, 0.13); this.s = s; this.gece = gece; ortak.uGece.value = gece;
    this.gok.material.uniforms.sunPosition.value.copy(s);
    const ay = e < -0.03; this.g.position.copy(ay ? new THREE.Vector3(-0.45, 0.72, 0.5).normalize() : s.clone().setY(Math.max(0.05, s.y)).normalize()).multiplyScalar(1300).add(this.g.target.position);
    if (ay) { this.g.color.set('#8ea6d8'); this.g.intensity = 0.22 * ara(-e, 0.03, 0.2); } else { this.g.color.set('#ff8a45').lerp(new THREE.Color('#fff1de'), ara(e, 0, 0.42)); this.g.intensity = (6.4 + 6 * ara(e, 0.3, 0.8)) * ara(e, -0.03, 0.3); }
    this.dolgu.intensity = 0.3 + 1.1 * ara(e, 0.1, 0.6) + 0.35 * gece; this.sahne.environmentIntensity = 1 - 0.35 * ara(e, 0.2, 0.8); let i = 0; while (i < SIS.length - 2 && SIS[i + 1][0] < e) i++; this.sis.copy(SIS[i][1]).lerp(SIS[i + 1][1], Math.min(1, Math.max(0, (e - SIS[i][0]) / (SIS[i + 1][0] - SIS[i][0])))); this.sahne.fog.color.copy(this.sis).multiplyScalar(1 / (this.pozlama = 0.40 - 0.2 * ara(e, 0.12, 0.75) + 0.55 * gece));
    this.r.toneMappingExposure = this.pozlama; if (tam) this.yansit();
  }
  yansit() {
    this.r.shadowMap.needsUpdate = true; const u = this.gok.material.uniforms, sh = u.showSunDisc.value; u.showSunDisc.value = 0; const sis = this.sahne.fog, gizle = this.gizli?.filter((o) => o.visible) ?? []; gizle.forEach((o) => { o.visible = false; });
    // kampüsün ortasından gökyüzü ve silüet: camlarda gerçek komşular görünür
    const y = this.pm.fromScene(this.sahne, 0, 1, 9000, { size: 256, position: new THREE.Vector3(-20, 95, 20) }); this.son?.dispose(); this.son = y; this.sahne.environment = y.texture; this.sahne.fog = sis; u.showSunDisc.value = sh; gizle.forEach((o) => { o.visible = true; });
  }
}

// Sahne + ortam gölgesi: derinlikten hesaplanır, tek geçiş
export class SahneGecisi extends Pass {
  constructor(sahne, kam, ornek) {
    super(); this.sahne = sahne; this.kam = kam; this.h = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: ornek }); this.h.depthTexture = new THREE.DepthTexture(4, 4, THREE.FloatType);
    this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: this.h.texture }, d: { value: this.h.depthTexture }, P: { value: new THREE.Matrix4() }, I: { value: new THREE.Matrix4() }, b: { value: new THREE.Vector2() }, guc: { value: 1 } },
      vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: /* glsl */`varying vec2 v; uniform sampler2D t, d; uniform mat4 P, I; uniform vec2 b; uniform float guc;
        vec3 K(vec2 q) { vec4 p = I * vec4(vec3(q, texture2D(d, q).r) * 2. - 1., 1.); return p.xyz / p.w; }
        void main() { vec4 c = texture2D(t, v); float z = texture2D(d, v).r; float ao = 1.;
          if (guc > 0. && z < .99999) { vec3 p = K(v); vec2 e = 1. / b;
            vec3 r = K(v + vec2(e.x, 0.)) - p, l = p - K(v - vec2(e.x, 0.)), u = K(v + vec2(0., e.y)) - p, a = p - K(v - vec2(0., e.y));
            vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(a.z) ? u : a)); float top = 0., D = -p.z;
            float f = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832;
            for (int k = 0; k < 2; k++) { float R = k == 0 ? min(1.6, D * .06) : min(14., D * .12), px = R * P[1][1] / D * .5; float s = 0.;
              for (int i = 0; i < 7; i++) { float g = sqrt((float(i) + .5) / 7.), h = f + float(i) * 2.39996; vec2 q = v + vec2(cos(h) * P[0][0] / P[1][1], sin(h)) * g * px; vec3 w = K(q) - p; float L = length(w); s += max(0., dot(w, n) / (L + .001) - .12 - .0006 * D / R) * smoothstep(R * 2., R * .6, L); }
              top += s / 7.; }
            ao = mix(clamp(1. - top * 1.15 * guc, .25, 1.), 1., smoothstep(500., 1500., D)); }
          gl_FragColor = vec4(ao, 0., 0., 1.); }` });
    this.a = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.b = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: this.h.texture }, d: { value: this.h.depthTexture }, a: { value: this.a.texture }, b: this.m.uniforms.b, yz: { value: new THREE.Vector2() }, hiz: { value: 0 } }, vertexShader: this.m.vertexShader,
      fragmentShader: /* glsl */`varying vec2 v; uniform sampler2D t, d, a; uniform vec2 b, yz; uniform float hiz;
        float U(vec2 q) { return yz.x * yz.y / (yz.y - texture2D(d, q).r * (yz.y - yz.x)); }
        void main() { vec4 c = texture2D(t, v); float z = U(v), s = 0., w = 0.;
          // hız bulanıklığı: kaçış noktasından dışa doğru, ortası net kalır
          if (hiz > .01) { vec2 m = vec2(.5, .52), q = v - m; float k = smoothstep(.2, .66, length(q * vec2(1., .82))) * hiz, h = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (k > .004) { for (int i = 0; i < 8; i++) c.rgb += min(texture2D(t, m + q * (1. - k * .17 * (float(i) + h) / 8.)).rgb, vec3(6.)); c.rgb /= 9.; } }
          for (int i = 0; i < 16; i++) { vec2 q = v + (vec2(float(i % 4), float(i / 4)) - 1.5) * 1.25 / b; float k = max(.001, 1. - abs(U(q) - z) / (z * .012 + .04)); s += texture2D(a, q).r * k; w += k; }
          float ao = s / w; c.rgb *= 1. + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .02; if (z < 5e3) c.rgb = max(vec3(0.), mix(vec3(dot(c.rgb, vec3(.3, .59, .11))), c.rgb, 1.22));
          gl_FragColor = vec4(c.rgb * mix(vec3(ao), vec3(1.), .25 * ao * clamp(dot(c.rgb, vec3(.3)), 0., 1.)), 1.); }` });
    this.q = new FullScreenQuad(this.m); this.q2 = new FullScreenQuad(this.b);
  }
  setSize(w, h) { this.h.setSize(w, h); this.a.setSize(w, h); this.m.uniforms.b.value.set(w, h); }
  render(r, yaz) { r.setRenderTarget(this.h); r.clear(); r.render(this.sahne, this.kam); this.m.uniforms.P.value.copy(this.kam.projectionMatrix); this.m.uniforms.I.value.copy(this.kam.projectionMatrixInverse); this.b.uniforms.yz.value.set(this.kam.near, this.kam.far); r.setRenderTarget(this.a); this.q.render(r); r.setRenderTarget(this.renderToScreen ? null : yaz); this.q2.render(r); }
}
