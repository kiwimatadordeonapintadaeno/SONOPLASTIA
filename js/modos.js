// ================= Modo Normal: 7 noites, uma lista com cadeados =================
// Cada noite é mais difícil que a outra e a 7 é o caos. As melhorias ficam salvas e,
// se perder, é só tentar a mesma noite de novo (o progresso do Modo Infinito fica separado).
(() => {
  const $n = id => document.getElementById(id);
  const NOITES = [
    ['Primeira noite', 'Um irmão de cada vez. Bem tranquilo.'],
    ['Coisas estranhas', 'O homem da janela e os cabos.'],
    ['Esquentando', 'Interferência, halter e o Seu Manoel.'],
    ['Culto cheio', 'Projetor, música sozinha e a ata.'],
    ['Visitas', 'Anúncios no computador e gente inesperada.'],
    ['Quase lá', 'Tela azul e dois problemas de uma vez.'],
    ['CAOS TOTAL', 'Tudo dá errado ao mesmo tempo. Boa sorte.'],
  ];
  window.NOITES_INFO = NOITES;
  const zerou = () => { try { return localStorage.getItem('sono_n_zerou') === '1'; } catch (e) { return false; } };

  const tela = document.createElement('div');
  tela.className = 'tela capa'; tela.id = 'noites';
  tela.innerHTML = `<div class="caixa noitesCaixa">
    <h1>🌙 Modo Normal</h1>
    <p class="noitesSub">7 noites, cada uma mais difícil. Perdeu? Tente a mesma noite de novo: <b>suas melhorias ficam salvas</b>.</p>
    <div class="noitesLista" id="noitesLista"></div>
    <div class="noitesRodape">
      <span class="noitesSaldo"><i class="moedaIc"></i> <b id="noitesMoedas">0</b> ofertas</span>
      <button id="noitesLoja" class="btnSecundario">🛒 Loja</button>
      <button id="noitesVoltar" class="btnSecundario">← Menu</button>
    </div>
  </div>`;
  document.body.appendChild(tela);

  function desenha() {
    if (modoJogo !== 'normal') carregaModo('normal');
    const max = Math.min(NOITES_NORMAL, noiteMax), z = zerou();
    $n('noitesMoedas').textContent = moedas;
    $n('noitesLista').innerHTML = NOITES.map(([titulo, desc], i) => {
      const n = i + 1, aberta = n <= max, feita = n < max || (n === NOITES_NORMAL && z), atual = n === max && !feita;
      return `<button class="noiteItem${aberta ? '' : ' trancada'}${feita ? ' feita' : ''}${atual ? ' atual' : ''}${n === NOITES_NORMAL ? ' caos' : ''}" data-n="${n}" ${aberta ? '' : 'disabled'}>
        <span class="niNum">${n}</span>
        <span class="niTxt"><b>Noite ${n} · ${aberta ? titulo : '???'}</b><small>${aberta ? desc : `Vença a noite ${n - 1} pra liberar`}</small></span>
        <span class="niIco">${!aberta ? '🔒' : feita ? '✅' : '▶'}</span>
      </button>`;
    }).join('');
  }
  // sempre que a tela abre (inclusive voltando da loja) redesenha
  new MutationObserver(() => { if (tela.classList.contains('aberta')) desenha(); }).observe(tela, { attributes: true, attributeFilter: ['class'] });

  window.abreNoites = () => {
    carregaModo('normal');
    estado = 'inicio';
    ['inicio', 'fim', 'loja'].forEach(id => { const e = $n(id); if (e) e.classList.remove('aberta'); });
    tela.classList.add('aberta');
    if (typeof atualizaSetas === 'function') atualizaSetas();
  };
  function jogaNoite(n) {
    carregaModo('normal');
    noite = n; salvaNoite();
    try { localStorage.setItem('sono_jogou', '1'); } catch (e) {}
    if (typeof entraTelaCheia === 'function') entraTelaCheia();
    tela.classList.remove('aberta');
    iniciaContagemRegressiva(false);
  }
  tela.addEventListener('click', e => {
    const item = e.target.closest('.noiteItem');
    if (item && !item.disabled) { jogaNoite(+item.dataset.n); return; }
    if (e.target.id === 'noitesLoja') { abreLoja('noites'); return; }
    if (e.target.id === 'noitesVoltar') {
      tela.classList.remove('aberta');
      atualizaMenu();
      $n('inicio').classList.add('aberta');
    }
  });

  // botão do Modo Normal no menu
  $n('btnNormal').addEventListener('click', () => { bip(660, 0.05, 0.08, 'sine'); abreNoites(); });
  // o botão do Modo Infinito joga com o progresso do infinito (antes do clique normal do jogo)
  $n('inicio').addEventListener('click', e => { if (e.target.closest('#btnComecar')) carregaModo('infinito'); }, true);
  // o menu inicial mostra (e a loja dele mexe com) o Modo Infinito
  const menuOrig = window.atualizaMenu;
  window.atualizaMenu = () => { carregaModo('infinito'); menuOrig(); const mm = $n('menuMoedas'); if (mm) mm.textContent = moedas; };
  // no Modo Normal, "Menu" no fim da noite volta pra lista de noites
  $n('fim').addEventListener('click', e => {
    if (e.target.id !== 'btnFimMenu' || modoJogo !== 'normal' || window.modoCoop) return;
    e.stopImmediatePropagation();
    abreNoites();
  }, true);
  // "Jogar a primeira noite" no fim do tutorial começa o Modo Normal na noite 1
  $n('tutJogar').addEventListener('click', () => { carregaModo('normal'); noite = 1; salvaNoite(); }, true);
  // e o "Sair" do pause também
  const elP = $n('pauseMenu');
  if (elP) elP.addEventListener('click', e => {
    const b = e.target.closest('[data-sair]');
    if (!b || modoJogo !== 'normal' || modoTutorial) return;
    setTimeout(() => { if (estado === 'inicio') abreNoites(); }, 0);
  });
})();
