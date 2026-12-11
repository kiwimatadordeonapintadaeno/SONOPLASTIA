// ================= Melhores jogadores (ranking online) =================
// Cada jogador tem um nick e um id (salvos no navegador). O recorde de pontos dele fica guardado
// nos servidores públicos de mensagens (os mesmos do modo online) como uma mensagem "retida":
// quem abre o ranking se conecta, recebe o recorde de todo mundo e monta a lista.
(() => {
  const $r = id => document.getElementById(id);
  const TOPICO = 'sonoplastia-ranking-v1/j/';
  const BROKERS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const teste = /redeLocal/.test(location.search);   // testes: guarda num "servidor" de mentira no navegador
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  let meuId = ls('sono_id');
  if (!meuId) { meuId = Math.random().toString(36).slice(2, 12); ls('sono_id', meuId); }
  const meuNick = () => ls('sono_nick') || '';
  const meuRecorde = () => +ls('sono_recInf') || 0;
  const melhorNoite = () => Math.max(+ls('sono_noiteMax') || 1, +ls('sono_n_noiteMax') || 1);

  // nick: 3 a 16 letras, números, espaço, _ ou -
  const limpaNick = s => (s || '').replace(/[^\p{L}\p{N} _\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  const PALAVRAO = /(porra|caralh|merd|bost|puta|fod|cu\b|buceta|pinto|viad|arromb|desgra)/i;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // ---------- transporte ----------
  function carregaMqtt() {
    return new Promise((ok, erro) => {
      if (window.mqtt) return ok();
      const s = document.createElement('script');
      s.src = 'js/mqtt.min.js'; s.onload = () => ok(); s.onerror = () => erro(new Error('sem mqtt'));
      document.head.appendChild(s);
    });
  }
  function conecta(url) {
    return new Promise(ok => {
      let cli;
      try { cli = mqtt.connect(url, { clientId: 'sonorank_' + Math.random().toString(36).slice(2, 10), clean: true, connectTimeout: 6000, reconnectPeriod: 0 }); }
      catch (e) { return ok(null); }
      const t = setTimeout(() => { try { cli.end(true); } catch (e) {} ok(null); }, 6500);
      cli.once('connect', () => { clearTimeout(t); ok(cli); });
      cli.once('error', () => { clearTimeout(t); try { cli.end(true); } catch (e) {} ok(null); });
    });
  }
  const valido = d => d && typeof d.nick === 'string' && d.nick.length >= 3 && d.nick.length <= 16 && Number.isFinite(d.pts) && d.pts >= 0 && d.pts < 200000;

  // grava o meu recorde (em todos os servidores, pra não depender de um só)
  async function publica() {
    const nick = meuNick(); if (!nick) return;
    const d = { nick, pts: Math.round(meuRecorde()), noite: melhorNoite(), em: Date.now() };
    if (teste) { const t = JSON.parse(ls('sono_rank_fake') || '{}'); t[meuId] = d; ls('sono_rank_fake', JSON.stringify(t)); return; }
    try { await carregaMqtt(); } catch (e) { return; }
    BROKERS.forEach(async url => {
      const c = await conecta(url); if (!c) return;
      c.publish(TOPICO + meuId, JSON.stringify(d), { qos: 1, retain: true }, () => setTimeout(() => c.end(true), 300));
    });
  }
  window.publicaRecorde = publica;

  // busca o recorde de todo mundo (junta os servidores; fica o maior de cada jogador)
  async function busca() {
    const todos = {};
    const junta = (id, d) => { if (valido(d) && (!todos[id] || d.pts > todos[id].pts)) todos[id] = d; };
    if (teste) { const t = JSON.parse(ls('sono_rank_fake') || '{}'); Object.keys(t).forEach(id => junta(id, t[id])); return { todos, ok: true }; }
    try { await carregaMqtt(); } catch (e) { return { todos, ok: false }; }
    const conexoes = (await Promise.all(BROKERS.map(conecta))).filter(Boolean);
    if (!conexoes.length) return { todos, ok: false };
    await Promise.all(conexoes.map(c => new Promise(ok => {
      c.on('message', (topico, buf) => { try { junta(topico.slice(TOPICO.length), JSON.parse(buf.toString())); } catch (e) {} });
      c.subscribe(TOPICO + '+', { qos: 0 });
      setTimeout(ok, 2500);   // as mensagens retidas chegam logo depois de assinar
    })));
    conexoes.forEach(c => { try { c.end(true); } catch (e) {} });
    return { todos, ok: true };
  }

  // ---------- tela ----------
  const tela = document.createElement('div');
  tela.className = 'tela capa'; tela.id = 'ranking';
  tela.innerHTML = `<div class="caixa rankCaixa">
    <h1>🏆 Melhores jogadores</h1>
    <div class="rankNick" id="rankNick"></div>
    <div class="rankLista" id="rankLista"></div>
    <div class="noitesRodape">
      <button id="rankAtualiza" class="btnSecundario">↻ Atualizar</button>
      <button id="rankVoltar" class="btnSecundario">← Menu</button>
    </div>
  </div>`;
  document.body.appendChild(tela);

  function desenhaNick(editando) {
    const nick = meuNick();
    $r('rankNick').innerHTML = (!nick || editando) ? `
      <label for="rankNickInput">${nick ? 'Mudar seu nick:' : 'Crie seu <b>nick</b> pra aparecer na lista:'}</label>
      <div class="rankNickLinha"><input id="rankNickInput" maxlength="16" placeholder="Seu nick" value="${esc(nick)}" autocomplete="off">
      <button id="rankNickSalva" class="rankBtn">Salvar</button></div>
      <small id="rankNickErro"></small>`
      : `<span>Você é <b>${esc(nick)}</b> · seu recorde: <b>${meuRecorde()}</b> pts</span> <button id="rankNickMuda" class="rankLink">trocar nick</button>`;
  }
  async function desenhaLista() {
    const el = $r('rankLista');
    el.innerHTML = '<p class="rankInfo">⏳ Buscando os recordes...</p>';
    const { todos, ok } = await busca();
    // o meu aparece sempre, mesmo se o servidor ainda não tiver recebido
    if (meuNick()) { const eu = { nick: meuNick(), pts: meuRecorde(), noite: melhorNoite() }; if (!todos[meuId] || todos[meuId].pts < eu.pts) todos[meuId] = eu; }
    const lista = Object.entries(todos).sort((a, b) => b[1].pts - a[1].pts || a[1].nick.localeCompare(b[1].nick)).slice(0, 100);
    if (!lista.length) { el.innerHTML = `<p class="rankInfo">${ok ? 'Ninguém no ranking ainda. Seja o primeiro!' : '😕 Não deu pra conectar. Confira a internet e toque em Atualizar.'}</p>`; return; }
    const medalha = i => ['🥇', '🥈', '🥉'][i] || (i + 1) + 'º';
    el.innerHTML = (ok ? '' : '<p class="rankInfo">😕 Sem conexão: mostrando só você.</p>') + `<ol>${lista.map(([id, d], i) => `
      <li class="${id === meuId ? 'eu' : ''}${i < 3 ? ' top' : ''}"><span class="rkPos">${medalha(i)}</span><span class="rkNick">${esc(d.nick)}${id === meuId ? ' <small>(você)</small>' : ''}</span>
      <span class="rkNoite">🌙 ${d.noite || 1}</span><span class="rkPts">${d.pts} pts</span></li>`).join('')}</ol>`;
  }
  function salvaNick() {
    const v = limpaNick($r('rankNickInput').value), erro = $r('rankNickErro');
    if (v.length < 3) { erro.textContent = 'O nick precisa ter pelo menos 3 letras.'; return; }
    if (PALAVRAO.test(v)) { erro.textContent = 'Esse nick não pode. Escolhe outro!'; return; }
    ls('sono_nick', v); okSom();
    desenhaNick(false);
    publica().then(() => setTimeout(desenhaLista, teste ? 0 : 800));
  }
  window.abreRanking = () => {
    $r('inicio').classList.remove('aberta');
    tela.classList.add('aberta');
    desenhaNick(false); desenhaLista();
    if (!meuNick()) setTimeout(() => { const i = $r('rankNickInput'); if (i && !modoMobile()) i.focus(); }, 50);
  };
  tela.addEventListener('click', e => {
    const id = e.target.id;
    if (id === 'rankNickSalva') salvaNick();
    else if (id === 'rankNickMuda') { desenhaNick(true); $r('rankNickInput').focus(); }
    else if (id === 'rankAtualiza') desenhaLista();
    else if (id === 'rankVoltar') { tela.classList.remove('aberta'); atualizaMenu(); $r('inicio').classList.add('aberta'); }
  });
  tela.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'rankNickInput') { e.preventDefault(); e.stopPropagation(); salvaNick(); } });

  // botão no menu
  const btn = document.createElement('button');
  btn.className = 'btnMenu'; btn.id = 'btnRanking'; btn.textContent = '🏆 MELHORES JOGADORES';
  const tut = $r('btnTutorial'); tut.parentNode.insertBefore(btn, tut.nextSibling);
  btn.addEventListener('click', () => { bip(660, 0.05, 0.08, 'sine'); abreRanking(); });

  // fim da noite: bateu o recorde? manda pro ranking (ou lembra de criar o nick)
  const acaba = fim;
  fim = venceu => {
    const antes = meuRecorde();
    acaba(venceu);
    if (modoTutorial || meuRecorde() <= antes) return;
    if (meuNick()) publica();
    else $r('fimRelatorio').insertAdjacentHTML('afterbegin', '<div class="rankDica">🏆 Novo recorde! Crie um <b>nick</b> em "Melhores jogadores" (no menu) pra aparecer no ranking.</div>');
  };
  // quem já tinha recorde antes do ranking existir: manda uma vez ao abrir o jogo
  if (meuNick() && meuRecorde() > 0) setTimeout(publica, 4000);
})();
