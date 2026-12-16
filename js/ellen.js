// ================= SEGREDO DA ELLEN G. WHITE =================
// Venceu a noite 20: a vitória "quebra", só a mesa fica no escuro com estrelas e aparece um enigma + um código de 5 dígitos.
// Pista: o personagem que ficou em destaque na tela de abertura -> girar a carta dele 7 vezes -> "5 dígitos, 5 noites, 5 folhas."
// Nas 5 noites (sorteadas pra cada jogador, sempre as mesmas) tem uma folha na mesa do computador com uma LETRA.
// A posição da letra no alfabeto é o dígito (A=1 ... I=9). Código certo: viagem nas estrelas e a Ellen vira ajudante.
(function () {
  const LS = 'sono_ellen';
  let S = {};
  try { S = JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { S = {}; }
  if (!Array.isArray(S.noites) || S.noites.length !== 5 || !/^[1-9]{5}$/.test(S.code || '')) {
    const pool = Array.from({ length: 19 }, (_, i) => i + 1);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    S.noites = pool.slice(0, 5);
    S.code = Array.from({ length: 5 }, () => 1 + Math.floor(Math.random() * 9)).join('');
    S.fase = S.fase || 0;   // 0 = nada, 1 = enigma aberto (noite 20 travada), 2 = Ellen desbloqueada
  }
  const grava = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} };
  grava();
  const letra = i => String.fromCharCode(64 + Number(S.code[i]));   // 1 -> A, 9 -> I
  const ehNormal = () => typeof modoJogo !== 'undefined' && modoJogo === 'normal' && !window.modoCoop && !modoTutorial;

  // ---------- quem ficou em destaque na abertura (a carta certa) ----------
  const DE_ABERTURA = { manoel: 'manoel', josi: 'josi', neuber: 'neu', kid: 'kid' };
  window._ellenDestaque = id => { if (DE_ABERTURA[id]) { S.destaque = DE_ABERTURA[id]; grava(); } };
  let giros = 0, cartaGiro = '';
  window._ellenGiro = id => {
    if (S.fase < 1 || id !== (S.destaque || 'josi')) { giros = 0; return; }
    if (cartaGiro !== id) { cartaGiro = id; giros = 0; }
    giros++;
    if (giros >= 7) { giros = 0; S.pista = true; grava(); try { document.getElementById('cartas').classList.remove('aberta'); document.getElementById('inicio').classList.add('aberta'); } catch (e) {} mostraPista(); }
  };
  // depois de achar a pista, a lista de personagens vira só a pista (até liberar a Ellen)
  window._ellenPistaFixa = () => !!S.pista && S.fase === 1;
  window._ellenMostraPista = () => mostraPista();
  function mostraPista() {
    const d = document.createElement('div'); d.className = 'elPista';
    d.innerHTML = `<div class="elPistaCx"><i>✦</i><p>5 dígitos, 5 noites, 5 folhas.</p><b>${S.noites.join(' · ')}</b><button>OK</button></div>`;
    document.body.appendChild(d);
    try { [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => bip(f, 0.25, 0.08, 'sine'), k * 160)); } catch (e) {}
    d.querySelector('button').addEventListener('click', () => d.remove());
  }

  // ---------- a folha na mesa do computador ----------
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 160;
  { const c = cv.getContext('2d'); c.fillStyle = '#efe6cf'; c.fillRect(0, 0, 128, 160); c.strokeStyle = '#a8a08a'; c.lineWidth = 2;
    for (let y = 26; y < 150; y += 14) { c.beginPath(); c.moveTo(12, y); c.lineTo(116 - (y % 28 ? 20 : 0), y); c.stroke(); }
    c.fillStyle = '#7c2d12'; c.font = 'bold 30px serif'; c.fillText('?', 54, 96); }
  const folha = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.22), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide }));
  folha.rotation.set(-Math.PI / 2, 0, 0.5); folha.position.set(-1.02, 0.797, 0.66); folha.visible = false;
  if (typeof pc !== 'undefined') pc.add(folha);
  const idxFolha = () => S.fase === 1 && ehNormal() ? S.noites.indexOf(noite) : -1;
  atualizacoes.push(() => { folha.visible = idxFolha() >= 0; });
  (window.visualInicial = window.visualInicial || []).push(() => { folha.visible = idxFolha() >= 0; });
  const _ray = new THREE.Raycaster(), _pt = new THREE.Vector2();
  renderer.domElement.addEventListener('pointerdown', e => {
    if (!folha.visible || estado !== 'jogando' || telaAberta) return;
    const r = renderer.domElement.getBoundingClientRect();
    _pt.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    _ray.setFromCamera(_pt, camera);
    if (!_ray.intersectObject(folha).length) return;
    const i = idxFolha(); if (i < 0) return;
    const d = document.createElement('div'); d.className = 'elFolha';
    d.innerHTML = `<div class="elFolhaPapel"><b>${letra(i)}</b></div>`;
    document.body.appendChild(d);
    try { bip(420, 0.12, 0.06, 'triangle'); } catch (er) {}
    d.addEventListener('pointerdown', ev => { ev.stopPropagation(); d.remove(); });
    setTimeout(() => d.remove(), 4000);
  });

  // ---------- a tela do enigma: só a mesa, fundo preto com estrelas ----------
  const tela = document.createElement('div'); tela.id = 'ellenSeg';
  tela.innerHTML = `<p class="elTxt"></p>
    <div class="elCod"><input inputmode="numeric" maxlength="5" autocomplete="off" placeholder="• • • • •"><button class="elOk">OK</button></div>
    <button class="elSai">← Mapa</button>`;
  document.body.appendChild(tela);
  const inp = tela.querySelector('input');
  let estrelas = null, guardado = null, rafE = 0, dentro = false;
  function criaEstrelas() {
    const g = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const pos = [];
      for (let i = 0; i < 260; i++) {
        const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.95, r = 35;
        pos.push(Math.sin(ph) * Math.cos(th) * r, Math.cos(ph) * r * 0.9 + 2, Math.sin(ph) * Math.sin(th) * r);
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const m = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6 + k, sizeAttenuation: false, transparent: true, fog: false });
      const p = new THREE.Points(geo, m); p.userData.f = Math.random() * 6; g.add(p);
    }
    return g;
  }
  function escreve(el, txt, vel = 45) {
    el.textContent = ''; let i = 0;
    return new Promise(r => { const t = setInterval(() => { el.textContent = txt.slice(0, ++i); if (i % 2) try { bip(300 + Math.random() * 80, 0.03, 0.03, 'sine'); } catch (e) {} if (i >= txt.length) { clearInterval(t); r(); } }, vel); });
  }
  function entra() {
    try { iniciaAudio(); } catch (e) {}   // quem chega pelo mapa (ou saiu pausado) vinha com o som desligado
    if (dentro) return; dentro = true;
    S.fase = Math.max(1, S.fase); grava();
    try { resetarEstadoPartida(); } catch (e) {}
    estado = 'segredo';
    document.getElementById('fim').classList.remove('aberta', 'cine', 'sobe', 'tudo', 'elGlitch');
    ['noites', 'loja', 'inicio'].forEach(id => { const x = document.getElementById(id); if (x) x.classList.remove('aberta'); });
    guardado = { bg: scene.background.clone(), fog: scene.fog };
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.Fog(0x000000, 1.45, 2.25);
    if (typeof passos !== 'undefined') { passos = 0; alvo = 0; atual = 0; }
    estrelas = criaEstrelas(); scene.add(estrelas);
    const t0 = performance.now();
    const pisca = () => { rafE = requestAnimationFrame(pisca); const t = (performance.now() - t0) / 1000; estrelas.children.forEach((p, k) => { p.material.opacity = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + k * 0.5) + p.userData.f)); }); };
    pisca();
    document.body.classList.add('ellenSegOn');
    tela.classList.add('on'); tela.classList.remove('cod');
    inp.value = '';
    const p = tela.querySelector('.elTxt');
    setTimeout(async () => {
      await escreve(p, 'Gire 7 vezes, quem no início brilhar. Ao girar das cartas, se revelará.');
      tela.classList.add('cod');
    }, 1200);
  }
  function sai(paraMapa = true) {
    if (!dentro) return; dentro = false;
    cancelAnimationFrame(rafE);
    if (estrelas) { scene.remove(estrelas); estrelas = null; }
    if (guardado) { scene.background = guardado.bg; scene.fog = guardado.fog; guardado = null; }
    document.body.classList.remove('ellenSegOn');
    tela.classList.remove('on', 'cod', 'cena');
    if (louisy) { scene.remove(louisy); louisy = null; } window._renderEspecial = null;
    estado = 'inicio';
    if (paraMapa && window.abreNoites) abreNoites();
  }
  tela.querySelector('.elSai').addEventListener('click', () => sai(true));
  inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 5); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') confere(); });
  tela.querySelector('.elOk').addEventListener('click', confere);
  function confere() {
    try { iniciaAudio(); } catch (e) {}
    if (inp.value.length < 5) return;
    if (inp.value !== S.code) {
      try { erroSom(); } catch (e) {}
      const c = tela.querySelector('.elCod'); c.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'none' }], 260);
      inp.value = ''; return;
    }
    S.fase = 2; grava();
    try { window._ajudantes && _ajudantes.libera('ellen'); } catch (e) {}
    cutscene();
  }

  // ---------- código certo: a cutscene da Louisy ----------
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const FALAS = [
    ['loum', 'Eu consegui?'],
    ['loue', 'EU CONSEGUI!'],
    ['loua', 'Você conseguiu!'],
    ['lou', 'Você decifrou o código e me trouxe de volta pra essa linha do tempo!'],
    ['lou', 'Esqueci de falar que eu vim de outra época, né?'],
    ['louc', 'É uma longa história.'],
    ['loua', 'O importante é que deu tudo certo!'],
    ['lou', 'Muito obrigada. Eu já vou indo.'],
  ];
  const _texL = {};
  const texL = id => { let t = _texL[id]; if (!t) { t = _texL[id] = new THREE.TextureLoader().load(FOTOS_HOMEM[id]); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } return t; };
  // fundo com efeito de óculos 3D (vermelho/azul), mas a mesa e a Louisy ficam normais
  let rt = null, quad = null;
  function render3D(forca) {
    const W = renderer.domElement.width, H = renderer.domElement.height;
    if (!rt || rt.width !== W || rt.height !== H) { if (rt) rt.dispose(); rt = new THREE.WebGLRenderTarget(W, H); }
    if (!quad) {
      quad = { cena: new THREE.Scene(), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
      quad.mat = new THREE.ShaderMaterial({ uniforms: { tex: { value: null }, off: { value: 0.006 }, esc: { value: 0.32 } }, depthTest: false, depthWrite: false,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: 'uniform sampler2D tex; uniform float off; uniform float esc; varying vec2 vUv; void main(){ float r = texture2D(tex, vUv + vec2(off, 0.0)).r; vec2 gb = texture2D(tex, vUv - vec2(off, 0.0)).gb; vec3 c = vec3(r * 1.15, gb.x * 0.75, gb.y * 1.2) * esc; gl_FragColor = vec4(c, 1.0); }' });
      quad.cena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quad.mat));
    }
    quad.mat.uniforms.off.value = 0.004 + 0.004 * forca + (Math.random() < 0.04 ? 0.02 : 0);
    quad.mat.uniforms.tex.value = rt.texture;
    renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null);
    renderer.render(quad.cena, quad.cam);
    // por cima: só o que está perto da cabine (mesa, Louisy), sem efeito
    const bg = scene.background; scene.background = null;
    renderer.autoClear = false; renderer.clearDepth();
    renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, 1), 2.35)];
    try { renderer.render(scene, camera); } finally { renderer.clippingPlanes = []; renderer.autoClear = true; scene.background = bg; }
  }
  function escreveFala(el, txt) {
    return new Promise(res => {
      let i = 0; el.textContent = ''; el.parentNode.classList.remove('pronta');
      const pula = () => { i = txt.length; };
      el.parentNode._pula = pula;
      const tick = () => {
        i++; el.textContent = txt.slice(0, i);
        if (i % 2 === 0 && txt[i - 1] !== ' ') SFX.letra();
        if (i < txt.length) setTimeout(tick, 38); else { el.parentNode._pula = null; el.parentNode.classList.add('pronta'); res(); }
      };
      tick();
    });
  }
  function esperaClique(bal) {
    return new Promise(res => {
      const f = e => { e.preventDefault(); e.stopPropagation(); document.removeEventListener('pointerdown', f, true); res(); };
      setTimeout(() => document.addEventListener('pointerdown', f, true), 120);
    });
  }
  // ---------- sons da cutscene (gerados na hora) ----------
  const SFX = (() => {
    const ok = () => { try { iniciaAudio(); } catch (e) {} return ctxAudio && master && ctxAudio.state !== 'closed' ? ctxAudio : null; };
    let ruidoBuf = null;
    const buf = c => { if (!ruidoBuf) { ruidoBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return ruidoBuf; };
    function tom(f, dur, vol, tipo = 'sine', f2, atraso = 0, ataque = 0.01) {
      const c = ok(); if (!c) return; const t = c.currentTime + atraso;
      const o = c.createOscillator(), g = c.createGain(); o.type = tipo;
      o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
    }
    function chiado(dur, vol, tipo = 'lowpass', fA = 800, fB, atraso = 0, ataque = 0.01) {
      const c = ok(); if (!c) return; const t = c.currentTime + atraso;
      const s = c.createBufferSource(); s.buffer = buf(c); s.loop = true;
      const f = c.createBiquadFilter(); f.type = tipo; f.frequency.setValueAtTime(fA, t); if (fB) f.frequency.exponentialRampToValueAtTime(fB, t + dur);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.05);
    }
    // som contínuo que dá pra desligar com fade
    function camada(montar) {
      const c = ok(); if (!c) return { para() {} };
      const g = c.createGain(); g.gain.value = 0.0001; g.connect(master);
      const nos = montar(c, g);
      return {
        vol(v, seg = 0.5) { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t); g.gain.exponentialRampToValueAtTime(Math.max(0.0001, v), t + seg); },
        para(seg = 0.6) { this.vol(0.0001, seg); setTimeout(() => { nos.forEach(n => { try { n.stop(); } catch (e) {} }); try { g.disconnect(); } catch (e) {} }, seg * 1000 + 100); },
        nos,
      };
    }
    return {
      ok,
      certo() { [523, 659, 784, 1047, 1319].forEach((f, i) => tom(f, 0.5, 0.12, 'triangle', null, i * 0.07)); tom(2093, 0.9, 0.05, 'sine', null, 0.35); chiado(0.6, 0.05, 'highpass', 6000, null, 0.3, 0.05); },
      // zumbido grave e estranho enquanto tudo está congelado
      drone() { return camada((c, g) => { const a = c.createOscillator(), b = c.createOscillator(); a.frequency.value = 55; b.frequency.value = 55.7; a.type = b.type = 'sine'; const f = c.createOscillator(), fg = c.createGain(); f.frequency.value = 0.3; fg.gain.value = 0.3; a.connect(g); b.connect(g); a.start(); b.start(); return [a, b]; }); },
      // ronco subindo enquanto a tela treme
      ronco() { return camada((c, g) => { const s = c.createBufferSource(); s.buffer = buf(c); s.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(120, c.currentTime); f.frequency.exponentialRampToValueAtTime(1400, c.currentTime + 3); s.connect(f); f.connect(g); const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(35, c.currentTime); o.frequency.exponentialRampToValueAtTime(160, c.currentTime + 3); const og = c.createGain(); og.gain.value = 0.25; o.connect(og); og.connect(g); s.start(); o.start(); return [s, o]; }); },
      estouro() { chiado(1.6, 0.5, 'lowpass', 3000, 80, 0, 0.005); tom(140, 1.4, 0.45, 'sine', 28); tom(70, 1.0, 0.25, 'square', 30); for (let i = 0; i < 9; i++) tom(400 + Math.random() * 2600, 0.05, 0.06, 'square', null, 0.05 + i * 0.06); chiado(0.3, 0.15, 'bandpass', 2500, 500, 0.15); },
      // clima estranho enquanto ela está ali (meio fora da linha do tempo)
      clima() { return camada((c, g) => { const ns = [220, 277.2, 329.6, 221.2].map((f, i) => { const o = c.createOscillator(); o.type = i === 3 ? 'triangle' : 'sine'; o.frequency.value = f; const og = c.createGain(); og.gain.value = 0.22; const l = c.createOscillator(); l.frequency.value = 0.2 + i * 0.13; const lg = c.createGain(); lg.gain.value = 0.12; l.connect(lg); lg.connect(og.gain); o.connect(og); og.connect(g); o.start(); l.start(); return [o, l]; }); return ns.flat(); }); },
      glitch() { for (let i = 0; i < 4; i++) tom(900 + Math.random() * 2400, 0.04, 0.05, 'square', null, i * 0.035); chiado(0.12, 0.06, 'highpass', 3000); },
      letra() { tom(600 + Math.random() * 140, 0.05, 0.035, 'sine', 500); },
      pose() { tom(330, 0.12, 0.07, 'sine', 620); chiado(0.08, 0.03, 'highpass', 4000); },
      comemora() { [523, 659, 784, 1047].forEach((f, i) => tom(f, 0.3, 0.09, 'triangle', null, i * 0.08)); chiado(0.5, 0.05, 'highpass', 5000, null, 0.2, 0.05); },
      duvida() { tom(392, 0.25, 0.06, 'sine', 330); tom(330, 0.35, 0.06, 'sine', 294, 0.22); },
      some() { tom(1200, 0.7, 0.12, 'sine', 90); chiado(0.6, 0.18, 'bandpass', 4000, 200); for (let i = 0; i < 6; i++) tom(500 + Math.random() * 3000, 0.04, 0.05, 'square', null, i * 0.05); },
      volta() { tom(196, 1.2, 0.06, 'sine', null, 0, 0.3); tom(294, 1.2, 0.05, 'sine', null, 0.1, 0.3); },
      // a viagem: vento subindo + motor + estrondo no fim
      viagem() {
        chiado(4.2, 0.35, 'bandpass', 200, 6000, 0, 2.6);
        tom(40, 4.0, 0.25, 'sawtooth', 220, 0, 2.5);
        tom(80, 4.0, 0.12, 'square', 440, 0, 2.8);
        chiado(1.8, 0.4, 'lowpass', 8000, 300, 3.9, 0.01);
        tom(60, 2.2, 0.4, 'sine', 30, 3.9, 0.01);
      },
      acorde() { [261.6, 329.6, 392, 523.3, 659.3].forEach((f, i) => { tom(f, 3.2, 0.09, 'sine', null, i * 0.04, 0.15); tom(f * 2, 2.4, 0.025, 'triangle', null, 0.2 + i * 0.04, 0.3); }); chiado(2.5, 0.06, 'highpass', 6000, null, 0, 0.4); },
      palavra(i) { tom(98 * (1 + i * 0.25), 0.6, 0.3, 'sine', 50); chiado(0.25, 0.15, 'lowpass', 2000, 200); tom(523 * (1 + i * 0.25), 0.7, 0.1, 'triangle'); },
      foto() { [523.3, 659.3, 784, 1046.5, 1318.5, 1568].forEach((f, i) => tom(f, 1.6, 0.07, 'sine', null, i * 0.09, 0.05)); chiado(1.5, 0.07, 'highpass', 7000, null, 0.1, 0.3); },
    };
  })();

  let louisy = null;
  async function cutscene() {
    SFX.ok();
    tela.classList.remove('cod'); tela.classList.add('cena');
    const p = tela.querySelector('.elTxt');
    p.innerHTML = '<span class="elCerto">CÓDIGO CORRETO!</span>';
    SFX.certo();
    await espera(1800);
    // volta a igreja, tudo congelado, sem HUD
    p.textContent = '';
    cancelAnimationFrame(rafE);
    if (estrelas) { scene.remove(estrelas); estrelas = null; }
    if (guardado) { scene.background = guardado.bg; scene.fog = guardado.fog; guardado = null; }
    const flash = document.createElement('div'); flash.className = 'elFlash'; document.body.appendChild(flash);
    const drone = SFX.drone(); drone.vol(0.18, 2.5);
    await espera(5000);
    // começa a tremer, cada vez mais
    const t0 = performance.now();
    const ronco = SFX.ronco(); ronco.vol(0.45, 2.8);
    await new Promise(res => { const tr = () => { const k = (performance.now() - t0) / 3000; shakeForca = Math.max(shakeForca, 0.05 + k * k * 0.9); if (k < 1) requestAnimationFrame(tr); else res(); }; tr(); });
    // PÁ! glitch e ela aparece
    ronco.para(0.08); drone.para(0.3);
    SFX.estouro();
    shakeForca = 1.2;
    flash.classList.add('pa'); document.body.classList.add('elGlitchTudo');
    const g = modeloPessoa({ foto: 'lou', altFoto: 1.75 });
    const m = g.userData.foto, mola = g.userData.mola || m; m.material.map = texL('lou'); m.material.needsUpdate = true;
    g.position.set(0, 0.12, -2.05); g.rotation.y = 0; scene.add(g); louisy = g;
    // respirando parada + squash and stretch a cada pose nova
    let tSq = 9, tR = 0;
    const vive = () => {
      if (!louisy) return; requestAnimationFrame(vive);
      tR += 1 / 60; tSq += 1 / 60;
      const resp = Math.sin(tR * 2.1) * 0.012;
      let sx = 1 - resp * 0.6, sy = 1 + resp;
      if (tSq < 0.45) { const k = tSq / 0.45, amp = Math.exp(-k * 4) * Math.cos(k * Math.PI * 3); sx += amp * 0.09; sy -= amp * 0.09; }
      mola.scale.set(sx, sy, 1);
    };
    vive();
    const pose = id => { m.material.map = texL(id); m.material.needsUpdate = true; m.scale.x = PROP_HOMEM[id] / PROP_HOMEM.lou; tSq = 0; };
    let forca = 1;
    window._renderEspecial = () => render3D(forca);
    const clima = SFX.clima(); clima.vol(0.06, 3);
    // os glitchzinhos dela a cada 2 segundos
    const gl = setInterval(() => {
      let n = 0; const j = setInterval(() => { g.position.x = (Math.random() - 0.5) * 0.12; g.visible = Math.random() > 0.25; m.scale.y = 1 + (Math.random() - 0.5) * 0.08; if (++n > 5) { clearInterval(j); g.position.x = 0; g.position.y = 0.12; g.visible = true; m.scale.y = 1; } }, 40);
      SFX.glitch();
    }, 2000);
    setTimeout(() => { flash.classList.remove('pa'); document.body.classList.remove('elGlitchTudo'); }, 500);
    const dec = setInterval(() => { forca = Math.max(0, forca - 0.1); }, 80);
    await espera(1400);
    // as falas, no balão, letra por letra, e só passa clicando
    const bal = document.createElement('div'); bal.className = 'elBalao'; bal.innerHTML = '<b>LOUISY</b><p></p><i>▶ toque pra continuar</i>';
    document.body.appendChild(bal);
    // o balão fica logo acima da cabeça dela
    const cab = new THREE.Vector3();
    const segue = () => {
      if (!bal.isConnected) return; requestAnimationFrame(segue);
      cab.set(0, 0.12 + 1.75 + 0.06, -2.05).project(camera);
      const y = (1 - cab.y) / 2 * innerHeight;
      bal.style.top = Math.max(8, y - bal.offsetHeight - 16) + 'px';
    };
    segue();
    let antes = '';
    for (const [ps, txt] of FALAS) {
      if (ps !== antes) { pose(ps); SFX.pose(); antes = ps; }
      if (ps === 'loue') SFX.comemora();
      if (ps === 'louc') SFX.duvida();
      const fim = escreveFala(bal.querySelector('p'), txt);
      // clicar enquanto escreve mostra a frase inteira
      const corta = e => { if (bal._pula) { e.stopPropagation(); e.preventDefault(); bal._pula(); } };
      document.addEventListener('pointerdown', corta, true);
      await fim;
      document.removeEventListener('pointerdown', corta, true);
      await esperaClique(bal);
      try { bip(880, 0.03, 0.04, 'sine'); } catch (e) {}
    }
    bal.remove();
    // ela some num glitch e o fundo volta ao normal
    clearInterval(gl); clearInterval(dec);
    clima.para(0.8);
    flash.classList.add('pa'); SFX.some();
    let n = 0; await new Promise(res => { const j = setInterval(() => { g.visible = !g.visible; g.position.x = (Math.random() - 0.5) * 0.2; if (++n > 10) { clearInterval(j); res(); } }, 45); });
    scene.remove(g); louisy = null; window._renderEspecial = null;
    setTimeout(() => flash.classList.remove('pa'), 250);
    SFX.volta();
    await espera(3000);
    flash.remove();
    hiperespaco();
  }
  function hiperespaco() {
    tela.classList.remove('cod');
    const cvs = document.createElement('canvas'); cvs.id = 'elWarp'; document.body.appendChild(cvs);
    const W = cvs.width = innerWidth * Math.min(2, devicePixelRatio), H = cvs.height = innerHeight * Math.min(2, devicePixelRatio);
    const c = cvs.getContext('2d');
    const st = Array.from({ length: 500 }, () => ({ x: (Math.random() - 0.5) * W, y: (Math.random() - 0.5) * H, z: Math.random() * W }));
    const t0 = performance.now();
    SFX.viagem();
    cvs.style.opacity = '0'; cvs.style.transition = 'opacity 1.6s ease-in'; requestAnimationFrame(() => requestAnimationFrame(() => { cvs.style.opacity = '1'; }));
    const anda = () => {
      const t = (performance.now() - t0) / 1000;
      const vel = Math.min(120, 2.5 * Math.exp(t * 1.25));   // acelera exponencialmente
      c.fillStyle = `rgba(0,0,0,${t < 3.3 ? 0.35 : 0.18})`; c.fillRect(0, 0, W, H);
      st.forEach(s => {
        const px = s.x / s.z * W * 0.5 + W / 2, py = s.y / s.z * W * 0.5 + H / 2;
        s.z -= vel * 6;
        if (s.z < 1) { s.z = W; s.x = (Math.random() - 0.5) * W; s.y = (Math.random() - 0.5) * H; return; }
        const nx = s.x / s.z * W * 0.5 + W / 2, ny = s.y / s.z * W * 0.5 + H / 2;
        c.strokeStyle = `rgba(${200 + Math.random() * 55},${220},255,${Math.min(1, 0.3 + vel / 40)})`; c.lineWidth = Math.max(1, 3 - s.z / W * 3);
        c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke();
      });
      if (t > 3.4) { c.fillStyle = `rgba(255,255,255,${Math.min(1, (t - 3.4) / 0.6)})`; c.fillRect(0, 0, W, H); }
      if (t < 4.1) requestAnimationFrame(anda); else revela(cvs);
    };
    anda();
  }
  function revela(cvs) {
    sai(false);
    const d = document.createElement('div'); d.id = 'elRevela';
    d.innerHTML = `<h2>AJUDANTE DESBLOQUEADA!</h2><div class="elNome"><span>ELLEN</span> <span>G</span> <span>WHITE!</span></div><img src="${FOTO_ELLEN_GRANDE}" alt=""><button>Continuar</button>`;
    document.body.appendChild(d);
    cvs.remove();
    SFX.acorde();
    setTimeout(() => d.querySelector('h2').classList.add('on'), 200);
    d.querySelectorAll('.elNome span').forEach((s, i) => setTimeout(() => { s.classList.add('on'); SFX.palavra(i); }, 1300 + i * 750));
    setTimeout(() => { d.querySelector('img').classList.add('on'); SFX.foto(); }, 1300 + 3 * 750);
    setTimeout(() => d.querySelector('button').classList.add('on'), 1300 + 3 * 750 + 900);
    d.querySelector('button').addEventListener('click', () => { d.remove(); if (window.abreNoites) abreNoites(); });
  }

  // ---------- venceu a noite 20: a vitória quebra ----------
  const fimAntes = fim;
  fim = function (venceu) {
    const era20 = ehNormal() && noite >= NOITES_NORMAL;
    const r = fimAntes.apply(this, arguments);
    if (venceu && era20 && S.fase < 2) {
      setTimeout(() => {
        if (estado !== 'fim') return;
        const f = document.getElementById('fim'); f.classList.add('elGlitch');
        for (let i = 0; i < 10; i++) setTimeout(() => SFX.glitch(), i * 120); setTimeout(() => SFX.some(), 1100);
        setTimeout(entra, 1300);
      }, 1900);
    }
    return r;
  };
  // noite 20 com o enigma aberto: não precisa jogar, vai direto pra tela preta do código
  // o mamateuzzz (e só ele) já começa com a noite 20 vencida: só falta o enigma
  function contaEspecial() {
    try {
      if ((localStorage.getItem('sono_nick') || '').trim().toLowerCase() !== 'mamateuzzz' || S.fase >= 1) return;
      localStorage.setItem('sono_n_noiteMax', String(Math.max(NOITES_NORMAL, +localStorage.getItem('sono_n_noiteMax') || 1)));
      localStorage.setItem('sono_n_zerou', '1');
      if (typeof modoJogo !== 'undefined' && modoJogo === 'normal') noiteMax = Math.max(noiteMax, NOITES_NORMAL);
      S.fase = 1; grava();
    } catch (e) {}
  }
  contaEspecial(); setInterval(contaEspecial, 1500);
  window._ellen = { travado: () => S.fase === 1, entra, sai, estado: () => ({ ...S }), _set: o => { Object.assign(S, o); grava(); } };
})();
