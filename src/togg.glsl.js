// Togg T10F 4More Kehribar'ın yüzey ayrıntıları: gövde tek parça, camlar, farlar, ızgara ve çıtalar aracın kendi koordinatlarında çizilir (m, ön +z).
// Yerleşim resmî ve Commons fotoğraflarından göz ölçüsüyle alındı; kaynaklar docs/FOTO_KAYNAKLAR.md içinde.
export const bildir = /* glsl */`
varying vec3 vY; varying vec3 vB; varying float vBol; uniform vec3 uOn; uniform vec3 uArka;
float ic(float s) { float w = fwidth(s) * 0.7 + 0.0005; return 1.0 - smoothstep(-w, w, s); }
float kutuS(vec2 p, vec2 m, vec2 y, float r) { vec2 q = abs(p - m) - y + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float cizgi(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)); }
`;
export const renk = /* glsl */`
vec3 kr = diffuseColor.rgb, isi = vec3(0.0); float kp = 0.34, km = 0.3, kc = 1.0;
{
  #define KAT(c, p, m, k, a) { float A = clamp(a, 0.0, 1.0); kr = mix(kr, c, A); kp = mix(kp, p, A); km = mix(km, m, A); kc = mix(kc, k, A); }
  const vec3 SIYAH = vec3(0.006), MAT = vec3(0.014), CAM = vec3(0.004, 0.006, 0.008), BAKIR = vec3(0.75, 0.29, 0.1), KROM = vec3(0.5);
  float x = abs(vY.x), y = vY.y, z = vY.z;
  if (vBol < 0.5) {
    // çamurluk ağızları
    float te = min(length(vec2(z - 1.5, y - 0.36)), length(vec2(z + 1.39, y - 0.36)));
    if (x > 0.5 && te < 0.405) discard;
    float yan = smoothstep(0.55, 0.75, abs(vB.x)), on = step(0.0, z) * (1.0 - step(0.86, abs(vB.x))), ar = step(z, 0.0) * (1.0 - step(0.86, abs(vB.x)));
    KAT(MAT, 0.75, 0.0, 0.0, yan * step(0.5, x) * ic(te - 0.418))
    // kapı aralıkları, sac çizgileri, şarj kapağı, marşpiyel
    float ka = min(abs(z - 0.86 + 0.1 * smoothstep(0.75, 0.3, y)), abs(z + 0.17));
    ka = min(ka, abs(z + 1.0 + 0.24 * smoothstep(0.45, 0.95, y) - 0.1 * smoothstep(0.75, 0.98, y)));
    KAT(SIYAH, 0.8, 0.0, 0.0, yan * ic(ka - 0.0035) * step(0.33, y) * 0.9)
    if (vY.x < 0.0) KAT(SIYAH, 0.8, 0.0, 0.0, yan * ic(abs(kutuS(vec2(z, y), vec2(1.04, 0.79), vec2(0.105, 0.085), 0.03)) - 0.0025) * 0.8)
    KAT(MAT, 0.6, 0.0, 0.15, ic(y - 0.305 - 0.02 * smoothstep(-0.5, -1.0, z)) * yan)
    // kaput: iki kırım ve ağız çizgisi
    float ust = smoothstep(0.6, 0.8, vB.y);
    KAT(SIYAH, 0.8, 0.0, 0.0, ust * step(0.9, z) * ic(abs(x - 0.755 + 0.05 * (z - 1.0)) - 0.003) * step(z, 2.05) * 0.9)
    // ön yüz
    float gz = kutuS(vec2(x, y), vec2(0.0, 0.69), vec2(0.6 - 0.75 * max(0.0, 0.72 - y), 0.106), 0.035);
    KAT(SIYAH, 0.12, 0.2, 1.0, on * ic(gz))
    float sr = fract((y - 0.575) / 0.034), kis = 0.24 + 0.09 * sin(floor((y - 0.575) / 0.034) * 2.3);
    KAT(KROM, 0.25, 0.9, 1.0, on * ic(gz + 0.02) * ic(abs(sr - 0.5) * 0.034 - 0.0028) * smoothstep(kis, kis + 0.12, x))
    float alt = kutuS(vec2(x, y), vec2(0.0, 0.345), vec2(0.62 - 1.7 * max(0.0, y - 0.29), 0.075), 0.02);
    KAT(MAT, 0.5, 0.0, 0.3, on * ic(alt))
    KAT(vec3(0.05), 0.35, 0.3, 0.6, on * ic(alt + 0.012) * ic(abs(fract((y - 0.28) / 0.036) - 0.5) * 0.036 - 0.004))
    KAT(MAT, 0.6, 0.0, 0.15, step(1.6, z) * ic(y - 0.268))
    KAT(BAKIR, 0.3, 0.7, 1.0, on * ic(abs(y - 0.252) - 0.0095) * ic(x - 0.43))
    // farlar: köşeden yana dolanır
    float s = x + max(0.0, 2.22 - z) * 0.9, fa = max(max(0.745 + 0.10 * (s - 0.55) - 0.07 * smoothstep(0.75, 0.5, s) - y, y - 0.808 - 0.11 * (s - 0.55)), max(0.5 - s + (0.79 - y) * 0.6, s - 1.24 + (0.91 - y) * 0.9));
    float fv = step(1.2, z) * step(0.45, x);
    KAT(CAM, 0.05, 0.3, 1.0, fv * ic(fa))
    KAT(vec3(0.35), 0.2, 0.9, 1.0, fv * ic(fa + 0.014) * ic(abs(fract(s * 9.0) - 0.5) - 0.32) * ic(abs(y - 0.766 - 0.105 * (s - 0.55)) - 0.014) * ic(s - 0.98))
    isi += uOn * 0.55 * fv * ic(fa + 0.008) * ic(abs(y - 0.8 - 0.11 * (s - 0.55)) - 0.0055);
    // gündüz farı: "Γ" biçimi, içinde siyah hava kanalı
    vec2 q = vec2(s, y); float drl = min(cizgi(q, vec2(0.6, 0.545), vec2(0.86, 0.545)), cizgi(q, vec2(0.86, 0.545), vec2(0.89, 0.345)));
    float cep = max(max(y - 0.545, 0.36 - y), max(s - 0.88, 0.665 - s + (0.46 - y) * 0.0 + abs(y - 0.455) * 0.9));
    KAT(MAT, 0.6, 0.0, 0.2, fv * ic(cep)) KAT(SIYAH, 0.3, 0.0, 1.0, fv * ic(drl - 0.021)) KAT(vec3(0.8), 0.3, 0.0, 1.0, fv * ic(drl - 0.0115))
    isi += uOn * fv * ic(drl - 0.0115);
    // arka yüz: bütün boy ışık bandı, siyah tampon altı
    float r = x + max(0.0, z + 2.3) * 0.9, gen = smoothstep(0.38, 0.5, x), bant = max(abs(y - 0.885 + 0.012 * gen) - 0.022 - 0.03 * gen, r - 0.98 + (y - 0.86) * 0.8), av = step(z, -1.75);
    KAT(vec3(0.02, 0.003, 0.003), 0.08, 0.2, 1.0, av * ic(bant))
    KAT(vec3(0.12, 0.004, 0.003), 0.2, 0.0, 1.0, av * ic(bant + 0.012) * step(0.44, x) * ic(abs(fract(s * 22.0) - 0.5) - 0.3))
    isi += uArka * av * (ic(max(abs(y - 0.893) - 0.007, r - 0.95)) + 0.35 * ic(max(abs(y - 0.852) - 0.006, r - 0.9)) * step(0.46, x));
    KAT(SIYAH, 0.8, 0.0, 0.0, ar * step(z, -2.0) * 0.85 * ic(abs(kutuS(vec2(x, y), vec2(0.0, 0.9), vec2(0.62, 0.26), 0.05)) - 0.003) * step(y, 0.83))
    float etek = y - 0.36 - 0.17 * smoothstep(0.62, 0.34, x);
    KAT(MAT, 0.65, 0.0, 0.1, av * ic(etek))
    KAT(vec3(0.25, 0.004, 0.003), 0.25, 0.0, 1.0, av * ic(max(abs(y - 0.335) - 0.012, abs(x - 0.64) - 0.13)))
    KAT(MAT, 0.6, 0.0, 0.1, av * ic(kutuS(vec2(r, y), vec2(0.93, 0.5), vec2(0.03 , 0.07), 0.025)))
  } else if (vBol < 1.5) {
    // yan cam: üstte siyah tavan, bakır çıta, siyah çerçeve, cam; arkada boyalı direk
    float e = vB.x, cam = max(max(0.052 - e, 0.992 - y), -1.47 + 0.75 * (y - 0.99) - z), cer = max(0.02 - e, max(0.965 - y, -1.5 + 0.75 * (y - 0.99) - z));
    KAT(SIYAH, 0.35, 0.0, 0.8, ic(cer)) KAT(CAM, 0.04, 0.35, 1.0, ic(cam))
    KAT(SIYAH, 0.15, 0.1, 1.0, ic(cam) * max(ic(abs(z + 0.17 + 0.12 * (y - 1.0)) - 0.055), ic(abs(z + 1.0 + 0.1 * (y - 1.0)) - 0.014)))
    KAT(SIYAH, 0.12, 0.1, 1.0, ic(e - 0.014)) KAT(BAKIR, 0.3, 0.7, 1.0, ic(abs(e - 0.021) - 0.0085) * step(-2.03, z))
  } else {
    // tavan ve arka cam siyah, ön cam biraz daha açık
    float on = max(0.12 + 0.22 * vB.x * vB.x * -1.0 - z, abs(vB.x) - 0.93);
    KAT(SIYAH, 0.09, 0.15, 1.0, 1.0) KAT(vec3(0.02, 0.028, 0.034), 0.03, 0.4, 1.0, ic(on))
    float ac = max(max(z + 0.98 + 0.1 * vB.x * vB.x, -2.12 - z), abs(vB.x) - 0.9); KAT(CAM, 0.03, 0.4, 1.0, ic(ac)) KAT(MAT, 0.6, 0.0, 0.2, ic(abs(ac) - 0.004))
  }
  #undef KAT
}
diffuseColor.rgb = kr;
`;
