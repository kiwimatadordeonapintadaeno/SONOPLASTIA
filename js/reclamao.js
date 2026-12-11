// ================= Irmão Seu Manoel, que reclama da vida =================
// De tempos em tempos ele chega na frente da mesa. Você fica 10s olhando pra ele
// (não dá pra virar nem abrir nada) enquanto ele reclama; o balão vai crescendo até sair da tela.
(() => {
  const DURACAO_FALA = 10;
  const RECLAMACOES = [
    'Ô irmão, deixa eu te contar...', 'Essa semana eu quebrei o braço.', 'O direito. Não, o esquerdo. Os dois, na verdade.',
    'Aí eu torci o dente.', 'Torci mesmo, ficou virado pro lado.', 'Depois cortei a língua comendo sopa.',
    'Sopa de pedra, que o meu irmão não me deu comida.', 'Meu irmão não me deu comida a semana toda!',
    'Eu quebrei o olho esquerdo também.', 'O olho! Quebrou! Fez até barulho.', 'Minha unha do pé encravou pra dentro do joelho.',
    'Tô com dor no cabelo.', 'O médico disse que eu tenho o fígado do lado errado.', 'Torci o cotovelo espirrando.',
    'Minha pressão tá 30 por 2.', 'Engoli um botão da camisa e agora eu apito.', 'O cachorro do vizinho me olhou torto.',
    'Meu joelho estala quando eu penso.', 'Dormi de mau jeito e acordei com a orelha dobrada.', 'Quebrei o dedo mindinho do pé na cadeira do templo.',
    'E ninguém nem me perguntou se eu tava bem!', 'Mordi o cotovelo sem querer.', 'Tô com uma gripe que já passou mas eu ainda sinto.',
    'O ônibus passou e não parou pra mim.', 'O pão hoje veio murcho.', 'E o meu irmão, de novo, não me deu comida!',
  ];

  // ---------- fantoche 3D ----------
  const carrega = src => { const t = new THREE.TextureLoader().load(src); return t; };
  const ALT = 1.3, LARG = ALT * FOTO_RECL.prop;
  const grupo = new THREE.Group(); grupo.visible = false; scene.add(grupo);
  const camada = (src, ordem, pai, px = 0, py = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(LARG, ALT),
      new THREE.MeshBasicMaterial({ map: carrega(src), transparent: true, alphaTest: 0.35, fog: false, depthWrite: false }));
    m.position.set(px, py, ordem * 0.002); m.renderOrder = 10 + ordem; pai.add(m); return m;
  };
  // pivôs: o plano é deslocado pra girar em volta do ombro
  const pivo = ([u, v]) => { const p = new THREE.Group(); p.position.set((u - 0.5) * LARG, (0.5 - v) * ALT, 0); grupo.add(p); return p; };
  camada(FOTO_RECL.corpo, 0, grupo);
  const pE = pivo(FOTO_RECL.ombroE), pD = pivo(FOTO_RECL.ombroD);
  camada(FOTO_RECL.bracoE, 1, pE, -pE.position.x, -pE.position.y);
  camada(FOTO_RECL.bracoD, 1, pD, -pD.position.x, -pD.position.y);
  const maxilar = camada(FOTO_RECL.maxilar, 2, grupo);

  // ---------- balão ----------
  const balao = document.createElement('div'); balao.id = 'balaoRecl';
  document.body.appendChild(balao);

  // ---------- estado ----------
  let pos = 0, tVoz = 0, ativo = false, fase = 'fora', t = 0, tFala = 0, idx = 0, txt = '', tLetra = 0, boca = 0;
  let proxVisita = 42 + Math.random() * 25;
  window.reclamando = false;
  registraImprevisto('reclamao', () => window.reclamando);
  const X_PARADO = -0.08, X_FORA = -2.2, Z = -1.95, Y = 1.46 - ALT / 2;

  function chega() {
    ativo = true; window.reclamando = true; fase = 'entrando'; t = 0; tFala = 0; idx = Math.floor(Math.random() * 3); txt = ''; tLetra = 0; pos = 0;
    try { fechaTelas(); } catch (e) {}
    passos = 0; alvo = 0; try { atualizaSetas(); } catch (e) {}
    grupo.position.set(X_FORA, Y, Z); grupo.visible = true;
    balao.textContent = ''; balao.style.maxWidth = '230px';
    aviso('😩 Lá vem o Irmão Seu Manoel... vai ter que ouvir.', false, true);
  }
  function vaiEmbora() {
    fase = 'saindo'; t = 0; balao.classList.remove('visivel');
  }
  function some() {
    ativo = false; window.reclamando = false; fase = 'fora'; grupo.visible = false;
    proxVisita = minuto + 45 + Math.random() * 30;
    try { atualizaSetas(); } catch (e) {}
  }

  // trava o olhar enquanto ele está ali
  const girarOrig = girar;
  girar = lado => { if (window.reclamando) return; girarOrig(lado); };
  const abreOrig = abreTela;
  abreTela = nome => { if (window.reclamando) return; abreOrig(nome); };

  function voz() {
    if (!ctxAudio || Math.random() < 0.35) return;
    bip(140 + Math.random() * 90, 0.05, 0.07, Math.random() < 0.5 ? 'square' : 'triangle');
  }

  const _p = new THREE.Vector3();
  atualizacoes.push(dt => {
    if (!ativo) {
      if (!modoTutorial && !modoAta && !window.homemNaJanela && liberado('reclamao') && minuto >= proxVisita && minuto < 140 && !telaAberta && podeImprevisto('reclamao')) chega();
      return;
    }
    t += dt;
    passos = 0; alvo = 0;                         // olhar fixo nele
    const anda = (de, para, k) => { grupo.position.x = de + (para - de) * k; grupo.position.y = Y + Math.abs(Math.sin(k * 14)) * 0.04; };
    if (fase === 'entrando') {
      const k = Math.min(1, t / 1.4); anda(X_FORA, X_PARADO, 1 - Math.pow(1 - k, 2));
      if (k >= 1) { fase = 'falando'; t = 0; balao.classList.add('visivel'); }
    } else if (fase === 'falando') {
      tFala += dt;
      // texto vai saindo sem parar, e ele fala cada vez mais rápido
      const k = tFala / DURACAO_FALA;
      tLetra -= dt;
      tVoz -= dt;
      while (tLetra <= 0) {
        tLetra += 1 / (22 + k * k * 520);
        const frase = RECLAMACOES[idx % RECLAMACOES.length] + ' ';
        if (pos >= frase.length) { idx++; pos = 0; continue; }
        txt += frase[pos++];
      }
      if (tVoz <= 0) { tVoz = 0.07; voz(); }
      balao.innerHTML = '<b class="nomeRecl">Irmão Seu Manoel</b>' + txt;
      // o balão cresce com as frases (letra sempre do mesmo tamanho) até sair da tela
      balao.style.maxWidth = (230 + Math.sqrt(txt.length) * 30) + 'px';
      // boca de fantoche + braços gesticulando
      boca = Math.max(0, Math.sin(tFala * 17) * 0.7 + Math.sin(tFala * 6.3) * 0.5);
      maxilar.position.y = -boca * ALT * 0.014;
      pE.rotation.z = -0.05 - Math.max(0, Math.sin(tFala * 3.1)) * 0.09;
      pD.rotation.z = 0.05 + Math.max(0, Math.sin(tFala * 2.4 + 1)) * 0.09;
      grupo.rotation.z = Math.sin(tFala * 2) * 0.015;
      if (tFala >= DURACAO_FALA) vaiEmbora();
    } else if (fase === 'saindo') {
      maxilar.position.y = 0; pE.rotation.z = pD.rotation.z = grupo.rotation.z = 0;
      const k = Math.min(1, t / 1.4); anda(X_PARADO, X_FORA, k * k);
      if (k >= 1) some();
    }
    // posiciona o balão em cima da cabeça
    if (fase === 'falando') {
      _p.set(grupo.position.x + 0.15, grupo.position.y + ALT * 0.5, Z); const s = naTela(_p);
      balao.style.left = s.x + 'px'; balao.style.top = s.y + 'px';
    }
  });

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => {
    zera();
    ativo = false; window.reclamando = false; fase = 'fora'; grupo.visible = false; balao.classList.remove('visivel');
    proxVisita = 42 + Math.random() * 25;
  };
  const fimOrig = fim;
  fim = v => { if (ativo) { ativo = false; window.reclamando = false; fase = 'fora'; grupo.visible = false; balao.classList.remove('visivel'); } fimOrig(v); };

  window._reclamao = { chega, info: () => ({ ativo, fase, tFala, letras: txt.length,  larg: balao.getBoundingClientRect().width }) };
})();
