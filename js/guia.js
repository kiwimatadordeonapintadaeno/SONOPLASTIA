// ================= Guia: deixa claro o que fazer =================
// - Pedido de SERMÃO/ORAÇÃO + PÚLPITO vira uma listinha de passos (✅/⬜) e a coisa certa pisca
//   no computador e na mesa de som (o slide, o canal do PC pra baixo, o púlpito pra cima/ligar).
// - Música que disparou sozinha: "!" na aba Músicas e o botão ■ Parar piscando.
// - Com o computador aberto, os pedidos do computador aparecem no canto de baixo à esquerda.
(() => {
  const pc = document.getElementById('pc'), mixer = document.getElementById('mixer');
  const NOME_SLIDE = { sermao: 'Sermão', oracao: 'Oração' };
  // os passos de um pedido de pregação
  window.passosPregacao = t => [
    { ok: telaoAtual === t.telao && !projetorFalhando, txt: `Telão: <b>${NOME_SLIDE[t.telao] || t.telao}</b> <small>(computador → 📽️ Aberturas)</small>` },
    { ok: fundoSuaveOk(), txt: `Música do PC <b>baixa</b> <small>(mesa: Computador ≤ 25 ou mudo)</small>` },
    { ok: canalAtivo('pulpito'), txt: `<b>Púlpito ligado</b> <small>(mesa: LIGADO, entre 30 e 70)</small>` },
  ];
  window.passosHTML = t => `<span class="passos">${passosPregacao(t).map(p => `<i class="${p.ok ? 'ok' : ''}">${p.ok ? '✅' : '⬜'} ${p.txt}</i>`).join('')}</span>`;

  const pregacaoAgora = () => tarefas.find(t => !t.feita && t.tipo === 'pregacao' && t.npc && t.npc.chegou && naVez(t.npc));
  const marca = (el, sim, txt) => {
    if (!el) return;
    el.classList.toggle('guiaAlvo', !!sim);
    if (sim && txt) el.dataset.guia = txt; else if (!sim) delete el.dataset.guia;
  };
  // painel dos pedidos dentro do computador
  const painel = document.createElement('div'); painel.id = 'pcPedidos'; document.body.appendChild(painel);

  setInterval(() => {
    if (estado !== 'jogando' && estado !== 'pausado') { painel.innerHTML = ''; return; }
    const t = pregacaoAgora(), passos = t ? passosPregacao(t) : null;
    const disparo = typeof disparoAtivo !== 'undefined' && !!disparoAtivo;
    // ----- computador -----
    if (telaAberta === 'pc') {
      const precisaSlide = passos && !passos[0].ok;
      marca(pc.querySelector('[data-aba="musicas"]'), disparo && abaPC !== 'musicas', '!');
      marca(pc.querySelector('[data-parar]'), disparo && abaPC === 'musicas', 'Aperte aqui!');
      marca(pc.querySelector('[data-aba="aberturas"]'), precisaSlide && abaPC !== 'aberturas', '!');
      pc.querySelectorAll('[data-slide]').forEach(b => marca(b, precisaSlide && abaPC === 'aberturas' && b.dataset.slide === t.telao, '👈 Este'));
      // pedidos do computador no canto
      const meus = tarefas.filter(x => !x.feita && x.visto && x.npc && naVez(x.npc) && categoriaPedido(x) === 'pc' && !x.falso);
      const h = meus.length || disparo ? `<b>📋 Pedidos</b>${disparo ? '<div class="urg">🎵 Música tocando sozinha: ■ Parar!</div>' : ''}${meus.map(x => `<div><span>${x.tipo === 'pregacao' ? '🙏' : x.tipo === 'video' ? '🎬' : x.tipo === 'louvor' ? '🎵' : '📽️'} ${x.texto}</span>${x.prazo !== Infinity ? ` <small class="pcTempo${x.prazo * SEG_POR_MIN < 6 ? ' urg' : ''}">⏱ ${Math.max(0, Math.ceil(x.prazo * SEG_POR_MIN))}s</small>` : ''}${x.tipo === 'pregacao' ? passosHTML(x) : ''}</div>`).join('')}` : '';
      if (painel.dataset.h !== h) painel.innerHTML = painel.dataset.h = h;
    } else if (painel.dataset.h) { painel.innerHTML = painel.dataset.h = ''; }
    // ----- mesa de som -----
    if (telaAberta === 'mixer') {
      const cPc = mixer.querySelector('.canal[data-c="pc"]'), cPul = mixer.querySelector('.canal[data-c="pulpito"]');
      marca(cPc, passos && !passos[1].ok, '⬇ Abaixe');
      const pulTxt = !passos ? '' : mutados.pulpito ? '🔘 Ligue' : niveis.pulpito < 30 ? '⬆ Suba' : niveis.pulpito > 70 ? '⬇ Abaixe' : '';
      marca(cPul, passos && !passos[2].ok, pulTxt);
      marca(cPul && cPul.querySelector('.btnMute'), passos && !passos[2].ok && mutados.pulpito);
    }
  }, 200);
})();
