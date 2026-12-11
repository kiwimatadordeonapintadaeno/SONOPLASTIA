// ================= Anúncios do culto (Irmã Josi) =================
// Quando a Irmã Josi chega, aparece "ANÚNCIOS" no meio da tela, o culto inteiro para (como na ata)
// e a câmera entra sozinha no computador: a tela inteira vira os anúncios.
// Numa tarja roxa em cima, a Josi (esquerda) fala uma sequência de números no balão (direita).
// Depois o balão some e você clica nos anúncios NA ORDEM que ela falou. Os anúncios ficam
// sempre em ordem (1 a 9): é só se preocupar com a sequência.
window.modoRecados = false;
(() => {
  const RECADOS = [
    'Bazar beneficente no sábado', 'Retiro dos jovens', 'Ensaio do coral na quinta', 'Aniversariantes do mês',
    'Campanha do quilo', 'Culto de oração na terça', 'Escala da limpeza', 'Chá de bebê da irmã Ana',
    'Acampamento das crianças',
  ];
  const ICONES = ['🛍️', '⛺', '🎶', '🎂', '🥫', '🙏', '🧹', '🍼', '🏕️'];
  const st = { fase: 'off', rodadas: [], rodada: 0, seq: [], falados: 0, tFala: 0, clicados: 0, tempo: 0, tempoTotal: 0, acertos: 0 };

  // ---------- tela cheia dos anúncios ----------
  const tela = document.createElement('div');
  tela.className = 'tela'; tela.id = 'telaRecados';
  tela.innerHTML = `
    <div class="trTarja">
      <div class="trJosi"><div class="trFoto"></div><div class="trNome">Irmã Josi<small>anúncios</small></div></div>
      <div class="trBalao" id="trBalao"><span id="trFala"></span></div>
    </div>
    <div class="trInfo"><div id="trStatus"></div><div class="trTempo"><i id="trBarra"></i></div></div>
    <div class="trGrade" id="trGrade">${RECADOS.map((r, i) => `<button data-recado="${i + 1}" disabled><b>${i + 1}</b><em>${ICONES[i]}</em><span>${r}</span></button>`).join('')}</div>`;
  document.body.appendChild(tela);
  tela.querySelector('.trFoto').style.backgroundImage = `url(${FOTOS_HOMEM.sara})`;
  const balao = tela.querySelector('#trBalao'), txtFala = tela.querySelector('#trFala');
  const status = tela.querySelector('#trStatus'), barra = tela.querySelector('#trBarra');
  const botoes = [...tela.querySelectorAll('[data-recado]')];

  // pop-up "ANÚNCIOS" no meio da tela
  const popAn = document.createElement('div'); popAn.id = 'popAnuncios'; popAn.textContent = '📢 ANÚNCIOS';
  document.body.appendChild(popAn);

  function fala(html) {
    txtFala.innerHTML = html;
    balao.classList.add('visivel');
    balao.animate([{ transform: 'scale(.85)' }, { transform: 'scale(1)' }], { duration: 180, easing: 'cubic-bezier(.2,1.5,.4,1)' });
  }
  const calaBoca = () => balao.classList.remove('visivel');
  function setStatus() {
    const r = `<small>Rodada ${Math.min(st.rodada + 1, st.rodadas.length)} de ${st.rodadas.length}</small>`;
    if (st.fase === 'falando') status.innerHTML = r + '🎙️ Preste atenção na Irmã Josi...';
    else if (st.fase === 'clicando') status.innerHTML = r + `Clique na ordem que ela falou: ${st.seq.map((k, i) => `<i class="${i < st.clicados ? 'ok' : ''}">${i < st.clicados ? k : '?'}</i>`).join('')}`;
    else status.innerHTML = r + 'Prepare-se...';
  }
  function travaBotoes(trava) {
    botoes.forEach(b => { b.disabled = trava; if (trava) b.classList.remove('certo', 'errado'); });
  }

  function entra() {
    modoRecados = true; modoAta = true;             // modoAta = o culto inteiro congelado
    paraPlayback(); microfoniaSom(false); interferenciaSom(false);
    if (typeof fechaTodosAnuncios === 'function') fechaTodosAnuncios();
    if (telaAberta) { const at = modoAta; modoAta = false; fechaTelas(); modoAta = at; }
    document.body.classList.add('modoRecados');
    st.fase = 'intro'; st.acertos = 0; st.rodada = 0; st.tFala = 2.2;
    st.rodadas = Math.random() < 0.5 ? [2, 3, 4] : [2, 3];   // já começa com sequência
    // "ANÚNCIOS" no meio da tela e a câmera vai sozinha pro computador
    popAn.classList.remove('ativo'); void popAn.offsetWidth; popAn.classList.add('ativo');
    bip(523, 0.12, 0.14, 'triangle'); setTimeout(() => bip(659, 0.12, 0.14, 'triangle'), 140); setTimeout(() => bip(784, 0.22, 0.14, 'triangle'), 280);
    passos = 1; alvo = Math.PI / 2; atualizaSetas();
    travaBotoes(true); calaBoca(); barra.style.width = '100%'; setStatus();
  }
  function abreTelaRecados() {
    telaAberta = 'telaRecados'; tela.classList.add('aberta'); atualizaSetas();
    tela.animate([{ transform: 'scale(.35)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' });
  }
  function sai() {
    if (!modoRecados) return;
    modoRecados = false; modoAta = false;
    document.body.classList.remove('modoRecados');
    tela.classList.remove('aberta'); popAn.classList.remove('ativo');
    if (telaAberta === 'telaRecados') { telaAberta = null; atualizaSetas(); }
    if (microfonia) microfoniaSom(true);
    if (interferencia) interferenciaSom(true);
  }
  window.saiRecados = sai;
  window._recados = st;   // pra testes

  function novaRodada() {
    const n = st.rodadas[st.rodada];
    st.seq = []; while (st.seq.length < n) { const k = 1 + Math.floor(Math.random() * RECADOS.length); if (!st.seq.includes(k)) st.seq.push(k); }
    st.fase = 'falando'; st.falados = 0; st.tFala = 0.5; st.clicados = 0;
    travaBotoes(true); setStatus(); barra.style.width = '100%'; barra.style.background = '#22c55e';
  }
  function fimRodada(acertou) {
    travaBotoes(true);
    if (acertou) { st.acertos++; okSom(); disparaPopup('NA ORDEM CERTA! ✔'); fala('Isso mesmo! 👏'); }
    st.rodada++;
    if (st.rodada >= st.rodadas.length) {
      st.fase = 'fim'; st.tFala = 1.8;
      recadosConcluidos = true;
      ganha(2 + st.acertos * 2);
      setTimeout(() => fala(st.acertos === st.rodadas.length ? 'Perfeito! Obrigada, pode continuar o culto. 😊' : 'Tá bom... obrigada mesmo assim.'), acertou ? 700 : 1300);
      status.innerHTML = `<small>Fim dos anúncios</small>Você acertou ${st.acertos} de ${st.rodadas.length}!`;
      return;
    }
    st.fase = 'pausa'; st.tFala = 1.5;
    setStatus();
  }

  tela.addEventListener('click', e => {
    const b = e.target.closest('[data-recado]');
    if (!b || st.fase !== 'clicando' || b.disabled) return;
    const k = +b.dataset.recado;
    if (k === st.seq[st.clicados]) {
      st.clicados++; b.classList.add('certo'); b.disabled = true; bip(700 + st.clicados * 120, 0.05, 0.1, 'sine');
      if (st.clicados >= st.seq.length) fimRodada(true);
      else setStatus();
    } else {
      b.classList.add('errado'); erroSom(); perde(3);
      b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 220 });
      fala(`Não! Era: ${st.seq.map(k => `<b>${k}</b>`).join(', ')} 😬`);
      fimRodada(false);
    }
  });

  // começa quando a Irmã Josi chega na cabine
  function vigia() {
    if (modoRecados || recadosConcluidos || estado !== 'jogando') return;
    const t = tarefas.find(x => !x.feita && x.tipo === 'recados');
    if (t && t.npc.chegou) entra();
  }
  atualizacoes.push(vigia);

  // o minijogo (roda mesmo com o culto parado)
  const listaFalada = () => st.seq.slice(0, st.falados).map(k => `<b>${k}</b>`).join(', ');
  function passo(dt) {
    if (!modoRecados) return;
    st.tFala -= dt;
    if (st.fase === 'intro') {
      if (st.tFala <= 1.0 && !tela.classList.contains('aberta')) abreTelaRecados();
      if (st.tFala <= 0) { st.fase = 'pausa'; st.tFala = 1.8; fala('Vou falar uns números. Clica neles <b>na mesma ordem</b>, tá?'); }
    } else if (st.fase === 'pausa') {
      if (st.tFala <= 0) novaRodada();
    } else if (st.fase === 'falando') {
      if (st.tFala <= 0) {
        if (st.falados < st.seq.length) {
          st.falados++;
          fala(`${st.falados === 1 ? 'Anúncio' : 'Anúncios'} ${listaFalada()}${st.falados < st.seq.length ? '...' : '!'}`);
          bip(440 + st.seq[st.falados - 1] * 40, 0.12, 0.1, 'triangle');
          st.tFala = st.falados < st.seq.length ? 1.0 : 1.3;
        } else {
          // ela não deixa a sequência aparecendo: o balão some e você faz de memória
          calaBoca();
          st.fase = 'clicando'; st.tempoTotal = st.tempo = 3 + st.seq.length * 1.6;
          travaBotoes(false); setStatus();
        }
      }
    } else if (st.fase === 'clicando') {
      st.tempo -= dt;
      const f = Math.max(0, st.tempo / st.tempoTotal);
      barra.style.width = (f * 100) + '%';
      barra.style.background = f > .5 ? '#22c55e' : f > .25 ? '#f59e0b' : '#ef4444';
      if (st.tempo <= 0) { perde(4); erroSom(); fala(`Demorou! Era: ${st.seq.map(k => `<b>${k}</b>`).join(', ')}.`); fimRodada(false); }
    } else if (st.fase === 'fim') {
      if (st.tFala <= -1.2) sai();
    }
  }
  passo.naAta = true;
  atualizacoes.push(passo);

  // compatibilidade com o computador (a aba antiga não aparece mais)
  window.renderRecados = main => { if (main) main.innerHTML = '<h3>📢 Anúncios do culto</h3><p>Nenhum anúncio agora.</p>'; };
  window.clicaRecado = () => {};

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => { zera(); sai(); st.fase = 'off'; calaBoca(); };
  (window.limpezas = window.limpezas || []).push(() => { if (st.fase !== 'off') { sai(); st.fase = 'off'; calaBoca(); } });
})();
