// ================= Anúncios do culto (Irmã Josi) =================
// A Irmã Josi chega na cabine e fala "ANÚNCIOS": o culto inteiro para (como na ata).
// Você vai no computador e abre a aba Anúncios (que só aparece nessa hora). Ela vai
// falando os números ("Anúncio 6", depois "Anúncio 1, 5, 8"...) num balão vindo da direita,
// e você clica nos anúncios na mesma ordem. São 2 ou 3 rodadas, cada vez mais compridas.
window.modoRecados = false;
(() => {
  const RECADOS = [
    'Bazar beneficente no sábado', 'Retiro dos jovens', 'Ensaio do coral na quinta', 'Aniversariantes do mês',
    'Campanha do quilo', 'Culto de oração na terça', 'Escala da limpeza', 'Chá de bebê da irmã Ana',
    'Acampamento das crianças',
  ];
  const st = { fase: 'off', rodadas: [], rodada: 0, seq: [], falados: 0, tFala: 0, clicados: 0, tempo: 0, tempoTotal: 0, acertos: 0, ordem: [], comecou: false };

  // balão da Irmã Josi, vindo da direita da tela
  const balao = document.createElement('div'); balao.id = 'balaoSara';
  balao.innerHTML = `<div class="bsFoto"></div><div class="bsTexto"><b>Irmã Josi</b><span></span></div>`;
  document.body.appendChild(balao);
  balao.querySelector('.bsFoto').style.backgroundImage = `url(${FOTOS_HOMEM.sara})`;
  const txtBalao = balao.querySelector('span');
  function fala(html, pop = true) {
    txtBalao.innerHTML = html;
    balao.classList.add('visivel');
    if (pop) balao.animate([{ transform: 'translateY(-50%) scale(.85)' }, { transform: 'translateY(-50%) scale(1)' }], { duration: 180, easing: 'cubic-bezier(.2,1.5,.4,1)' });
  }

  function entra() {
    modoRecados = true; modoAta = true;             // modoAta = o culto inteiro congelado
    paraPlayback(); microfoniaSom(false); interferenciaSom(false);
    if (typeof fechaTodosAnuncios === 'function') fechaTodosAnuncios();
    document.body.classList.add('modoRecados');
    st.fase = 'esperando'; st.comecou = false; st.acertos = 0; st.rodada = 0;
    st.rodadas = Math.random() < 0.5 ? [1, 2, 3] : [2, 3];
    elPC.querySelector('[data-aba=recados]').hidden = false;
    aviso('📢 ANÚNCIOS! O culto parou. Vá no computador e abra a aba Anúncios.', true);
    fala('Hora dos <b>ANÚNCIOS</b>! Abre a aba <b>Anúncios</b> no computador, por favor.');
    bip(523, 0.1, 0.12, 'triangle'); setTimeout(() => bip(659, 0.14, 0.12, 'triangle'), 130);
  }
  function sai() {
    if (!modoRecados) return;
    modoRecados = false; modoAta = false;
    document.body.classList.remove('modoRecados');
    balao.classList.remove('visivel');
    elPC.querySelector('[data-aba=recados]').hidden = true;
    if (microfonia) microfoniaSom(true);
    if (interferencia) interferenciaSom(true);
  }
  window.saiRecados = sai;

  function novaRodada() {
    const n = st.rodadas[st.rodada];
    st.seq = []; while (st.seq.length < n) { const k = 1 + Math.floor(Math.random() * RECADOS.length); if (!st.seq.includes(k)) st.seq.push(k); }
    st.ordem = RECADOS.map((_, i) => i + 1).sort(() => Math.random() - 0.5);   // os cartões mudam de lugar
    st.fase = 'falando'; st.falados = 0; st.tFala = 0.6; st.clicados = 0;
    renderRecados();
  }
  function fimRodada(acertou) {
    if (acertou) { st.acertos++; okSom(); disparaPopup('NA ORDEM CERTA! ✔'); fala('Isso mesmo! 👏'); }
    st.rodada++;
    if (st.rodada >= st.rodadas.length) {
      st.fase = 'fim';
      recadosConcluidos = true;
      ganha(2 + st.acertos * 2);
      aviso(`📢 Anúncios dados! Você acertou ${st.acertos} de ${st.rodadas.length}.`, st.acertos === 0, st.acertos > 0);
      fala(st.acertos === st.rodadas.length ? 'Perfeito! Obrigada, pode continuar o culto. 😊' : 'Tá bom... obrigada mesmo assim.');
      renderRecados();
      setTimeout(() => { if (st.fase === 'fim') balao.classList.remove('visivel'); }, 2200);
      sai();
      return;
    }
    st.fase = 'pausa'; st.tFala = 1.1;
    renderRecados();
  }

  window.clicaRecado = b => {
    if (st.fase !== 'clicando') return;
    const k = +b.dataset.recado;
    if (k === st.seq[st.clicados]) {
      st.clicados++; b.classList.add('certo'); b.disabled = true; bip(700 + st.clicados * 120, 0.05, 0.1, 'sine');
      if (st.clicados >= st.seq.length) fimRodada(true);
      else atualizaTopo();
    } else {
      b.classList.add('errado'); erroSom(); perde(3);
      b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 220 });
      fala(`Não! Era o <b>Anúncio ${st.seq[st.clicados]}</b>... 😬`);
      fimRodada(false);
    }
  };

  const listaFalada = () => st.seq.slice(0, st.falados).map(k => `<b>${k}</b>`).join(', ');
  function atualizaTopo() {
    const el = document.getElementById('recTopo'); if (!el) return;
    if (st.fase === 'falando') el.innerHTML = `<small>Rodada ${st.rodada + 1} de ${st.rodadas.length}</small>🎙️ Escute a Irmã Josi...`;
    else if (st.fase === 'clicando') el.innerHTML = `<small>Rodada ${st.rodada + 1} de ${st.rodadas.length} · clique na ordem que ela falou</small>${st.seq.map((k, i) => `<i class="${i < st.clicados ? 'ok' : ''}">${i < st.clicados ? k : '?'}</i>`).join('')}`;
    else el.innerHTML = `<small>Rodada ${Math.min(st.rodada + 1, st.rodadas.length)} de ${st.rodadas.length}</small>Prepare-se...`;
  }
  window.renderRecados = main => {
    main = main || (abaPC === 'recados' && document.getElementById('pcConteudoAba'));
    if (!main) return;
    if (st.fase === 'off' || st.fase === 'fim') {
      main.innerHTML = `<h3>📢 Anúncios do culto</h3><div class="ataIntro"><p style="font-size:17px"><b>${st.fase === 'fim' ? `Anúncios dados! ✔ Você acertou ${st.acertos} de ${st.rodadas.length}.` : 'Nenhum anúncio agora.'}</b></p></div>`;
      return;
    }
    main.innerHTML = `
      <div class="ataAvisoCulto recAviso">⛔ O culto parou para os anúncios</div>
      <div class="recTopo" id="recTopo"></div>
      <div class="ataTempo"><i id="recBarra"></i></div>
      <div class="recGrade">${st.ordem.map(k => `<button data-recado="${k}" ${st.fase !== 'clicando' ? 'disabled' : ''}><b>${k}</b><span>${RECADOS[k - 1]}</span></button>`).join('')}</div>`;
    atualizaTopo();
  };

  // começa quando a Irmã Josi chega na cabine
  function vigia() {
    if (modoRecados || recadosConcluidos || estado !== 'jogando') return;
    const t = tarefas.find(x => !x.feita && x.tipo === 'recados');
    if (t && t.npc.chegou) entra();
  }
  atualizacoes.push(vigia);

  // o minijogo (roda mesmo com o culto parado)
  function passo(dt) {
    if (!modoRecados) return;
    const naAba = telaAberta === 'pc' && abaPC === 'recados';
    if (st.fase === 'esperando') {
      if (naAba) { st.fase = 'pausa'; st.tFala = 1.2; fala('Vou falar os números. Clica neles <b>na ordem</b>, tá?'); renderRecados(); }
      return;
    }
    if (!naAba) return;                                   // o tempo só corre com a aba aberta
    if (st.fase === 'pausa') {
      st.tFala -= dt;
      if (st.tFala <= 0) novaRodada();
    } else if (st.fase === 'falando') {
      st.tFala -= dt;
      if (st.tFala <= 0) {
        if (st.falados < st.seq.length) {
          st.falados++;
          fala(`${st.falados === 1 ? 'Anúncio' : 'Anúncios'} ${listaFalada()}${st.falados < st.seq.length ? '...' : '!'}`);
          bip(440 + st.seq[st.falados - 1] * 40, 0.12, 0.1, 'triangle');
          st.tFala = 1.05;
        } else {
          st.fase = 'clicando'; st.tempoTotal = st.tempo = 3 + st.seq.length * 1.8;
          renderRecados();
        }
      }
    } else if (st.fase === 'clicando') {
      st.tempo -= dt;
      const barra = document.getElementById('recBarra');
      if (barra) {
        const f = Math.max(0, st.tempo / st.tempoTotal);
        barra.style.width = (f * 100) + '%';
        barra.style.background = f > .5 ? '#22c55e' : f > .25 ? '#f59e0b' : '#ef4444';
      }
      if (st.tempo <= 0) { perde(4); erroSom(); fala(`Demorou! Era: ${st.seq.map(k => `<b>${k}</b>`).join(', ')}.`); fimRodada(false); }
    }
  }
  passo.naAta = true;
  atualizacoes.push(passo);

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => {
    zera(); sai(); st.fase = 'off'; balao.classList.remove('visivel');
  };
})();
