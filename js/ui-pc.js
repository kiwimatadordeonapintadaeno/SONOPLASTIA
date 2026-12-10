// ================= Tela do computador (Abas: Músicas, Vídeos, Aberturas) =================
const elPC = document.getElementById('pc');
let abaPC = 'musicas'; // 'musicas' | 'videos' | 'aberturas'
let termoBusca = '';

function normalizaTxt(str) {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function distanciaEdicao(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const v0 = Array.from({ length: b.length + 1 }, (_, i) => i);
  const v1 = new Array(b.length + 1);
  for (let i = 0; i < a.length; i++) {
    v1[0] = i + 1;
    for (let j = 0; j < b.length; j++) {
      const custo = a[i] === b[j] ? 0 : 1;
      v1[j + 1] = Math.min(v1[j] + 1, v0[j + 1] + 1, v0[j] + custo);
    }
    for (let j = 0; j <= b.length; j++) v0[j] = v1[j];
  }
  return v0[b.length];
}

function buscaHinos(query) {
  const q = normalizaTxt(query);
  if (!q) return HINOS.map(h => ({ hino: h, score: 100, motivo: '' }));

  const palavrasQ = q.split(' ').filter(Boolean);
  const resultados = [];

  for (const h of HINOS) {
    const tituloNorm = normalizaTxt(h.titulo);
    const numNorm = normalizaTxt(h.numero);
    const tagsNorm = normalizaTxt(h.tags);
    const completo = `${numNorm} ${tituloNorm} ${tagsNorm}`;
    const palavrasAlvo = completo.split(' ').filter(Boolean);

    let score = 0;
    let motivo = '';

    if (tituloNorm === q || numNorm === q) {
      score = 120;
    } else if (tituloNorm.startsWith(q)) {
      score = 105;
      motivo = 'início';
    } else if (tituloNorm.includes(q) || numNorm.includes(q)) {
      score = 95;
      motivo = 'trecho';
    } else if (tagsNorm.includes(q)) {
      score = 82;
      motivo = 'letra/tema';
    } else {
      let acertos = 0;
      let teveErroLeve = false;
      for (const pq of palavrasQ) {
        if (completo.includes(pq)) {
          acertos += 1;
          continue;
        }
        if (pq.length >= 3) {
          const tol = pq.length <= 4 ? 1 : 2;
          const achouAprox = palavrasAlvo.some(pa => Math.abs(pa.length - pq.length) <= tol && distanciaEdicao(pq, pa) <= tol);
          if (achouAprox) {
            acertos += 0.85;
            teveErroLeve = true;
          }
        }
      }
      if (acertos > 0 && acertos >= palavrasQ.length * 0.6) {
        score = Math.round(55 + (acertos / palavrasQ.length) * 30);
        motivo = teveErroLeve ? 'aproximado' : 'trecho';
      }
    }

    if (score > 0) resultados.push({ hino: h, score, motivo });
  }

  return resultados.sort((a, b) => b.score - a.score);
}

elPC.innerHTML = `
  <div class="janela">
    <div class="barra"><b>🖥️ ProjetaCulto · Central de Mídia</b><button class="fechar" data-fechar>✕</button></div>
    <div class="pcLayout">
      <aside class="pcSidebar">
        <button class="pcNavBtn ativa" data-aba="musicas">🎵 Músicas</button>
        <button class="pcNavBtn" data-aba="videos">🎬 Vídeos</button>
        <button class="pcNavBtn" data-aba="aberturas">📽️ Aberturas</button>
        <div id="boxProjetorFalhaSide"></div>
        <div class="pcSideStatus">
          <b>No telão agora</b>
          <span id="sideTelaoTxt">Tela preta</span>
          <b>Áudio no ar</b>
          <span id="sideSomTxt">Silêncio</span>
        </div>
      </aside>
      <main class="pcMain" id="pcConteudoAba"></main>
    </div>
  </div>`;

elPC.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) { if (e.target === elPC) fechaTelas(); return; }
  if ('fechar' in b.dataset) fechaTelas();
  else if (b.dataset.aba) {
    abaPC = b.dataset.aba;
    bip(620, 0.04, 0.08, 'sine');
    atualizaPCUI();
    if (abaPC === 'musicas') {
      const mainEl = document.getElementById('pcConteudoAba');
      if (mainEl) mainEl.scrollTop = 0;
    }
  }
  else if (b.dataset.slide) {
    projeta(b.dataset.slide);
    bip(680, 0.05, 0.11, 'sine');
  }
  else if (b.dataset.hino) {
    if (typeof videoTocando !== 'undefined' && videoTocando) { videoTocando = null; }
    tocaPlayback(b.dataset.hino);
    projeta(b.dataset.hino);
    bip(740, 0.05, 0.11, 'sine');
    if (typeof registraAcaoHino === 'function') registraAcaoHino(b.dataset.hino);
  }
  else if (b.dataset.sug) {
    termoBusca = b.dataset.sug;
    renderListaHinos();
    const inp = document.getElementById('inputBuscaHino');
    if (inp) inp.value = termoBusca;
  }
  else if ('limparBusca' in b.dataset) {
    termoBusca = '';
    renderListaHinos();
    const inp = document.getElementById('inputBuscaHino');
    if (inp) { inp.value = ''; inp.focus(); }
  }
  else if ('parar' in b.dataset) {
    paraPlayback();
    if (slidePorId(telaoAtual).hino) projeta('preta');
    bip(390, 0.06, 0.1, 'sine');
  }
  else if ('repararProjetor' in b.dataset) {
    if (typeof resolveFalhaProjetor === 'function') resolveFalhaProjetor();
  }
});

elPC.addEventListener('input', e => {
  if (e.target && e.target.id === 'inputBuscaHino') {
    termoBusca = e.target.value;
    renderListaHinos();
  }
});

function renderListaHinos() {
  const listaEl = document.getElementById('listaHinos');
  const sugEl = document.getElementById('sugestoesBusca');
  if (!listaEl) return;

  const encontrados = buscaHinos(termoBusca);

  if (!sugEl) {
    // sem barra de pesquisa: lista todos os hinos
  } else if (termoBusca.trim().length > 0 && encontrados.length > 0) {
    sugEl.innerHTML = encontrados.slice(0, 3).map(r =>
      `<button class="sugChip" data-hino="${r.hino.id}">▶ ${r.hino.titulo}</button>`
    ).join('');
  } else if (!termoBusca.trim()) {
    sugEl.innerHTML = ['Grandioso', 'Castelo', 'Fiel', 'Fala-me'].map(s =>
      `<button class="sugChip" data-sug="${s}">${s}</button>`
    ).join('');
  } else {
    sugEl.innerHTML = '';
  }

  if (!encontrados.length) {
    listaEl.innerHTML = `<div style="padding:10px;background:#fff3cd;border:1px solid #ffe69c;border-radius:7px;font-size:13px;color:#664d03">
      Nenhum hino encontrado para "<b>${termoBusca}</b>".
    </div>`;
  } else {
    listaEl.innerHTML = encontrados.map(({ hino: h, motivo }) => `
      <button data-hino="${h.id}" class="${h.id === tocando ? 'ativo' : ''}">
        ${h.id === tocando ? '🔊' : '▶'} ${h.numero ? h.numero + ' – ' : ''}${h.titulo}
        ${motivo ? `<span class="matchTipo">(${motivo})</span>` : ''}
      </button>`).join('');
  }
  marcaPedidosPC();
}

// Destaca de leve o que as pessoas pediram (e põe um pontinho na aba onde está)
function marcaPedidosPC() {
  const pedidos = new Set(), abas = new Set();
  // (no carregamento, jogo.js ainda não rodou e "tarefas" ainda não é a lista)
  if (typeof categoriaPC === 'function' && Array.isArray(tarefas)) {
    tarefas.forEach(t => {
      if (t.feita || !t.npc || !t.npc.chegou) return;
      const cat = categoriaPC(t);
      if (!cat) return;
      pedidos.add(t.hinoAlvo || t.telao);
      abas.add(cat);
    });
  }
  elPC.querySelectorAll('.lista [data-hino], .lista [data-slide]').forEach(b => {
    b.classList.toggle('pedido', pedidos.has(b.dataset.hino || b.dataset.slide));
  });
  elPC.querySelectorAll('.pcNavBtn').forEach(b => b.classList.toggle('temPedido', abas.has(b.dataset.aba)));
}
// mantém o destaque certo enquanto o computador está aberto
atualizacoes.push(() => { if (telaAberta === 'pc') marcaPedidosPC(); });

function atualizaPCUI() {
  elPC.querySelectorAll('[data-aba]').forEach(btn => {
    btn.classList.toggle('ativa', btn.dataset.aba === abaPC);
  });

  const boxFalha = document.getElementById('boxProjetorFalhaSide');
  if (boxFalha) {
    boxFalha.innerHTML = projetorFalhando
      ? `<button data-reparar-projetor style="width:100%;padding:9px;border:0;border-radius:8px;background:#dc2626;color:#fff;font-weight:800;font-size:12px;cursor:pointer">⚠ SEM SINAL HDMI<br>Reiniciar Projetor</button>`
      : '';
  }

  const sideTelao = document.getElementById('sideTelaoTxt');
  const sideSom = document.getElementById('sideSomTxt');
  const hAtual = HINOS.find(x => x.id === tocando);
  if (sideTelao) sideTelao.textContent = projetorFalhando ? '⚠ Sem sinal' : slidePorId(telaoAtual).nome;
  if (sideSom) sideSom.textContent = hAtual ? '♪ ' + hAtual.titulo : 'Silêncio';

  const main = document.getElementById('pcConteudoAba');
  if (!main) return;
  main.className = 'pcMain aba-' + abaPC;

  if (abaPC === 'musicas') {
    main.innerHTML = `
      <h3>🎵 Músicas · Playback + Telão</h3>
      <div class="noArBox ${hAtual ? '' : 'parado'}">
        <div>
          <span class="badge">${hAtual ? '● NO AR' : 'PARADO'}</span>
          <span class="titulo">${hAtual ? `${hAtual.numero ? hAtual.numero + ' – ' : ''}${hAtual.titulo}` : 'Nenhuma música tocando'}</span>
        </div>
        <button class="parar" style="width:auto;margin:0;padding:6px 11px" data-parar>■ Parar</button>
      </div>
      <div class="lista" id="listaHinos"></div>
      <div class="historicoBox">
        <h4>Histórico recente</h4>
        <div>${historicoMusicas.length
          ? historicoMusicas.map(it => `<div class="histItem"><span>♪ ${it.titulo}${it.acidental ? ' <i>(acidental)</i>' : ''}</span><span>${it.hora}</span></div>`).join('')
          : '<small style="color:#64748b">Nenhuma música tocada ainda.</small>'}</div>
      </div>
    `;
    renderListaHinos();
  } else if (abaPC === 'videos') {
    main.innerHTML = `
      <h3>🎬 Vídeos do Culto</h3>
      <p style="font-size:12.5px;color:#475569;margin:0 0 10px">Clique no vídeo para reproduzir.</p>
      <div class="lista">
        ${VIDEOS.map(v => `
          <button data-slide="${v.id}" class="${telaoAtual === v.id ? 'ativo' : ''}">
            ${v.titulo.replace('Vídeo: ', '')} <small style="opacity:.8">(${v.duracao})</small>
          </button>`).join('')}
      </div>
      <button class="parar" data-slide="preta">■ Encerrar vídeo (Tela preta)</button>
    `;
  } else if (abaPC === 'aberturas') {
    const aberturas = SLIDES.filter(s => !s.hino && !s.video);
    main.innerHTML = `
      <h3>📽️ Aberturas & Telas do Culto</h3>
      <p style="font-size:12.5px;color:#475569;margin:0 0 10px">Telas de recepção, oração, leitura bíblica e sermão.</p>
      <div class="lista">
        ${aberturas.map(s => `
          <button data-slide="${s.id}" class="${telaoAtual === s.id ? 'ativo' : ''}">
            ${s.nome}
          </button>`).join('')}
      </div>
    `;
  }
  marcaPedidosPC();
}
atualizaPCUI();
