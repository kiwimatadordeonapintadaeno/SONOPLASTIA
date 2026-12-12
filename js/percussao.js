// ================= Percussão de fundo: só batida, sem melodia =================
// Fica mais tensa conforme a paciência cai (mais rápida, mais peças). Nos últimos 15 minutos
// ela vira o batimento de coração: o compasso é o tum-tum, e vai acelerando até o fim.
(function () {
  let bus = null, ruido = null, prox = null, passo = 0, compasso = 0, tens = 0, proxBate = null;
  const toca = () => ctxAudio && ctxAudio.state === 'running' && estado === 'jogando' && !modoTutorial
    && !document.body.classList.contains('camLenta') && !document.body.classList.contains('modo67');
  function prepara() {
    if (bus || !ctxAudio) return;
    bus = ctxAudio.createGain(); bus.gain.value = 0.55;
    const comp = ctxAudio.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
    bus.connect(comp); comp.connect(master || ctxAudio.destination);
    const n = ctxAudio.sampleRate;
    ruido = ctxAudio.createBuffer(1, n, n); const d = ruido.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  const env = (g, t, v, dur, ataque = 0.004) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
  function osc(t, tipo, f0, f1, dur, v) {
    const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
    env(g, t, v, dur); o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
  }
  function chiado(t, tipo, freq, q, dur, v) {
    const s = ctxAudio.createBufferSource(), f = ctxAudio.createBiquadFilter(), g = ctxAudio.createGain();
    s.buffer = ruido; f.type = tipo; f.frequency.value = freq; f.Q.value = q;
    env(g, t, v, dur, 0.002); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  const bumbo = (t, v) => osc(t, 'sine', 120, 42, 0.22, 0.9 * v);
  const caixa = (t, v) => { chiado(t, 'bandpass', 1500, 0.8, 0.14, 0.5 * v); osc(t, 'triangle', 190, 140, 0.08, 0.25 * v); };
  const aro = (t, v) => chiado(t, 'bandpass', 2200, 4, 0.04, 0.45 * v);
  const chimbal = (t, v, aberto) => chiado(t, 'highpass', 5200, 0.7, aberto ? 0.22 : 0.035, 0.16 * v);
  const ganza = (t, v) => chiado(t, 'bandpass', 4200, 1.2, 0.06, 0.12 * v);
  const tambor = (t, v, f) => osc(t, 'sine', f, f * 0.62, 0.28, 0.6 * v);

  // um passo (semicolcheia) da batida normal; a = tensão 0..1
  function tocaPasso(t, p, a) {
    const no = (lim, v = 1) => a >= lim ? v : 0;
    const fill = compasso % 4 === 3 && a > 0.5 && p >= 12;
    if (p === 0 || p === 8 || (p === 10 && a > 0.35) || ((p === 3 || p === 6) && a > 0.72)) bumbo(t, p % 8 === 0 ? 1 : 0.7);
    if (p === 4 || p === 12) { if (a > 0.45) caixa(t, 0.8 + 0.2 * a); else if (a > 0.15) aro(t, 0.8); }
    if (p % 2 === 0) ganza(t, p % 4 === 0 ? 1 : 0.6);
    else if (a > 0.55) chimbal(t, 0.7);
    if ((p === 6 || p === 14) && a > 0.75 && !fill) chimbal(t, 0.8, true);
    if ((p === 2 || p === 11) && a > 0.82) tambor(t, 0.55, 95);
    if (fill) tambor(t, 0.75, [180, 150, 120, 95][p - 12]);
    void no;
  }
  // um compasso do batimento (últimos 15 min): começa com o tum-tum
  function tocaBatida(t, bar, k) {
    const b = window._ult10 && window._ult10.batida;
    if (b) { b(1 + 0.3 * k, t); b(0.75 + 0.25 * k, t + 0.2); }
    const sub = k > 0.5 ? 8 : 4;
    for (let i = 1; i < sub; i++) {
      const ti = t + bar * i / sub;
      ganza(ti, i % 2 ? 0.6 : 1);
      if (k > 0.3 && i === sub - 1) tambor(ti, 0.5 + 0.3 * k, 110);
      if (k > 0.6 && i === sub / 2) caixa(ti, 0.6);
    }
  }

  setInterval(() => {
    if (!toca()) { prox = null; proxBate = null; return; }
    prepara(); if (!bus) return;
    const agora = ctxAudio.currentTime, frente = agora + 0.15;
    if (window._ult10On) {
      prox = null;
      const k = Math.min(1, Math.max(0, (minuto - (DURACAO - MIN_FINAIS)) / MIN_FINAIS));
      const bar = 2.2 - 1.45 * k;   // um tum-tum a cada 2,2s, acelerando até 0,75s
      if (proxBate === null || proxBate < agora) proxBate = agora + 0.05;
      while (proxBate < frente) { tocaBatida(proxBate, bar, k); proxBate += bar; }
      return;
    }
    proxBate = null;
    const alvo = Math.min(1, Math.max(0, (100 - paciencia) / 80));
    tens += (alvo - tens) * 0.04;   // muda aos poucos
    const bpm = 84 + 44 * tens, dur = 60 / bpm / 4;
    if (prox === null || prox < agora) { prox = agora + 0.05; passo = 0; }
    while (prox < frente) {
      tocaPasso(prox, passo, tens);
      prox += dur; passo = (passo + 1) % 16; if (passo === 0) compasso++;
    }
  }, 25);
  window._percussao = { tensao: () => tens };
})();
