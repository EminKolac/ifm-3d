// Sürüş sesleri: hazır kayıt yok, hepsi tarayıcıda üretilir. Kullanıcı sesi açana ya da yarış başlatana kadar sessizdir
export function motor() {
  let c = null, acik = false, elle = false, cik, o, f, g, yg, kg, bg, bf, gurultu;
  const kazanc = (v, d) => { const a = c.createGain(); a.gain.value = v; a.connect(d); return a; }, suzgec = (t, fr, q, d) => { const s = c.createBiquadFilter(); s.type = t; s.frequency.value = fr; s.Q.value = q; s.connect(d); return s; };
  const kur = () => {
    c = new AudioContext(); const k = c.createDynamicsCompressor(); k.connect(c.destination); cik = kazanc(0.9, k); g = kazanc(0, cik); f = suzgec('lowpass', 300, 0.7, g);
    // elektrik motoru: dişli vınlaması ve altında tok bir uğultu
    o = [[1, 'sawtooth', 0.26], [0.5, 'triangle', 0.7], [1.505, 'sawtooth', 0.1], [4.02, 'sine', 0.13]].map(([k, t, v]) => { const q = c.createOscillator(); q.type = t; q.connect(kazanc(v, f)); q.start(); return { q, k }; });
    gurultu = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const kay = (s) => { const y = c.createBufferSource(); y.buffer = gurultu; y.loop = true; y.connect(s); y.start(); };
    yg = kazanc(0, cik); kay(suzgec('bandpass', 520, 0.5, yg)); kg = kazanc(0, cik); kay(suzgec('bandpass', 1250, 5, kg)); kay(suzgec('bandpass', 1870, 9, kg)); bg = kazanc(0, cik); bf = suzgec('bandpass', 400, 1.2, bg); kay(bf);
  };
  const yap = (a) => { acik = a; if (acik && !c) kur(); if (c) acik ? c.resume() : c.suspend(); return acik; };
  const git = (p, v, z = 0.06) => p.setTargetAtTime(v, c.currentTime, z);
  return {
    degis() { elle = true; return yap(!acik); }, baslat() { return elle ? acik : yap(true); },
    adim(v, gaz, surer, kayma = 0, boost = false, hava = false) {
      if (!acik) return; const h = Math.abs(v), dv = 0.2 + 0.8 * Math.min(1, h / 80) ** 0.75; for (const { q, k } of o) git(q.frequency, (70 + 330 * dv) * k * (boost ? 1.07 : 1)); git(f.frequency, 260 + 1500 * dv * (gaz > 0 ? 1 : 0.45)); git(g.gain, surer ? 0.035 + (gaz > 0 ? 0.06 : 0) + (boost ? 0.03 : 0) : 0);
      git(yg.gain, surer ? Math.min(0.2, h * h * 0.00005) : 0); git(kg.gain, surer && !hava ? Math.min(0.16, Math.max(0, kayma - 2) * 0.02) : 0, 0.04); git(bg.gain, surer && boost ? 0.2 : 0, 0.09); git(bf.frequency, boost ? 1500 : 400, 0.5);
    },
    vurus(e) { if (!acik) return; const t = c.currentTime, y = c.createBufferSource(), a = c.createGain(), s = suzgec('lowpass', 300 + e * 90, 0.8, a); y.buffer = gurultu; a.gain.setValueAtTime(Math.min(0.9, 0.12 + e * 0.05), t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.35); a.connect(cik); y.connect(s); y.start(t, Math.random()); y.stop(t + 0.4); },
    bip(fr, sure = 0.12, v = 0.14) { if (!acik) return; const t = c.currentTime, q = c.createOscillator(), a = c.createGain(); q.type = 'triangle'; q.frequency.value = fr; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.001, t + sure); q.connect(a).connect(cik); q.start(t); q.stop(t + sure + 0.02); },
  };
}
