// ================= Missão da noite: um desafio opcional que dá oferta extra se vencer a noite =================
(function () {
  const ativo = () => !modoTutorial && !window.modoCoop;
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
    { id: 'paciencia', ic: '😇', tipo: 'manter', premio: 110, txt: () => 'A paciência <b>nunca cai abaixo de 50%</b>',
      falhou: () => paciencia < 50 },
    { id: 'microfonia', ic: '📢', tipo: 'manter', premio: 100, pode: () => liberado('microfonia') && noite > 1,
      txt: () => 'Nenhuma microfonia <b>passa de 5 segundos</b>',
      tick: (m, dt) => { m.t = microfonia ? (m.t || 0) + dt : 0; }, falhou: m => m.t > 5 },
    { id: 'interferencia', ic: '📻', tipo: 'manter', premio: 100, pode: () => liberado('interferencia'),
      txt: () => 'Nenhuma interferência <b>passa de 6 segundos</b>',
      tick: (m, dt) => { m.t = interferencia ? (m.t || 0) + dt : 0; }, falhou: m => m.t > 6 },
    { id: 'pilha', ic: '🔋', tipo: 'manter', premio: 90, txt: () => 'Nenhum microfone ligado <b>fica sem pilha</b>',
      falhou: () => mics.some(x => !mutados[x.canal] && x.bateria <= 0) },
    { id: 'explode', ic: '💥', tipo: 'manter', premio: 80, txt: () => 'Nenhuma pilha <b>explode no carregador</b>',
      falhou: m => !!m.explodiu },
  ];
  let m = null, anterior = null, viu = false, fechou = false;

  const pill = document.createElement('div'); pill.id = 'missaoHud'; document.body.appendChild(pill);
  const card = document.createElement('div'); card.id = 'missaoCard'; document.body.appendChild(card);
  const premio = () => m ? Math.round(m.def.premio * (inf() ? 2.5 : 1)) : 0;
  const texto = () => m.def.txt(m);

  function sorteia() {
    m = null; viu = false; fechou = false;
    pill.className = ''; card.className = '';
    if (!ativo()) return;
    const ok = MISSOES.filter(d => (!d.pode || d.pode()) && d.id !== anterior);
    const def = ok[Math.floor(Math.random() * ok.length)];
    anterior = def.id;
    m = { def, st: def.tipo === 'manter' ? 'andando' : 'andando', maior: 0, t: 0 };
    if (def.meta) m.n = def.meta();
  }
  function desenha() {
    if (!m) return;
    const d = m.def;
    let s = `${d.ic} ${texto()}`;
    if (m.st === 'falhou') s = `❌ Missão falhou`;
    else if (m.st === 'ok') s = `✅ Missão cumprida! <b>+${premio()} <i class="moedaIc"></i></b> se vencer`;
    else if (d.prog) s += ` <i>${d.prog(m)}</i>`;
    if (pill._s !== s) { pill._s = s; pill.innerHTML = s; }
    pill.className = 'on ' + m.st;
  }
  // tocou no cartão: ele encolhe na hora e vira a tarjinha de cima
  let cardId = 0;
  function encolhe() { if (card.className !== 'on') return; card.className = 'sai'; desenha(); }
  card.addEventListener('pointerdown', e => { e.stopPropagation(); encolhe(); });
  function mostraCard() {
    card.innerHTML = `<small>🎯 MISSÃO DA NOITE</small><div class="mcTxt">${m.def.ic} ${texto()}</div>
      <div class="mcPremio">Recompensa: <b>+${premio()} <i class="moedaIc"></i></b> <span>(se vencer a noite)</span></div><div class="mcToque">toque pra fechar</div>`;
    card.className = 'on';
    try { [660, 880].forEach((f, k) => setTimeout(() => bip(f, 0.09, 0.08, 'triangle'), k * 110)); } catch (e) {}
    const id = ++cardId;
    setTimeout(() => { if (id === cardId) encolhe(); }, 3600);
  }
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
    if (!viu) { viu = true; mostraCard(); }
    const d = m.def;
    if (d.tick) d.tick(m, dt);
    if (m.st === 'andando' || (d.tipo === 'manter' && m.st !== 'falhou')) {
      if (d.falhou && d.falhou(m)) muda('falhou');
      else if (d.cumpriu && d.cumpriu(m)) muda('ok');
    }
    if (pill.classList.contains('on') || card.className === 'sai') desenha();
  });

  setInterval(() => {
    if (!['jogando', 'pausado', 'ult10'].includes(estado)) { if (pill.className) pill.className = ''; if (card.className === 'on') card.className = ''; }
    else if (m && viu && !fechou && card.className !== 'on' && !pill.classList.contains('on')) desenha();
  }, 300);
  // pilha explodindo
  if (typeof explode === 'function') { const ex = explode; explode = function (s) { if (m) m.explodiu = true; return ex.apply(this, arguments); }; }

  // no fim: fecha a missão uma vez só (antes da loja calcular as ofertas)
  window._missao = {
    resultado() {
      if (!m) return null;
      if (!fechou) {
        fechou = true;
        const d = m.def;
        if (d.tipo === 'manter' && m.st !== 'falhou') m.st = (d.precisa && !d.precisa()) ? 'falhou' : 'ok';
        if (m.st === 'andando') m.st = 'falhou';
        pill.className = ''; card.className = '';
      }
      return { ok: m.st === 'ok', txt: texto(), ic: m.def.ic, premio: premio() };
    },
    atual: () => m, sorteia, forca: id => { sorteia(); if (!m) return; const def = MISSOES.find(d => d.id === id); m.def = def; anterior = id; if (def.meta) m.n = def.meta(); viu = false; },
  };
  const fimAnt = fim;
  fim = function (venceu) { try { window._missao.resultado(); } catch (e) {} return fimAnt.apply(this, arguments); };
  const resetAnt = resetarEstadoPartida;
  resetarEstadoPartida = function () { const r = resetAnt.apply(this, arguments); sorteia(); return r; };
})();
