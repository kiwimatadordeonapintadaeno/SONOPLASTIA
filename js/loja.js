// ================= Loja de melhorias =================
// No fim de cada noite você ganha ofertas (🪙): 1 a cada 40 pontos, +40 se terminou o culto.
// Só vale o que está equipado nos slots: 2 no começo, +1 a cada 2 noites (máx. 6).
// Com elas você compra melhorias que valem pra sempre (ficam salvas no navegador).
(() => {
  const ITENS = [
    { id: 'pilhas',       icone: '🔋', nome: 'Pilhas Turbo',           preco: 300, desc: 'A bateria dos microfones dura <b>2× mais</b>.' },
    { id: 'oracao',       icone: '🙏', nome: 'Culto de Vigília',       preco: 240, desc: 'A pausa da oração dura <b>2× mais</b>.' },
    { id: 'antivirus',    icone: '🛡️', nome: 'Antivírus Arca Segura',  preco: 380, desc: 'Bloqueia quase todos os <b>anúncios</b> e a <b>tela azul</b> aparece bem menos.' },
    { id: 'carregRapido', icone: '⚡', nome: 'Carregador Rápido',      preco: 280, desc: 'As pilhas carregam <b>2× mais rápido</b>.' },
    { id: 'carregSeguro', icone: '🔌', nome: 'Carregador Inteligente', preco: 850, desc: 'Desliga sozinho em 100%: a pilha <b>nunca explode</b>.' },
    { id: 'cabos',        icone: '🎚️', nome: 'Cabos Novos',            preco: 300, desc: '<b>Interferência</b> nos microfones aparece bem menos.' },
    { id: 'supressor',    icone: '🎧', nome: 'Supressor de Microfonia', preco: 320, desc: 'A <b>microfonia</b> acontece bem menos.' },
    { id: 'projetor',     icone: '📽️', nome: 'Projetor Novo',          preco: 300, desc: 'O projetor <b>perde o sinal</b> bem menos.' },
    { id: 'antiManoel',   icone: '<i class="icoAntiM"></i>', nome: 'Anti-Manoel', preco: 850, desc: 'O Seu Manoel <b>não consegue nem falar</b>: o Anti-Manoel aparece e manda ele embora girando.' },
    { id: 'jo',           icone: '🧔', nome: 'Paciência de Jó',        preco: 480, desc: 'A igreja perde <b>20% menos paciência</b> com tudo.' },
    { id: 'tranca',       icone: '🪟', nome: 'Alavanca Lubrificada',   preco: 200, desc: 'A janela fecha <b>bem mais rápido</b> na cara do homem.' },
    { id: 'whey',         icone: '🥛', nome: 'Whey Protein',           preco: 180,  desc: 'O halter pede <b>2 repetições a menos</b> e dá mais tempo.' },
    { id: 'ataImpressa',  icone: '📜', nome: 'Ata Impressa',           preco: 180,  desc: 'Na leitura da ata você tem <b>4 segundos a mais</b> por nome.' },
  ];

  // ---------- tela da loja ----------
  const tela = document.createElement('div');
  tela.className = 'tela capa'; tela.id = 'loja';
  tela.innerHTML = `<div class="caixa lojaCaixa">
    <div class="lojaTopo"><h1>🛒 Loja</h1><div class="lojaSaldo">🪙 <b id="lojaMoedas">0</b> ofertas</div></div>
    <p class="lojaSub">Compre melhorias e <b>arraste</b> pros slots (ou toque nelas). Só vale o que está equipado!</p>
    <div class="lojaSlotsBox"><div class="lsTitulo">🎒 Slots equipados <b id="lojaSlotsConta"></b><small id="lojaSlotsProx"></small></div><div class="lojaSlots" id="lojaSlots"></div></div>
    <div class="lojaGrade" id="lojaGrade"></div>
    <div class="lojaRodape">
      <button id="lojaProxima" class="lojaProxima">▶ Próxima noite</button>
      <button id="lojaVoltar" class="btnSecundario">← Voltar</button>
    </div>
  </div>`;
  document.body.appendChild(tela);
  let voltarPara = 'inicio';

  const nSlots = () => totalSlots();
  function limpaEquip() {   // tira o que não foi comprado e o que passou do número de slots
    equipados = equipados.slice(0, nSlots()).map((id, i, a) => id && compras[id] && a.indexOf(id) === i ? id : '');
    while (equipados.length && !equipados[equipados.length - 1]) equipados.pop();
  }
  function equipa(id, slot) {
    if (!compras[id]) return;
    const n = nSlots();
    const arr = Array.from({ length: n }, (_, i) => equipados[i] || null);
    const onde = arr.indexOf(id);
    if (slot == null) { slot = arr.indexOf(null); if (slot < 0) { aviso('Seus slots estão cheios! Arraste por cima de um pra trocar, ou toque num slot pra esvaziar.'); bip(200, 0.08, 0.1, 'square'); return; } }
    if (onde >= 0) arr[onde] = arr[slot];   // trocou de lugar com o outro slot
    arr[slot] = id;
    equipados = arr.map(x => x || '');
    while (equipados.length && !equipados[equipados.length - 1]) equipados.pop();
    salvaLoja(); bip(990, 0.06, 0.08, 'triangle'); desenhaLoja();
    const el = document.querySelector(`#lojaSlots [data-slot="${slot}"]`);
    if (el) el.animate([{ transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 220);
  }
  function desequipa(id) {
    const i = equipados.indexOf(id); if (i < 0) return;
    equipados[i] = ''; while (equipados.length && !equipados[equipados.length - 1]) equipados.pop();
    salvaLoja(); bip(420, 0.06, 0.08, 'sine'); desenhaLoja();
  }
  window.equipaItem = equipa;
  function desenhaLoja() {
    document.getElementById('lojaMoedas').textContent = moedas;
    const n = nSlots(), usados = equipados.filter(Boolean).length;
    document.getElementById('lojaSlotsConta').textContent = `${usados}/${n}`;
    const proxN = n >= 6 ? 0 : 2 * (n - 2) + 3;   // noite em que ganha o próximo slot
    document.getElementById('lojaSlotsProx').textContent = proxN ? ` · +1 slot quando chegar na noite ${proxN}` : ' · máximo de slots!';
    document.getElementById('lojaSlots').innerHTML = Array.from({ length: n }, (_, i) => {
      const it = ITENS.find(x => x.id === equipados[i]);
      return it ? `<div class="lojaSlot cheio" data-slot="${i}" data-id="${it.id}" title="Toque pra tirar"><span>${it.icone}</span><small>${it.nome}</small></div>`
                : `<div class="lojaSlot" data-slot="${i}"><span>＋</span><small>vazio</small></div>`;
    }).join('') + (n < 6 ? `<div class="lojaSlot trancado"><span>🔒</span><small>noite ${proxN}</small></div>` : '');
    document.getElementById('lojaGrade').innerHTML = ITENS.map(it => {
      const tem = !!compras[it.id], eq = equipados.includes(it.id), pode = moedas >= it.preco;
      return `<div class="lojaItem${tem ? ' comprado' : ''}${eq ? ' equipado' : ''}" data-id="${it.id}">
        <div class="lojaIcone">${it.icone}</div>
        <div class="lojaInfo"><b>${it.nome}</b><span>${it.desc}</span></div>
        ${tem ? `<button data-equipar="${it.id}">${eq ? '✔ Equipado' : '⬆ Equipar'}</button>`
              : `<button data-comprar="${it.id}" ${!pode ? 'disabled' : ''}>🪙 ${it.preco}</button>`}
      </div>`;
    }).join('');
  }

  // ---------- arrastar item comprado até um slot ----------
  let arrasto = null, ignoraClique = false;
  tela.addEventListener('pointerdown', e => {
    const card = e.target.closest('.lojaItem.comprado, .lojaSlot.cheio');
    if (!card || e.button > 0) return;
    arrasto = { id: card.dataset.id, x: e.clientX, y: e.clientY, deSlot: card.classList.contains('lojaSlot'), fantasma: null, card };
  });
  addEventListener('pointermove', e => {
    if (!arrasto) return;
    if (!arrasto.fantasma) {
      if (Math.hypot(e.clientX - arrasto.x, e.clientY - arrasto.y) < 8) return;
      const it = ITENS.find(x => x.id === arrasto.id);
      const f = document.createElement('div'); f.className = 'lojaFantasma'; f.innerHTML = it.icone;
      document.body.appendChild(f); arrasto.fantasma = f;
      arrasto.card.classList.add('arrastando'); tela.classList.add('arrastandoItem');
    }
    e.preventDefault();
    arrasto.fantasma.style.left = e.clientX + 'px'; arrasto.fantasma.style.top = e.clientY + 'px';
    tela.querySelectorAll('.lojaSlot.alvo').forEach(s => s.classList.remove('alvo'));
    const sob = document.elementFromPoint(e.clientX, e.clientY);
    const slot = sob && sob.closest('.lojaSlot:not(.trancado)');
    if (slot) slot.classList.add('alvo');
  }, { passive: false });
  const soltou = e => {
    if (!arrasto) return;
    const a = arrasto; arrasto = null;
    if (!a.fantasma) return;   // foi só um toque: o clique cuida
    a.fantasma.remove(); a.card.classList.remove('arrastando'); tela.classList.remove('arrastandoItem');
    ignoraClique = true; setTimeout(() => ignoraClique = false, 50);
    const sob = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY);
    const slot = sob && sob.closest('.lojaSlot:not(.trancado)');
    if (slot) equipa(a.id, +slot.dataset.slot);
    else if (a.deSlot) desequipa(a.id);   // arrastou pra fora do slot: tira
    else desenhaLoja();
  };
  addEventListener('pointerup', soltou); addEventListener('pointercancel', soltou);
  // entre uma noite e outra a loja é obrigatória: dela é que se vai pra próxima noite
  window.abreLoja = (de = 'inicio') => {
    voltarPara = de;
    const entreNoites = de === 'fim';
    document.getElementById('lojaProxima').style.display = entreNoites ? '' : 'none';
    document.getElementById('lojaProxima').textContent = '▶ ' + document.getElementById('btnDeNovo').textContent.replace(' (Enter)', '');
    document.getElementById('lojaVoltar').textContent = entreNoites ? '🏠 Menu inicial' : '← Voltar';
    document.getElementById(de).classList.remove('aberta');
    noiteMax = Math.max(noiteMax, noite); limpaEquip(); salvaLoja();
    desenhaLoja();
    tela.classList.add('aberta');
    bip(660, 0.05, 0.08, 'sine');
  };
  tela.addEventListener('click', e => {
    if (ignoraClique) return;
    const sl = e.target.closest('.lojaSlot.cheio');
    if (sl) { desequipa(sl.dataset.id); return; }
    const eqb = e.target.closest('.lojaItem.comprado');
    if (eqb) { const id = eqb.dataset.id; equipados.includes(id) ? desequipa(id) : equipa(id); return; }
    const b = e.target.closest('[data-comprar]');
    if (b) {
      const it = ITENS.find(i => i.id === b.dataset.comprar);
      if (!it || compras[it.id] || moedas < it.preco) return;
      moedas -= it.preco; compras[it.id] = 1; salvaLoja(); atualizaSaldoMenu();
      if (equipados.filter(Boolean).length < nSlots()) { equipa(it.id); }   // tem slot livre: já equipa
      okSom(); [880, 1175].forEach((f, k) => setTimeout(() => bip(f, 0.07, 0.1, 'triangle'), k * 90));
      desenhaLoja();
      const card = tela.querySelector(`.lojaItem[data-id="${it.id}"]`);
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
    const normal = modoJogo === 'normal' && !modoTutorial && !window.modoCoop;
    let zerouAgora = false;
    if (normal && noite > NOITES_NORMAL) {   // venceu a noite 7: zerou o modo normal
      noite = NOITES_NORMAL; salvaNoite(); zerouAgora = true;
      try { localStorage.setItem('sono_n_zerou', '1'); } catch (e) {}
      document.getElementById('btnDeNovo').textContent = `Jogar a noite ${NOITES_NORMAL} de novo`;
    }
    const slotsAntes = totalSlots(); noiteMax = Math.max(noiteMax, noite); salvaLoja();
    if (!modoTutorial && totalSlots() > slotsAntes) setTimeout(() => aviso('🎒 Você ganhou mais um SLOT de melhoria!'), 900);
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
          Melhorias, slots e ofertas voltaram pro zero.</div>
        <div class="fmSeq">👑 Melhor sequência: <b>${recordeSequencia}</b></div>`;
      document.getElementById('fimRelatorio').insertAdjacentElement('afterbegin', bloco);
      return;
    }
    if (!normal) { sequencia++; recordeSequencia = Math.max(recordeSequencia, sequencia); salvaSequencia(); }
    const pts = Math.round(window.ultimosPontos || 0);
    const ganho = Math.floor(pts / 40) + (venceu ? 40 : 0);
    const antes = moedas;
    moedas += ganho; salvaLoja(); atualizaSaldoMenu();
    const bloco = document.createElement('div');
    bloco.className = 'fimMoedas';
    bloco.innerHTML = `
      <div class="fmGanho">+${ganho} 🪙 <small>${Math.floor(pts / 40)} pelos pontos${venceu ? ' + 40 por terminar o culto' : ''}</small></div>
      <div class="fmTotal">Você tem <b id="fmConta">${antes}</b> ofertas</div>
      ${zerouAgora ? '<div class="fmZerou">🏆 VOCÊ ZEROU O MODO NORMAL! 🏆<small>Sobreviveu às 7 noites. Agora encara o ♾️ Modo Infinito?</small></div>' : ''}
      ${normal ? (venceu ? '' : `<div class="fmSeq">💪 Suas melhorias continuam. Tente a noite ${noite} de novo!</div>`) : `<div class="fmSeq">🔥 Sequência: <b>${sequencia}</b> ${sequencia === 1 ? 'vitória' : 'vitórias seguidas'}${sequencia >= recordeSequencia ? ' · <span class="novoRec">NOVO RECORDE!</span>' : ` · 👑 recorde ${recordeSequencia}`}</div>`}
      <button id="fmLoja" class="fmLoja">🛒 Ir pra loja</button>`;
    document.getElementById('fimRelatorio').insertAdjacentElement('afterbegin', bloco);
    // não dá pra pular a loja: o único caminho é ir pra ela (no modo normal, perdendo dá pra tentar de novo direto)
    if (venceu || !normal) {
      document.getElementById('btnDeNovo').style.display = 'none';
      document.getElementById('btnFimMenu').style.display = 'none';
    }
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
