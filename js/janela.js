// ================= Janela da direita: rua lá fora e o homem da janela =================
// A janela fica aberta (vidro transparente) mostrando a rua. De tempos em tempos aparece um
// homem pálido e magrelo agarrado nela, encarando você. Toque várias vezes na janela pra
// puxar a alavanca e fechar a veneziana na cara dele.
(() => {
  const LARG = 1.1, ALT = 0.95;

  // vidro transparente no lugar da grade
  jan.children[1].material = new THREE.MeshBasicMaterial({ color: 0x9fc4d8, transparent: true, opacity: 0.12, depthWrite: false });
  // a moldura original é uma caixa maciça: troca por uma moldura vazada
  jan.children[0].visible = false;
  box(LARG + 0.12, 0.06, 0.06, 0xdedad2, 0, ALT / 2 + 0.03, 0, jan);
  box(LARG + 0.12, 0.06, 0.06, 0xdedad2, 0, -ALT / 2 - 0.03, 0, jan);
  [-1, 1].forEach(l => box(0.06, ALT + 0.12, 0.06, 0xdedad2, l * (LARG / 2 + 0.03), 0, 0, jan));
  // caixilhos da janela basculante
  [-0.18, 0.18].forEach(x => box(0.035, ALT, 0.03, 0xdedad2, x, 0, 0.02, jan));
  box(LARG, 0.035, 0.03, 0xdedad2, 0, 0.02, 0.02, jan);

  // ---------- a rua lá fora (pintada num painel logo atrás da janela) ----------
  const texRua = texCanvas(1024, 900, (g, w, h) => {
    const ceu = g.createLinearGradient(0, 0, 0, h * .6);
    ceu.addColorStop(0, '#060814'); ceu.addColorStop(1, '#1b2340');
    g.fillStyle = ceu; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff';
    for (let i = 0; i < 70; i++) { g.globalAlpha = Math.random() * .7 + .2; g.fillRect(Math.random() * w, Math.random() * h * .45, 2, 2); }
    g.globalAlpha = 1;
    g.fillStyle = '#f3eccd'; g.beginPath(); g.arc(w * .78, h * .14, 38, 0, 7); g.fill();          // lua
    g.fillStyle = '#1b2340'; g.beginPath(); g.arc(w * .76, h * .13, 34, 0, 7); g.fill();
    // prédios com janelas acesas
    [[0, 330, 170], [160, 250, 140], [290, 380, 200], [480, 300, 150], [620, 220, 190], [800, 340, 230]].forEach(([x, alt, larg]) => {
      g.fillStyle = '#0d1120'; g.fillRect(x, h * .62 - alt, larg, alt);
      for (let yy = h * .62 - alt + 18; yy < h * .62 - 20; yy += 34) for (let xx = x + 14; xx < x + larg - 20; xx += 30) {
        g.fillStyle = Math.random() < .35 ? '#f5c86a' : '#1a2036'; g.fillRect(xx, yy, 14, 18);
      }
    });
    // muro, calçada e rua
    g.fillStyle = '#2b2a2e'; g.fillRect(0, h * .62, w, h * .1);
    g.fillStyle = '#4a4850'; g.fillRect(0, h * .72, w, h * .06);
    g.fillStyle = '#18181b'; g.fillRect(0, h * .78, w, h * .22);
    g.fillStyle = '#e5d88a'; for (let x = 20; x < w; x += 140) g.fillRect(x, h * .88, 70, 8);
    // poste com luz
    g.fillStyle = '#3f3f46'; g.fillRect(w * .3, h * .3, 12, h * .44);
    g.fillRect(w * .3, h * .3, 70, 10);
    const luz = g.createRadialGradient(w * .3 + 66, h * .32, 4, w * .3 + 66, h * .32, 190);
    luz.addColorStop(0, 'rgba(255,214,140,.95)'); luz.addColorStop(1, 'rgba(255,214,140,0)');
    g.fillStyle = luz; g.beginPath(); g.arc(w * .3 + 66, h * .32, 190, 0, 7); g.fill();
    // árvore
    g.fillStyle = '#0a0f0b'; g.fillRect(w * .62, h * .48, 16, h * .26);
    g.beginPath(); g.arc(w * .62 + 8, h * .44, 70, 0, 7); g.fill();
  });
  const rua = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.7), new THREE.MeshBasicMaterial({ map: texRua }));
  rua.position.set(-0.12, 0.07, -0.55);
  jan.add(rua);

  // ---------- o homem da janela (fotos pixeladas, com squash and stretch) ----------
  const homem = new THREE.Group();
  const corpo = new THREE.Group(); homem.add(corpo);          // corpo.position.y = sobe/cai
  const mola = new THREE.Group(); corpo.add(mola);             // pivô embaixo: estica e amassa
  function texFoto(url) {
    const t = new THREE.TextureLoader().load(url);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    return t;
  }
  // altura do pivô (pé da foto, escondido atrás da parede): a cabeça fica no alto da janela
  const BASE = { pose1: -0.9, pose2: -0.8 };
  // pose: textura, altura, espelhada, inclinação, altura do pivô
  const POSES_CALMO = [
    { foto: 'pose1', alt: 1.3, esp: false, incl: 0 },
    { foto: 'pose1', alt: 1.3, esp: true, incl: 0.06 },
    { foto: 'pose1', alt: 1.34, esp: false, incl: -0.09 },
    { foto: 'pose1', alt: 1.26, esp: true, incl: -0.04 },
  ];
  const POSES_PERTO = [
    { foto: 'pose2', alt: 1.2, esp: false, incl: 0 },
    { foto: 'pose2', alt: 1.24, esp: true, incl: 0.05 },
    { foto: 'pose2', alt: 1.2, esp: false, incl: -0.06 },
  ];
  const texs = { pose1: texFoto(FOTOS_HOMEM.pose1), pose2: texFoto(FOTOS_HOMEM.pose2), pose1roxo: texFoto(FOTOS_HOMEM.pose1roxo), pose2roxo: texFoto(FOTOS_HOMEM.pose2roxo) };
  let roxo = false, fatorLuiz = 1, travado = false;   // depois de apanhar do Luiz Felipe: olho roxo e aparece metade das vezes
  const PROP = PROP_HOMEM;
  const matHomem = new THREE.MeshBasicMaterial({ map: texs.pose1, transparent: true, alphaTest: 0.5, color: 0xd4d8d4 });
  const foto = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matHomem);
  mola.add(foto);
  let poseAtual = null, tPose = 0, pulo = 0;
  function poeNaPose(p) {
    poseAtual = p;
    matHomem.map = texs[p.foto + (roxo ? 'roxo' : '')]; matHomem.needsUpdate = true;
    foto.scale.set(p.alt * PROP[p.foto] * (p.esp ? -1 : 1), p.alt, 1);
    foto.position.y = p.alt / 2;
    mola.position.y = BASE[p.foto];
    pulo = 1;                                                  // "pop" ao trocar de pose
  }
  poeNaPose(POSES_CALMO[0]);
  homem.position.set(0, 0, -0.2);
  homem.visible = false;
  jan.add(homem);

  // ---------- veneziana (fecha de cima pra baixo) e alavanca ----------
  const veneziana = new THREE.Mesh(new THREE.PlaneGeometry(LARG, ALT), matGrade);
  veneziana.position.z = 0.05; veneziana.visible = false; jan.add(veneziana);
  const alavanca = new THREE.Group(); alavanca.position.set(0.64, -0.05, 0.08); jan.add(alavanca);
  box(0.03, 0.22, 0.03, 0x9ca3af, 0, 0.1, 0, alavanca);
  box(0.06, 0.06, 0.06, 0x1f2937, 0, 0.22, 0, alavanca);
  // área de clique cobrindo a janela inteira
  const area = new THREE.Mesh(new THREE.BoxGeometry(LARG + 0.3, ALT + 0.2, 0.12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  area.position.z = 0.06; jan.add(area);
  clicavel(area, 'janela');

  // ---------- estado ----------
  let fechado = 0;             // 0 = aberta, 1 = fechada
  let ativo = false, tHomem = 0, subida = 0, caindo = 0, tBate = 0, tReabre = 0;
  let proxHomem = 30 + Math.random() * 25;
  (window._agenda = window._agenda || {}).janela = m => { proxHomem = m; };
  window.homemNaJanela = false;
  registraImprevisto('janela', () => window.homemNaJanela);

  function desenhaJanela() {
    veneziana.visible = fechado > 0.01;
    veneziana.scale.y = Math.max(0.001, fechado);
    veneziana.position.y = ALT / 2 - ALT * fechado / 2;
    alavanca.rotation.z = 0.9 - fechado * 1.8;
  }
  function aparece() {
    ativo = true; homemNaJanela = true; tHomem = 0; subida = 0; caindo = 0; tBate = 1.2;
    homem.visible = true; poeNaPose(POSES_CALMO[0]); tPose = 1.2;
    if (!janelaSilenciosa()) { bip(70, 0.6, 0.25, 'sawtooth'); setTimeout(() => bip(52, 0.5, 0.2, 'sawtooth'), 220); }
  }
  function fechaNaCara() {
    window.conquista && window.conquista('janelaFecha');
    ativo = false; homemNaJanela = false; caindo = 0.001; fechado = 1; tReabre = 22 + Math.random() * 10;
    proxHomem = minuto + (30 + Math.random() * 25) * (window.maldicao && maldicao('luiz') ? 0.5 : 1) * fatorLuiz;
    explosaoSom(); shakeCamera(0.4);
    stats.problemasResolvidos++; combo++; ganha(3, 'janela');
    disparaPopup(combo >= 2 ? `JANELA FECHADA! ×${combo}` : 'JANELA FECHADA NA CARA DELE!');
    aviso('🪟 Janela fechada! Ele sumiu...', false, true);
    desenhaJanela();
  }
  window.clicaJanela = () => {
    if (passos !== -1) return;
    if (!ativo) {
      aviso(fechado > 0.5 ? 'A janela está fechada.' : 'Lá fora só tem a rua... por enquanto.');
      return;
    }
    fechado = Math.min(1, fechado + (0.16 + 0.03 * nivel('tranca')));   // loja: alavanca lubrificada
    bip(260 + fechado * 420, 0.05, 0.1, 'square');
    desenhaJanela();
    if (fechado >= 1) fechaNaCara();
  };

  // ---------- JUMPSCARE: se ele ficar mais de 3s na pose do sorrisão, te pega ----------
  // A cada noite ele é mais rápido: na noite 7 ele leva METADE do tempo da noite 1 pra pegar.
  const ritmoJanela = () => 1 - (Math.max(1, Math.min(7, noite)) - 1) / 12;   // 1 → 0,5
  const T_PERTO = () => 9 * ritmoJanela();
  const TEMPO_PEGA_BASE = 3;
  // da noite 6 em diante ele chega em silêncio: sem aviso, sem seta, sem som. Tem que ficar de olho!
  // (nas noites 6 e 7 já ficou sem aviso; voltou o aviso em todas as noites: estava difícil demais)
  window.janelaSilenciosa = () => false;
  const susto = document.createElement('div'); susto.id = 'jumpscare';
  susto.innerHTML = `<img alt="">`;
  document.body.appendChild(susto);
  susto.querySelector('img').src = FOTOS_HOMEM.pose2;
  function grito() {
    if (!ctxAudio || ctxAudio.state === 'suspended') return;
    const t = ctxAudio.currentTime, dur = 3.1;
    const saida = ctxAudio.createGain();
    saida.gain.setValueAtTime(0.0001, t); saida.gain.exponentialRampToValueAtTime(3.2, t + 0.02);
    saida.gain.setValueAtTime(3.2, t + dur - 0.4); saida.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const dist = ctxAudio.createWaveShaper(), curva = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curva[i] = Math.tanh(x * 4); }
    dist.curve = curva; dist.connect(saida); saida.connect(ctxAudio.destination);   // direto na saída: bem mais alto que o resto do jogo
    [[620, 'sawtooth'], [931, 'square'], [1240, 'sawtooth'], [455, 'triangle']].forEach(([f, tipo], i) => {
      const o = ctxAudio.createOscillator(), lfo = ctxAudio.createOscillator(), lg = ctxAudio.createGain(), g = ctxAudio.createGain();
      o.type = tipo; o.frequency.setValueAtTime(f * 0.7, t); o.frequency.exponentialRampToValueAtTime(f * 1.25, t + 0.25);
      o.frequency.linearRampToValueAtTime(f * 0.9, t + dur * 0.5); o.frequency.linearRampToValueAtTime(f * 1.15, t + dur * 0.8); o.frequency.linearRampToValueAtTime(f * 0.6, t + dur);
      lfo.frequency.value = 23 + i * 7; lg.gain.value = f * 0.09; lfo.connect(lg); lg.connect(o.frequency);
      g.gain.value = 0.32; o.connect(g); g.connect(dist);
      o.start(t); lfo.start(t); o.stop(t + dur); lfo.stop(t + dur);
    });
    // chiado por cima
    const buf = ctxAudio.createBuffer(1, ctxAudio.sampleRate * dur, ctxAudio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = ctxAudio.createBufferSource(), ng = ctxAudio.createGain(), bp = ctxAudio.createBiquadFilter();
    n.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 0.7; ng.gain.value = 0.5;
    n.connect(bp); bp.connect(ng); ng.connect(dist); n.start(t);
    // pancada grave no começo
    const b = ctxAudio.createOscillator(), bg = ctxAudio.createGain();
    b.type = 'sine'; b.frequency.setValueAtTime(120, t); b.frequency.exponentialRampToValueAtTime(35, t + 0.6);
    bg.gain.setValueAtTime(1.5, t); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    b.connect(bg); bg.connect(ctxAudio.destination); b.start(t); b.stop(t + 0.85);
  }
  function pegou() {
    if (estado !== 'jogando' || document.body.classList.contains('camLenta')) return;   // a noite já acabou (vitória em câmera lenta)
    window.conquista && window.conquista('janelaPegou');
    ativo = false; homemNaJanela = false;
    estado = 'jumpscare';                                    // trava tudo
    try { fechaTelas(); } catch (e) {}
    try { paraPlayback(); microfoniaSom(false); interferenciaSom(false); } catch (e) {}
    if (typeof fechaTodosAnuncios === 'function') fechaTodosAnuncios();
    susto.classList.remove('ativo'); void susto.offsetWidth; susto.classList.add('ativo');
    grito();
    if (navigator.vibrate) navigator.vibrate([400, 80, 600, 80, 900]);
    setTimeout(() => {
      susto.classList.remove('ativo');
      if (estado !== 'jumpscare') return;   // alguma outra coisa já encerrou a noite
      estado = 'jogando';
      fim(false);
      const t = document.getElementById('fimTitulo');
      if (t) t.textContent = 'O homem da janela te pegou...';
    }, 3200);
  }
  window.jumpscareJanela = pegou;   // pra testes
  // modo online: o anfitrião manda o estado da janela e o convidado copia
  window._janelaRede = {
    get: () => [ativo ? 1 : 0, +tHomem.toFixed(2), +fechado.toFixed(3)],
    set: ([a, th, f]) => {
      if (a && !ativo) aparece();
      if (!a && ativo) { ativo = false; homemNaJanela = false; caindo = 0.001; }
      tHomem = th;
      if (Math.abs(f - fechado) > 0.02) { fechado = f; desenhaJanela(); }
    },
    puxa: f => { fechado = Math.max(fechado, f); desenhaJanela(); if (fechado >= 1 && ativo) fechaNaCara(); },
    fechado: () => fechado,
    // Totem: tira o homem da janela e dá um respiro antes dele voltar
    // Luiz Felipe (ajudante): trava o homem enquanto apanha, e depois ele some de olho roxo
    trava: v => { travado = !!v; },
    apanhou: () => {
      roxo = true; fatorLuiz = 2; travado = false; susto.classList.remove('ativo');
      ativo = false; homemNaJanela = false; caindo = 0; homem.visible = false; corpo.position.y = 0;
      proxHomem = minuto + (30 + Math.random() * 25) * (window.maldicao && maldicao('luiz') ? 0.5 : 1) * fatorLuiz;
    },
    ativo: () => ativo, jan, homem, roxo: () => roxo,
    some: (minDepois = 18) => { ativo = false; homemNaJanela = false; caindo = 0; homem.visible = false; corpo.position.y = 0; susto.classList.remove('ativo'); proxHomem = minuto + minDepois * (window.maldicao && maldicao('luiz') ? 0.5 : 1); },
  };

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => {
    zera();
    susto.classList.remove('ativo');
    fechado = 0; ativo = false; homemNaJanela = false; caindo = 0; tReabre = 0;
    roxo = false; fatorLuiz = 1; travado = false;
    homem.visible = false; proxHomem = (30 + Math.random() * 25) * (window.maldicao && maldicao('luiz') ? 0.5 : 1);
    desenhaJanela();
  };

  atualizacoes.push(dt => {
    if (modoTutorial) return;
    // depois de um tempo alguém abre a janela de novo pra ventilar
    if (!ativo && fechado > 0 && tReabre > 0) { tReabre -= dt; if (tReabre <= 0) tReabre = -1; }
    if (!ativo && fechado > 0 && tReabre < 0) { fechado = Math.max(0, fechado - dt * 0.8); desenhaJanela(); if (fechado === 0) tReabre = 0; }
    if (!window.souConvidado && !ativo && caindo === 0 && fechado === 0 && minuto >= proxHomem && minuto < 146 && liberado('janela') && !window.reclamando && podeImprevisto('janela')) { if (!janelaSilenciosa()) apresenta('janela', 'Tem alguém na JANELA da direita... vire pra lá e feche a janela antes que ele entre!'); aparece(); }

    if (caindo > 0) {                                  // cai depois que a janela fecha
      caindo += dt; corpo.position.y = -caindo * caindo * 4;
      if (caindo > 0.8) { homem.visible = false; caindo = 0; corpo.position.y = 0; }
    }
    if (!ativo) return;
    if (travado) return;   // apanhando do Luiz Felipe: não faz mais nada
    tHomem += dt;
    subida = Math.min(1, subida + dt / 1.4);
    corpo.position.y = -0.95 * (1 - subida) * (1 - subida);
    // perto de pegar o player: muda pra pose 2 (a do sorrisão)
    const perto = tHomem > T_PERTO();
    const lista = perto ? POSES_PERTO : POSES_CALMO;
    tPose -= dt;
    if (tPose <= 0 || !lista.includes(poseAtual)) {
      let p; do p = lista[Math.floor(Math.random() * lista.length)]; while (p === poseAtual && lista.length > 1);
      poeNaPose(p);
      tPose = perto ? 0.45 + Math.random() * 0.4 : 1.1 + Math.random() * 1.1;
    }
    // squash and stretch em loop (mais rápido quando ele tá perto)
    const vel = perto ? 9 : 4.2, ondas = Math.sin(tHomem * vel);
    pulo = Math.max(0, pulo - dt * 5);
    const estica = 1 + ondas * (perto ? 0.07 : 0.045) + pulo * 0.12;
    mola.scale.set(1 / Math.sqrt(estica), estica, 1);
    mola.rotation.z = poseAtual.incl + Math.sin(tHomem * vel * 0.5) * (perto ? 0.07 : 0.04);
    homem.position.z = perto ? -0.12 : -0.2;
    // ele segura a janela: se você parar de puxar, ela volta a abrir
    if (fechado > 0) { fechado = Math.max(0, fechado - dt * 0.1); desenhaJanela(); }
    // bate no vidro, e a igreja fica com medo se você demorar
    tBate -= dt;
    if (tBate <= 0) { if (!janelaSilenciosa()) { bip(95, 0.07, 0.3, 'square'); setTimeout(() => bip(85, 0.07, 0.25, 'square'), 140); } tBate = tHomem > T_PERTO() - 1 ? 0.9 : 1.6; }
    if (tHomem > 5 * ritmoJanela()) perde(1.4 * dt, null, 'janela');
    if (tHomem > T_PERTO() + TEMPO_PEGA_BASE * ritmoJanela() && !window.souConvidado) window.jumpscareJanela();
  });
})();
