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
    tela.classList.remove('on', 'cod');
    estado = 'inicio';
    if (paraMapa && window.abreNoites) abreNoites();
  }
  tela.querySelector('.elSai').addEventListener('click', () => sai(true));
  inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 5); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') confere(); });
  tela.querySelector('.elOk').addEventListener('click', confere);
  function confere() {
    if (inp.value.length < 5) return;
    if (inp.value !== S.code) {
      try { erroSom(); } catch (e) {}
      const c = tela.querySelector('.elCod'); c.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'none' }], 260);
      inp.value = ''; return;
    }
    S.fase = 2; grava();
    try { window._ajudantes && _ajudantes.libera('ellen'); } catch (e) {}
    hiperespaco();
  }

  // ---------- código certo: viagem nas estrelas e a revelação ----------
  function hiperespaco() {
    tela.classList.remove('cod');
    const cvs = document.createElement('canvas'); cvs.id = 'elWarp'; document.body.appendChild(cvs);
    const W = cvs.width = innerWidth * Math.min(2, devicePixelRatio), H = cvs.height = innerHeight * Math.min(2, devicePixelRatio);
    const c = cvs.getContext('2d');
    const st = Array.from({ length: 500 }, () => ({ x: (Math.random() - 0.5) * W, y: (Math.random() - 0.5) * H, z: Math.random() * W }));
    const t0 = performance.now();
    try { for (let i = 0; i < 18; i++) setTimeout(() => bip(120 + i * 45, 0.18, 0.05, 'sawtooth'), i * 120); } catch (e) {}
    const anda = () => {
      const t = (performance.now() - t0) / 1000;
      const vel = Math.min(90, 4 + t * t * 26);
      c.fillStyle = `rgba(0,0,0,${t < 2.6 ? 0.35 : 0.18})`; c.fillRect(0, 0, W, H);
      st.forEach(s => {
        const px = s.x / s.z * W * 0.5 + W / 2, py = s.y / s.z * W * 0.5 + H / 2;
        s.z -= vel * 6;
        if (s.z < 1) { s.z = W; s.x = (Math.random() - 0.5) * W; s.y = (Math.random() - 0.5) * H; return; }
        const nx = s.x / s.z * W * 0.5 + W / 2, ny = s.y / s.z * W * 0.5 + H / 2;
        c.strokeStyle = `rgba(${200 + Math.random() * 55},${220},255,${Math.min(1, 0.3 + vel / 40)})`; c.lineWidth = Math.max(1, 3 - s.z / W * 3);
        c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke();
      });
      if (t > 2.6) { c.fillStyle = `rgba(255,255,255,${Math.min(1, (t - 2.6) / 0.6)})`; c.fillRect(0, 0, W, H); }
      if (t < 3.3) requestAnimationFrame(anda); else revela(cvs);
    };
    anda();
  }
  function revela(cvs) {
    sai(false);
    const d = document.createElement('div'); d.id = 'elRevela';
    d.innerHTML = `<h2>AJUDANTE DESBLOQUEADA!</h2><div class="elNome"><span>ELLEN</span> <span>G</span> <span>WHITE!</span></div><img src="${FOTO_ELLEN_GRANDE}" alt=""><button>Continuar</button>`;
    document.body.appendChild(d);
    cvs.remove();
    try { okSom(); } catch (e) {}
    setTimeout(() => d.querySelector('h2').classList.add('on'), 200);
    d.querySelectorAll('.elNome span').forEach((s, i) => setTimeout(() => { s.classList.add('on'); try { bip(392 * (1 + i * 0.25), 0.3, 0.12, 'triangle'); } catch (e) {} }, 1300 + i * 750));
    setTimeout(() => d.querySelector('img').classList.add('on'), 1300 + 3 * 750);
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
        try { for (let i = 0; i < 8; i++) setTimeout(() => { bip(60 + Math.random() * 900, 0.07, 0.12, 'square'); ruido(0.08, 0.2, 2000); }, i * 110); } catch (e) {}
        setTimeout(entra, 1300);
      }, 1900);
    }
    return r;
  };
  // noite 20 com o enigma aberto: não precisa jogar, vai direto pra tela preta do código
  window._ellen = { travado: () => S.fase === 1, entra, sai, estado: () => ({ ...S }), _set: o => { Object.assign(S, o); grava(); } };
})();
