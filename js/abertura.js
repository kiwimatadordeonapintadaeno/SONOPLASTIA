// ================= Tela de abertura (o pôster) =================
// Ao abrir o jogo: os personagens enfileirados no escuro, debaixo do holofote que pisca.
// Lá atrás, o Luiz Augusto sorrindo. Fica rodando sozinha até tocar na tela:
// aí entra em tela cheia, as luzes estouram e vai pro menu.
(() => {
  if (window._semIntro && !window._comAbertura) return;   // testes antigos pulam direto pro menu
  const el = document.createElement('div'); el.id = 'abertura';
  const cel = document.body.classList.contains('mobile') || matchMedia('(pointer: coarse)').matches;
  el.innerHTML = `<canvas></canvas><div class="abToque">${cel ? 'TOQUE NA TELA PARA COMEÇAR' : 'CLIQUE PARA COMEÇAR'}</div>`;
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'), x = cv.getContext('2d');
  const LW = 1600, LH = 900;

  // ---------- fotos ----------
  const img = src => { const i = new Image(); i.src = src; return i; };
  const F = {
    neu: img(FOTOS_HOMEM.neu), josi: img(FOTOS_HOMEM.sara), luiz: img(FOTOS_HOMEM.pose2),
    mCorpo: img(FOTO_RECL.corpo), mBE: img(FOTO_RECL.bracoE), mBD: img(FOTO_RECL.bracoD), mMax: img(FOTO_RECL.maxilar),
  };
  // cada personagem vira duas versões: acesa e no escuro (Safari não tem ctx.filter)
  function prepara(camadas, tom) {
    const w = camadas[0].naturalWidth, h = camadas[0].naturalHeight;
    const aceso = document.createElement('canvas'); aceso.width = w; aceso.height = h;
    const a = aceso.getContext('2d'); a.imageSmoothingEnabled = false;
    camadas.forEach(c => a.drawImage(c, 0, 0));
    const escuro = document.createElement('canvas'); escuro.width = w; escuro.height = h;
    const e = escuro.getContext('2d'); e.drawImage(aceso, 0, 0);
    e.globalCompositeOperation = 'source-atop'; e.fillStyle = tom || 'rgba(6,4,14,.86)'; e.fillRect(0, 0, w, h);
    a.globalCompositeOperation = 'source-atop'; a.fillStyle = 'rgba(255,170,90,.08)'; a.fillRect(0, 0, w, h);   // luz quente do holofote
    return { aceso, escuro, w, h };
  }
  // ordem de desenho: de trás pra frente. alt = altura da foto inteira na tela; topo = onde fica o alto da foto
  let P = null;
  function monta() {
    P = [
      { id: 'luiz', s: prepara([F.luiz], 'rgba(10,2,8,.8)'), cx: 1035, topo: 200, alt: 470, luz: 0.3 },
      { id: 'manoel', s: prepara([F.mCorpo, F.mBE, F.mBD, F.mMax]), cx: 1195, topo: 190, alt: 800, luz: 0.72 },
      { id: 'josi', s: prepara([F.josi]), cx: 830, topo: 125, alt: 1180, luz: 0.86 },
      { id: 'neuber', s: prepara([F.neu]), cx: 480, topo: 62, alt: 1360, luz: 1 },
    ];
  }

  // ---------- tamanho ----------
  let W = 0, H = 0, esc = 1, ox = 0, oy = 0;
  function ajusta() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr);
    esc = H / LH;                       // sempre cabe de cima a baixo; em tela estreita corta as beiradas
    ox = (W - LW * esc) / 2; oy = 0;
  }
  addEventListener('resize', ajusta); ajusta();

  // ---------- poeira no holofote e granulado ----------
  const poeira = Array.from({ length: 70 }, () => ({ x: 420 + Math.random() * 900, y: Math.random() * LH, v: 4 + Math.random() * 10, r: 0.8 + Math.random() * 1.8, f: Math.random() * 6 }));
  const grao = document.createElement('canvas'); grao.width = grao.height = 160;
  const gx = grao.getContext('2d'), gd = gx.createImageData(160, 160);
  function sujaGrao() {
    for (let i = 0; i < gd.data.length; i += 4) { const v = Math.random() * 255; gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = v; gd.data[i + 3] = 22; }
    gx.putImageData(gd, 0, 0);
  }

  // ---------- a luz pisca ----------
  let luzAlvo = 1, luz = 1, proxPisca = 2.5, apagado = 0, proxApagao = 7;
  function atualizaLuz(t, dt) {
    if (t > proxPisca) { luzAlvo = 0.25 + Math.random() * 0.4; proxPisca = t + 0.05 + Math.random() * 0.12; }
    else if (luzAlvo < 1 && Math.random() < dt * 14) { luzAlvo = 1; proxPisca = t + (Math.random() < 0.35 ? 0.1 : 1.5 + Math.random() * 3.5); }
    if (t > proxApagao) { apagado = 0.55; proxApagao = t + 8 + Math.random() * 5; }   // de vez em quando: apagão, só o sorriso dele fica
    if (apagado > 0) apagado -= dt;
    luz += (luzAlvo - luz) * Math.min(1, dt * 30);
  }

  // ---------- desenho ----------
  let t0 = performance.now(), ultimo = t0, saindo = -1, raf = 0;
  function quadro(agora) {
    raf = requestAnimationFrame(quadro);
    const t = (agora - t0) / 1000, dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    if (!P) { if (Object.values(F).every(i => i.complete && i.naturalWidth)) monta(); else return; }
    atualizaLuz(t, dt);
    const s = saindo >= 0 ? (agora - saindo) / 1000 : -1;
    let L = apagado > 0 ? 0.04 : luz;
    if (s >= 0) L = s < 0.12 ? 2.2 : s < 0.5 ? (Math.random() < 0.5 ? 0 : 0.9) : 0;   // estouro e pisca-pisca ao entrar

    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = '#030206'; x.fillRect(0, 0, W, H);
    x.setTransform(esc, 0, 0, esc, ox, oy);
    x.imageSmoothingEnabled = false;
    // parede do fundo
    const fundo = x.createRadialGradient(800, 330, 40, 800, 420, 900);
    fundo.addColorStop(0, `rgba(70,40,48,${0.55 * Math.min(1, L)})`); fundo.addColorStop(0.55, `rgba(22,12,20,${0.7 * Math.min(1, L)})`); fundo.addColorStop(1, 'rgba(0,0,0,1)');
    x.fillStyle = fundo; x.fillRect(-400, -200, LW + 800, LH + 400);
    // personagens (respirando de leve)
    P.forEach((p, i) => {
      const k = p.alt / p.s.h, w = p.s.w * k, h = p.alt;
      let cx = p.cx, topo = p.topo, rot = 0, kk = 1;
      const resp = 1 + Math.sin(t * 1.6 + i * 1.7) * 0.004;
      if (p.id === 'luiz') {
        cx += Math.sin(t * 0.7) * 10; rot = Math.sin(t * 0.9) * 0.025 + (Math.sin(t * 0.33) > 0.96 ? 0.12 : 0);   // de vez em quando inclina a cabeça
        if (s >= 0.12 && s < 0.6) kk = 1 + (s - 0.12) * 1.4;   // na saída ele chega mais perto
      }
      x.save();
      x.translate(cx, topo + h); x.rotate(rot); x.translate(0, (kk - 1) * 0.7 * h); x.scale(kk, kk * resp);
      x.drawImage(p.s.escuro, -w / 2, -h, w, h);
      let a = Math.max(0, Math.min(1, p.luz * L));
      if (p.id === 'luiz') a = apagado > 0 ? 0.55 : Math.max(0, Math.min(1, p.luz * L + (1 - Math.min(1, L)) * 0.45));   // quando a luz cai, ele aparece mais
      if (s >= 0.12 && s < 0.6 && p.id === 'luiz') a = 0.9;
      if (a > 0) { x.globalAlpha = a; x.drawImage(p.s.aceso, -w / 2, -h, w, h); }
      x.restore();
    });
    // cone do holofote
    if (L > 0.05) {
      x.save(); x.globalCompositeOperation = 'lighter';
      const cone = x.createLinearGradient(0, -100, 0, LH);
      cone.addColorStop(0, `rgba(255,225,170,${0.22 * Math.min(1.5, L)})`); cone.addColorStop(1, 'rgba(255,225,170,0)');
      x.fillStyle = cone; x.beginPath(); x.moveTo(700, -100); x.lineTo(900, -100); x.lineTo(1360, LH); x.lineTo(240, LH); x.closePath(); x.fill();
      x.fillStyle = `rgba(255,236,200,${0.5 * Math.min(1, L)})`;
      poeira.forEach(d => {
        d.y += d.v * dt; d.x += Math.sin(t + d.f) * 3 * dt; if (d.y > LH) { d.y = -10; d.x = 420 + Math.random() * 900; }
        x.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + d.f); x.beginPath(); x.arc(d.x, d.y, d.r, 0, 7); x.fill();
      });
      x.restore();
    }
    // vinheta + chão escuro embaixo pro título
    const vin = x.createRadialGradient(800, 420, 300, 800, 450, 1050);
    vin.addColorStop(0, 'rgba(0,0,0,0)'); vin.addColorStop(1, 'rgba(0,0,0,.85)');
    x.fillStyle = vin; x.fillRect(-400, -200, LW + 800, LH + 400);
    const chao = x.createLinearGradient(0, 560, 0, LH);
    chao.addColorStop(0, 'rgba(0,0,0,0)'); chao.addColorStop(0.55, 'rgba(0,0,0,.82)'); chao.addColorStop(1, '#000');
    x.fillStyle = chao; x.fillRect(-400, 560, LW + 800, LH);
    // título
    const tremeT = Math.random() < 0.04 ? (Math.random() - 0.5) * 8 : 0;
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.font = '900 132px Impact, "Arial Black", "Haettenschweiler", sans-serif';
    x.fillStyle = 'rgba(200,0,30,.55)'; x.fillText('SONOPLASTIA', 800 + 4 + tremeT, 735 + 3);
    x.fillStyle = '#f2ede4'; x.fillText('SONOPLASTIA', 800 + tremeT, 735);
    x.font = '700 30px "Courier New", monospace'; x.fillStyle = 'rgba(230,220,205,.75)';
    x.fillText('AGUENTE ATÉ O FIM DO CULTO', 800, 780);
    // granulado
    if (Math.random() < 0.5) sujaGrao();
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
    x.fillStyle = x.createPattern(grao, 'repeat'); x.fillRect(0, 0, W, H);
    // linha de TV passando
    const ly = ((t * 120) % (H + 200)) - 100;
    x.fillStyle = 'rgba(255,255,255,.035)'; x.fillRect(0, ly, W, 60 * (H / 900));
    if (s >= 0.5) { x.fillStyle = `rgba(0,0,0,${Math.min(1, (s - 0.5) * 3)})`; x.fillRect(0, 0, W, H); }
  }
  raf = requestAnimationFrame(quadro);

  // ---------- sons da entrada ----------
  function estouro() {
    try {
      iniciaAudio();
      const c = ctxAudio; if (!c) return; const t = c.currentTime;
      // chiado de estática
      const dur = 0.6, buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const src = c.createBufferSource(), g = c.createGain(); src.buffer = buf; g.gain.value = 0.35;
      src.connect(g); g.connect(master); src.start(t);
      // pancada grave
      const o = c.createOscillator(), go = c.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.7);
      go.gain.setValueAtTime(0.4, t); go.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
      o.connect(go); go.connect(master); o.start(t); o.stop(t + 0.85);
    } catch (e) {}
  }
  function telaCheia() {
    try {
      const d = document.documentElement, req = d.requestFullscreen || d.webkitRequestFullscreen;
      if (!req || document.fullscreenElement || document.webkitFullscreenElement) return;
      const p = req.call(d, { navigationUI: 'hide' });
      if (p && p.then) p.then(() => { if (typeof travaHorizontal === 'function') travaHorizontal(); }, () => {});
    } catch (e) {}
  }
  function entra(e) {
    if (saindo >= 0) return;
    if (e) { e.preventDefault(); e.stopPropagation(); }
    telaCheia();
    estouro();
    saindo = performance.now();
    el.classList.add('saindo');
    setTimeout(() => { el.classList.add('some'); }, 700);
    setTimeout(() => { cancelAnimationFrame(raf); el.remove(); removeEventListener('keydown', tecla, true); }, 1150);
  }
  const tecla = e => { if (e.key === 'F5' || e.key === 'F12' || e.ctrlKey || e.metaKey) return; entra(e); };
  el.addEventListener('pointerdown', entra);
  addEventListener('keydown', tecla, true);
  window._abertura = { entra, ativa: () => document.body.contains(el) };
})();
