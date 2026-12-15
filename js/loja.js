// ================= Loja de melhorias (com níveis) =================
// No fim de cada noite você ganha ofertas (🪙): 1 a cada 40 pontos, +40 se terminou o culto.
// Cada melhoria tem níveis (as bolinhas): comprou, já vale (é passiva, não precisa equipar).
// Cada nível novo custa mais que o anterior e deixa o efeito mais forte.
(() => {
  const fx = v => (Math.round(v * 100) / 100).toLocaleString('pt-BR');
  // ícone do Totem: um microfone dourado
  const ICO_TOTEM = '<svg class="icoTotem" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="gTot" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4b0"/><stop offset=".45" stop-color="#f5c518"/><stop offset="1" stop-color="#9a6b00"/></linearGradient></defs>'
    + '<rect x="20" y="4" width="24" height="32" rx="12" fill="url(#gTot)" stroke="#6b4a00" stroke-width="2"/>'
    + '<path d="M24 14h16M24 20h16M24 26h16" stroke="#9a6b00" stroke-width="2" stroke-linecap="round"/>'
    + '<path d="M14 28c0 10 8 17 18 17s18-7 18-17" fill="none" stroke="url(#gTot)" stroke-width="4" stroke-linecap="round"/>'
    + '<rect x="29" y="45" width="6" height="9" fill="url(#gTot)"/><rect x="18" y="53" width="28" height="7" rx="3" fill="url(#gTot)" stroke="#6b4a00" stroke-width="1.5"/></svg>';
  window.ICO_TOTEM = ICO_TOTEM;
  const MULT = [1, 1.7, 2.8, 4.4, 6.6, 9.5];   // quanto cada nível custa a mais que o primeiro (os últimos níveis são bem caros)
  const ITENS = [
    { id: 'pilhas', icone: '🔋', nome: 'Pilhas Turbo', base: 120, max: 6, ef: n => `A bateria dos microfones dura <b>${fx(1 + 0.25 * n)}×</b>.` },
    { id: 'carregRapido', icone: '⚡', nome: 'Carregador Rápido', base: 110, max: 6, ef: n => `As pilhas carregam <b>${fx(1 + 0.25 * n)}×</b> mais rápido.` },
    { id: 'carregSeguro', icone: '🔌', nome: 'Carregador Inteligente', base: 200, max: 4, ef: n => n >= 4 ? 'Desliga sozinho em 100%: a pilha <b>nunca explode</b>.' : `A pilha aguenta <b>+${5 * n} s</b> em 100% antes de explodir.` },
    { id: 'oracao', icone: '🙏', nome: 'Culto de Vigília', base: 100, max: 6, ef: n => `A pausa da oração dura <b>${fx(1 + 0.25 * n)}×</b>.` },
    { id: 'supressor', icone: '🎧', nome: 'Supressor de Microfonia', base: 130, max: 6, ef: n => `A <b>microfonia</b> demora <b>${fx(1 + 0.2 * n)}×</b> mais pra voltar.` },
    { id: 'cabos', icone: '🎚️', nome: 'Cabos Novos', base: 120, max: 6, ef: n => `A <b>interferência</b> demora <b>${fx(1 + 0.2 * n)}×</b> mais pra voltar.` },
    { id: 'projetor', icone: '📽️', nome: 'Projetor Novo', base: 120, max: 6, ef: n => `O projetor demora <b>${fx(1 + 0.2 * n)}×</b> mais pra perder o sinal.` },
    { id: 'antivirus', icone: '🛡️', nome: 'Antivírus Arca Segura', base: 150, max: 5, ef: n => `Bloqueia <b>${18 * n}%</b> dos anúncios e a tela azul aparece <b>${12 * n}%</b> menos.` },
    { id: 'jo', icone: '🧔', nome: 'Paciência de Jó', base: 200, max: 6, ef: n => `A igreja perde <b>${5 * n}% menos</b> paciência com tudo.` },
    { id: 'tranca', icone: '🪟', nome: 'Alavanca Lubrificada', base: 80, max: 6, ef: n => `A janela fecha <b>${Math.round(0.03 * n / 0.16 * 100)}%</b> mais rápido na cara do homem.` },
    { id: 'whey', icone: '🥛', nome: 'Whey Protein', base: 90, max: 2, ef: n => `O halter pede <b>${n} ${n === 1 ? 'repetição' : 'repetições'} a menos</b> e dá <b>+${fx(1.5 * n)} s</b>.` },
    { id: 'ataImpressa', icone: '📜', nome: 'Ata Impressa', base: 70, max: 6, ef: n => `Na leitura da ata você tem <b>+${n} s</b> por nome.` },
    { id: 'antena', icone: '📡', nome: 'Antena Nova', base: 130, max: 6, ef: n => `A <b>frequência</b> demora <b>${fx(1 + 0.2 * n)}×</b> mais pra disparar.` },
    { id: 'fita', icone: '🩹', nome: 'Fita nos Cabos', base: 120, max: 6, ef: n => `Os <b>cabos embaixo da mesa</b> demoram <b>${fx(1 + 0.2 * n)}×</b> mais pra soltar.` },
    { id: 'cafe', icone: '🧃', nome: 'Suquinho da Recepção', base: 220, max: 6, ef: n => `As pessoas esperam <b>${8 * n}% mais</b> antes de desistir do pedido.` },
    { id: 'dizimo', icone: '💰', nome: 'Cofre do Dízimo', base: 260, max: 5, ef: n => `Você ganha <b>+${6 * n}%</b> de ofertas no fim de cada noite.` },
    { id: 'antiManoel', icone: '<i class="icoAntiM"></i>', nome: 'Anti-Manoel', base: 283, usos: true, max: 999, ef: n => `Cada um é <b>1 uso</b>: o Seu Manoel <b>nem consegue falar</b>, o Anti-Manoel manda ele embora girando. Compre quantos quiser. Você tem <b>${n}</b>.` },
    { id: 'totem', icone: ICO_TOTEM, nome: 'Totem Lendário', precos: [2250], max: 1, ef: () => '' },
  ];
  const preco = (it, n) => it.usos ? it.base : it.precos ? it.precos[n] : Math.round(it.base * MULT[n] / 10) * 10;   // n = nível que vai comprar - 1

  // ---------- tela da loja ----------
  const tela = document.createElement('div');
  tela.className = 'tela capa'; tela.id = 'loja';
  tela.innerHTML = `<div class="caixa lojaCaixa">
    <div class="lojaTopo"><h1>🛒 Loja</h1><div class="lojaSaldo"><i class="moedaIc"></i> <b id="lojaMoedas">0</b> ofertas</div></div>
    <p class="lojaSub">Cada compra sobe <b>um nível</b> (as bolinhas) e já vale na hora: não precisa equipar. Cada nível custa mais que o anterior.</p>
    <div class="lojaGrade" id="lojaGrade"></div>
    <div class="lojaRodape">
      <button id="lojaProxima" class="lojaProxima">▶ Próxima noite</button>
      <button id="lojaVoltar" class="btnSecundario">← Voltar</button>
    </div>
  </div>`;
  document.body.appendChild(tela);
  let voltarPara = 'inicio';

  function cardHTML(it) {
    const n = Math.min(it.max, nivel(it.id)), cheio = n >= it.max, p = cheio ? 0 : preco(it, n), pode = moedas >= p;
    const bolas = it.usos ? '' : Array.from({ length: it.max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    return `<div class="lojaItem${n ? ' comprado' : ''}${cheio ? ' maximo' : ''}${it.id === 'totem' ? ' itemTotem' : ''}" data-id="${it.id}">
      <div class="lojaIcone">${it.icone}</div>
      <div class="lojaInfo"><b>${it.nome}</b>${it.usos ? `<span class="lojaNivelLinha"><em class="lojaNv">× ${n}</em></span>` : it.max > 1 ? `<span class="lojaNivelLinha"><span class="lojaNiveis" title="Nível ${n} de ${it.max}">${bolas}</span><em class="lojaNv${n >= it.max ? ' max' : ''}">NV ${n}</em></span>` : ''}
        ${it.usos ? `<span>${it.ef(n)}</span>` : (n ? it.ef(n) : it.ef(1)) ? `<span>${n ? it.ef(n) : it.ef(1)}</span>` : ''}
        ${n && !cheio && !it.usos ? `<small class="lojaProx">Próximo nível: ${it.ef(n + 1)}</small>` : ''}</div>
      ${cheio ? `<button disabled class="lojaMax">${it.max > 1 ? '✔ MÁXIMO' : '✔ TEM'}</button>`
              : `<button data-comprar="${it.id}" ${!pode ? 'disabled' : ''}>${it.usos ? '' : n ? '⬆' : ''} <i class="moedaIc"></i> ${p}</button>`}
    </div>`;
  }
  function desenhaLoja() {
    document.getElementById('lojaMoedas').textContent = moedas;
    document.getElementById('lojaGrade').innerHTML = ITENS.map(cardHTML).join('');
  }
  // entre uma noite e outra a loja é obrigatória: dela é que se vai pra próxima noite
  window.abreLoja = (de = 'inicio') => {
    voltarPara = de;
    const entreNoites = de === 'fim';
    document.getElementById('lojaProxima').style.display = entreNoites ? '' : 'none';
    document.getElementById('lojaProxima').textContent = '▶ ' + document.getElementById('btnDeNovo').textContent.replace(' (Enter)', '');
    document.getElementById('lojaVoltar').textContent = entreNoites ? '🏠 Menu inicial' : '← Voltar';
    document.getElementById(de).classList.remove('aberta');
    noiteMax = Math.max(noiteMax, noite); salvaLoja();
    desenhaLoja();
    tela.classList.add('aberta');
    bip(660, 0.05, 0.08, 'sine');
  };
  window._loja = { ITENS, preco };   // pra testes
  tela.addEventListener('click', e => {
    const b = e.target.closest('[data-comprar]');
    if (b) {
      const it = ITENS.find(i => i.id === b.dataset.comprar);
      const n = it ? nivel(it.id) : 0;
      if (!it || n >= it.max || moedas < preco(it, n)) return;
      moedas -= preco(it, n); compras[it.id] = n + 1; salvaLoja(); atualizaSaldoMenu();
      okSom(); [880, 1175, 1480].slice(0, 2 + (n + 1 >= it.max ? 1 : 0)).forEach((f, k) => setTimeout(() => bip(f, 0.07, 0.1, 'triangle'), k * 90));
      desenhaLoja();
      const card = tela.querySelector(`.lojaItem[data-id="${it.id}"]`);
      card.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], 260);
      if (it.usos) {   // comprou mais um: um "+1" sobe rapidinho e some
        const m = document.createElement('div'); m.className = 'lojaMais1'; m.textContent = '+1'; card.appendChild(m);
        m.animate([{ opacity: 1, transform: 'translate(-50%,0) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,-22px) scale(1.15)', offset: .35 }, { opacity: 0, transform: 'translate(-50%,-44px) scale(1)' }], 750).onfinish = () => m.remove();
      }
      const bola = card.querySelectorAll('.lojaNiveis i')[n];
      if (bola) bola.animate([{ transform: 'scale(2)', boxShadow: '0 0 14px #4ade80' }, { transform: 'scale(1)' }], 420);
      return;
    }
    if (e.target.id === 'lojaProxima') {
      tela.classList.remove('aberta');
      document.getElementById('btnDeNovo').click();
      return;
    }
    if (e.target.id === 'lojaVoltar') {
      tela.classList.remove('aberta');
      if (voltarPara === 'fim') { document.getElementById('btnFimMenu').click(); return; }
      document.getElementById(voltarPara).classList.add('aberta');
      if (voltarPara === 'inicio' && typeof atualizaMenu === 'function') atualizaMenu();
    }
  });

  // botão da loja no menu inicial
  const btnMenu = document.createElement('button');
  btnMenu.className = 'btnMenu'; btnMenu.id = 'btnLoja'; btnMenu.textContent = '🛒 LOJA';
  document.querySelector('#inicio .menuBotoes').appendChild(btnMenu);
  btnMenu.addEventListener('click', () => abreLoja('inicio'));
  const saldoMenu = document.createElement('span');
  saldoMenu.innerHTML = '<i class="moedaIc"></i> <b id="menuMoedas">0</b> ofertas';
  document.querySelector('#inicio .progresso').insertBefore(saldoMenu, document.getElementById('btnZerar'));
  function atualizaSaldoMenu() { document.getElementById('menuMoedas').textContent = moedas; }
  atualizaSaldoMenu();

  // ---------- fim da noite: ganha ofertas, o número sobe e aparece o botão da loja ----------
  const acaba = fim;
  fim = venceu => {
    acaba(venceu);
    const normal = modoJogo === 'normal' && !modoTutorial && !window.modoCoop;
    let zerouAgora = false;
    if (normal && noite > NOITES_NORMAL) {   // venceu a noite 7: zerou o modo normal
      noite = NOITES_NORMAL; salvaNoite(); zerouAgora = true;
      try { localStorage.setItem('sono_n_zerou', '1'); } catch (e) {}
      document.getElementById('btnDeNovo').textContent = `Jogar a noite ${NOITES_NORMAL} de novo`;
    }
    noiteMax = Math.max(noiteMax, noite); salvaLoja();
    document.getElementById('btnDeNovo').style.display = '';
    document.getElementById('btnFimMenu').style.display = '';
    document.getElementById('btnFimMenu').textContent = normal ? '🌙 Lista de noites' : 'Menu inicial';
    document.getElementById('pausaOracao').classList.remove('visivel');   // não fica por cima do resultado
    if (modoTutorial) return;
    // ---------- MODO INFINITO: perdeu, perde TUDO (melhorias, ofertas, slots) e volta pra noite 1 ----------
    if (!venceu && !normal) {
      const tinha = sequencia;
      sequencia = 0; compras = {}; equipados = []; moedas = 0; noite = 1; noiteMax = 1;
      salvaLoja(); salvaSequencia(); atualizaSaldoMenu();
      salvaNoite();
      document.getElementById('btnDeNovo').textContent = '↺ Começar de novo (noite 1)';
      const bloco = document.createElement('div');
      bloco.className = 'fimMoedas fimPerdeu';
      bloco.innerHTML = `
        <div class="fmGanho">💀 Você perdeu tudo!</div>
        <div class="fmTotal">${tinha ? `Sua sequência de <b>${tinha}</b> ${tinha === 1 ? 'vitória' : 'vitórias'} acabou.` : 'Nenhuma vitória nessa sequência.'}
          Melhorias e ofertas voltaram pro zero.</div>
        <div class="fmSeq">👑 Melhor sequência: <b>${recordeSequencia}</b></div>`;
      document.getElementById('fimRelatorio').insertAdjacentElement('afterbegin', bloco);
      return;
    }
    if (!normal) { sequencia++; recordeSequencia = Math.max(recordeSequencia, sequencia); salvaSequencia(); }
    const pts = Math.round(window.ultimosPontos || 0);
    // modo infinito: oferta rende 40% a mais
    const pelosPts = Math.floor(pts / 40 * (normal ? 1 : 3.5)) * 2, peloCulto = (venceu ? (normal ? 40 : 140) : 0) * 2;   // ×2 em tudo   // infinito: 2,5x o que era (+40%)
    const mis = window._missao ? window._missao.resultado() : null;
    // missão aceita: cumpriu ganha o valor dela, não cumpriu perde o mesmo valor (vencendo ou perdendo a noite)
    const peloMis = mis ? (mis.ok ? mis.premio : -mis.premio) : 0;
    // a paciência da igreja no fim do culto vira a porcentagem da oferta que entra
    const pac = Math.max(0, Math.min(100, Math.round(paciencia))), bruto = pelosPts + peloCulto;
    const consolo = !venceu && pac === 0 ? 340 : 0;   // perdeu com a igreja em 0%: um consolo pra não sair sem nada
    const ganho = Math.round(bruto * pac / 100 * (1 + 0.06 * nivel('dizimo'))) + consolo;   // loja: Cofre do Dízimo
    const antes = moedas, soma = antes + ganho;
    window._ultimoGanho = { antes, depois: Math.max(0, soma + peloMis), ganho };
    moedas = Math.max(0, soma + peloMis); salvaLoja(); atualizaSaldoMenu();
    const bloco = document.createElement('div');
    bloco.className = 'fimMoedas';
    bloco.innerHTML = `
      <div class="fmGanho">+<span id="fmGanhoN">0</span> <i class="moedaIc"></i> <small>${pelosPts} pelos pontos${venceu ? ` + ${peloCulto} por terminar o culto` : ''}${normal ? ' · ×2' : ' · ×7 no infinito'}${nivel('dizimo') ? ` · 💰 +${6 * nivel('dizimo')}%` : ''}</small></div>
      <div class="fmPac">⛪ Paciência da igreja: <b>${pac}%</b> <small>→ fica ${pac}% da oferta</small></div>
      ${consolo ? `<div class="fmPac">🤝 Oferta de consolo: <b>+${consolo}</b> <small>pra não ficar sem nada</small></div>` : ''}
      <div class="fmTotal">Você tem <b id="fmConta">${antes}</b> ofertas</div>
      ${mis ? `<div class="fmMissao ${mis.ok ? 'ok' : 'nao'}">${mis.ok ? '✅ Missão cumprida' : '❌ Missão não cumprida'}: ${mis.ic} ${mis.txt} <b>${mis.ok ? '+' : '−'}${mis.premio} <i class="moedaIc"></i></b></div>` : ''}
      ${normal ? '' : `<div class="fmSeq">🔥 Sequência: <b>${sequencia}</b> ${sequencia === 1 ? 'vitória' : 'vitórias seguidas'}${sequencia >= recordeSequencia ? ' · <span class="novoRec">NOVO RECORDE!</span>' : ` · 👑 recorde ${recordeSequencia}`}</div>`}
      ${normal ? '' : '<button id="fmLoja" class="fmLoja">🛒 Ir pra loja</button>'}`;
    document.getElementById('fimRelatorio').insertAdjacentElement('afterbegin', bloco);
    // não dá pra pular a loja: o único caminho é ir pra ela (no modo normal, perdendo dá pra tentar de novo direto)
    if (venceu || !normal) {
      document.getElementById('btnDeNovo').style.display = 'none';
      document.getElementById('btnFimMenu').style.display = 'none';
    }
    const conta = bloco.querySelector('#fmConta'), btn = bloco.querySelector('#fmLoja');
    if (btn) btn.addEventListener('click', () => abreLoja('fim'));
    // o número vai subindo: primeiro a soma da noite; depois aparece a missão e soma (ou desconta) o valor dela
    const linhaMis = bloco.querySelector('.fmMissao');
    let animId = 0;
    const ganhoN = bloco.querySelector('#fmGanhoN'), linhaPac = bloco.querySelector('.fmPac');
    const conta1 = (de, ate, sobe, alvo = conta) => new Promise(ok => {
      const id = animId, dif = ate - de, dur = Math.min(1800, 500 + Math.abs(dif) * 6), t0 = performance.now();
      let ultimo = de;
      const passo = agora => {
        if (id !== animId) return ok();
        const k = Math.min(1, (agora - t0) / dur), v = Math.round(de + dif * (1 - Math.pow(1 - k, 3)));
        if (v !== ultimo) { alvo.textContent = v; ultimo = v; if (v % 3 === 0) bip(sobe ? 900 + k * 600 : 700 - k * 300, 0.025, 0.05, 'square'); }
        if (k < 1) requestAnimationFrame(passo); else { alvo.textContent = ate; ok(); }
      };
      requestAnimationFrame(passo);
    });
    bloco._anima = async (espera = ms => new Promise(r => setTimeout(r, ms))) => {
      const id = ++animId;
      conta.textContent = antes; ganhoN.textContent = 0; linhaPac.classList.remove('mostra'); if (linhaMis) linhaMis.classList.remove('mostra');
      // 1) a oferta vai somando até o valor cheio
      await espera(400); if (id !== animId) return;
      await conta1(0, bruto, true, ganhoN); if (id !== animId) return;
      // 2) aparece a paciência e a oferta cai pra essa porcentagem
      await espera(350); if (id !== animId) return;
      linhaPac.classList.add('mostra');
      try { bip(pac >= 100 ? 1047 : 494, 0.12, 0.09, 'triangle'); } catch (e) {}
      await espera(650); if (id !== animId) return;
      if (ganho !== bruto) { await conta1(bruto, ganho, false, ganhoN); if (id !== animId) return; ganhoN.parentNode.classList.add('corta'); }
      await espera(350); if (id !== animId) return;
      // 3) entra no total
      await conta1(antes, soma, true); if (id !== animId) return;
      if (linhaMis) {
        await espera(500); if (id !== animId) return;
        linhaMis.classList.add('mostra');
        try { if (mis.ok) [784, 988, 1175].forEach((f, k) => setTimeout(() => bip(f, 0.1, 0.09, 'triangle'), k * 90)); else { bip(330, 0.16, 0.1, 'sawtooth'); setTimeout(() => bip(220, 0.25, 0.1, 'sawtooth'), 160); } } catch (e) {}
        await espera(650); if (id !== animId) return;
        await conta1(soma, moedas, mis.ok); if (id !== animId) return;
      }
      conta.textContent = moedas; ganhoN.textContent = ganho; linhaPac.classList.add('mostra'); bloco.classList.add('pronto'); bip(1320, 0.12, 0.1, 'triangle');
    };
    bloco._anima();
  };

  // Enter no fim da noite abre a loja; na loja (entre noites), Enter começa a próxima
  addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    if (tela.classList.contains('aberta') && voltarPara === 'fim') { e.preventDefault(); e.stopImmediatePropagation(); document.getElementById('lojaProxima').click(); }
    else if (estado === 'fim' && document.getElementById('fim').classList.contains('aberta') && document.getElementById('fmLoja')) { e.preventDefault(); e.stopImmediatePropagation(); abreLoja('fim'); }
  }, true);

  // ---------- efeitos que valem pra partida inteira ----------
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => {
    zera();
    if (nivel('pilhas')) mics.forEach(m => m.gasto /= 1 + 0.25 * nivel('pilhas'));
  };
})();
