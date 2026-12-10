// ================= Loja de melhorias =================
// No fim de cada noite você ganha ofertas (🪙): 1 a cada 20 pontos, +50 se terminou o culto.
// Com elas você compra melhorias que valem pra sempre (ficam salvas no navegador).
(() => {
  const ITENS = [
    { id: 'pilhas',       icone: '🔋', nome: 'Pilhas Turbo',           preco: 150, desc: 'A bateria dos microfones dura <b>2× mais</b>.' },
    { id: 'oracao',       icone: '🙏', nome: 'Culto de Vigília',       preco: 120, desc: 'A pausa da oração dura <b>2× mais</b>.' },
    { id: 'antivirus',    icone: '🛡️', nome: 'Antivírus Arca Segura',  preco: 200, desc: 'Bloqueia quase todos os <b>anúncios</b> e a <b>tela azul</b> aparece bem menos.' },
    { id: 'carregRapido', icone: '⚡', nome: 'Carregador Rápido',      preco: 140, desc: 'As pilhas carregam <b>2× mais rápido</b>.' },
    { id: 'carregSeguro', icone: '🔌', nome: 'Carregador Inteligente', preco: 180, desc: 'Desliga sozinho em 100%: a pilha <b>nunca explode</b>.' },
    { id: 'cabos',        icone: '🎚️', nome: 'Cabos Novos',            preco: 160, desc: '<b>Interferência</b> nos microfones aparece bem menos.' },
    { id: 'supressor',    icone: '🎧', nome: 'Supressor de Microfonia', preco: 170, desc: 'A <b>microfonia</b> acontece bem menos.' },
    { id: 'projetor',     icone: '📽️', nome: 'Projetor Novo',          preco: 160, desc: 'O projetor <b>perde o sinal</b> bem menos.' },
    { id: 'jo',           icone: '🧔', nome: 'Paciência de Jó',        preco: 260, desc: 'A igreja perde <b>20% menos paciência</b> com tudo.' },
    { id: 'tranca',       icone: '🪟', nome: 'Alavanca Lubrificada',   preco: 100, desc: 'A janela fecha <b>bem mais rápido</b> na cara do homem.' },
    { id: 'whey',         icone: '🥛', nome: 'Whey Protein',           preco: 90,  desc: 'O halter pede <b>2 repetições a menos</b> e dá mais tempo.' },
    { id: 'ataImpressa',  icone: '📜', nome: 'Ata Impressa',           preco: 90,  desc: 'Na leitura da ata você tem <b>4 segundos a mais</b> por nome.' },
  ];

  // ---------- tela da loja ----------
  const tela = document.createElement('div');
  tela.className = 'tela capa'; tela.id = 'loja';
  tela.innerHTML = `<div class="caixa lojaCaixa">
    <div class="lojaTopo"><h1>🛒 Loja</h1><div class="lojaSaldo">🪙 <b id="lojaMoedas">0</b> ofertas</div></div>
    <p class="lojaSub">Melhorias para a sua cabine. O que você compra vale pra todas as noites.</p>
    <div class="lojaGrade" id="lojaGrade"></div>
    <div class="lojaRodape">
      <button id="lojaProxima" class="lojaProxima">▶ Próxima noite</button>
      <button id="lojaVoltar" class="btnSecundario">← Voltar</button>
    </div>
  </div>`;
  document.body.appendChild(tela);
  let voltarPara = 'inicio';

  function desenhaLoja() {
    document.getElementById('lojaMoedas').textContent = moedas;
    document.getElementById('lojaGrade').innerHTML = ITENS.map(it => {
      const tem = temItem(it.id), pode = moedas >= it.preco;
      return `<div class="lojaItem${tem ? ' comprado' : ''}">
        <div class="lojaIcone">${it.icone}</div>
        <div class="lojaInfo"><b>${it.nome}</b><span>${it.desc}</span></div>
        <button data-comprar="${it.id}" ${tem || !pode ? 'disabled' : ''}>${tem ? '✔ Comprado' : `🪙 ${it.preco}`}</button>
      </div>`;
    }).join('');
  }
  // entre uma noite e outra a loja é obrigatória: dela é que se vai pra próxima noite
  window.abreLoja = (de = 'inicio') => {
    voltarPara = de;
    const entreNoites = de === 'fim';
    document.getElementById('lojaProxima').style.display = entreNoites ? '' : 'none';
    document.getElementById('lojaProxima').textContent = '▶ ' + document.getElementById('btnDeNovo').textContent.replace(' (Enter)', '');
    document.getElementById('lojaVoltar').textContent = entreNoites ? '🏠 Menu inicial' : '← Voltar';
    document.getElementById(de).classList.remove('aberta');
    desenhaLoja();
    tela.classList.add('aberta');
    bip(660, 0.05, 0.08, 'sine');
  };
  tela.addEventListener('click', e => {
    const b = e.target.closest('[data-comprar]');
    if (b) {
      const it = ITENS.find(i => i.id === b.dataset.comprar);
      if (!it || temItem(it.id) || moedas < it.preco) return;
      moedas -= it.preco; compras[it.id] = 1; salvaLoja(); atualizaSaldoMenu();
      okSom(); [880, 1175].forEach((f, k) => setTimeout(() => bip(f, 0.07, 0.1, 'triangle'), k * 90));
      desenhaLoja();
      const card = tela.querySelector(`[data-comprar="${it.id}"]`).closest('.lojaItem');
      card.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], 260);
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
  saldoMenu.innerHTML = '🪙 <b id="menuMoedas">0</b> ofertas';
  document.querySelector('#inicio .progresso').insertBefore(saldoMenu, document.getElementById('btnZerar'));
  function atualizaSaldoMenu() { document.getElementById('menuMoedas').textContent = moedas; }
  atualizaSaldoMenu();

  // ---------- fim da noite: ganha ofertas, o número sobe e aparece o botão da loja ----------
  const acaba = fim;
  fim = venceu => {
    acaba(venceu);
    document.getElementById('btnDeNovo').style.display = '';
    document.getElementById('btnFimMenu').style.display = '';
    document.getElementById('pausaOracao').classList.remove('visivel');   // não fica por cima do resultado
    if (modoTutorial) return;
    const pts = Math.round(window.ultimosPontos || 0);
    const ganho = Math.floor(pts / 20) + (venceu ? 50 : 0);
    const antes = moedas;
    moedas += ganho; salvaLoja(); atualizaSaldoMenu();
    const bloco = document.createElement('div');
    bloco.className = 'fimMoedas';
    bloco.innerHTML = `
      <div class="fmGanho">+${ganho} 🪙 <small>${Math.floor(pts / 20)} pelos pontos${venceu ? ' + 50 por terminar o culto' : ''}</small></div>
      <div class="fmTotal">Você tem <b id="fmConta">${antes}</b> ofertas</div>
      <button id="fmLoja" class="fmLoja">🛒 Ir pra loja</button>`;
    document.getElementById('fimRelatorio').insertAdjacentElement('afterbegin', bloco);
    // não dá pra pular a loja: o único caminho é ir pra ela
    document.getElementById('btnDeNovo').style.display = 'none';
    document.getElementById('btnFimMenu').style.display = 'none';
    const conta = bloco.querySelector('#fmConta'), btn = bloco.querySelector('#fmLoja');
    btn.addEventListener('click', () => abreLoja('fim'));
    // o número vai subindo até o total
    const dur = Math.min(2200, 600 + ganho * 8), t0 = performance.now() + 450;
    let ultimo = antes;
    const passo = agora => {
      const k = Math.max(0, Math.min(1, (agora - t0) / dur));
      const v = Math.round(antes + ganho * (1 - Math.pow(1 - k, 3)));
      if (v !== ultimo) { conta.textContent = v; ultimo = v; if (v % 3 === 0) bip(900 + (v - antes) / Math.max(1, ganho) * 600, 0.025, 0.05, 'square'); }
      if (k < 1) requestAnimationFrame(passo);
      else { conta.textContent = moedas; bloco.classList.add('pronto'); bip(1320, 0.12, 0.1, 'triangle'); }
    };
    requestAnimationFrame(passo);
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
    if (temItem('pilhas')) mics.forEach(m => m.gasto /= 2);
  };
})();
