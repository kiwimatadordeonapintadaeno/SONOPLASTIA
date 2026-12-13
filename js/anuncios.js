// ================= Anúncios chatos no computador =================
// Enquanto você mexe no computador, pulam anúncios de marcas inventadas.
// Dá pra fechar no X ou arrastar pra fora do caminho. Alguns são malandros.
(() => {
  const ANUNCIOS = [
    { marca: 'VírusZero Antivírus', cor: ['#dc2626', '#7f1d1d'], icone: '🛡️', titulo: 'SEU PC ESTÁ INFECTADO!', texto: '47 vírus encontrados. Clique para limpar AGORA!', botao: 'LIMPAR JÁ' },
    { marca: 'Moda Shalom', cor: ['#db2777', '#831843'], icone: '👗', titulo: 'Saias longas 70% OFF', texto: 'Só hoje! Frete grátis pra toda a congregação.', botao: 'VER COLEÇÃO' },
    { marca: 'Pizzaria Maná', cor: ['#ea580c', '#7c2d12'], icone: '🍕', titulo: 'Caiu do céu: pizza grande R$19', texto: 'Peça depois do culto. Entrega em 30 min.', botao: 'PEDIR' },
    { marca: 'Consórcio Arca', cor: ['#0369a1', '#0c4a6e'], icone: '🚤', titulo: 'Seu barco em 40 parcelas', texto: 'Vai chover! Garanta o seu antes do dilúvio.', botao: 'SIMULAR' },
    { marca: 'Teclado em 7 Dias', cor: ['#7c3aed', '#3b0764'], icone: '🎹', titulo: 'Aprenda a tocar no louvor', texto: 'Curso do Prof. Jubal. Método aprovado por 3 irmãs.', botao: 'QUERO' },
    { marca: 'Seguro Jonas', cor: ['#0d9488', '#134e4a'], icone: '🐋', titulo: 'Cobre até engolida de baleia', texto: 'Seguro de vida com 3 dias de carência.', botao: 'COTAR' },
    { marca: 'Glorinha Cosméticos', cor: ['#e11d48', '#4c0519'], icone: '💄', titulo: 'Batom que não sai no abraço da paz', texto: 'Leve 3, pague 2. Cupom: ALELUIA', botao: 'COMPRAR' },
    { marca: 'MegaSorte Online', cor: ['#facc15', '#a16207'], icone: '🎰', titulo: 'PARABÉNS!!! VOCÊ GANHOU!', texto: 'Você é o visitante 1.000.000! Resgate seu prêmio.', botao: 'RESGATAR', escuro: true },
    { marca: 'TurboPC Limpeza', cor: ['#2563eb', '#1e3a8a'], icone: '🚀', titulo: 'Seu computador está LENTO', texto: 'Acelere 300% com 1 clique. Sério.', botao: 'ACELERAR' },
    { marca: 'Gás do Seu Zé', cor: ['#16a34a', '#14532d'], icone: '🔥', titulo: 'Botijão chegou na rua!', texto: 'Toca a musiquinha e a gente aparece.', botao: 'CHAMAR' },
    { marca: 'Bíblia Premium+', cor: ['#92400e', '#451a03'], icone: '📖', titulo: 'Versão sem anúncios', texto: 'Por apenas R$ 9,90/mês. (Ironia, né?)', botao: 'ASSINAR' },
    { marca: 'Pastel da Feira', cor: ['#f59e0b', '#78350f'], icone: '🥟', titulo: 'Pastel de vento GRÁTIS', texto: 'Na compra de um caldo de cana.', botao: 'QUERO 2', escuro: true },
  ];
  const janelaPC = elPC.querySelector('.janela');
  janelaPC.style.position = 'relative';
  const camada = document.createElement('div'); camada.id = 'camadaAnuncios';
  janelaPC.appendChild(camada);

  let proxAnuncio = 9, abertos = [];
  (window._agenda = window._agenda || {}).anuncios = s => { proxAnuncio = s; };
  const sorteiaAd = () => ANUNCIOS[Math.floor(Math.random() * ANUNCIOS.length)];

  function abreAnuncio(perto) {
    if (abertos.length >= 4) return;
    const ad = sorteiaAd();
    const el = document.createElement('div');
    el.className = 'anuncio' + (ad.escuro ? ' escuro' : '');
    el.style.background = `linear-gradient(150deg, ${ad.cor[0]}, ${ad.cor[1]})`;
    // um em cada 4 tem o X fujão: na primeira tentativa ele pula pro outro lado
    const fujao = Math.random() < 0.25;
    el.innerHTML = `
      <div class="adTopo"><span>Anúncio · ${ad.marca}</span><button class="adX${fujao ? ' fujao' : ''}" title="Fechar">✕</button></div>
      <div class="adCorpo"><div class="adIcone">${ad.icone}</div><b>${ad.titulo}</b><p>${ad.texto}</p><button class="adBotao">${ad.botao}</button></div>`;
    camada.appendChild(el);
    const W = janelaPC.clientWidth, H = janelaPC.clientHeight;
    const w = el.offsetWidth, h = el.offsetHeight;
    // canto da tela, meio, ou perto de outro anúncio
    const cantos = [[W - w - 10, H - h - 10], [10, H - h - 10], [W - w - 10, 46], [(W - w) / 2, (H - h) / 2]];
    let [x, y] = perto || cantos[Math.floor(Math.random() * cantos.length)];
    x += (Math.random() - 0.5) * 60; y += (Math.random() - 0.5) * 40;
    const poe = (nx, ny) => {
      x = Math.max(-w * 0.6, Math.min(W - w * 0.4, nx)); y = Math.max(30, Math.min(H - 40, ny));
      el.style.left = x + 'px'; el.style.top = y + 'px';
    };
    poe(x, y);
    abertos.push(el);
    bip(880, 0.05, 0.08, 'square'); setTimeout(() => bip(1180, 0.05, 0.08, 'square'), 70);

    const fecha = () => {
      el.classList.add('saindo'); abertos = abertos.filter(a => a !== el);
      setTimeout(() => el.remove(), 160);
      bip(500, 0.04, 0.06, 'sine');
    };
    const btnX = el.querySelector('.adX');
    btnX.addEventListener('pointerdown', e => e.stopPropagation());
    btnX.addEventListener('click', e => {
      e.stopPropagation();
      if (btnX.classList.contains('fujao')) {            // o X fugiu pro outro canto
        btnX.classList.remove('fujao'); el.classList.add('xEsquerda'); bip(1400, 0.04, 0.06, 'square'); return;
      }
      fecha();
    });
    // clicar no anúncio abre outro anúncio (claro)
    el.querySelector('.adBotao').addEventListener('click', e => {
      e.stopPropagation(); erroSom();
      abreAnuncio([x + 40, y + 30]);
      aviso('Clicou no anúncio... abriu outro! 🙄');
    });
    el.addEventListener('click', e => e.stopPropagation());
    // arrastar pela barrinha de cima
    const topo = el.querySelector('.adTopo');
    let arr = null;
    topo.addEventListener('pointerdown', e => { arr = { dx: e.clientX - x, dy: e.clientY - y }; topo.setPointerCapture(e.pointerId); el.style.zIndex = 5 + abertos.length; });
    topo.addEventListener('pointermove', e => { if (arr) poe(e.clientX - arr.dx, e.clientY - arr.dy); });
    const solta = () => {
      arr = null;
      // arrastou quase todo pra fora da tela: some
      if (x < -w * 0.5 || x > W - w * 0.45) fecha();
    };
    topo.addEventListener('pointerup', solta); topo.addEventListener('pointercancel', solta);
  }
  window.abreAnuncio = abreAnuncio;
  window.fechaTodosAnuncios = () => { abertos.forEach(a => a.remove()); abertos = []; };

  // abriu o computador: às vezes já tem um anúncio esperando
  const abre = abreTela;
  abreTela = nome => {
    abre(nome);
    if (nome === 'pc' && telaAberta === 'pc' && !modoTutorial && !modoAta && minuto > 6 && liberado('anuncios') && Math.random() >= 0.18 * nivel('antivirus') && Math.random() < 0.3) setTimeout(() => telaAberta === 'pc' && abreAnuncio(), 700);
  };
  atualizacoes.push(dt => {
    if (telaAberta !== 'pc' || modoTutorial || modoAta || window.telaAzulAtiva || !liberado('anuncios')) return;
    proxAnuncio -= dt;
    if (proxAnuncio <= 0) {
      if (Math.random() >= 0.18 * nivel('antivirus')) abreAnuncio();   // loja: cada nível do antivírus bloqueia 18%
      // mais pro fim do culto eles aparecem mais
      proxAnuncio = (7 + Math.random() * 9) * (minuto > 100 ? 0.65 : 1);
    }
  });
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => { zera(); fechaTodosAnuncios(); proxAnuncio = 9; };
})();
