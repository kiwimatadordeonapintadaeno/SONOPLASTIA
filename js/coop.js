// ================= Modo online cooperativo (2 ou 3 jogadores) =================
// Salas com código de 4 dígitos. Todos se falam por um servidor público de mensagens (MQTT por WebSocket).
// Papéis: COMPUTADOR e MESA DE SOM (na cabine) e IGREJA (anda pelo salão fazendo tarefas, ver coop-igreja.js).
// Quem cria a sala (anfitrião) roda o culto de verdade e manda o estado pros convidados;
// os convidados mandam as ações deles (mesa, computador, pilhas, janela, caneta, igreja) pro anfitrião.
(() => {
  window.modoCoop = false; window.souConvidado = false; window.camX = 0;
  let papel = 'pc';             // 'pc' (computador), 'mesa' (mesa de som) ou 'igreja' (anda pelo salão)
  let meuId = 'h';              // anfitrião é sempre 'h'; o convidado recebe o id dele no 'ola'
  const jogadores = new Map();  // id -> papel (de todo mundo na sala, inclusive eu)
  const PAPEIS = ['pc', 'mesa', 'igreja'];
  const NOME_PAPEL = { pc: '🖥️ Computador', mesa: '🎚️ Mesa de som', igreja: '🚶 Igreja' };
  const ocupado = p => [...jogadores].some(([id, pp]) => pp === p && id !== meuId);
  const andarilhoId = () => { for (const [id, p] of jogadores) if (p === 'igreja') return id; return null; };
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
  const VERSAO_REDE = 4;   // muda quando o jeito de conversar muda: versões diferentes não se misturam
  const MAX_CONVIDADOS = 2;
  async function redeMqtt(codigo, souAnfitriao, h) {
    await carregaMqtt();
    const eu = Math.random().toString(36).slice(2, 10);
    const base = 'sonoplastia-coop-v' + VERSAO_REDE + '/' + codigo, T = { sala: base + '/sala', h: base + '/h', g: base + '/g' };
    let cli = null, par = null, ultimo = Date.now(), fechado = false, avisouAberto = false;
    const conexoes = [];
    const convidados = new Map();   // anfitrião: id do convidado -> { c (servidor por onde ele veio), ultimo }
    const serv = BROKERS.map(() => '⏳');
    const mostraServ = () => h.servidores && h.servidores(serv);
    mostraServ();
    const pub = (c, topico, o, opts) => { try { c.publish(topico, JSON.stringify({ de: eu, v: VERSAO_REDE, ...o }), opts || {}); } catch (e) {} };
    const envia = (topico, o, opts) => { if (cli && !fechado) pub(cli, topico, o, opts); };
    // anfitrião manda pra todos os servidores onde tem convidado
    const enviaConvidados = o => { if (fechado) return; new Set([...convidados.values()].map(x => x.c)).forEach(c => pub(c, T.g, o)); };
    const meuTopico = souAnfitriao ? T.g : T.h, topicoDele = souAnfitriao ? T.h : T.g;
    const fechaOutras = fica => conexoes.forEach(c => {
      if (c === fica) return;
      setTimeout(() => c.end(true), 300);
    });
    const tiraConvidado = id => { if (convidados.delete(id)) h.caiu(id); };
    const recebeu = c => (topico, buf) => {
      if (fechado) return;
      const txt = buf.toString();
      if (topico === T.sala) { if (!souAnfitriao && par && c === cli && !txt) { fechado = true; h.caiu(); } return; }
      if (topico !== topicoDele || !txt) return;
      let d; try { d = JSON.parse(txt); } catch (e) { return; }
      if (d.de === eu) return;
      if (souAnfitriao) {
        if (d.oi) {
          if (d.v !== VERSAO_REDE) { pub(c, T.g, { versao: true, para: d.de }); return; }
          const ja = convidados.get(d.de);
          if (ja) { ja.c = c; ja.ultimo = Date.now(); pub(c, T.g, { oiVolta: true, para: d.de }); }
          else if (convidados.size < MAX_CONVIDADOS && (!h.podeEntrar || h.podeEntrar())) {
            convidados.set(d.de, { c, ultimo: Date.now() });
            pub(c, T.g, { oiVolta: true, para: d.de }); h.conectou(d.de);
          } else pub(c, T.g, { cheia: true, para: d.de });
          return;
        }
        const g = convidados.get(d.de);
        if (!g) return;
        g.ultimo = Date.now(); g.c = c;
        if (d.tchau) { tiraConvidado(d.de); return; }
        if (d.m) h.msg(d.m, d.de);
        return;
      }
      if (d.para && d.para !== eu) return;
      if (d.para === eu && !par) {
        if (d.cheia) { fechado = true; h.erro('cheia'); return; }
        if (d.versao) { fechado = true; h.erro('versao'); return; }
        if (d.oiVolta) { par = d.de; ultimo = Date.now(); h.conectou(); }
        return;
      }
      if (d.de !== par || c !== cli) return;
      ultimo = Date.now();
      if (d.tchau) { fechado = true; h.caiu(); return; }
      if (d.m) h.msg(d.m, d.de);
    };
    const conecta = (url, i, will) => conectaBroker(url, will).then(c => {
      if (fechado) { c.end(true); return null; }
      serv[i] = '✅'; mostraServ(); conexoes.push(c); return c;
    }).catch(() => { serv[i] = '❌'; mostraServ(); return null; });

    if (souAnfitriao) {
      // abre a sala em TODOS os servidores que conectarem: cada convidado acha em qualquer um que ele também alcance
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
    // sinal de vida: quem sumir por 12s caiu
    const vida = setInterval(() => {
      if (fechado) { clearInterval(vida); return; }
      if (souAnfitriao) {
        if (convidados.size) enviaConvidados({ ping: 1 });
        convidados.forEach((g, id) => { if (Date.now() - g.ultimo > 12000) tiraConvidado(id); });
      } else if (par) { envia(meuTopico, { ping: 1 }); if (Date.now() - ultimo > 12000) { fechado = true; clearInterval(vida); h.caiu(); } }
    }, 2500);
    addEventListener('beforeunload', () => {
      if (souAnfitriao) { enviaConvidados({ tchau: true }); conexoes.forEach(c => { try { c.publish(T.sala, '', { retain: true }); } catch (e) {} }); }
      else if (cli) pub(cli, meuTopico, { tchau: true });
    });
    return {
      // para: id de um convidado (só o anfitrião usa); sem para vai pra todos
      manda: (m, para) => {
        if (souAnfitriao) { if (convidados.size) enviaConvidados(para ? { m, para } : { m }); }
        else if (par) envia(meuTopico, { m });
      },
      expulsa: id => { if (souAnfitriao && convidados.has(id)) { enviaConvidados({ tchau: true, para: id }); convidados.delete(id); } },
      fecha: () => {
        if (fechado && !conexoes.length) return;
        if (souAnfitriao) enviaConvidados({ tchau: true });
        else if (cli && par) pub(cli, meuTopico, { tchau: true });
        fechado = true; clearInterval(vida);
        conexoes.forEach(c => { if (souAnfitriao) { try { c.publish(T.sala, '', { retain: true }); } catch (e) {} } setTimeout(() => c.end(), 300); });
      },
    };
  }
  // canal de teste (mesmo navegador): imita a conexão
  function redeLocal(codigo, souAnfitriao, h) {
    const bc = new BroadcastChannel(PREFIXO + codigo), eu = Math.random().toString(36).slice(2);
    let par = null;
    const convidados = new Set();
    const post = o => bc.postMessage({ de: eu, ...o });
    bc.onmessage = ({ data }) => {
      if (data.de === eu) return;
      if (souAnfitriao) {
        if (data.oi) {
          if (convidados.has(data.de)) post({ oiVolta: true, para: data.de });
          else if (convidados.size < MAX_CONVIDADOS && (!h.podeEntrar || h.podeEntrar())) { convidados.add(data.de); post({ oiVolta: true, para: data.de }); h.conectou(data.de); }
          else post({ cheia: true, para: data.de });
          return;
        }
        if (!convidados.has(data.de)) return;
        if (data.tchau) { convidados.delete(data.de); h.caiu(data.de); return; }
        if (data.m) h.msg(data.m, data.de);
        return;
      }
      if (data.para && data.para !== eu) return;
      if (!par) { if (data.oiVolta) { par = data.de; h.conectou(); } else if (data.cheia) h.erro('cheia'); return; }
      if (data.de !== par) return;
      if (data.tchau) { h.caiu(); return; }
      if (data.m) h.msg(data.m, data.de);
    };
    if (souAnfitriao) setTimeout(() => h.aberto(), 50);
    else setTimeout(() => post({ oi: true }), 80);
    addEventListener('beforeunload', () => post({ tchau: true }));
    return {
      manda: (m, para) => post(para ? { m, para } : { m }),
      expulsa: id => { post({ tchau: true, para: id }); convidados.delete(id); },
      fecha: () => { post({ tchau: true }); bc.close(); },
    };
  }
  const manda = (m, para) => { if (rede && conectado) rede.manda(m, para); };

  // ---------- tela da sala ----------
  const tela = document.createElement('div');
  tela.className = 'tela capa'; tela.id = 'telaCoop';
  tela.innerHTML = `<div class="caixa coopCaixa">
    <h1>👥 Jogar online</h1>
    <p class="coopSub">2 ou 3 jogadores: um no <b>computador</b>, um na <b>mesa de som</b> e (se tiver o terceiro) um que <b>anda pela igreja</b> resolvendo os problemas do salão.</p>
    <div id="coopEscolha">
      <div class="coopPapel"><span>Eu fico no:</span>
        <button data-papel="pc" class="ativo">🖥️ Computador</button><button data-papel="mesa">🎚️ Mesa de som</button><button data-papel="igreja">🚶 Igreja</button></div>
      <button id="coopCriar" class="btnMenu principal">➕ Criar sala</button>
      <div class="coopEntrar"><input id="coopCodigo" inputmode="numeric" maxlength="4" placeholder="0000" autocomplete="off"><button id="coopEntrar" class="btnMenu">Entrar</button></div>
    </div>
    <div id="coopEspera" style="display:none">
      <div class="coopCodigoGrande" id="coopCodigoGrande">----</div>
      <p id="coopStatus">Conectando...</p>
      <div id="coopLista" class="coopLista"></div>
      <p id="coopServ" class="coopServ"></p>
      <button id="coopComecar" class="btnMenu principal" style="display:none">▶ Começar o culto</button>
    </div>
    <button id="coopVoltar" class="btnSecundario">Voltar</button>
  </div>`;
  document.body.appendChild(tela);
  const $c = id => document.getElementById(id);
  const status = t => { $c('coopStatus').innerHTML = t; };

  const btnOnline = document.createElement('button');
  btnOnline.id = 'btnOnline'; btnOnline.className = 'btnMenu'; btnOnline.textContent = '👥 ONLINE (2 OU 3 JOGADORES)';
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
    const vivo = f => (...a) => (g === geracao ? f(...a) : undefined);
    const h = {
    aberto: () => { status('Passe esse código pros seus amigos (até 2).<br><small>Esperando alguém entrar...</small>'); mostraLista(); },
    conectou: id => {
      conectado = true;
      if (souAnfitriao) status('✅ Alguém entrou! Pode começar ou esperar o terceiro.');
      else { status('✅ Conectado! Esperando o anfitrião começar o culto...'); manda({ t: 'quero', papel }); }
    },
    msg: (m, de) => recebe(m, de),
    servidores: lista => { $c('coopServ').textContent = 'Servidores: ' + lista.join(' ') + '  ·  versão online ' + VERSAO_REDE; },
    caiu: id => { if (souAnfitriao && id) saiuJogador(id); else quedaConexao(); },
    podeEntrar: () => !(window.modoCoop && (estado === 'jogando' || estado === 'contagem')),
    erro: tipo => {
      if (tipo === 'ocupado' && souAnfitriao) { criaSala(); return; }
      status(tipo === 'naoachou' ? '❌ Não achei essa sala. Confere o código e se o seu amigo ainda está com ela aberta.<br><small>Se continuar, os dois recarreguem a página com Ctrl+Shift+R (pode ser versão velha do jogo).</small>'
        : tipo === 'cheia' ? '❌ Essa sala já está cheia (3 jogadores) ou o culto já começou.'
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
    window.souConvidado = false; meuId = 'h';
    jogadores.clear(); jogadores.set('h', papel);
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
    jogadores.clear();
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
  $c('coopComecar').addEventListener('click', () => { if (jogadores.size < 2) return; mandaLista(); manda({ t: 'inicia', noite }); comecaCulto(); });

  // ---------- lista de jogadores (anfitrião decide quem fica onde) ----------
  const listaArr = () => [...jogadores].map(([id, p]) => [id, p]);
  function mostraLista() {
    const el = $c('coopLista'); if (!el) return;
    el.innerHTML = [...jogadores].map(([id, p]) => `<div>${NOME_PAPEL[p]} ${id === meuId ? '<b>(você)</b>' : id === 'h' ? '(anfitrião)' : ''}</div>`).join('');
    if (!window.souConvidado) $c('coopComecar').style.display = jogadores.size >= 2 ? '' : 'none';
  }
  function mandaLista() { manda({ t: 'lista', jog: listaArr() }); }
  function aplicaLista(arr) {
    jogadores.clear(); arr.forEach(([id, p]) => jogadores.set(id, p));
    if (jogadores.has(meuId)) papel = jogadores.get(meuId);
    mostraLista(); sincronizaAvatares();
  }
  function saiuJogador(id) {
    const p = jogadores.get(id);
    jogadores.delete(id);
    if (!jogadores.size || [...jogadores.keys()].every(k => k === 'h')) { quedaConexao(); return; }
    mandaLista(); mostraLista(); sincronizaAvatares();
    if (window.modoCoop && p) aviso(`❌ O jogador do ${NOME_PAPEL[p]} saiu`, true);
    else if (tela.classList.contains('aberta')) status('Um jogador saiu. Esperando...');
  }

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
  const POSTO = { pc: [-1.05, 0, Math.PI / 2], mesa: [0.4, 0, 0] };   // x, z, yaw de quem senta na cabine
  const INICIO_ANDARILHO = [0, -1.95, 0];                             // em pé no corredor, de frente pro púlpito
  window.ehAndarilho = () => !!window.modoCoop && papel === 'igreja';
  function ligaModo() {
    window.modoCoop = true;
    document.body.classList.add('coop');
    document.body.classList.toggle('andarilho', papel === 'igreja');
    camera.rotation.order = 'YXZ';   // olhar de primeira pessoa (sem entortar quando vira de lado)
    const [x, z, y] = papel === 'igreja' ? INICIO_ANDARILHO : POSTO[papel];
    window.camX = x; window.camZ = z; window.camY = papel === 'igreja' ? 1.6 : 1.35;
    yaw = y; pitch = papel === 'igreja' ? -0.05 : -0.12;
    camDe.clear();
    sincronizaAvatares();
    if (window.coopExt && coopExt.comeca) coopExt.comeca();
  }
  function desligaModo() {
    soltaMouse(); fechaChat(false); logChat.innerHTML = '';
    if (window.modoCoop && window.coopExt && coopExt.termina) coopExt.termina();
    window.modoCoop = false; window.souConvidado = false; window.camX = 0; window.camZ = 0; window.camY = 1.35;
    document.body.classList.remove('coop', 'andarilho');
    camera.rotation.order = 'YXZ'; camera.rotation.x = -0.12;
    sincronizaAvatares();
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
  // o "jogar de novo" do fim: o anfitrião recomeça pra todos; os convidados esperam
  $c('btnDeNovo').addEventListener('click', e => {
    if (!window.modoCoop && !conectado) return;
    e.stopImmediatePropagation();
    if (window.souConvidado) return;
    if (!conectado) return;
    mandaLista();
    manda({ t: 'inicia', noite });
    comecaCulto();
  }, true);
  $c('btnFimMenu').addEventListener('click', () => { if (conectado) { manda({ t: 'sair' }); saiDaSala(); } else desligaModo(); }, true);

  // ---------- os outros jogadores (bonequinhos) ----------
  const avatares = new Map();   // id -> boneco
  const camDe = new Map();      // id -> [yaw, pitch, x, z] (o que cada um está olhando e onde está)
  const COR = { pc: [0x2563eb, 0x1e3a8a], mesa: [0x16a34a, 0x14532d], igreja: [0xea580c, 0x7c2d12] };
  function criaAvatar(p) {
    const g = new THREE.Group(); scene.add(g);
    box(0.42, 0.6, 0.24, COR[p][0], 0, 1.0, 0, g);
    const pernas = [-0.1, 0.1].map(x => { const pv = new THREE.Group(); pv.position.set(x, 0.7, 0); g.add(pv); box(0.13, 0.55, 0.13, COR[p][1], 0, -0.28, 0, pv); return pv; });
    const bracos = [-0.27, 0.27].map(x => { const pv = new THREE.Group(); pv.position.set(x, 1.25, 0); g.add(pv); box(0.1, 0.5, 0.12, COR[p][0], 0, -0.24, 0, pv); return pv; });
    const cabeca = new THREE.Group(); cabeca.position.y = 1.42; g.add(cabeca);
    box(0.24, 0.26, 0.24, 0xd9a066, 0, 0, 0, cabeca);
    box(0.26, 0.08, 0.26, 0x3b2a1a, 0, 0.13, 0, cabeca);
    box(0.04, 0.04, 0.01, 0x111111, -0.05, 0.02, -0.122, cabeca); box(0.04, 0.04, 0.01, 0x111111, 0.05, 0.02, -0.122, cabeca);
    if (p !== 'igreja') box(0.2, 0.07, 0.07, 0x111111, 0, 0.02, 0.14, cabeca);   // fone de ouvido atrás
    if (p === 'igreja') g.scale.setScalar(1.12);
    const rot = document.createElement('div'); rot.className = 'rotulo coopNome p-' + p; document.body.appendChild(rot);
    const chat = document.createElement('div'); chat.className = 'balao balaoChat'; document.body.appendChild(chat);
    const [x, z] = p === 'igreja' ? INICIO_ANDARILHO : POSTO[p];
    g.position.set(x, 0, p === 'igreja' ? z : 0.05);
    return { g, cabeca, pernas, bracos, rot, chat, chatAte: 0, papel: p, fase: 0 };
  }
  function tiraAvatar(a) {
    scene.remove(a.g); a.rot.remove(); a.chat.remove();
    a.g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  }
  function sincronizaAvatares() {
    for (const [id, a] of avatares) {
      if (!window.modoCoop || id === meuId || jogadores.get(id) !== a.papel) { tiraAvatar(a); avatares.delete(id); }
    }
    if (!window.modoCoop) return;
    for (const [id, p] of jogadores) if (id !== meuId && !avatares.has(id)) avatares.set(id, criaAvatar(p));
  }

  // ---------- câmera livre ----------
  function aplicaCamera() {
    pitch = Math.max(-0.95, Math.min(0.55, pitch));
    if (papel === 'igreja') {
      yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));   // volta inteira, sem limite
      passos = 5;                                        // não está olhando pra nenhum lado da cabine
    } else {
      yaw = Math.max(-Math.PI / 2 - 0.55, Math.min(Math.PI / 2 + 0.55, yaw));
      passos = yaw > Math.PI / 4 ? 1 : yaw < -Math.PI / 4 ? -1 : 0;
    }
    atual = alvo = yaw;
    camera.rotation.x = pitch;
  }
  const tela3d = renderer.domElement;
  // PC: trava o mouse (igual jogo de primeira pessoa): mexeu o mouse, mexeu a câmera; o clique usa o que está na mira
  const noPC = () => !modoMobile();
  const mouseTravado = () => document.pointerLockElement === tela3d;
  const podeOlhar = () => estado === 'jogando' && !telaAberta && !(window.reclamando && papel !== 'igreja') && !chatAberto() && !document.getElementById('pauseMenu').classList.contains('aberta');
  // configuração "inverter eixo" (só pra quem anda pela igreja)
  const sx = () => papel === 'igreja' && inverteX ? -1 : 1, sy = () => papel === 'igreja' && inverteY ? -1 : 1;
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
    yaw -= e.movementX * 0.0026 * sx(); pitch -= e.movementY * 0.0026 * sy();
    aplicaCamera();
  });
  // quem anda pela igreja não clica nas coisas da cabine: o "usar" é o da igreja
  const usarAqui = ev => { if (papel === 'igreja') { if (window.coopExt && coopExt.usar) coopExt.usar(); } else usaObjeto(ev); };
  // celular: arrasta o dedo pra olhar, toque rápido usa
  let arrasto = null;
  tela3d.addEventListener('pointerdown', e => {
    if (!window.modoCoop) return;
    e.stopImmediatePropagation();
    if (noPC()) {
      if (mouseTravado()) usarAqui({ clientX: innerWidth / 2, clientY: innerHeight / 2 });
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
    yaw += dx * 0.0065 * sx(); pitch += dy * 0.0065 * sy();
    aplicaCamera();
  }, true);
  const solta = e => {
    if (!window.modoCoop) return;
    e.stopImmediatePropagation();
    if (!arrasto || arrasto.id !== e.pointerId) return;
    const a = arrasto; arrasto = null;
    if (a.andou < 14 && e.type === 'pointerup') usarAqui({ clientX: a.x0, clientY: a.y0 });
  };
  tela3d.addEventListener('pointerup', solta, true);
  tela3d.addEventListener('pointercancel', solta, true);
  // teclado: setas/A-D giram 90° (na cabine); na igreja WASD anda (coop-igreja.js)
  const girarOrig = girar;
  girar = lado => { if (!window.modoCoop) return girarOrig(lado); if (estado !== 'jogando' || telaAberta || papel === 'igreja') return; yaw += lado * Math.PI / 2; aplicaCamera(); };

  // cada um só abre o seu posto (se o posto do outro estiver vazio, pode usar os dois)
  const abreTelaOrig = abreTela;
  abreTela = nome => {
    if (window.modoCoop) {
      if (papel === 'igreja' && (nome === 'pc' || nome === 'mixer')) { aviso('🚶 Você cuida da igreja! Computador e mesa são com o pessoal da cabine.'); return; }
      if (nome === 'pc' && papel !== 'pc' && ocupado('pc')) { aviso('🖥️ O computador é com o seu parceiro! Pede pra ele.'); return; }
      if (nome === 'mixer' && papel !== 'mesa' && ocupado('mesa')) { aviso('🎚️ A mesa de som é com o seu parceiro! Pede pra ele.'); return; }
    }
    abreTelaOrig(nome);
    if (window.modoCoop && telaAberta) soltaMouse();
  };
  const fechaTelasOrig = fechaTelas;
  fechaTelas = () => { const tinha = telaAberta; fechaTelasOrig(); if (window.modoCoop && tinha && !telaAberta) setTimeout(travaMouse, 50); };

  atualizacoes.push(dt => {
    if (!window.modoCoop) return;
    const k = 1 - Math.exp(-dt * 10);
    // o Irmão Seu Manoel chegou: quem está na cabine vira pra ele e fica preso ouvindo
    if (window.reclamando && papel !== 'igreja') { yaw += (0 - yaw) * k; pitch += (-0.12 - pitch) * k; aplicaCamera(); }
    atual = alvo = yaw;      // a câmera não "anda" sozinha
    camera.rotation.x = pitch;
    for (const [id, a] of avatares) {
      const c = camDe.get(id);
      let tx = a.g.position.x, tz = a.g.position.z;
      if (a.papel === 'igreja') { if (c && c[2] != null) { tx = c[2]; tz = c[3]; } }
      else { tx = POSTO[a.papel][0]; tz = 0.05; }
      const dx = tx - a.g.position.x, dz = tz - a.g.position.z, dist = Math.hypot(dx, dz);
      if (dist > 3) a.g.position.set(tx, a.g.position.y, tz);
      else { a.g.position.x += dx * k; a.g.position.z += dz * k; }
      const vel = dt > 0 ? Math.min(1, dist * k / dt / 2.5) : 0;
      a.fase += dt * 9 * (vel > 0.08 ? 1 : 0);
      const balanco = vel > 0.08 ? Math.sin(a.fase) * 0.55 * vel : 0;
      a.pernas[0].rotation.x = balanco; a.pernas[1].rotation.x = -balanco;
      a.bracos[0].rotation.x = -balanco * 0.8; a.bracos[1].rotation.x = balanco * 0.8;
      const alturaY = a.papel === 'igreja' && a.g.position.z < -13.4 ? 0.35 : 0;
      a.g.position.y += (alturaY - a.g.position.y) * k;
      if (c) { a.g.rotation.y = c[0]; a.cabeca.rotation.x = c[1] + 0.12; }
      const topo = a.papel === 'igreja' ? 1.95 : 1.75;
      const s = naTela(new THREE.Vector3(a.g.position.x, a.g.position.y + topo, a.g.position.z));
      const ve = s.frente && s.x > -50 && s.x < innerWidth + 50;
      a.rot.style.display = ve ? 'block' : 'none';
      if (ve) { a.rot.style.left = s.x + 'px'; a.rot.style.top = s.y + 'px'; a.rot.textContent = NOME_PAPEL[a.papel]; }
      if (a.chatAte && performance.now() > a.chatAte) { a.chatAte = 0; a.chat.style.display = 'none'; }
      if (a.chatAte) { a.chat.style.display = ve ? 'block' : 'none'; if (ve) { a.chat.style.left = s.x + 'px'; a.chat.style.top = (s.y - 24) + 'px'; } }
    }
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
    jog: [['h', ...minhaCam()], ...[...camDe].filter(([id]) => jogadores.has(id)).map(([id, c]) => [id, ...c])],
    jl: listaArr(),
  });
  const r3 = v => +(+v || 0).toFixed(3);
  const minhaCam = () => [r3(yaw), r3(pitch), r3(window.camX), r3(window.camZ)];
  setInterval(() => {
    if (!window.modoCoop || !conectado) return;
    if (window.souConvidado) { manda({ t: 'cam', cam: minhaCam() }); return; }
    if (estado === 'jogando' || estado === 'contagem' || estado === 'pausado') {
      const s = pacote();
      if (window.coopExt && coopExt.snap) coopExt.snap(s);
      manda(s);
    }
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
    if (window.modoCoop && papel === 'igreja') return;   // quem anda pela igreja não mexe na cabine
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
  function recebe(m, de) {
    aplicandoRemoto = true;
    try { trata(m, de); } catch (e) { console.error('coop', e); }
    aplicandoRemoto = false;
  }
  function trata(m, de) {
    switch (m.t) {
      case 'ola': papel = m.papel; meuId = m.id; status(`✅ Conectado! Você vai ficar no <b>${NOME_PAPEL[papel]}</b>.<br><small>Esperando o anfitrião começar o culto...</small>`); break;
      case 'quero': {   // anfitrião: um convidado pediu um papel
        if (window.souConvidado || !de) break;
        const usados = [...jogadores].filter(([id]) => id !== de).map(([, p]) => p);
        const p = !usados.includes(m.papel) && PAPEIS.includes(m.papel) ? m.papel : PAPEIS.find(x => !usados.includes(x));
        if (!p) { if (rede && rede.expulsa) rede.expulsa(de); break; }
        jogadores.set(de, p);
        manda({ t: 'ola', papel: p, id: de, noite }, de);
        mandaLista(); mostraLista();
        status(`✅ ${jogadores.size} jogadores na sala. ${jogadores.size < 3 ? 'Pode começar ou esperar o terceiro.' : 'Sala cheia, bora!'}`);
        break;
      }
      case 'lista': if (window.souConvidado) aplicaLista(m.jog); break;
      case 'inicia': if (noiteReal == null) noiteReal = noite; noite = m.noite; comecaCulto(); break;
      case 'sair': if (window.souConvidado) quedaConexao(); else if (de) { if (rede && rede.expulsa) rede.expulsa(de); saiuJogador(de); } break;
      case 'cam': if (de) camDe.set(de, m.cam); break;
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
      case 'manoel': if (window.souConvidado && window.chegaManoel && !window.reclamando) chegaManoel(m.anti); break;
      case 'halter': if (window.souConvidado && window.iniciaDesafioHalter) iniciaHalterOrig({ meta: m.meta, eu: m.quem === meuId }); break;
      case 'halterFim':   // quem fez a série terminou: todo mundo vê ele descer, o anfitrião conta os pontos e repassa
        if (!window.souConvidado) manda({ t: 'halterFim', v: m.v });
        if (window.acabaHalter) acabaHalter(m.v);
        break;
      case 'chat': {
        const quem = window.souConvidado ? m.quem : de;
        const txt = limpaChat(m.txt);
        if (!txt || !quem) break;
        if (!window.souConvidado) manda({ t: 'chat', txt, quem });   // o anfitrião repassa pra todo mundo
        if (quem !== meuId) mostraChat(quem, txt);
        break;
      }
      default: if (window.coopExt && coopExt.msg) coopExt.msg(m, de);
    }
  }
  function aplicaEstado(s) {
    minuto = s.min; paciencia = s.pac; combo = s.combo;
    if (s.jl && JSON.stringify(s.jl) !== JSON.stringify(listaArr())) aplicaLista(s.jl);
    if (s.jog) for (const [id, ...c] of s.jog) if (id !== meuId) camDe.set(id, c);
    if (window.coopExt && coopExt.aplica) coopExt.aplica(s);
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

  // ---------- marombeiro no online: o anfitrião sorteia, quem faz a série é o da mesa de som ----------
  const iniciaHalterOrig = window.iniciaDesafioHalter;
  const quemFazHalter = () => { for (const p of ['mesa', 'pc']) for (const [id, pp] of jogadores) if (pp === p) return id; return 'h'; };
  window.iniciaDesafioHalter = op => {
    if (!window.modoCoop || window.souConvidado) return iniciaHalterOrig(op);
    const quem = quemFazHalter();
    iniciaHalterOrig({ eu: quem === meuId });
    if (halterAtivo) manda({ t: 'halter', meta: window._halter().meta, quem });
  };
  window.aoAcabarHalter = v => manda({ t: 'halterFim', v });

  // ---------- chat de texto: aparece num balão em cima do boneco de quem escreveu ----------
  const chatBox = document.createElement('form'); chatBox.id = 'chatCoop'; chatBox.autocomplete = 'off';
  chatBox.innerHTML = '<input id="chatCoopTxt" maxlength="80" placeholder="Escreve aqui e aperta Enter..." enterkeyhint="send"><button type="submit">Enviar</button><button type="button" id="chatCoopFecha" aria-label="Fechar">✕</button>';
  document.body.appendChild(chatBox);
  const btnChat = document.createElement('button'); btnChat.id = 'btnChatCoop'; btnChat.innerHTML = '💬 Chat';
  document.body.appendChild(btnChat);
  const logChat = document.createElement('div'); logChat.id = 'logChatCoop'; document.body.appendChild(logChat);
  const chatTxt = chatBox.querySelector('input');
  function chatAberto() { return chatBox.classList.contains('aberto'); }
  const limpaChat = t => String(t || '').replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
  function abreChat() {
    if (!window.modoCoop || !conectado) return;
    soltaMouse(); chatBox.classList.add('aberto'); chatTxt.value = ''; chatTxt.focus();
  }
  function fechaChat(voltaMouse) {
    chatBox.classList.remove('aberto'); chatTxt.blur();
    if (voltaMouse) setTimeout(travaMouse, 30);
  }
  function linhaLog(quem, txt) {
    const p = jogadores.get(quem), d = document.createElement('div');
    const b = document.createElement('b'); b.textContent = (quem === meuId ? 'Você' : NOME_PAPEL[p] || '👤') + ': ';
    d.className = 'p-' + (p || 'pc'); d.append(b, document.createTextNode(txt));
    logChat.appendChild(d);
    while (logChat.children.length > 5) logChat.firstChild.remove();
    setTimeout(() => { d.classList.add('some'); setTimeout(() => d.remove(), 600); }, 9000);
  }
  function mostraChat(quem, txt) {
    linhaLog(quem, txt);
    const a = avatares.get(quem);
    if (a) { a.chat.textContent = txt; a.chatAte = performance.now() + 6500; }
    if (quem !== meuId) bip(880, 0.04, 0.05, 'sine');
  }
  chatBox.addEventListener('submit', e => {
    e.preventDefault();
    const txt = limpaChat(chatTxt.value);
    if (txt) {
      if (window.souConvidado) manda({ t: 'chat', txt });
      else manda({ t: 'chat', txt, quem: meuId });
      mostraChat(meuId, txt);
    }
    fechaChat(true);
  });
  // o teclado do chat não mexe no jogo (WASD, P, Esc...)
  chatTxt.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); fechaChat(true); } });
  chatBox.querySelector('#chatCoopFecha').addEventListener('click', () => fechaChat(false));
  btnChat.addEventListener('click', e => { e.stopPropagation(); chatAberto() ? fechaChat(false) : abreChat(); });
  addEventListener('keydown', e => {
    if (!window.modoCoop || chatAberto() || telaAberta || e.repeat) return;
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'Enter' || e.key === 't' || e.key === 'T') { if (estado === 'jogando' || estado === 'contagem') { e.preventDefault(); e.stopImmediatePropagation(); abreChat(); } }
  }, true);

  // ---------- pausa no online: não congela (o culto é ao vivo pros dois) ----------
  const pausaOrig = window.alternaPause;
  if (pausaOrig) window.alternaPause = () => { if (window.modoCoop) { if (estado === 'jogando' && papel === 'igreja') abreConfigOnline(); else if (estado === 'jogando') aviso('No online não dá pra pausar. Pra sair, use "Sair da sala" no fim.'); return; } pausaOrig(); };

  // o que o coop-igreja.js usa daqui
  window.coopApi = {
    papel: () => papel, meuId: () => meuId, souHost: () => !window.souConvidado, andarilhoId, ocupado,
    manda, yaw: () => yaw, pitch: () => pitch,
    avisa: (txt, ruim, bom, para) => { if (para && para !== meuId) manda({ t: 'av', txt, ruim: !!ruim, bom: !!bom }, para); else avisoOrig(txt, ruim, bom); },
    get aplicandoRemoto() { return aplicandoRemoto; },
  };
  window._coop = { chat: (txt) => { abreChat(); chatTxt.value = txt; chatBox.requestSubmit(); }, info: () => ({ modo: window.modoCoop, convidado: window.souConvidado, papel, meuId, jogadores: listaArr(), avatares: [...avatares].map(([id, a]) => [id, a.papel, +a.g.position.x.toFixed(2), +a.g.position.z.toFixed(2)]), cam: [+(window.camX || 0).toFixed(2), +(window.camZ || 0).toFixed(2)], conectado, codigo: codigoSala, yaw, passos, tarefas: tarefas.filter(t => !t.feita).map(t => t.id + ':' + t.chave), minuto: +minuto.toFixed(1), estado }), criaSala, entraSala, setYaw: (y, p) => { yaw = y; if (p != null) pitch = p; aplicaCamera(); } };
})();
