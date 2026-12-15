// ================= Halter: o marombeiro sobe de trás da mesa =================
// Do nada um irmão bombado sobe de trás da mesa de som, aponta pra você e joga um halter.
// Cada repetição é levantar E abaixar o halter; ele vai contando nos balões.
// Completou a série a tempo: ganha pontos. Não deu: perde paciência.
let halterAtivo = false;
registraImprevisto('halter', () => halterAtivo);
(() => {
  // ---------- o marombeiro (foto pixelada fazendo muque, com squash and stretch) ----------
  const marombeiro = new THREE.Group();
  const corpo = new THREE.Group(); marombeiro.add(corpo);
  const ALT_FOTO = 1.95;                                           // a cabeça fica onde era a do boneco antigo
  const texM = new THREE.TextureLoader().load(FOTO_MAROMBA);
  texM.magFilter = THREE.NearestFilter; texM.minFilter = THREE.NearestFilter; texM.generateMipmaps = false;
  const fotoM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texM, transparent: true, alphaTest: 0.5, color: 0xe6e6e6 }));
  fotoM.scale.set(ALT_FOTO * PROP_MAROMBA, ALT_FOTO, 1);
  fotoM.position.y = ALT_FOTO / 2;
  corpo.add(fotoM);
  marombeiro.position.set(0.15, -1.6, -2.0);
  marombeiro.scale.setScalar(0.85);
  marombeiro.visible = false;
  scene.add(marombeiro);

  // ---------- HUD: balão de fala e o halter pra arrastar ----------
  const balao = document.createElement('div'); balao.className = 'balao balaoHalter';
  document.getElementById('hud').appendChild(balao);
  const area = document.createElement('div'); area.id = 'halterArea';
  area.innerHTML = `
    <div class="halterTempo"><i></i></div>
    <div class="halterTrilho"><div class="halterPeso"><span></span><b></b><span></span></div></div>
    <div class="halterDica">⬆ levanta · ⬇ abaixa</div>
    <div class="halterConta">0 / 0</div>`;
  document.body.appendChild(area);
  const peso = area.querySelector('.halterPeso'), trilho = area.querySelector('.halterTrilho');
  const barraTempo = area.querySelector('.halterTempo i'), contaEl = area.querySelector('.halterConta');

  // ---------- estado ----------
  let fase = 'fora';            // 'subindo' | 'apontando' | 'serie' | 'descendo' | 'fora'
  let t = 0, sub = 0, reps = 0, meta = 0, tempo = 0, tempoTotal = 0, pos = 0, emCima = false, arrastando = false;
  let fala = '', tFala = 0, pulo = 0;

  function diz(txt, seg = 99) { fala = txt; tFala = seg; }
  function mostraArea(v) { area.classList.toggle('visivel', v); }
  function desenhaPeso() {
    peso.style.bottom = `calc(${pos * 100}% - ${pos * 64}px)`;
    contaEl.textContent = `${reps} / ${meta}`;
  }

  // online: op.meta vem do anfitrião e op.eu diz se sou eu quem faz a série (os outros só veem ele)
  let souEu = true;
  window.iniciaDesafioHalter = (op = {}) => {
    if (halterAtivo || estado !== 'jogando' || pausaOracaoAtiva || modoAta || modoTutorial) return;
    halterAtivo = true; fase = 'subindo'; t = 0; sub = 0; reps = 0; pos = 0; emCima = false;
    souEu = op.eu !== false;
    meta = op.meta || (5 + Math.floor(Math.random() * 3) - nivel('whey'));   // loja: Whey Protein
    tempoTotal = tempo = 7 + meta * 1.7 + 1.5 * nivel('whey');
    marombeiro.visible = true;
    diz('E aí, frango! 😏');
    bip(110, 0.18, 0.2, 'sawtooth'); setTimeout(() => bip(165, 0.16, 0.2, 'sawtooth'), 160);
    if (souEu && passos !== 0) aviso('💪 O Alessandro tá atrás da mesa de som! Vire pro meio!', true);
    desenhaPeso();
  };
  function acaba(venceu) {
    if (fase !== 'subindo' && fase !== 'apontando' && fase !== 'serie') return;
    fase = 'descendo'; t = 0; arrastando = false; mostraArea(false);
    const conta = !window.modoCoop || !window.souConvidado;   // online: quem conta os pontos é o anfitrião
    if (window.modoCoop && souEu && window.aoAcabarHalter) aoAcabarHalter(venceu);
    if (venceu) {
      diz('MONSTRO!! 💪🔥 Tá saindo da jaula!', 2.2);
      if (souEu) window.conquista && window.conquista('halter');
      if (souEu) okSom();
      if (conta) { combo++; stats.problemasResolvidos++; ganha(4, 'marombeiro'); disparaPopup(combo >= 2 ? `SÉRIE COMPLETA! ×${combo}` : 'SÉRIE COMPLETA! 💪'); }
    } else {
      diz('Fraco... muito fraco. 😏', 2.2);
      if (souEu) erroSom();
      if (conta) { combo = 0; perde(9, 'O Alessandro te humilhou! Faltaram repetições.', 'marombeiro'); }
    }
  }
  window.acabaHalter = acaba;
  // já acabou a série: tocou nele, ele vai embora na hora
  const _ray = new THREE.Raycaster(), _pt = new THREE.Vector2();
  renderer.domElement.addEventListener('pointerdown', e => {
    if (fase !== 'descendo' || !marombeiro.visible || estado !== 'jogando') return;
    const r = renderer.domElement.getBoundingClientRect();
    _pt.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    _ray.setFromCamera(_pt, camera);
    if (_ray.intersectObject(marombeiro, true).length && t < 1.1) { t = 1.1; try { bip(500, 0.05, 0.08, 'sine'); } catch (er) {} }
  });
  // pro Lucas: quem está aparecendo atrás da mesa (e tirar ele de cena)
  window._lucasHalter = { grupo: () => (halterAtivo && marombeiro.visible && marombeiro.position.y > -0.6 ? marombeiro : null), some: () => { window.resetaHalter && resetaHalter(); } };
  // o Maurício chegou: manda o Alessandro embora (sem ganhar nem perder)
  window.mandaHalterEmbora = () => {
    if (fase !== 'subindo' && fase !== 'apontando' && fase !== 'serie') return false;
    fase = 'descendo'; t = 0; arrastando = false; mostraArea(false);
    try { diz('Ah, Maurício... de novo? 😒', 1.6); } catch (e) {}
    return true;
  };
  window._halter = () => ({ fase, pos, reps, meta, emCima, souEu });   // pra testes
  window.resetaHalter = () => {
    halterAtivo = false; fase = 'fora'; marombeiro.visible = false; marombeiro.position.y = -1.6;
    balao.style.display = 'none'; mostraArea(false); arrastando = false;
  };

  // ---------- arrastar o halter: cima e baixo = 1 repetição ----------
  function posDoDedo(e) {
    const r = trilho.getBoundingClientRect();
    return THREE.MathUtils.clamp((r.bottom - 32 - e.clientY) / Math.max(1, r.height - 64), 0, 1);
  }
  area.addEventListener('pointerdown', e => {
    if (fase !== 'serie') return;
    arrastando = true; area.setPointerCapture(e.pointerId);
    pos = posDoDedo(e); desenhaPeso();
  });
  area.addEventListener('pointermove', e => {
    if (!arrastando || fase !== 'serie') return;
    pos = posDoDedo(e);
    if (!emCima && pos > 0.82) { emCima = true; bip(330, 0.04, 0.06, 'triangle'); }
    if (emCima && pos < 0.18) {                      // desceu de novo: conta uma
      emCima = false; reps++; pulo = 1;
      bip(300 + reps * 45, 0.08, 0.12, 'square');
      diz(reps >= meta ? `${reps}!!! 💪` : `${reps}!`);
      peso.animate([{ transform: 'translateX(-50%) scale(1.18)' }, { transform: 'translateX(-50%) scale(1)' }], 180);
      if (reps >= meta) acaba(true);
    }
    desenhaPeso();
  });
  const solta = () => { arrastando = false; };
  area.addEventListener('pointerup', solta); area.addEventListener('pointercancel', solta);

  // ---------- animação e tempo ----------
  const _p = new THREE.Vector3();
  atualizacoes.push(dt => {
    if (fase === 'fora') return;
    t += dt;
    const olhando = passos === 0 && !telaAberta;
    // ele sobe de trás da mesa
    if (fase === 'subindo') {
      sub = Math.min(1, sub + dt / 0.45);
      const e = 1 - Math.pow(1 - sub, 3);
      marombeiro.position.y = -1.6 + e * 1.6 + Math.sin(sub * Math.PI) * 0.12;
      if (sub >= 1 && (olhando || !souEu)) { fase = 'apontando'; t = 0; diz('Você aí! Pega esse halter e faz a série! 👉'); }
    } else if (fase === 'apontando') {
      if (t > 0.8) { fase = 'serie'; t = 0; diz(`Bora! ${meta} repetições! Sobe e desce!`); mostraArea(olhando); bip(520, 0.06, 0.1, 'sine'); }
    } else if (fase === 'serie') {
      mostraArea(olhando && souEu);
      if (!souEu) { /* online: os outros só assistem, quem decide o fim é quem faz a série */ }
      else if (olhando) tempo -= dt;                        // o tempo só corre enquanto você vê ele
      const f = Math.max(0, tempo / tempoTotal);
      barraTempo.style.width = (f * 100) + '%';
      barraTempo.style.background = f > .5 ? '#22c55e' : f > .25 ? '#f59e0b' : '#ef4444';
      if (tempo <= 0) acaba(false);
    } else if (fase === 'descendo') {
      if (t >= 1.1) marombeiro.position.y -= dt * 3.4;   // tocou nele: pula a espera e já desce
      if (marombeiro.position.y < -1.6) { resetaHalter(); }
    }
    // a foto "posa": se inclina pra você no começo e depois bombeia o muque no ritmo da série
    const apontar = fase === 'subindo' || fase === 'apontando';
    pulo = Math.max(0, pulo - dt * 4);
    const bomba = apontar ? Math.sin(t * 6) * 0.015 : Math.max(0, Math.sin(t * 5)) * 0.05;
    corpo.scale.set(1 + pulo * 0.08 + bomba, 1 + Math.sin(t * 4) * 0.02 + pulo * 0.1 - bomba * 0.5, 1);
    corpo.rotation.z = apontar ? -0.08 + Math.sin(t * 6) * 0.02 : Math.sin(t * 2.2) * 0.05;
    // balão em cima da cabeça
    if (tFala > 0) { tFala -= dt; if (tFala <= 0) fala = ''; }
    const mostra = fala && olhando && marombeiro.position.y > -0.5;
    balao.style.display = mostra ? 'block' : 'none';
    if (mostra) {
      _p.set(marombeiro.position.x, marombeiro.position.y + 1.72, marombeiro.position.z);
      const p = naTela(_p);
      balao.style.left = p.x + 'px'; balao.style.top = p.y + 'px';
      const html = `<b>Alessandro</b>${fala}`;
      if (balao.innerHTML !== html) balao.innerHTML = html;
    }
  });

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => { zera(); resetaHalter(); };
  (window.limpezas = window.limpezas || []).push(() => resetaHalter());   // ÚLTIMOS 15 MINUTOS: some tudo
})();
