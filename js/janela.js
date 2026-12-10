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

  // ---------- o homem da janela ----------
  const PELE = 0xe4e0d2, homem = new THREE.Group();
  const corpo = new THREE.Group(); homem.add(corpo);
  box(0.26, 0.55, 0.14, 0x55524c, 0, -0.42, 0, corpo);              // camiseta suja, corpo magrelo
  box(0.06, 0.12, 0.06, PELE, 0, -0.1, 0, corpo);                     // pescoço fino
  const cabeca = new THREE.Group(); cabeca.position.y = 0.1; corpo.add(cabeca);
  box(0.22, 0.3, 0.2, PELE, 0, 0, 0, cabeca);                         // cabeça comprida
  box(0.24, 0.05, 0.22, 0x1c1a17, 0, 0.16, -0.01, cabeca);            // cabelo ralo
  [-0.06, 0.03, 0.08].forEach(x => box(0.02, 0.09, 0.02, 0x1c1a17, x, 0.12, 0.1, cabeca));
  const pupilas = [];
  [-0.052, 0.052].forEach(x => {
    box(0.085, 0.085, 0.01, 0x6f6676, x, 0.035, 0.1, cabeca);         // olheiras fundas
    box(0.068, 0.068, 0.012, 0xffffff, x, 0.035, 0.105, cabeca);      // olhos arregalados
    pupilas.push(box(0.018, 0.018, 0.01, 0x050505, x, 0.035, 0.113, cabeca));
  });
  box(0.07, 0.012, 0.01, 0x3a2a2a, 0, -0.085, 0.102, cabeca);         // boca
  // braços compridos agarrando o peitoril, com os dedos pra dentro
  [-1, 1].forEach(l => {
    const braco = box(0.05, 0.5, 0.05, PELE, l * 0.24, -0.35, 0.02, corpo);
    braco.rotation.z = l * -0.5;
    const mao = new THREE.Group(); mao.position.set(l * 0.38, -0.47, 0.06); corpo.add(mao);
    box(0.1, 0.035, 0.05, PELE, 0, 0, 0, mao);
    for (let d = 0; d < 4; d++) box(0.016, 0.016, 0.09, PELE, -0.036 + d * 0.024, 0.005, 0.06, mao);
  });
  homem.position.set(0, 0, -0.22);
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
  window.homemNaJanela = false;

  function desenhaJanela() {
    veneziana.visible = fechado > 0.01;
    veneziana.scale.y = Math.max(0.001, fechado);
    veneziana.position.y = ALT / 2 - ALT * fechado / 2;
    alavanca.rotation.z = 0.9 - fechado * 1.8;
  }
  function aparece() {
    ativo = true; homemNaJanela = true; tHomem = 0; subida = 0; caindo = 0; tBate = 1.2;
    homem.visible = true;
    bip(70, 0.6, 0.25, 'sawtooth'); setTimeout(() => bip(52, 0.5, 0.2, 'sawtooth'), 220);
  }
  function fechaNaCara() {
    ativo = false; homemNaJanela = false; caindo = 0.001; fechado = 1; tReabre = 22 + Math.random() * 10;
    proxHomem = minuto + 30 + Math.random() * 25;
    explosaoSom(); shakeCamera(0.4);
    stats.problemasResolvidos++; combo++; ganha(3);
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
    fechado = Math.min(1, fechado + 0.16);
    bip(260 + fechado * 420, 0.05, 0.1, 'square');
    desenhaJanela();
    if (fechado >= 1) fechaNaCara();
  };

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => {
    zera();
    fechado = 0; ativo = false; homemNaJanela = false; caindo = 0; tReabre = 0;
    homem.visible = false; proxHomem = 30 + Math.random() * 25;
    desenhaJanela();
  };

  const _olho = new THREE.Vector3();
  atualizacoes.push(dt => {
    if (modoTutorial) return;
    // depois de um tempo alguém abre a janela de novo pra ventilar
    if (!ativo && fechado > 0 && tReabre > 0) { tReabre -= dt; if (tReabre <= 0) tReabre = -1; }
    if (!ativo && fechado > 0 && tReabre < 0) { fechado = Math.max(0, fechado - dt * 0.8); desenhaJanela(); if (fechado === 0) tReabre = 0; }
    if (!ativo && caindo === 0 && fechado === 0 && minuto >= proxHomem && minuto < 146) aparece();

    if (caindo > 0) {                                  // cai depois que a janela fecha
      caindo += dt; corpo.position.y = -caindo * caindo * 4;
      if (caindo > 0.8) { homem.visible = false; caindo = 0; corpo.position.y = 0; }
    }
    if (!ativo) return;
    tHomem += dt;
    subida = Math.min(1, subida + dt / 1.4);
    corpo.position.y = -0.95 * (1 - subida) * (1 - subida);
    corpo.rotation.z = Math.sin(tHomem * 1.7) * 0.035;
    cabeca.rotation.z = Math.sin(tHomem * 0.9) * 0.12;
    // as pupilas seguem você
    camera.getWorldPosition(_olho); cabeca.worldToLocal(_olho);
    pupilas.forEach((p, i) => { p.position.x = [-0.052, 0.052][i] + THREE.MathUtils.clamp(_olho.x * 0.02, -0.018, 0.018); p.position.y = 0.035 + THREE.MathUtils.clamp(_olho.y * 0.02, -0.015, 0.015); });
    // ele segura a janela: se você parar de puxar, ela volta a abrir
    if (fechado > 0) { fechado = Math.max(0, fechado - dt * 0.1); desenhaJanela(); }
    // bate no vidro, e a igreja fica com medo se você demorar
    tBate -= dt;
    if (tBate <= 0) { bip(95, 0.07, 0.3, 'square'); setTimeout(() => bip(85, 0.07, 0.25, 'square'), 140); tBate = tHomem > 8 ? 0.9 : 1.6; }
    if (tHomem > 5) perde(1.4 * dt * (tHomem > 14 ? 2 : 1));
  });
})();
