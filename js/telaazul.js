// ================= Tela azul do computador =================
// De vez em quando o computador trava com a famosa tela azul. A música para e a igreja
// fica impaciente. Pra resolver: abra o computador e SEGURE o botão de ligar até o
// círculo encher. Ele reinicia, toca o somzinho e volta tudo ao normal.
window.telaAzulAtiva = false;
registraImprevisto('telaAzul', () => window.telaAzulAtiva);
(() => {
  const SEGURAR = 2.2;   // segundos segurando o botão
  const layout = elPC.querySelector('.pcLayout');
  layout.style.position = 'relative';
  const tela = document.createElement('div'); tela.id = 'telaAzul';
  const R = 44, CIRC = 2 * Math.PI * R;
  tela.innerHTML = `
    <div class="taConteudo">
      <div class="taCara">:(</div>
      <p>Seu computador encontrou um problema e precisa ser reiniciado.</p>
      <p class="taSub"><b>Reinicie o computador.</b> Segure o botão de ligar até o círculo encher.</p>
      <div class="taBotaoWrap">
        <svg viewBox="0 0 100 100"><circle class="taFundo" cx="50" cy="50" r="${R}"/><circle class="taAnel" cx="50" cy="50" r="${R}" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC}"/></svg>
        <button class="taBotao" aria-label="Botão de ligar">
          <svg viewBox="0 0 24 24"><path d="M12 3v9" /><path d="M6.3 6.8a8 8 0 1 0 11.4 0" /></svg>
        </button>
      </div>
      <small class="taCodigo">Código de parada: CULTO_EXCEPTION_NOT_HANDLED · ${Math.floor(Math.random() * 90 + 10)}% concluído</small>
    </div>
    <div class="taReinicia"><div class="taGira"></div>Reiniciando...</div>`;
  layout.appendChild(tela);
  const anel = tela.querySelector('.taAnel'), btn = tela.querySelector('.taBotao');

  let carga = 0, segurando = false, reiniciando = 0;
  let proxTelaAzul = 38 + Math.random() * 45, forcaAzul = false;
  (window._agenda = window._agenda || {}).telaAzul = m => { proxTelaAzul = m; forcaAzul = true; };

  function travou() {
    if (telaAzulAtiva || modoTutorial || modoAta) return;
    telaAzulAtiva = true; carga = 0; reiniciando = 0;
    tela.classList.add('visivel'); tela.classList.remove('reiniciando');
    paraPlayback();
    if (typeof fechaTodosAnuncios === 'function') fechaTodosAnuncios();
    erroSom(); bip(140, 0.35, 0.22, 'sawtooth');
    aviso('💻 O computador deu TELA AZUL! Abra ele e segure o botão de ligar.', true);
    aoMudarPC();
  }
  window.forcaTelaAzul = travou;
  window._telaAzulVoltou = () => voltou();   // pra testes
  function voltou() {
    telaAzulAtiva = false; segurando = false; carga = 0;
    tela.classList.remove('visivel', 'reiniciando');
    // o somzinho de ligar
    [[523, 0], [659, 140], [784, 280], [1047, 420]].forEach(([f, d]) => setTimeout(() => nota(f, 0.9, 0.12), d));
    combo++; stats.problemasResolvidos++; ganha(3, 'monitor');
    disparaPopup(combo >= 2 ? `PC DE VOLTA! ×${combo}` : 'COMPUTADOR REINICIADO!');
    aviso('💻 Computador reiniciado. Tudo normal de novo!', false, true);
    proxTelaAzul = minuto + 40 + Math.random() * 35;
    aoMudarPC();
    if (telaAberta === 'pc') atualizaPCUI();
  }

  btn.addEventListener('pointerdown', e => { e.preventDefault(); if (telaAzulAtiva && !reiniciando) { segurando = true; btn.classList.add('apertado'); bip(220, 0.05, 0.08, 'sine'); } });
  const solta = () => { segurando = false; btn.classList.remove('apertado'); };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  btn.addEventListener('contextmenu', e => e.preventDefault());
  // no PC também dá pra segurar a barra de espaço
  addEventListener('keydown', e => { if (e.code === 'Space' && telaAzulAtiva && telaAberta === 'pc' && !reiniciando) { e.preventDefault(); segurando = true; btn.classList.add('apertado'); } });
  addEventListener('keyup', e => { if (e.code === 'Space') solta(); });

  atualizacoes.push(dt => {
    if (!telaAzulAtiva) {
      if (!modoTutorial && minuto >= proxTelaAzul && minuto < 146 && liberado('telaAzul') && podeImprevisto('telaAzul')) {
        if (forcaAzul || Math.random() < 0.7 * (1 - 0.12 * nivel('antivirus'))) { forcaAzul = false; travou(); } else proxTelaAzul = minuto + 25 + Math.random() * 30;
      }
      return;
    }
    if (reiniciando > 0) {
      reiniciando -= dt;
      if (reiniciando <= 0) voltou();
      return;
    }
    perde(1.1 * dt, null, 'monitor');                                   // a igreja percebe que o computador morreu
    if (segurando && telaAberta === 'pc') carga = Math.min(1, carga + dt / SEGURAR);
    else carga = Math.max(0, carga - dt * 1.2);         // soltou: o círculo esvazia
    anel.style.strokeDashoffset = CIRC * (1 - carga);
    if (segurando && Math.random() < dt * 8) bip(300 + carga * 500, 0.03, 0.04, 'sine');
    if (carga >= 1) {
      segurando = false; reiniciando = 0.55;   // tela preta de "reiniciando" bem curtinha
      tela.classList.add('reiniciando');
      bip(90, 0.25, 0.2, 'triangle');
    }
  });

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => {
    zera();
    telaAzulAtiva = false; carga = 0; reiniciando = 0; segurando = false;
    tela.classList.remove('visivel', 'reiniciando');
    proxTelaAzul = 38 + Math.random() * 45;
  };
  (window.limpezas = window.limpezas || []).push(() => { telaAzulAtiva = false; carga = 0; reiniciando = 0; segurando = false; tela.classList.remove('visivel', 'reiniciando'); });
})();
