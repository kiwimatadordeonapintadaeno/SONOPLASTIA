// ================= Irmão Seu Manoel, que reclama da vida =================
// De tempos em tempos ele chega na frente da mesa. Você fica 10s olhando pra ele
// (não dá pra virar nem abrir nada) enquanto ele reclama; o balão vai crescendo até sair da tela.
(() => {
  const DURACAO_FALA = 5;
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

  // ---------- ANTI-MANOEL: a cara dele com o sinal de proibido (ícone da loja e o logo que voa) ----------
  const logo = document.createElement('div'); logo.id = 'antiManoelLogo'; document.body.appendChild(logo);
  (() => {
    const imgs = [FOTO_RECL.corpo, FOTO_RECL.maxilar].map(src => { const i = new Image(); i.src = src; return i; });
    const faz = () => {
      if (!imgs.every(i => i.complete && i.naturalWidth)) return setTimeout(faz, 100);
      const S = 160, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
      const W = imgs[0].naturalWidth, k = W / 222;
      // cabeça dele, recortada num círculo
      x.save(); x.beginPath(); x.arc(S / 2, S / 2, S * 0.44, 0, Math.PI * 2); x.fillStyle = '#fff'; x.fill(); x.clip();
      imgs.forEach(i => x.drawImage(i, 50 * k, 0, 134 * k, 134 * k, S * 0.06, S * 0.08, S * 0.88, S * 0.88));
      x.restore();
      // sinal de proibido
      x.strokeStyle = '#e11d2a'; x.lineWidth = S * 0.1; x.lineCap = 'butt';
      x.beginPath(); x.arc(S / 2, S / 2, S * 0.43, 0, Math.PI * 2); x.stroke();
      const d = S * 0.43 * Math.SQRT1_2;
      x.beginPath(); x.moveTo(S / 2 - d, S / 2 - d); x.lineTo(S / 2 + d, S / 2 + d); x.stroke();
      const url = c.toDataURL('image/png');
      window.ICO_ANTI_MANOEL = url;
      document.documentElement.style.setProperty('--icoAntiM', `url(${url})`);
      logo.style.backgroundImage = `url(${url})`;
    };
    faz();
  })();

  // ---------- balão ----------
  const balao = document.createElement('div'); balao.id = 'balaoRecl';
  document.body.appendChild(balao);

  // ---------- estado ----------
  let pos = 0, tVoz = 0, ativo = false, fase = 'fora', t = 0, tFala = 0, idx = 0, txt = '', tLetra = 0, boca = 0;
  // noite 7: ele vem mais cedo e volta de novo (o Anti-Manoel só salva uma vez)
  const primeiraVisita = () => nd() >= 7 ? 28 + Math.random() * 12 : 42 + Math.random() * 25;
  const intervaloVisita = () => (nd() >= 7 ? 26 + Math.random() * 12 : 45 + Math.random() * 30) * (window.maldicao && maldicao('manoel') ? 0.6 : 1);
  let proxVisita = primeiraVisita(), antiUsado = false;
  (window._agenda = window._agenda || {}).reclamao = m => { proxVisita = m; };
  let voo = null;   // anti-Manoel: dados do voo dele girando pra longe
  window.reclamando = false;
  registraImprevisto('reclamao', () => window.reclamando);
  const X_PARADO = -0.08, X_FORA = -2.2, Z = -1.95, Y = 1.46 - ALT / 2;

  // online: o anfitrião decide quando ele vem (e se tem Anti-Manoel) e manda pros outros
  let anti = false;
  const convidado = () => window.modoCoop && window.souConvidado;
  const preso = () => !(window.ehAndarilho && ehAndarilho());   // quem anda pela igreja não fica preso nele
  function chega(antiRede) {
    // o Anti-Manoel agora é por USOS: cada vez que ele aparece gasta um (perdendo, ganhando ou saindo da partida)
    anti = antiRede != null ? !!antiRede : temItem('antiManoel');
    if (anti && antiRede == null) { compras.antiManoel = Math.max(0, nivel('antiManoel') - 1); try { salvaLoja(); } catch (e) {} }
    ativo = true; window.reclamando = true; fase = 'entrando'; t = 0; tFala = 0; idx = Math.floor(Math.random() * 3); txt = ''; tLetra = 0; pos = 0;
    if (preso()) { try { fechaTelas(); } catch (e) {} passos = 0; alvo = 0; try { atualizaSetas(); } catch (e) {} }
    grupo.position.set(X_FORA, Y, Z); grupo.visible = true;
    balao.textContent = ''; balao.style.maxWidth = '230px';
    if (!convidado()) aviso(anti ? `😩 Lá vem o Irmão Seu Manoel... mas você tem o 🚫 ANTI-MANOEL! (restam ${nivel('antiManoel')})` : '😩 Lá vem o Irmão Seu Manoel... vai ter que ouvir.', false, !!anti);
    if (window.modoCoop && !convidado() && window.coopApi) coopApi.manda({ t: 'manoel', anti });
  }
  function vaiEmbora() {
    if (!anti) window.conquista && window.conquista('manoel');
    fase = 'saindo'; t = 0; balao.classList.remove('visivel');
  }
  function some() {
    ativo = false; window.reclamando = false; fase = 'fora'; grupo.visible = false;
    proxVisita = minuto + intervaloVisita();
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
      if (!modoTutorial && !modoAta && !convidado() && !window.homemNaJanela && !(window.modoCoop && typeof halterAtivo !== 'undefined' && halterAtivo) && liberado('reclamao') && minuto >= proxVisita && minuto < 140 && (!telaAberta || window.modoCoop) && podeImprevisto('reclamao')) chega();
      return;
    }
    t += dt;
    if (fase !== 'voando' && preso()) { passos = 0; alvo = 0; }   // olhar fixo nele
    const anda = (de, para, k) => { grupo.position.x = de + (para - de) * k; grupo.position.y = Y + Math.abs(Math.sin(k * 14)) * 0.04; };
    if (fase === 'entrando') {
      const k = Math.min(1, t / 1.4); anda(X_FORA, X_PARADO, 1 - Math.pow(1 - k, 2));
      if (k >= 1) {
        fase = anti ? 'cortado' : 'falando'; t = 0; balao.classList.add('visivel');
        if (fase === 'cortado') { txt = ''; pos = 0; idx = 0; }
      }
    } else if (fase === 'cortado') {
      // loja: ANTI-MANOEL. Ele abre a boca e... o logo vem voando e corta ele
      const frase = 'Ô irmão, deixa eu te c';
      txt = frase.slice(0, Math.min(frase.length, Math.floor(t * 30)));
      balao.innerHTML = '<b class="nomeRecl">Irmão Seu Manoel</b>' + txt + (t > 0.72 ? '—' : '');
      boca = Math.max(0, Math.sin(t * 17)); maxilar.position.y = -boca * ALT * 0.014;
      _p.set(grupo.position.x, grupo.position.y + ALT * 0.36, Z); const alvoTela = naTela(_p);
      if (t > 0.62) {
        // o logo entra pela direita girando e acerta a cara dele
        const k = Math.min(1, (t - 0.62) / 0.33), ini = innerWidth + 120;
        logo.style.left = (ini + (alvoTela.x - ini) * k) + 'px';
        logo.style.top = (alvoTela.y - Math.sin(k * Math.PI) * 60) + 'px';
        logo.style.transform = `translate(-50%,-50%) rotate(${-k * 720}deg)`;
        logo.style.opacity = 1; logo.classList.add('ativo');
      }
      if (t >= 0.95) {
        fase = 'voando'; t = 0; balao.classList.remove('visivel');
        window.reclamando = false; try { atualizaSetas(); } catch (e) {}   // já pode virar
        explosaoSom(); if (typeof shakeCamera === 'function') shakeCamera(0.45);
        window.conquista && window.conquista('antiManoel'); if (!convidado()) { disparaPopup('🚫 ANTI-MANOEL!'); combo++; ganha(2); }
        voo = { lx: alvoTela.x, ly: alvoTela.y };
      }
    } else if (fase === 'voando') {
      // ele sai girando pra longe e some
      const k = Math.min(1, t / 1.3);
      grupo.position.x = X_PARADO - k * 3.2;
      grupo.position.y = Y + Math.sin(k * Math.PI) * 0.9 + k * 0.6;
      grupo.position.z = Z - k * 2.5;
      grupo.rotation.z += dt * 16;
      grupo.scale.setScalar(Math.max(0.05, 1 - k * 0.85));
      // o logo dá um quique e vai embora pro outro lado
      logo.style.left = (voo.lx + k * innerWidth * 0.7) + 'px';
      logo.style.top = (voo.ly - Math.sin(k * Math.PI) * 140) + 'px';
      logo.style.transform = `translate(-50%,-50%) rotate(${-720 - k * 720}deg) scale(${1 + k * 0.4})`;
      logo.style.opacity = 1 - Math.max(0, k - 0.6) / 0.4;
      if (k >= 1) { logo.classList.remove('ativo'); grupo.rotation.z = 0; grupo.scale.setScalar(1); some(); }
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
    if (fase === 'falando' || fase === 'cortado') {
      _p.set(grupo.position.x + 0.15, grupo.position.y + ALT * 0.5, Z); const s = naTela(_p);
      balao.style.left = s.x + 'px'; balao.style.top = s.y + 'px';
      balao.style.visibility = s.frente === false ? 'hidden' : '';
    }
  });

  (window.limpezas = window.limpezas || []).push(() => { if (!ativo) return; ativo = false; window.reclamando = false; fase = 'fora'; grupo.visible = false; balao.classList.remove('visivel'); logo.classList.remove('ativo'); grupo.rotation.z = 0; grupo.scale.setScalar(1); proxVisita = minuto + intervaloVisita(); });
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => {
    zera();
    ativo = false; window.reclamando = false; fase = 'fora'; grupo.visible = false; balao.classList.remove('visivel');
    logo.classList.remove('ativo'); grupo.rotation.z = 0; grupo.scale.setScalar(1);
    proxVisita = primeiraVisita(); antiUsado = false;
  };
  const fimOrig = fim;
  fim = v => { logo.classList.remove('ativo'); grupo.rotation.z = 0; grupo.scale.setScalar(1); if (ativo) { ativo = false; window.reclamando = false; fase = 'fora'; grupo.visible = false; balao.classList.remove('visivel'); } fimOrig(v); };

  window.chegaManoel = chega;
  window._lucasManoel = {
    grupo: () => (ativo && grupo.visible && fase !== 'fora' ? grupo : null),
    some: () => { if (!ativo) return; ativo = false; window.reclamando = false; fase = 'fora'; grupo.visible = false; balao.classList.remove('visivel'); logo.classList.remove('ativo'); grupo.rotation.z = 0; grupo.scale.setScalar(1); proxVisita = minuto + intervaloVisita(); try { atualizaSetas(); } catch (e) {} },
  };
  window.mandaManoelEmbora = () => { if (!ativo || fase === 'saindo' || fase === 'fora') return false; fase = 'saindo'; t = 0; balao.classList.remove('visivel'); window.reclamando = false; return true; };
  window._reclamao = { chega, info: () => ({ ativo, fase, tFala, letras: txt.length,  larg: balao.getBoundingClientRect().width }) };
})();
