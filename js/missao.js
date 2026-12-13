// ================= Missão da noite: no começo o jogo congela e oferece uma missão (aceitar ou rejeitar) =================
// aceitou e cumpriu: ganha o valor dela; aceitou e não cumpriu: perde o mesmo valor (vencendo ou perdendo a noite)
(function () {
  const ativo = () => !modoTutorial && !window.modoCoop && !(typeof modoJogo !== 'undefined' && modoJogo === 'normal');
  const inf = () => typeof modoJogo !== 'undefined' && modoJogo === 'infinito';
  // tipo 'manter': começa cumprida e falha se algo acontecer; 'chegar': cumpre quando bate a meta
  const MISSOES = [
    { id: 'semErro', ic: '🎯', tipo: 'manter', premio: 120, txt: () => 'Termine a noite <b>sem nenhum erro</b>',
      falhou: () => stats.errosTotais > 0 },
    { id: 'combo', ic: '🔥', tipo: 'chegar', premio: 100, meta: () => Math.min(12, 4 + noite),
      txt: m => `Chegue a um <b>combo ×${m.n}</b>`, prog: m => `(${Math.min(m.n, m.maior)}/${m.n})`,
      cumpriu: m => (m.maior = Math.max(m.maior || 0, combo)) >= m.n },
    { id: 'rapido', ic: '⚡', tipo: 'manter', premio: 110, txt: () => 'Atenda <b>todo pedido em menos de 12s</b>',
      falhou: () => stats.temposResposta.some(t => t >= 12), precisa: () => stats.tarefasConcluidas > 0 },
    { id: 'paciencia', ic: '😇', tipo: 'manter', premio: 110, txt: () => 'A paciência <b>não pode cair abaixo de 50%</b>',
      falhou: () => paciencia < 50 },
    { id: 'microfonia', ic: '📢', tipo: 'manter', premio: 100, pode: () => liberado('microfonia') && noite > 1,
      txt: () => 'Nenhuma microfonia <b>pode passar de 5 segundos</b>',
      tick: (m, dt) => { m.t = microfonia ? (m.t || 0) + dt : 0; }, falhou: m => m.t > 5 },
    { id: 'interferencia', ic: '📻', tipo: 'manter', premio: 100, pode: () => liberado('interferencia'),
      txt: () => 'Nenhuma interferência <b>pode passar de 6 segundos</b>',
      tick: (m, dt) => { m.t = interferencia ? (m.t || 0) + dt : 0; }, falhou: m => m.t > 6 },
    { id: 'pilha', ic: '🔋', tipo: 'manter', premio: 90, txt: () => 'Nenhum microfone ligado <b>pode ficar sem pilha</b>',
      falhou: () => mics.some(x => !mutados[x.canal] && x.bateria <= 0) },
    { id: 'explode', ic: '💥', tipo: 'manter', premio: 80, txt: () => 'Nenhuma pilha <b>pode explodir no carregador</b>',
      falhou: m => !!m.explodiu },
  ];
  let m = null, anterior = null, viu = false, fechou = false, seguidas = 0;

  const pill = document.createElement('div'); pill.id = 'missaoHud'; document.body.appendChild(pill);
  const modal = document.createElement('div'); modal.id = 'missaoModal'; document.body.appendChild(modal);
  const premio = () => m ? Math.round(m.def.premio * (inf() ? 2.5 : 1)) : 0;
  const texto = () => m.def.txt(m);

  function sorteia() {
    m = null; viu = false; fechou = false;
    pill.className = '';
    if (!ativo()) return;
    // nem toda noite tem missão: 65% de chance, e nunca 3 noites seguidas
    if (seguidas >= 2 || Math.random() > 0.65) { seguidas = 0; return; }
    seguidas++;
    const ok = MISSOES.filter(d => (!d.pode || d.pode()) && d.id !== anterior);
    const def = ok[Math.floor(Math.random() * ok.length)];
    anterior = def.id;
    m = { def, st: 'andando', maior: 0, t: 0, aceita: null };
    modal.className = '';
    if (def.meta) m.n = def.meta();
  }
  function desenha() {
    if (!m) return;
    const d = m.def;
    let s = `${d.ic} ${texto()}`;
    if (m.st === 'falhou') s = `❌ Missão falhou`;
    else if (m.st === 'ok') s = `✅ Missão cumprida! <b>+${premio()} <i class="moedaIc"></i></b>`;
    else if (d.prog) s += ` <i>${d.prog(m)}</i>`;
    if (pill._s !== s) { pill._s = s; pill.innerHTML = s; }
    pill.className = 'on ' + m.st;
  }
  // começo da noite: congela tudo, escurece e oferece a missão
  function abreEscolha() {
    estado = 'missao';
    const v = premio();
    modal.innerHTML = `<div class="mmCaixa">
      <small>📜 VOCÊ RECEBEU UMA MISSÃO!</small>
      <div class="mmIc">${m.def.ic}</div>
      <div class="mmTxt">${texto()}</div>
      <div class="mmPremio">Recompensa: <b>+${v} <i class="moedaIc"></i></b></div>
      <div class="mmBotoes"><button class="mmAceita">✅ Aceitar</button><button class="mmRejeita">✖ Rejeitar</button></div>
      <div class="mmAviso">⚠️ Se aceitar a missão e <b>não cumprir</b>, você perde <b>${v} <i class="moedaIc"></i></b>.</div>
    </div>`;
    modal.className = 'on';
    modal.querySelector('.mmAceita').onclick = () => escolhe(true);
    modal.querySelector('.mmRejeita').onclick = () => escolhe(false);
    try { [523, 659, 784].forEach((f, k) => setTimeout(() => bip(f, 0.12, 0.09, 'triangle'), k * 110)); } catch (e) {}
  }
  function escolhe(sim) {
    if (!m || m.aceita !== null) return;
    m.aceita = sim;
    modal.className = 'sai';
    setTimeout(() => { if (modal.className === 'sai') modal.className = ''; }, 400);
    try { sim ? okSom() : bip(300, 0.1, 0.07, 'triangle'); } catch (e) {}
    if (estado === 'missao') estado = 'jogando';
    if (sim) { desenha(); pill.classList.add('pulo'); setTimeout(() => pill.classList.remove('pulo'), 600); }
  }
  addEventListener('keydown', e => {
    if (modal.className !== 'on') return;
    if (e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); escolhe(true); }
  }, true);
  function muda(st) {
    if (m.st === st) return;
    m.st = st; desenha();
    pill.classList.add('pulo'); setTimeout(() => pill.classList.remove('pulo'), 600);
    try {
      if (st === 'falhou') { bip(330, 0.14, 0.09, 'triangle'); setTimeout(() => bip(247, 0.2, 0.09, 'triangle'), 140); }
      else [784, 988, 1175].forEach((f, k) => setTimeout(() => bip(f, 0.1, 0.09, 'triangle'), k * 90));
    } catch (e) {}
  }

  atualizacoes.push(dt => {
    if (!m || fechou) return;
    if (!viu) { viu = true; abreEscolha(); return; }
    if (!m.aceita) return;
    const d = m.def;
    if (d.tick) d.tick(m, dt);
    if (m.st === 'andando' || (d.tipo === 'manter' && m.st !== 'falhou')) {
      if (d.falhou && d.falhou(m)) muda('falhou');
      else if (d.cumpriu && d.cumpriu(m)) muda('ok');
    }
    desenha();
  });

  setInterval(() => {
    if (!['jogando', 'pausado', 'ult10'].includes(estado)) { if (pill.className) pill.className = ''; if (estado !== 'missao' && modal.className === 'on') modal.className = ''; }
    else if (m && m.aceita && !fechou && !pill.classList.contains('on')) desenha();
  }, 300);
  // pilha explodindo
  if (typeof explode === 'function') { const ex = explode; explode = function (s) { if (m) m.explodiu = true; return ex.apply(this, arguments); }; }

  // no fim: fecha a missão uma vez só (antes da loja calcular as ofertas)
  window._missao = {
    resultado() {
      if (!m || !m.aceita) { if (m) fechou = true; pill.className = ''; modal.className = ''; return null; }
      if (!fechou) {
        fechou = true;
        const d = m.def;
        if (d.tick) try { d.tick(m, 0); } catch (e) {}
        if (m.st !== 'falhou' && d.falhou && d.falhou(m)) m.st = 'falhou';
        if (m.st === 'andando' && d.cumpriu && d.cumpriu(m)) m.st = 'ok';
        if (d.tipo === 'manter' && m.st !== 'falhou') m.st = (d.precisa && !d.precisa()) ? 'falhou' : 'ok';
        if (m.st === 'andando') m.st = 'falhou';
        pill.className = '';
      }
      return { ok: m.st === 'ok', txt: texto(), ic: m.def.ic, premio: premio() };
    },
    atual: () => m, sorteia, forca: id => { seguidas = 0; sorteia(); if (!m) { seguidas = 1; m = { st: 'andando', maior: 0, t: 0, aceita: null }; } if (!m) return; const def = MISSOES.find(d => d.id === id); m.def = def; anterior = id; if (def.meta) m.n = def.meta(); viu = false; }, escolhe,
  };
  const fimAnt = fim;
  fim = function (venceu) { try { window._missao.resultado(); } catch (e) {} return fimAnt.apply(this, arguments); };
  const resetAnt = resetarEstadoPartida;
  resetarEstadoPartida = function () { const r = resetAnt.apply(this, arguments); sorteia(); return r; };
})();
