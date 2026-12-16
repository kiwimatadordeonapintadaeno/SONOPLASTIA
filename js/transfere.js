// ================= Transferir progresso (navegador -> app, celular -> outro celular) =================
// Gera um código de 6 letras: o progresso todo (tudo que o jogo salva) fica guardado por 7 dias
// nos mesmos servidores do ranking. No outro aparelho é só digitar o código.
(function () {
  const TOPICO = 'sonoplastia-save-v1/';
  const BROKERS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const VALIDADE = 7 * 24 * 3600 * 1000;
  const minhasChaves = () => Object.keys(localStorage).filter(k => k.startsWith('sono'));

  function carregaMqtt() {
    return new Promise((ok, erro) => {
      if (window.mqtt) return ok();
      const s = document.createElement('script'); s.src = 'js/mqtt.min.js'; s.onload = () => ok(); s.onerror = () => erro(new Error('sem mqtt'));
      document.head.appendChild(s);
    });
  }
  function conecta(url) {
    return new Promise(ok => {
      let cli;
      try { cli = mqtt.connect(url, { clientId: 'sonosave_' + Math.random().toString(36).slice(2, 10), clean: true, connectTimeout: 6000, reconnectPeriod: 0 }); } catch (e) { return ok(null); }
      const t = setTimeout(() => { try { cli.end(true); } catch (e) {} ok(null); }, 6500);
      cli.once('connect', () => { clearTimeout(t); ok(cli); });
      cli.once('error', () => { clearTimeout(t); try { cli.end(true); } catch (e) {} ok(null); });
    });
  }
  const fecha = c => { try { c.end(true); } catch (e) {} };

  async function envia() {
    const d = {}; minhasChaves().forEach(k => { d[k] = localStorage.getItem(k); });
    const codigo = Array.from({ length: 6 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join('');
    const msg = JSON.stringify({ v: 1, em: Date.now(), d });
    await carregaMqtt();
    // grava em todos os servidores que responderem (se um cair, o outro tem)
    const res = await Promise.all(BROKERS.map(async url => {
      const c = await conecta(url); if (!c) return false;
      return new Promise(ok => c.publish(TOPICO + codigo, msg, { qos: 1, retain: true }, err => { setTimeout(() => fecha(c), 300); ok(!err); }));
    }));
    if (!res.some(Boolean)) throw new Error('sem servidor');
    return codigo;
  }
  async function busca(codigo) {
    await carregaMqtt();
    for (const url of BROKERS) {
      const c = await conecta(url); if (!c) continue;
      const msg = await new Promise(ok => {
        const t = setTimeout(() => ok(null), 4500);
        c.on('message', (tp, buf) => { const s = buf.toString(); if (!s) return; clearTimeout(t); ok(s); });
        c.subscribe(TOPICO + codigo, { qos: 1 });
      });
      if (msg) {
        try { const o = JSON.parse(msg); if (o && o.d && Date.now() - o.em < VALIDADE) { c.publish(TOPICO + codigo, '', { qos: 1, retain: true }, () => setTimeout(() => fecha(c), 300)); return o; } } catch (e) {}
      }
      fecha(c);
    }
    return null;
  }
  function aplica(o) {
    minhasChaves().forEach(k => localStorage.removeItem(k));
    Object.entries(o.d).forEach(([k, v]) => { if (k.startsWith('sono') && typeof v === 'string') localStorage.setItem(k, v); });
  }

  // ---------- tela ----------
  const tela = document.createElement('div'); tela.id = 'transfere';
  tela.innerHTML = `<div class="trCaixa">
    <button class="trX" aria-label="Fechar">✕</button>
    <h3>☁️ Transferir progresso</h3>
    <p class="trSub">Leve suas noites, ofertas, ajudantes e conquistas pro app ou pra outro celular.</p>
    <div class="trPasso" data-p="ini">
      <button class="trBtn" data-acao="envia">📤 Gerar código <small>neste aparelho (o que já tem progresso)</small></button>
      <button class="trBtn" data-acao="recebe">📥 Usar um código <small>no aparelho novo</small></button>
    </div>
    <div class="trPasso" data-p="codigo"><p>Digite este código no outro aparelho<br><small>(Configurações → Transferir progresso → Usar um código)</small></p><b class="trCod"></b><button class="trCopia" data-acao="copia">📋 Copiar código</button><p class="trObs">Vale por 7 dias e só pode ser usado uma vez.</p></div>
    <div class="trPasso" data-p="digita"><p>Digite o código que apareceu no outro aparelho:</p>
      <input class="trIn" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC123">
      <p class="trAviso">⚠️ O progresso <b>deste</b> aparelho vai ser substituído.</p>
      <button class="trBtn ok" data-acao="confirma">Trazer meu progresso</button></div>
    <div class="trPasso" data-p="nick"><p>Qual nick você quer usar?</p>
      <button class="trBtn" data-acao="nickNovo">🆕 Usar <b class="trNickNovo"></b> <small>o nick do outro aparelho</small></button>
      <button class="trBtn" data-acao="nickAtual">📌 Manter <b class="trNickAtual"></b> <small>o nick deste aparelho</small></button></div>
    <div class="trPasso" data-p="msg"><p class="trMsg"></p></div>
  </div>`;
  document.body.appendChild(tela);
  const passo = p => { tela.querySelectorAll('.trPasso').forEach(x => x.classList.toggle('on', x.dataset.p === p)); };
  const msg = (t, p = 'msg') => { tela.querySelector('.trMsg').innerHTML = t; passo(p); };
  const inp = tela.querySelector('.trIn');
  inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); });
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') tela.querySelector('[data-acao="confirma"]').click(); });
  let ocupado = false, pendente = null;
  function termina(o) {
    aplica(o);
    msg('✅ Progresso trazido! Abrindo o jogo de novo…'); try { okSom(); } catch (er) {}
    setTimeout(() => location.reload(), 1400);
  }
  tela.addEventListener('click', async e => {
    if (e.target === tela || e.target.closest('.trX')) { if (!ocupado) tela.classList.remove('aberta'); return; }
    const a = e.target.closest('[data-acao]'); if (!a || ocupado) return;
    try { bip(660, 0.04, 0.08, 'sine'); } catch (er) {}
    if (a.dataset.acao === 'copia') {
      const txt = tela.querySelector('.trCod').textContent;
      let ok = false;
      try { await navigator.clipboard.writeText(txt); ok = true; } catch (er) {}
      if (!ok) { try { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (er) {} }
      a.textContent = ok ? '✅ Copiado!' : '❌ Não deu, anote o código'; a.classList.toggle('feito', ok);
      setTimeout(() => { a.textContent = '📋 Copiar código'; a.classList.remove('feito'); }, 1800);
      return;
    }
    if (a.dataset.acao === 'recebe') { inp.value = ''; passo('digita'); setTimeout(() => inp.focus(), 50); return; }
    if (a.dataset.acao === 'envia') {
      ocupado = true; msg('⏳ Gerando código…');
      try { const c = await envia(); tela.querySelector('.trCod').textContent = c; passo('codigo'); try { okSom(); } catch (er) {} }
      catch (er) { msg('😕 Não deu pra conectar. Confira a internet e tente de novo.'); }
      ocupado = false; return;
    }
    if (a.dataset.acao === 'confirma') {
      if (inp.value.length !== 6) { inp.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 220); return; }
      ocupado = true; msg('⏳ Buscando seu progresso…');
      let o = null; try { o = await busca(inp.value); } catch (er) {}
      ocupado = false;
      if (!o) { msg('😕 Código não encontrado (ou já usado / vencido). Gere outro no aparelho antigo.'); return; }
      const novo = (o.d.sono_nick || '').trim(), atual = (localStorage.getItem('sono_nick') || '').trim();
      if (novo && atual && novo !== atual) {   // os dois têm nick diferente: pergunta qual fica
        pendente = o;
        tela.querySelector('.trNickNovo').textContent = novo; tela.querySelector('.trNickAtual').textContent = atual;
        passo('nick'); return;
      }
      if (!novo && atual) { o.d.sono_nick = atual; if (localStorage.getItem('sono_id')) o.d.sono_id = localStorage.getItem('sono_id'); }
      termina(o);
    }
    if (a.dataset.acao === 'nickNovo' || a.dataset.acao === 'nickAtual') {
      const o = pendente; if (!o) return; pendente = null;
      if (a.dataset.acao === 'nickAtual') {   // mantém o nick (e a vaga no ranking) deste aparelho
        o.d.sono_nick = localStorage.getItem('sono_nick');
        const id = localStorage.getItem('sono_id'); if (id) o.d.sono_id = id;
      }
      termina(o);
    }
  });
  window.abreTransfere = () => { passo('ini'); tela.classList.add('aberta'); };
  // botão nas configurações (só no menu)
  document.addEventListener('click', e => { if (e.target.closest('#cfgTransfBtn')) window.abreTransfere(); });
  window._transfere = { envia, busca, aplica };   // pra testes
})();
