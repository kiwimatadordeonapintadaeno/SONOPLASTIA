// ================= Modo Normal: 20 noites num mapa (bolinhas ligadas, arrasta pra subir) =================
// Cada noite é mais difícil que a outra e a 7 é o caos. As melhorias ficam salvas e,
// se perder, é só tentar a mesma noite de novo (o progresso do Modo Infinito fica separado).
(() => {
  const $n = id => document.getElementById(id);
  // [título, o que tem de novo, personagens apresentados]
  const NOITES = [
    ['Primeira noite', 'Um irmão de cada vez pedindo músicas, avisos e microfone.', ['josi', 'ant', 'eli']],
    ['Microfonia', 'O som começa a apitar. Abaixe o volume rapidinho!', []],
    ['Vídeos e adoração', 'Mais coisas no culto: vídeos do Ancião Filipe e a Adoração Infantil da Irmã Simone.', ['fil', 'sim']],
    ['O pendrive', 'O Pastor Neuber chega com um pendrive pra passar no telão.', ['neu']],
    ['Tem alguém na janela', 'O Luiz Augusto aparece na janela. Feche antes que ele entre!', ['luiz']],
    ['Cabos', 'Um cabo se solta debaixo da mesa. Ligue as cores certas.', []],
    ['Interferência', 'Chiado nos microfones. E o Ancião Valdir também pede vídeos.', ['val']],
    ['O halter', 'O Alessandro sobe atrás da mesa e quer que você conte as repetições.', ['maromba']],
    ['Seu Manoel', 'Ele vem reclamar da vida e você tem que ouvir.', ['manoel']],
    ['Projetor', 'O projetor perde o sinal. Reinicie o HDMI.', []],
    ['Música sozinha', 'O computador dispara música sem ninguém pedir.', []],
    ['A ata', 'A Bia pede a leitura da ata no computador.', ['bia']],
    ['Anúncios', 'A Irmã Josi dá os anúncios e o culto para.', ['josi']],
    ['Fila impaciente', 'Quem espera na fila perde a paciência. E chegam visitas inesperadas.', []],
    ['Anthony', 'Uma criança corre até a mesa e bagunça tudo.', ['kid']],
    ['Tela azul', 'O computador trava. Segure o botão pra religar.', []],
    ['Blecaute', 'A luz cai e só dá pra ver o meio da tela.', []],
    ['De olho', 'O Ancião Filipe vem fiscalizar a mesa. Nada de bagunça!', ['fil']],
    ['Pedido duplo', 'A Irmã Lúcia pede duas coisas de uma vez: hino E microfone.', []],
    ['CAOS TOTAL', 'Um encontro de outra época...', ['ellen']],
  ];
  window.NOITES_INFO = NOITES;
  const zerou = () => { try { return localStorage.getItem('sono_n_zerou') === '1'; } catch (e) { return false; } };
  const segNoite = n => 40 + (n - 1) * 5;

  // fotos dos personagens (o Seu Manoel é feito de camadas)
  const FOTO = () => ({
    josi: FOTOS_HOMEM.sara, ant: FOTOS_HOMEM.ant, eli: FOTOS_HOMEM.eli, fil: FOTOS_HOMEM.fil, val: FOTOS_HOMEM.val,
    ellen: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2MCAxMDAiPjxnIGZpbGw9IiMwMDAiPjxlbGxpcHNlIGN4PSIzMCIgY3k9IjEwLjUiIHJ4PSI1LjYiIHJ5PSI3Ii8+PGVsbGlwc2UgY3g9IjMwIiBjeT0iOC42IiByeD0iNi4zIiByeT0iNi42Ii8+PHJlY3QgeD0iMjcuNCIgeT0iMTUiIHdpZHRoPSI1LjIiIGhlaWdodD0iNiIvPjxwYXRoIGQ9Ik0zMCAxOS41IEMzNSAxOS41IDQwIDIxIDQyLjUgMjMuNSBDNDUuNSAyNyA0Ni41IDM0IDQ2IDQyIEM0NS42IDQ4IDQ1LjUgNTIgNDUgNTUgTDQyIDU1LjUgQzQxLjggNTAgNDEuNSA0NCA0MC41IDM5IEwzNyA0NCBDMzYgNDUgMzUgNDUuNSAzNCA0NS41IEwyNiA0NS41IEMyNCA0NS41IDIyLjUgNDQgMjEuNSA0MiBDMTkuNSA0NCAxNy41IDQ0LjUgMTYgNDMuNSBDMTQuNSA0MCAxNC41IDMzIDE2IDI3LjUgQzE3IDI0IDIwIDIxIDI0IDIwIEMyNiAxOS42IDI4IDE5LjUgMzAgMTkuNSBaIi8+PHBhdGggZD0iTTE2IDQyIEMxOSA0NiAyNCA0NSAyNyA0MiBMMjggNDQuNSBDMjQgNDggMTggNDggMTUgNDUgWiIvPjxlbGxpcHNlIGN4PSI0My42IiBjeT0iNTciIHJ4PSIyIiByeT0iMi42Ii8+PHBhdGggZD0iTTI0LjUgNDQgTDM1LjUgNDQgQzM4IDQ3IDQyIDU0IDQ1IDYyIEM0OSA3MiA1MiA4MyA1NC41IDk3IEM0NiA5OS41IDE0IDk5LjUgNS41IDk3IEM4IDgzIDExIDcyIDE1IDYyIEMxOCA1NCAyMiA0NyAyNC41IDQ0IFoiLz48L2c+PC9zdmc+',   // só a silhueta, por enquanto
    sim: FOTOS_HOMEM.sim, neu: FOTOS_HOMEM.neu, luiz: FOTOS_HOMEM.pose1, bia: FOTOS_HOMEM.bia, kid: FOTOS_HOMEM.kidf,
    maromba: typeof FOTO_MAROMBA !== 'undefined' ? FOTO_MAROMBA : '',
    manoel: typeof FOTO_RECL !== 'undefined' ? [FOTO_RECL.corpo, FOTO_RECL.bracoE, FOTO_RECL.bracoD, FOTO_RECL.maxilar] : [],
  });
  const boneco = id => {
    const f = FOTO()[id]; if (!f || !f.length) return '';
    return Array.isArray(f) ? `<span class="mpBon larga">${f.map(u => `<img src="${u}" alt="">`).join('')}</span>` : `<span class="mpBon"><img src="${f}" alt=""></span>`;
  };

  const tela = document.createElement('div');
  tela.className = 'tela capa'; tela.id = 'noites';
  tela.innerHTML = `<div class="mpTopo">
      <div class="mpTit"><b>🌙 MODO NORMAL</b><small>20 noites · perdeu? tenta de novo, as melhorias ficam</small></div>
      <span class="noitesSaldo"><i class="moedaIc"></i> <b id="noitesMoedas">0</b></span>
      <button id="noitesLoja" class="btnSecundario">🛒 Loja</button>
      <button id="noitesVoltar" class="btnSecundario">← Menu</button>
    </div>
    <div class="mpScroll" id="mpScroll"><div class="mapa" id="mapaNoites"></div></div>
    <div class="mpDica">arraste pra cima ↑</div>`;
  document.body.appendChild(tela);
  const scroll = tela.querySelector('#mpScroll'), mapa = tela.querySelector("#mapaNoites");

  const SP = 150, PAD_TOPO = 120, PAD_BAIXO = 110, XS = [0.5, 0.72, 0.5, 0.28];
  let posicoes = [];
  function desenha() {
    if (modoJogo !== 'normal') carregaModo('normal');
    const max = Math.min(NOITES_NORMAL, noiteMax), z = zerou();
    $n('noitesMoedas').textContent = moedas;
    const W = mapa.clientWidth || 500, H = PAD_TOPO + PAD_BAIXO + (NOITES.length - 1) * SP;
    mapa.style.height = H + 'px';
    posicoes = NOITES.map((_, i) => ({ x: XS[i % 4] * W, y: PAD_TOPO + (NOITES.length - 1 - i) * SP }));
    // linhas curvas entre as bolinhas
    let caminho = '';
    for (let i = 0; i < NOITES.length - 1; i++) {
      const a = posicoes[i], b = posicoes[i + 1], feito = i + 1 < max;
      caminho += `<path d="M${a.x},${a.y} C${a.x},${a.y - SP * 0.55} ${b.x},${b.y + SP * 0.55} ${b.x},${b.y}" class="${feito ? 'feito' : 'falta'}"/>`;
    }
    const lw = Math.min(250, W * 0.4);
    mapa.innerHTML = `<svg class="mpLinhas" width="${W}" height="${H}">${caminho}</svg>` + NOITES.map(([titulo, desc, quem], i) => {
      const n = i + 1, aberta = n <= max, feita = n < max || (n === NOITES_NORMAL && z), atual = n === max && !feita;
      const { x, y } = posicoes[i], ladoTxt = XS[i % 4] > 0.5 ? 'esq' : 'dir';
      const txtX = ladoTxt === 'dir' ? x + 48 : x - 48 - lw;
      const bonX = ladoTxt === 'dir' ? x - 40 : x + 40;
      return `<button class="noiteItem mpBola${aberta ? '' : ' trancada'}${feita ? ' feita' : ''}${atual ? ' atual' : ''}${n === NOITES_NORMAL ? ' caos' : ''}" data-n="${n}" ${aberta ? '' : 'disabled'} style="left:${x}px;top:${y}px">
          <span class="niNum">${n}</span>${!aberta ? '<i class="mpCad">🔒</i>' : feita ? '<i class="mpOk">✓</i>' : ''}
        </button>
        <div class="mpTxt ${ladoTxt}${aberta ? '' : ' tranc'}${atual ? ' atual' : ''}" style="left:${txtX}px;top:${y}px;width:${lw}px">
          <b>Noite ${n} · ${aberta ? titulo : '???'}</b>
          <span>${aberta ? (n === 1 || n === NOITES_NORMAL ? '' : '🆕 ') + desc : `Vença a noite ${n - 1} pra liberar`}</span>
          <small>⏱ ${segNoite(n)}s + final</small>
        </div>
        ${quem.length ? `<div class="mpBons ${ladoTxt === 'dir' ? 'esq' : 'dir'}${aberta && !quem.includes('ellen') ? '' : ' sombra'}" style="left:${bonX}px;top:${y}px">${quem.map(boneco).join('')}</div>` : ''}`;
    }).join('');
  }
  function centraAtual() {
    const max = Math.min(NOITES_NORMAL, noiteMax), p = posicoes[max - 1];
    if (p) scroll.scrollTop = p.y - scroll.clientHeight / 2;
  }
  addEventListener('resize', () => { if (tela.classList.contains('aberta')) desenha(); });
  // arrastar com o mouse (no dedo a rolagem já é nativa)
  let arr = null, arrastou = false;
  scroll.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; arr = { y: e.clientY, top: scroll.scrollTop }; arrastou = false; });
  addEventListener('pointermove', e => {
    if (!arr) return;
    const d = e.clientY - arr.y;
    if (Math.abs(d) > 6) arrastou = true;
    if (arrastou) { scroll.scrollTop = arr.top - d; scroll.classList.add('arrastando'); }
  });
  addEventListener('pointerup', () => { arr = null; scroll.classList.remove('arrastando'); setTimeout(() => { arrastou = false; }, 0); });
  // sempre que a tela abre (inclusive voltando da loja) redesenha
  new MutationObserver(() => { if (tela.classList.contains('aberta')) { desenha(); centraAtual(); } }).observe(tela, { attributes: true, attributeFilter: ['class'] });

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
    if (item && !item.disabled) { if (arrastou) return; jogaNoite(+item.dataset.n); return; }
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
