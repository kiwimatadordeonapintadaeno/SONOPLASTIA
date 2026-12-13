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
    eli: img(FOTOS_HOMEM.eli), ant: img(FOTOS_HOMEM.ant), fil: img(FOTOS_HOMEM.fil), val: img(FOTOS_HOMEM.val),
    sim: img(FOTOS_HOMEM.sim), bia: img(FOTOS_HOMEM.bia), kid: img(FOTOS_HOMEM.kidf), maromba: img(FOTO_MAROMBA),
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
    const c = (id, camadas, cx, topo, alt, luz, tom) => ({ id, s: prepara(camadas, tom), cx, topo, alt, luz });
    P = [
      // lá no fundo, no escuro
      c('luiz', [F.luiz], 1010, 196, 400, 0.3, 'rgba(10,2,8,.8)'),
      c('fil', [F.fil], 1300, 200, 600, 0.38), c('val', [F.val], 560, 202, 590, 0.36), c('eli', [F.eli], 352, 190, 640, 0.4),
      // fileira do meio
      c('ant', [F.ant], 655, 180, 860, 0.55), c('sim', [F.sim], 1415, 192, 830, 0.52), c('bia', [F.bia], 1505, 300, 690, 0.5),
      c('maromba', [F.maromba], 150, 190, 740, 0.5),
      // na frente
      c('manoel', [F.mCorpo, F.mBE, F.mBD, F.mMax], 1195, 190, 800, 0.72),
      c('josi', [F.josi], 830, 125, 1180, 0.86),
      c('neuber', [F.neu], 480, 62, 1360, 1),
      c('kid', [F.kid], 1440, 395, 830, 0.8),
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
  // destaque: de tempos em tempos a luz pisca em cima de um personagem e ele fica aceso
  let dest = -1, destT = 0, proxDest = 2;
  let fica = 0, gritou = false;
  let t0 = performance.now(), ultimo = t0, saindo = -1, raf = 0;
  function quadro(agora) {
    raf = requestAnimationFrame(quadro);
    const t = (agora - t0) / 1000, dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    if (!P) { if (Object.values(F).every(i => i.complete && i.naturalWidth)) monta(); else return; }
    atualizaLuz(t, dt);
    if (t > proxDest && saindo < 0) {
      let n; do n = Math.floor(Math.random() * P.length); while (n === dest && P.length > 1);
      dest = n; destT = t; proxDest = t + 3 + Math.random() * 1.5;
    }
    const dt2 = t - destT, durDest = 2;
    // 0 a 0.45s: pisca-pisca; depois fica aceso; no fim apaga suave
    const forcaDest = dest < 0 || dt2 > durDest ? 0 : dt2 < 0.45 ? (Math.floor(dt2 * 16) % 2 ? 1 : 0.15) : dt2 > durDest - 0.4 ? (durDest - dt2) / 0.4 : 1;
    const s = saindo >= 0 ? (agora - saindo) / 1000 : -1;
    let L = apagado > 0 ? 0.04 : luz;
    // ao tocar: estoura a luz, todo mundo cai, sobra um; ele espera e vem correndo pra câmera
    const T_CAI = 0.12, T_ESPERA = 1.0, T_CORRE = 1.5, T_SUSTO = 1.85;
    if (s >= 0) L = s < T_CAI ? 2.2 : 0.3;
    if (s >= T_SUSTO && !gritou) { gritou = true; grito(); }

    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = '#030206'; x.fillRect(0, 0, W, H);
    x.setTransform(esc, 0, 0, esc, ox, oy);
    x.imageSmoothingEnabled = false;
    // parede do fundo
    const fundo = x.createRadialGradient(800, 330, 40, 800, 420, 900);
    fundo.addColorStop(0, `rgba(70,40,48,${0.55 * Math.min(1, L)})`); fundo.addColorStop(0.55, `rgba(22,12,20,${0.7 * Math.min(1, L)})`); fundo.addColorStop(1, 'rgba(0,0,0,1)');
    x.fillStyle = fundo; x.fillRect(-400, -200, LW + 800, LH + 400);
    // personagens (respirando de leve)
    const ordem = P.map((p, i) => i); if (s >= 0) { ordem.splice(ordem.indexOf(fica), 1); ordem.push(fica); }
    ordem.forEach(i => {
      const p = P[i];
      const k = p.alt / p.s.h, w = p.s.w * k, h = p.alt;
      let cx = p.cx, topo = p.topo, rot = 0, kk = 1;
      const rosto = p.id === 'luiz' ? 0.22 : p.id === 'manoel' ? 0.12 : p.id === 'maromba' ? 0.12 : 0.08;   // onde fica a cara (fração da altura)
      let fy = topo + rosto * h;
      const resp = 1 + Math.sin(t * 1.6 + i * 1.7) * 0.004;
      if (p.id === 'luiz') {
        cx += Math.sin(t * 0.7) * 10; rot = Math.sin(t * 0.9) * 0.025 + (Math.sin(t * 0.33) > 0.96 ? 0.12 : 0);   // de vez em quando inclina a cabeça
      }
      if (s >= T_CAI) {
        if (i !== fica) {                                   // cai pra baixo da tela
          const q = Math.max(0, s - T_CAI - p.atraso);
          fy += 2600 * q * q; rot += p.giro * q * 2.2;
          if (fy - rosto * h > LH + 50) return;
        } else if (s >= T_CORRE) {                          // vem correndo pra câmera
          const r = Math.min(1, (s - T_CORRE) / (T_SUSTO - T_CORRE)), e = r * r;
          cx += (800 - cx) * e; fy += (430 - fy) * e + Math.abs(Math.sin(r * 18)) * -22 * (1 - r);
          kk = 1 + e * (5200 / h); rot = Math.sin(r * 18) * 0.05;
          if (s >= T_SUSTO) { cx += (Math.random() - 0.5) * 40; fy += (Math.random() - 0.5) * 40; }
        } else if (s >= T_ESPERA) { rot = Math.sin(s * 40) * 0.015; }   // parado, tremendo de leve
      }
      x.save();
      x.translate(cx, fy); x.rotate(rot); x.scale(kk, kk * resp);
      const dy = -rosto * h;
      x.drawImage(p.s.escuro, -w / 2, dy, w, h);
      let a = Math.max(0, Math.min(1, p.luz * L));
      if (p.id === 'luiz') a = apagado > 0 ? 0.55 : Math.max(0, Math.min(1, p.luz * L + (1 - Math.min(1, L)) * 0.45));   // quando a luz cai, ele aparece mais
      if (s >= T_CAI && i === fica) a = 1;
      if (forcaDest > 0 && s < 0 && apagado <= 0) { if (i === dest) a = a + (1 - a) * forcaDest; else a *= 1 - 0.35 * Math.min(1, forcaDest); }
      if (a > 0) { x.globalAlpha = Math.min(1, a); x.drawImage(p.s.aceso, -w / 2, dy, w, h); }
      if (i === dest && forcaDest > 0.5 && s < 0 && apagado <= 0) {   // contorno de luz em volta de quem está em destaque
        x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.18 * forcaDest; x.drawImage(p.s.aceso, -w / 2, dy, w, h); x.globalCompositeOperation = 'source-over';
      }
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
    const semMoldura = s >= T_CORRE ? Math.min(1, (s - T_CORRE) / 0.25) : 0;   // quando ele corre, tira a vinheta e o título da frente
    x.globalAlpha = 1 - semMoldura;
    const vin = x.createRadialGradient(800, 420, 300, 800, 450, 1050);
    vin.addColorStop(0, 'rgba(0,0,0,0)'); vin.addColorStop(1, 'rgba(0,0,0,.85)');
    x.fillStyle = vin; x.fillRect(-400, -200, LW + 800, LH + 400);
    const chao = x.createLinearGradient(0, 560, 0, LH);
    chao.addColorStop(0, 'rgba(0,0,0,0)'); chao.addColorStop(0.55, 'rgba(0,0,0,.82)'); chao.addColorStop(1, '#000');
    x.fillStyle = chao; x.fillRect(-400, 560, LW + 800, LH);
    // título (some quando todo mundo cai)
    x.globalAlpha = s < 0 ? 1 : Math.max(0, 1 - s * 4);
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
    if (s >= T_SUSTO && s < T_SUSTO + 0.1) { x.fillStyle = 'rgba(255,0,0,.25)'; x.fillRect(0, 0, W, H); }
    if (s >= T_SUSTO + 0.45) { x.fillStyle = `rgba(0,0,0,${Math.min(1, (s - T_SUSTO - 0.45) * 5)})`; x.fillRect(0, 0, W, H); }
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
  // o grito do jumpscare
  function grito() {
    try {
      const c = ctxAudio; if (!c) return; const t = c.currentTime, dur = 0.85;
      const sai = c.createGain(); sai.gain.setValueAtTime(0.55, t); sai.gain.exponentialRampToValueAtTime(0.001, t + dur); sai.connect(master);
      [420, 590, 760, 1130].forEach((f, k) => {
        const o = c.createOscillator(), vib = c.createOscillator(), gv = c.createGain();
        o.type = k % 2 ? 'square' : 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 0.82, t + dur);
        vib.frequency.value = 23 + k * 7; gv.gain.value = f * 0.06; vib.connect(gv); gv.connect(o.frequency);
        const g = c.createGain(); g.gain.value = 0.16; o.connect(g); g.connect(sai);
        o.start(t); vib.start(t); o.stop(t + dur); vib.stop(t + dur);
      });
      const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = c.createBufferSource(), gn = c.createGain(); n.buffer = buf; gn.gain.value = 0.5; n.connect(gn); gn.connect(sai); n.start(t);
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate(300); } catch (e) {}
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
    if (!P) return;
    fica = Math.floor(Math.random() * P.length);
    P.forEach(p => { p.atraso = Math.random() * 0.25; p.giro = (Math.random() - 0.5) * 2; });
    saindo = performance.now();
    el.classList.add('saindo');
    setTimeout(() => { el.classList.add('some'); }, 2450);
    setTimeout(() => { cancelAnimationFrame(raf); el.remove(); removeEventListener('keydown', tecla, true); }, 2900);
  }
  const tecla = e => { if (e.key === 'F5' || e.key === 'F12' || e.ctrlKey || e.metaKey) return; entra(e); };
  el.addEventListener('pointerdown', entra);
  addEventListener('keydown', tecla, true);
  window._abertura = { entra, ativa: () => document.body.contains(el) };
})();
