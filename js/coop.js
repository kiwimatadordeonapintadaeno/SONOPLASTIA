// ================= Modo online cooperativo (2 jogadores) =================
// Salas com código de 4 dígitos. Os dois se falam por um servidor público de mensagens (MQTT por WebSocket).
// Um jogador fica no COMPUTADOR e o outro na MESA DE SOM. Câmera livre: arraste pra olhar.
// Quem cria a sala (anfitrião) roda o culto de verdade e manda o estado pro convidado;
// o convidado manda as ações dele (mesa, computador, pilhas, janela, caneta) pro anfitrião.
(() => {
  window.modoCoop = false; window.souConvidado = false; window.camX = 0;
  let papel = 'pc';             // 'pc' (computador) ou 'mesa' (mesa de som)
  let rede = null, codigoSala = '', conectado = false;
  let aplicandoRemoto = false;  // true enquanto aplica o que veio do outro (pra não mandar de volta)
  let yaw = 0, pitch = -0.12, noiteReal = null;
  const PREFIXO = 'sonoplastia-coop-';
  const usaRedeLocal = /redeLocal/.test(location.search);   // testes: as duas abas no mesmo navegador

  // ---------- transporte ----------
  // Os dois se conectam num servidor público de mensagens (MQTT por WebSocket, igual um site normal),
  // então funciona mesmo em rede de celular/roteador que bloqueia conexão direta.
  const mBroker = location.search.match(/broker=([^&]+)/);
  const BROKERS = mBroker ? decodeURIComponent(mBroker[1]).split(',') : ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  function carregaMqtt() {
    return new Promise((ok, erro) => {
      if (window.mqtt) return ok();
      const s = document.createElement('script');
      s.src = 'js/mqtt.min.js';
      s.onload = () => ok(); s.onerror = () => erro(new Error('Não deu pra carregar a conexão online.'));
      document.head.appendChild(s);
    });
  }
  function conectaBroker(url, will) {
    return new Promise((ok, erro) => {
      const cli = mqtt.connect(url, { clientId: 'sono_' + Math.random().toString(36).slice(2, 12), clean: true, keepalive: 20, reconnectPeriod: 2000, connectTimeout: 7000, will });
      const t = setTimeout(() => { cli.end(true); erro(new Error('tempo')); }, 7500);
      cli.once('connect', () => { clearTimeout(t); ok(cli); });
    });
  }
  const VERSAO_REDE = 3;   // muda quando o jeito de conversar muda: versões diferentes não se misturam
  async function redeMqtt(codigo, souAnfitriao, h) {
    await carregaMqtt();
    const eu = Math.random().toString(36).slice(2, 10);
    const base = 'sonoplastia-coop-v' + VERSAO_REDE + '/' + codigo, T = { sala: base + '/sala', h: base + '/h', g: base + '/g' };
    let cli = null, par = null, ultimo = Date.now(), fechado = false, avisouAberto = false;
    const conexoes = [];
    const serv = BROKERS.map(() => '⏳');
    const mostraServ = () => h.servidores && h.servidores(serv);
    mostraServ();
    const pub = (c, topico, o, opts) => { try { c.publish(topico, JSON.stringify({ de: eu, v: VERSAO_REDE, ...o }), opts || {}); } catch (e) {} };
    const envia = (topico, o, opts) => { if (cli && !fechado) pub(cli, topico, o, opts); };
    const meuTopico = souAnfitriao ? T.g : T.h, topicoDele = souAnfitriao ? T.h : T.g;
    const fechaOutras = fica => conexoes.forEach(c => {
      if (c === fica) return;
      if (souAnfitriao) { try { c.publish(T.sala, '', { retain: true }); } catch (e) {} }
      setTimeout(() => c.end(true), 300);
    });
    const recebeu = c => (topico, buf) => {
      if (fechado) return;
      const txt = buf.toString();
      if (topico === T.sala) { if (!souAnfitriao && par && c === cli && !txt) { fechado = true; h.caiu(); } return; }
      if (topico !== topicoDele || !txt) return;
      let d; try { d = JSON.parse(txt); } catch (e) { return; }
      if (d.de === eu) return;
      if (souAnfitriao && d.oi) {
        if (d.v !== VERSAO_REDE) { pub(c, T.g, { versao: true, para: d.de }); return; }
        if (!par) { par = d.de; cli = c; ultimo = Date.now(); fechaOutras(c); pub(c, T.g, { oiVolta: true, para: d.de }); h.conectou(); }
        else if (par === d.de) pub(c, T.g, { oiVolta: true, para: d.de });
        else pub(c, T.g, { cheia: true, para: d.de });
        return;
      }
      if (!souAnfitriao && d.para === eu) {
        if (d.cheia) { fechado = true; h.erro('cheia'); return; }
        if (d.versao) { fechado = true; h.erro('versao'); return; }
        if (d.oiVolta && !par) { par = d.de; ultimo = Date.now(); h.conectou(); }
        return;
      }
      if (d.de !== par || c !== cli) return;
      ultimo = Date.now();
      if (d.tchau) { fechado = true; h.caiu(); return; }
      if (d.m) h.msg(d.m);
    };
    const conecta = (url, i, will) => conectaBroker(url, will).then(c => {
      if (fechado) { c.end(true); return null; }
      serv[i] = '✅'; mostraServ(); conexoes.push(c); return c;
    }).catch(() => { serv[i] = '❌'; mostraServ(); return null; });

    if (souAnfitriao) {
      // abre a sala em TODOS os servidores que conectarem: o convidado acha em qualquer um que ele também alcance
      const prontos = BROKERS.map((url, i) => conecta(url, i, { topic: T.sala, payload: '', retain: true, qos: 0 }).then(c => new Promise(ok => {
        if (!c) return ok(false);
        let ocupada = false;
        const f = (t, p) => { if (t === T.sala && p.length) ocupada = true; };
        c.on('message', f);
        c.subscribe(T.sala, () => setTimeout(() => {
          c.removeListener('message', f);
          if (fechado) return ok(false);
          if (ocupada) { fechado = true; conexoes.forEach(x => x.end(true)); h.erro('ocupado'); return ok(false); }
          c.unsubscribe(T.sala);
          c.on('message', recebeu(c));
          c.subscribe(T.h, () => {
            pub(c, T.sala, { aberta: true }, { retain: true });
            if (!avisouAberto) { avisouAberto = true; h.aberto(); }
            ok(true);
          });
        }, 1200));
      })));
      Promise.all(prontos).then(r => { if (!r.some(Boolean) && !fechado) { fechado = true; h.erro('rede'); } });
    } else {
      // procura a sala em todos os servidores ao mesmo tempo
      const achado = await new Promise(ok => {
        let fim = false, tentados = 0;
        const acabou = r => { if (!fim) { fim = true; ok(r); } };
        setTimeout(() => acabou(null), 10000);
        BROKERS.forEach((url, i) => conecta(url, i, { topic: T.h, payload: JSON.stringify({ de: eu, tchau: true }), qos: 0 }).then(c => {
          tentados++;
          if (!c) { if (tentados === BROKERS.length && !conexoes.length) acabou(null); return; }
          c.on('message', (t, p) => {
            if (t !== T.sala || !p.length) return;
            let d = {}; try { d = JSON.parse(p.toString()); } catch (e) {}
            acabou({ c, v: d.v });
          });
          c.subscribe(T.sala);
        }));
      });
      if (!achado) { fechado = true; conexoes.forEach(c => c.end(true)); h.erro(conexoes.length ? 'naoachou' : 'rede'); return null; }
      if (achado.v !== VERSAO_REDE) { fechado = true; conexoes.forEach(c => c.end(true)); h.erro('versao'); return null; }
      cli = achado.c;
      fechaOutras(cli);
      cli.on('message', recebeu(cli));
      cli.subscribe(T.g, () => {
        let tentativas = 0;
        const oi = setInterval(() => {
          if (par || fechado) { clearInterval(oi); return; }
          if (++tentativas > 10) { clearInterval(oi); fechado = true; h.erro('rede'); return; }
          envia(T.h, { oi: true });
        }, 1200);
        envia(T.h, { oi: true });
      });
    }
    // sinal de vida: se o outro sumir por 12s, caiu
    const vida = setInterval(() => {
      if (fechado) { clearInterval(vida); return; }
      if (par) { envia(meuTopico, { ping: 1 }); if (Date.now() - ultimo > 12000) { fechado = true; clearInterval(vida); h.caiu(); } }
    }, 2500);
    addEventListener('beforeunload', () => {
      if (cli) pub(cli, meuTopico, { tchau: true });
      if (souAnfitriao) conexoes.forEach(c => { try { c.publish(T.sala, '', { retain: true }); } catch (e) {} });
    });
    return {
      manda: m => { if (par) envia(meuTopico, { m }); },
      fecha: () => {
        if (fechado && !conexoes.length) return;
        fechado = true; clearInterval(vida);
        if (cli && par) pub(cli, meuTopico, { tchau: true });
        conexoes.forEach(c => { if (souAnfitriao) { try { c.publish(T.sala, '', { retain: true }); } catch (e) {} } setTimeout(() => c.end(), 300); });
      },
    };
  }
  // canal de teste (mesmo navegador): imita uma conexão
  function redeLocal(codigo, souAnfitriao, h) {
    const bc = new BroadcastChannel(PREFIXO + codigo), eu = Math.random().toString(36).slice(2);
    let par = null;
    bc.onmessage = ({ data }) => {
      if (data.de === eu) return;
      if (data.oi && souAnfitriao && !par) { par = data.de; bc.postMessage({ de: eu, oiVolta: true }); h.conectou(); return; }
      if (data.oiVolta && !souAnfitriao && !par) { par = data.de; h.conectou(); return; }
      if (data.tchau) { h.caiu(); return; }
      if (data.m && data.de === par) h.msg(data.m);
    };
    if (souAnfitriao) setTimeout(() => h.aberto(), 50);
    else setTimeout(() => bc.postMessage({ de: eu, oi: true }), 80);
    addEventListener('beforeunload', () => bc.postMessage({ de: eu, tchau: true }));
    return { manda: m => bc.postMessage({ de: eu, m }), fecha: () => { bc.postMessage({ de: eu, tchau: true }); bc.close(); } };
  }
  const manda = m => { if (rede && conectado) rede.manda(m); };

  // ---------- tela da sala ----------
  const tela = document.createElement('div');
  tela.className = 'tela capa'; tela.id = 'telaCoop';
  tela.innerHTML = `<div class="caixa coopCaixa">
    <h1>👥 Jogar online</h1>
    <p class="coopSub">Dois sonoplastas na mesma cabine: um cuida do <b>computador</b>, o outro da <b>mesa de som</b>.</p>
    <div id="coopEscolha">
      <div class="coopPapel"><span>Eu fico no:</span>
        <button data-papel="pc" class="ativo">🖥️ Computador</button><button data-papel="mesa">🎚️ Mesa de som</button></div>
      <button id="coopCriar" class="btnMenu principal">➕ Criar sala</button>
      <div class="coopEntrar"><input id="coopCodigo" inputmode="numeric" maxlength="4" placeholder="0000" autocomplete="off"><button id="coopEntrar" class="btnMenu">Entrar</button></div>
    </div>
    <div id="coopEspera" style="display:none">
      <div class="coopCodigoGrande" id="coopCodigoGrande">----</div>
      <p id="coopStatus">Conectando...</p>
      <p id="coopServ" class="coopServ"></p>
      <button id="coopComecar" class="btnMenu principal" style="display:none">▶ Começar o culto</button>
    </div>
    <button id="coopVoltar" class="btnSecundario">Voltar</button>
  </div>`;
  document.body.appendChild(tela);
  const $c = id => document.getElementById(id);
  const status = t => { $c('coopStatus').innerHTML = t; };

  const btnOnline = document.createElement('button');
  btnOnline.id = 'btnOnline'; btnOnline.className = 'btnMenu'; btnOnline.textContent = '👥 ONLINE (2 JOGADORES)';
  document.querySelector('#inicio .menuBotoes').appendChild(btnOnline);
  btnOnline.addEventListener('click', () => { $c('inicio').classList.remove('aberta'); tela.classList.add('aberta'); mostraEscolha(); });

  function mostraEscolha() { $c('coopEscolha').style.display = ''; $c('coopEspera').style.display = 'none'; $c('coopComecar').style.display = 'none'; }
  tela.addEventListener('click', e => {
    const b = e.target.closest('[data-papel]');
    if (b) { papel = b.dataset.papel; tela.querySelectorAll('[data-papel]').forEach(x => x.classList.toggle('ativo', x === b)); }
  });
  $c('coopVoltar').addEventListener('click', () => { saiDaSala(); tela.classList.remove('aberta'); $c('inicio').classList.add('aberta'); });
  $c('coopCodigo').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
  $c('coopCodigo').addEventListener('keydown', e => { if (e.key === 'Enter') $c('coopEntrar').click(); });

  let geracao = 0;
  const handlers = (souAnfitriao, g = geracao) => {
    const vivo = f => (...a) => { if (g === geracao) f(...a); };
    const h = {
    aberto: () => status('Passe esse código pro seu parceiro.<br><small>Esperando ele entrar...</small>'),
    conectou: () => {
      conectado = true;
      if (souAnfitriao) {
        status('✅ Parceiro conectado!'); $c('coopComecar').style.display = '';
        manda({ t: 'ola', papel: papel === 'pc' ? 'mesa' : 'pc', noite });
      } else status('✅ Conectado! Esperando o anfitrião começar o culto...');
    },
    msg: m => recebe(m),
    servidores: lista => { $c('coopServ').textContent = 'Servidores: ' + lista.join(' ') + '  ·  versão online ' + VERSAO_REDE; },
    caiu: () => quedaConexao(),
    erro: tipo => {
      if (tipo === 'ocupado' && souAnfitriao) { criaSala(); return; }
      status(tipo === 'naoachou' ? '❌ Não achei essa sala. Confere o código e se o seu amigo ainda está com ela aberta.<br><small>Se continuar, os dois recarreguem a página com Ctrl+Shift+R (pode ser versão velha do jogo).</small>'
        : tipo === 'cheia' ? '❌ Essa sala já tem dois jogadores.'
        : tipo === 'versao' ? '❌ Vocês estão com versões diferentes do jogo.<br><small>Os dois recarreguem a página com Ctrl+Shift+R e criem uma sala nova.</small>'
        : '❌ Não deu pra conectar nos servidores. Confere a internet (alguns Wi-Fi de escola/trabalho bloqueiam).');
      if (!souAnfitriao) setTimeout(() => { if (!conectado && g === geracao) mostraEscolha(); }, tipo === 'naoachou' || tipo === 'versao' ? 7000 : 3500);
    },
    };
    for (const k in h) h[k] = vivo(h[k]);
    return h;
  };
  async function criaSala() {
    saiDaSala(true);
    codigoSala = String(Math.floor(1000 + Math.random() * 9000));
    window.souConvidado = false;
    $c('coopEscolha').style.display = 'none'; $c('coopEspera').style.display = '';
    $c('coopCodigoGrande').textContent = codigoSala; status('Criando a sala...');
    const g = ++geracao;
    try {
      const r = usaRedeLocal ? redeLocal(codigoSala, true, handlers(true, g)) : await redeMqtt(codigoSala, true, handlers(true, g));
      if (g !== geracao) { if (r) r.fecha(); return; }
      if (r) rede = r;
    } catch (e) { if (g === geracao) status('❌ ' + e.message); }
  }
  async function entraSala() {
    const c = $c('coopCodigo').value;
    if (!/^\d{4}$/.test(c)) { $c('coopCodigo').focus(); return; }
    saiDaSala(true);
    codigoSala = c; window.souConvidado = true;
    $c('coopEscolha').style.display = 'none'; $c('coopEspera').style.display = '';
    $c('coopCodigoGrande').textContent = codigoSala; status('Procurando a sala...');
    const g = ++geracao;
    try {
      const r = usaRedeLocal ? redeLocal(codigoSala, false, handlers(false, g)) : await redeMqtt(codigoSala, false, handlers(false, g));
      if (g !== geracao) { if (r) r.fecha(); return; }
      if (r) rede = r;
    } catch (e) { if (g === geracao) status('❌ ' + e.message); }
  }
  $c('coopCriar').addEventListener('click', criaSala);
  $c('coopEntrar').addEventListener('click', entraSala);
  $c('coopComecar').addEventListener('click', () => { manda({ t: 'inicia', noite }); comecaCulto(); });

  function saiDaSala(semVoltar) {
    geracao++;
    if (rede) { try { rede.fecha(); } catch (e) {} }
    rede = null; conectado = false;
    if (!semVoltar) desligaModo();
  }
  function quedaConexao() {
    if (!conectado) return;
    conectado = false;
    if (window.modoCoop && (estado === 'jogando' || estado === 'contagem')) {
      fim(false);
      $c('fimTitulo').textContent = 'A conexão com o parceiro caiu...';
    } else if (tela.classList.contains('aberta')) status('❌ O parceiro saiu da sala.');
    aviso('❌ Parceiro desconectou', true);
    desligaModo();
  }

  // ---------- liga / desliga o modo ----------
  function ligaModo() {
    window.modoCoop = true;
    document.body.classList.add('coop');
    window.camX = papel === 'pc' ? -1.05 : 0.4;
    yaw = papel === 'pc' ? Math.PI / 2 : 0; pitch = -0.12;
    parceiro.visible = true;
    parceiro.position.x = papel === 'pc' ? 0.4 : -1.05;
  }
  function desligaModo() {
    soltaMouse();
    window.modoCoop = false; window.souConvidado = false; window.camX = 0;
    document.body.classList.remove('coop');
    parceiro.visible = false; camera.rotation.x = -0.12; rotP.style.display = 'none';
    if (noiteReal != null) { noite = noiteReal; noiteReal = null; }
  }
  function comecaCulto() {
    ligaModo();
    tela.classList.remove('aberta'); $c('fim').classList.remove('aberta'); $c('inicio').classList.remove('aberta');
    if (typeof entraTelaCheia === 'function') entraTelaCheia();
    iniciaContagemRegressiva(false);
    seqTarefa = 0;
    aplicaCamera();
  }
  // o "jogar de novo" do fim: o anfitrião recomeça pros dois; o convidado espera
  $c('btnDeNovo').addEventListener('click', e => {
    if (!window.modoCoop && !conectado) return;
    e.stopImmediatePropagation();
    if (window.souConvidado) return;
    if (!conectado) return;
    manda({ t: 'inicia', noite });
    comecaCulto();
  }, true);
  $c('btnFimMenu').addEventListener('click', () => { if (conectado) { manda({ t: 'sair' }); saiDaSala(); } else desligaModo(); }, true);

  // ---------- parceiro (bonequinho) ----------
  const parceiro = new THREE.Group(); parceiro.visible = false; scene.add(parceiro);
  const corpoP = new THREE.Group(); parceiro.add(corpoP);
  box(0.42, 0.6, 0.24, 0x2563eb, 0, 1.0, 0, corpoP);
  box(0.13, 0.55, 0.13, 0x1e3a8a, -0.1, 0.42, 0, corpoP); box(0.13, 0.55, 0.13, 0x1e3a8a, 0.1, 0.42, 0, corpoP);
  const cabeca = new THREE.Group(); cabeca.position.y = 1.42; parceiro.add(cabeca);
  box(0.24, 0.26, 0.24, 0xd9a066, 0, 0, 0, cabeca);
  box(0.26, 0.08, 0.26, 0x3b2a1a, 0, 0.13, 0, cabeca);
  box(0.04, 0.04, 0.01, 0x111111, -0.05, 0.02, -0.122, cabeca); box(0.04, 0.04, 0.01, 0x111111, 0.05, 0.02, -0.122, cabeca);
  box(0.2, 0.07, 0.07, 0x111111, 0, 0.1, 0.0, cabeca).position.set(0, 0.02, 0.14);   // fone de ouvido atrás
  const rotP = document.createElement('div'); rotP.className = 'rotulo coopNome'; document.body.appendChild(rotP);
  parceiro.position.set(0.35, 0, 0.05);
  let camParceiro = [0, -0.12];

  // ---------- câmera livre ----------
  function aplicaCamera() {
    yaw = Math.max(-Math.PI / 2 - 0.55, Math.min(Math.PI / 2 + 0.55, yaw));
    pitch = Math.max(-0.95, Math.min(0.55, pitch));
    atual = alvo = yaw;
    passos = yaw > Math.PI / 4 ? 1 : yaw < -Math.PI / 4 ? -1 : 0;
    camera.rotation.x = pitch;
  }
  const tela3d = renderer.domElement;
  // PC: trava o mouse (igual jogo de primeira pessoa): mexeu o mouse, mexeu a câmera; o clique usa o que está na mira
  const noPC = () => !modoMobile();
  const mouseTravado = () => document.pointerLockElement === tela3d;
  const podeOlhar = () => estado === 'jogando' && !telaAberta && !window.reclamando;
  const travaMouse = () => { if (window.modoCoop && noPC() && podeOlhar() && !mouseTravado()) { try { const r = tela3d.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {} } };
  const soltaMouse = () => { if (mouseTravado()) document.exitPointerLock(); };
  const mira = document.createElement('div'); mira.id = 'miraCoop'; document.body.appendChild(mira);
  const dicaMouse = document.createElement('div'); dicaMouse.id = 'dicaMouseCoop'; dicaMouse.textContent = '🖱️ Clique na tela pra controlar a câmera com o mouse (Esc solta)';
  document.body.appendChild(dicaMouse);
  const atualizaMira = () => {
    const pc = window.modoCoop && noPC();
    mira.classList.toggle('visivel', pc && mouseTravado());
    dicaMouse.classList.toggle('visivel', pc && !mouseTravado() && podeOlhar());
  };
  document.addEventListener('pointerlockchange', atualizaMira);
  setInterval(atualizaMira, 300);
  document.addEventListener('mousemove', e => {
    if (!window.modoCoop || !mouseTravado() || !podeOlhar()) return;
    if (Math.abs(e.movementX) > 250 || Math.abs(e.movementY) > 250) return;   // o navegador às vezes manda um pulo gigante ao travar
    yaw -= e.movementX * 0.0026; pitch -= e.movementY * 0.0026;
    aplicaCamera();
  });
  // celular: arrasta o dedo pra olhar, toque rápido usa
  let arrasto = null;
  tela3d.addEventListener('pointerdown', e => {
    if (!window.modoCoop) return;
    e.stopImmediatePropagation();
    if (noPC()) {
      if (mouseTravado()) usaObjeto({ clientX: innerWidth / 2, clientY: innerHeight / 2 });
      else travaMouse();
      return;
    }
    arrasto = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId, andou: 0 };
    try { tela3d.setPointerCapture(e.pointerId); } catch (er) {}
  }, true);
  tela3d.addEventListener('pointermove', e => {
    if (!window.modoCoop) return;
    e.stopImmediatePropagation();
    if (noPC()) { tela3d.style.cursor = mouseTravado() ? 'none' : 'pointer'; return; }
    if (!arrasto || arrasto.id !== e.pointerId) return;
    const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
    arrasto.x = e.clientX; arrasto.y = e.clientY;
    arrasto.andou = Math.max(arrasto.andou, Math.hypot(e.clientX - arrasto.x0, e.clientY - arrasto.y0));
    if (!podeOlhar()) return;
    yaw += dx * 0.0065; pitch += dy * 0.0065;
    aplicaCamera();
  }, true);
  const solta = e => {
    if (!window.modoCoop) return;
    e.stopImmediatePropagation();
    if (!arrasto || arrasto.id !== e.pointerId) return;
    const a = arrasto; arrasto = null;
    if (a.andou < 14 && e.type === 'pointerup') usaObjeto({ clientX: a.x0, clientY: a.y0 });
  };
  tela3d.addEventListener('pointerup', solta, true);
  tela3d.addEventListener('pointercancel', solta, true);
  // teclado: setas/A-D giram 90°, W/S olham pra cima/baixo
  const girarOrig = girar;
  girar = lado => { if (!window.modoCoop) return girarOrig(lado); if (estado !== 'jogando' || telaAberta) return; yaw += lado * Math.PI / 2; aplicaCamera(); };

  // cada um só abre o seu posto
  const abreTelaOrig = abreTela;
  abreTela = nome => {
    if (window.modoCoop && nome === 'pc' && papel !== 'pc') { aviso('🖥️ O computador é com o seu parceiro! Pede pra ele.'); return; }
    if (window.modoCoop && nome === 'mixer' && papel !== 'mesa') { aviso('🎚️ A mesa de som é com o seu parceiro! Pede pra ele.'); return; }
    abreTelaOrig(nome);
    if (window.modoCoop && telaAberta) soltaMouse();
  };
  const fechaTelasOrig = fechaTelas;
  fechaTelas = () => { const tinha = telaAberta; fechaTelasOrig(); if (window.modoCoop && tinha && !telaAberta) setTimeout(travaMouse, 50); };

  atualizacoes.push(dt => {
    if (!window.modoCoop) return;
    atual = alvo = yaw;      // a câmera não "anda" sozinha
    // parceiro
    parceiro.rotation.y = camParceiro[0];
    cabeca.rotation.x = camParceiro[1] + 0.12;
    const v = new THREE.Vector3(parceiro.position.x, 1.75, parceiro.position.z), s = naTela(v);
    const ve = s.frente && s.x > -50 && s.x < innerWidth + 50;
    rotP.style.display = ve ? 'block' : 'none';
    if (ve) { rotP.style.left = s.x + 'px'; rotP.style.top = s.y + 'px'; rotP.textContent = papel === 'pc' ? '🎚️ Parceiro (mesa)' : '🖥️ Parceiro (PC)'; }
  });
  atualizacoes.find(f => f === atualizacoes[atualizacoes.length - 1]).naAta = true;

  // ---------- anfitrião: manda o estado ----------
  let seqTarefa = 0;
  const chavePessoa = p => Object.keys(PESSOAS).find(k => PESSOAS[k] === p);
  const criaTarefaOrig = criaTarefa;
  criaTarefa = it => {
    criaTarefaOrig(it);
    const t = tarefas[tarefas.length - 1];
    if (window.modoCoop && !window.souConvidado && !aplicandoRemoto) {
      t.id = ++seqTarefa;
      manda({ t: 'tarefa', id: t.id, p: chavePessoa(t.pessoa), texto: t.texto, chave: t.chave, curto: t.curto, tipo: t.tipo, hinoAlvo: t.hinoAlvo, telao: t.telao, mic: t.mic, prazo: isFinite(t.prazo) ? t.prazo : null });
    }
  };
  const pedeCanetaOrig = pedeCaneta;
  pedeCaneta = () => {
    const antes = pedidoCanetaNPC; pedeCanetaOrig();
    if (window.modoCoop && !window.souConvidado && !antes && pedidoCanetaNPC) manda({ t: 'caneta' });
  };
  const dispensaOrig = dispensaNPC;
  dispensaNPC = (npc, msg) => {
    if (window.modoCoop && !window.souConvidado && !aplicandoRemoto) {
      const t = tarefas.find(x => x.npc === npc);
      if (t && t.id) manda({ t: 'dispensa', id: t.id, msg });
      else if (npc === pedidoCanetaNPC) manda({ t: 'dispensa', caneta: true, msg });
    }
    return dispensaOrig(npc, msg);
  };
  const popupOrig = disparaPopup;
  disparaPopup = (txt, ruim) => { if (window.modoCoop && !window.souConvidado && !aplicandoRemoto) manda({ t: 'pop', txt, ruim: !!ruim }); popupOrig(txt, ruim); };
  const avisoOrig = aviso;
  aviso = (txt, ruim, bom) => { if (window.modoCoop && !window.souConvidado && !aplicandoRemoto && (ruim || bom)) manda({ t: 'av', txt, ruim: !!ruim, bom: !!bom }); avisoOrig(txt, ruim, bom); };
  const explodeOrig = explode;
  explode = s => { if (window.modoCoop && !window.souConvidado) manda({ t: 'boom' }); explodeOrig(s); };
  const pegouOrig = window.jumpscareJanela;
  window.jumpscareJanela = () => { if (window.modoCoop && !window.souConvidado) manda({ t: 'susto' }); pegouOrig(); };
  const fimOrig = fim;
  fim = venceu => {
    if (!window.modoCoop) return fimOrig(venceu);
    soltaMouse();
    if (!window.souConvidado && !aplicandoRemoto) manda({ t: 'fim', venceu, titulo: null });
    // no online nada muda no progresso de ninguém (noite, ofertas, loja, sequência)
    const guarda = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('sono_')) guarda[k] = localStorage.getItem(k); }
    const vars = JSON.stringify({ noite, moedas, compras, equipados, noiteMax, sequencia, recordeSequencia });
    try { fimOrig(venceu); } finally {
    for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k.startsWith('sono_') && !(k in guarda)) localStorage.removeItem(k); }
    Object.keys(guarda).forEach(k => localStorage.setItem(k, guarda[k]));
    }
    const v = JSON.parse(vars);
    noite = v.noite; moedas = v.moedas; compras = v.compras; equipados = v.equipados; noiteMax = v.noiteMax; sequencia = v.sequencia; recordeSequencia = v.recordeSequencia;
    document.querySelectorAll('#fimRelatorio .fimMoedas').forEach(b => b.remove());
    $c('btnDeNovo').style.display = window.souConvidado ? 'none' : '';
    $c('btnDeNovo').textContent = conectado ? '▶ Jogar de novo (os dois)' : 'Jogar de novo';
    $c('btnFimMenu').style.display = '';
    $c('btnFimMenu').textContent = 'Sair da sala';
    const esp = document.createElement('p'); esp.className = 'coopEsperaFim';
    esp.textContent = window.souConvidado ? (conectado ? '⏳ Esperando o anfitrião começar de novo...' : '') : '';
    document.querySelectorAll('.coopEsperaFim').forEach(x => x.remove());
    if (esp.textContent) $c('fimRelatorio').after(esp);
  };

  const pacote = () => ({
    t: 's', min: +minuto.toFixed(3), pac: +paciencia.toFixed(2), combo, est: estado,
    niv: niveis, mut: mutados,
    mics: mics.map(m => [+m.bateria.toFixed(1), m.temPilha !== false]),
    slots: slots.map(s => [s.estado, +s.carga.toFixed(1)]),
    caixa: estoqueCaixa.map(p => Math.round(p.carga)),
    tel: telaoAtual, proj: projetorFalhando, toc: tocando,
    mf: microfonia ? microfonia.canal : null,
    itf: interferencia ? [interferencia.canal, !!interferencia.cortou] : null,
    jan: window._janelaRede ? window._janelaRede.get() : null,
    tar: tarefas.filter(t => t.id && !t.feita).map(t => [t.id, isFinite(t.prazo) ? +t.prazo.toFixed(2) : null, t.texto, t.chave, t.hinoAlvo]),
    cam: [+yaw.toFixed(3), +pitch.toFixed(3)],
  });
  setInterval(() => {
    if (!window.modoCoop || !conectado) return;
    if (window.souConvidado) { manda({ t: 'cam', cam: [+yaw.toFixed(3), +pitch.toFixed(3)] }); return; }
    if (estado === 'jogando' || estado === 'contagem' || estado === 'pausado') manda(pacote());
  }, 140);

  // ---------- convidado: o loop do culto só mostra, quem manda é o anfitrião ----------
  const iLoop = atualizacoes.findIndex(f => String(f).includes('PROGRAMA[idxPrograma'));
  const loopOrig = atualizacoes[iLoop];
  atualizacoes[iLoop] = dt => {
    if (!window.souConvidado || !window.modoCoop) return loopOrig(dt);
    for (const t of tarefas) if (!t.feita && t.npc.chegou && passos === 0 && !telaAberta) t.visto = true;
    if (telaAberta === 'mixer') atualizaMixerBat();
    atualizaHUD();
  };

  // ---------- convidado: o que ele faz vai pro anfitrião ----------
  const travas = {};   // não deixa o estado do anfitrião desfazer uma ação que acabou de acontecer
  const trava = (k, ms = 900) => { travas[k] = performance.now() + ms; };
  const travado = k => (travas[k] || 0) > performance.now();
  const ehConvidadoAtivo = () => window.modoCoop && window.souConvidado && !aplicandoRemoto;

  elMixer.addEventListener('input', e => {
    const c = e.target.dataset.c;
    if (!c || !window.modoCoop) return;
    trava('niv_' + c);
    if (window.souConvidado) manda({ t: 'mix', c, v: niveis[c] });
  });
  elMixer.addEventListener('click', e => {
    const b = e.target.closest('[data-mute]');
    if (!b || !window.modoCoop) return;
    const c = b.dataset.mute; trava('mut_' + c);
    if (window.souConvidado) manda({ t: 'mute', c, v: mutados[c] });
  });
  const embrulha = (nome, tipo) => {
    const orig = window[nome];
    window[nome] = (...a) => { const r = orig(...a); if (ehConvidadoAtivo()) { trava(tipo); manda({ t: 'op', f: nome, a }); } return r; };
  };
  embrulha('projeta', 'tel');
  embrulha('tocaPlayback', 'toc');
  embrulha('paraPlayback', 'toc');
  embrulha('registraAcaoHino', 'x');
  embrulha('resolveFalhaProjetor', 'proj');
  embrulha('entregaCaneta', 'x');
  const usaOrig = usaObjeto;
  usaObjeto = e => {
    usaOrig(e);
    if (ehConvidadoAtivo()) { trava('pil'); manda({ t: 'pil', ...estadoPilhas() }); }
  };
  const estadoPilhas = () => ({ mics: mics.map(m => [m.bateria, m.temPilha !== false]), slots: slots.map(s => [s.estado, s.carga]), caixa: estoqueCaixa.map(p => p.carga) });
  const clicaJanelaOrig = window.clicaJanela;
  window.clicaJanela = () => { clicaJanelaOrig(); if (ehConvidadoAtivo() && window._janelaRede) { trava('jan', 600); manda({ t: 'jan', f: window._janelaRede.fechado() }); } };

  function aplicaPilhas(p) {
    p.mics.forEach(([b, tem], i) => { mics[i].bateria = b; mics[i].temPilha = tem; });
    p.slots.forEach(([es, c], i) => { const s = slots[i]; if (s.estado !== es) { s.excesso = 0; if (es === 'queimado') s.matCorpo.color.setHex(0x1a1a1a); } s.estado = es; s.carga = c; });
    const igual = estoqueCaixa.length === p.caixa.length && estoqueCaixa.every((x, i) => Math.round(x.carga) === Math.round(p.caixa[i]));
    if (!igual) { estoqueCaixa.length = 0; p.caixa.forEach(c => estoqueCaixa.push({ carga: c })); atualizaVisuaisCaixa(); }
  }

  // ---------- recebendo ----------
  function recebe(m) {
    aplicandoRemoto = true;
    try { trata(m); } catch (e) { console.error('coop', e); }
    aplicandoRemoto = false;
  }
  function trata(m) {
    switch (m.t) {
      case 'ola': papel = m.papel; break;
      case 'inicia': if (noiteReal == null) noiteReal = noite; noite = m.noite; comecaCulto(); break;
      case 'sair': quedaConexao(); break;
      case 'cam': camParceiro = m.cam; break;
      case 's': return aplicaEstado(m);
      case 'tarefa': {
        criaTarefa({ p: m.p, texto: m.texto, chave: m.chave, curto: m.curto, tipo: m.tipo, hinoAlvo: m.hinoAlvo, telao: m.telao, mic: m.mic, prazo: 9, ok: () => false });
        const t = tarefas[tarefas.length - 1]; t.id = m.id; t.prazo = t.prazoInicial = m.prazo == null ? Infinity : m.prazo;
        break;
      }
      case 'dispensa': {
        if (m.caneta) { if (pedidoCanetaNPC) { pedidoCanetaNPC.tarefa.feita = true; dispensaOrig(pedidoCanetaNPC, m.msg); pedidoCanetaNPC = null; } break; }
        const t = tarefas.find(x => x.id === m.id);
        if (t && !t.feita) { t.feita = true; dispensaOrig(t.npc, m.msg); }
        break;
      }
      case 'caneta': if (!pedidoCanetaNPC) pedeCanetaOrig(); break;
      case 'pop': popupOrig(m.txt, m.ruim); (m.ruim ? erroSom : okSom)(); break;
      case 'av': avisoOrig(m.txt, m.ruim, m.bom); break;
      case 'boom': { const f = $c('flash'); f.classList.remove('ativo'); void f.offsetWidth; f.classList.add('ativo'); explosaoSom(); shakeCamera(0.4); break; }
      case 'susto': pegouOrig(); break;
      case 'fim': if (estado !== 'fim' && estado !== 'jumpscare') fim(m.venceu); break;
      // ações do convidado chegando no anfitrião
      case 'mix': niveis[m.c] = m.v; atualizaMixerUI(); break;
      case 'mute': mutados[m.c] = m.v; atualizaMixerUI(); break;
      case 'op': if (['projeta', 'tocaPlayback', 'paraPlayback', 'registraAcaoHino', 'resolveFalhaProjetor', 'entregaCaneta'].includes(m.f)) window[m.f](...(m.a || [])); break;
      case 'pil': aplicaPilhas(m); break;
      case 'jan': if (window._janelaRede) window._janelaRede.puxa(m.f); break;
    }
  }
  function aplicaEstado(s) {
    minuto = s.min; paciencia = s.pac; combo = s.combo;
    camParceiro = s.cam;
    let mudouMix = false;
    for (const c in s.niv) if (!travado('niv_' + c) && niveis[c] !== s.niv[c]) { niveis[c] = s.niv[c]; mudouMix = true; }
    for (const c in s.mut) if (!travado('mut_' + c) && mutados[c] !== s.mut[c]) { mutados[c] = s.mut[c]; mudouMix = true; }
    if (mudouMix) atualizaMixerUI();
    if (!travado('pil')) aplicaPilhas(s);
    if (!travado('tel') && telaoAtual !== s.tel) projeta(s.tel);
    if (!travado('proj') && projetorFalhando !== s.proj) setFalhaProjetor(s.proj);
    if (!travado('toc') && tocando !== s.toc) { if (s.toc) tocaPlayback(s.toc, { silencioso: true }); else paraPlayback(); }
    if (s.mf && !microfonia) { microfonia = { canal: s.mf, tempo: 0 }; microfoniaSom(true); }
    else if (!s.mf && microfonia) { microfonia = null; microfoniaSom(false); }
    if (s.itf && !interferencia) { interferencia = { canal: s.itf[0], tempo: 0, cortou: s.itf[1] }; interferenciaSom(true); }
    else if (!s.itf && interferencia) { interferencia = null; interferenciaSom(false); }
    else if (s.itf && interferencia) interferencia.cortou = s.itf[1];
    if (s.jan && window._janelaRede && !travado('jan')) window._janelaRede.set(s.jan);
    for (const [id, prazo, texto, chave, hino] of s.tar) {
      const t = tarefas.find(x => x.id === id);
      if (!t) continue;
      t.prazo = prazo == null ? Infinity : prazo;
      if (t.texto !== texto) { Object.assign(t, { texto, chave, curto: chave, hinoAlvo: hino }); t.npc.tarefa = t; }
    }
    if (s.est === 'pausado' && estado === 'jogando') estado = 'pausado';
    else if (s.est === 'jogando' && estado === 'pausado') estado = 'jogando';
  }

  // ---------- pausa no online: não congela (o culto é ao vivo pros dois) ----------
  const pausaOrig = window.alternaPause;
  if (pausaOrig) window.alternaPause = () => { if (window.modoCoop) { aviso('No online não dá pra pausar. Pra sair, use "Sair da sala" no fim.'); return; } pausaOrig(); };

  window._coop = { info: () => ({ modo: window.modoCoop, convidado: window.souConvidado, papel, conectado, codigo: codigoSala, yaw, passos, tarefas: tarefas.filter(t => !t.feita).map(t => t.id + ':' + t.chave), minuto: +minuto.toFixed(1), estado }), criaSala, entraSala, setYaw: (y, p) => { yaw = y; if (p != null) pitch = p; aplicaCamera(); } };
})();
