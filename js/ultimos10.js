// ================= ÚLTIMOS 15 MINUTOS (era 10) =================
// 1) aviso grande: o jogo PARA e fica tudo preto e branco
// 2) NADA some: os problemas e as pessoas continuam onde estavam
// 3) o aviso sai, a igreja fica vazia e em silêncio por um instante
// 4) BUM grave com eco, e começa o caos (tudo mais rápido, relógio vermelho até o fim)
(() => {
  const tx = document.createElement('div'); tx.id = 'ult10Txt'; tx.innerHTML = '<b>ÚLTIMOS 15 MINUTOS!</b><small>vai esquentar…</small>';
  document.body.appendChild(tx);
  const flash = document.createElement('div'); flash.id = 'ult10Flash'; document.body.appendChild(flash);
  let avisou = false, t0 = 0, timers = [];
  const depois = (ms, f) => timers.push(setTimeout(f, ms));
  const T_LIMPA = 500, T_TEXTO = 1450, T_BUM = 1700;   // o texto entra (~0,45s), fica 1 segundo e já vai

  function limpaTudo() {
    const tenta = f => { try { f(); } catch (e) {} };
    tenta(() => { pausaOracaoAtiva = false; pausaOracaoRestante = 0; proxPausaOracao = DURACAO + 99; document.getElementById('pausaOracao').classList.remove('visivel'); });
    tenta(() => { pedidoCanetaNPC = null; });
    tenta(() => paraPlayback(true));
    tenta(() => { disparoAtivo = false; });
    tenta(() => { microfonia = null; microfoniaSom(false); interferencia = null; interferenciaSom(false); });
    tenta(() => { if (projetorFalhando) setFalhaProjetor(false); });
    tenta(() => { if (window._janelaRede && window._janelaRede.some) window._janelaRede.some(6); });
    tenta(() => limpaStalker());
    tenta(() => fechaTodosAnuncios());
    tenta(() => document.body.classList.remove('modo67'));
    tenta(() => { if (modoAta) { resetaAta(); } ataConcluida = true; proxAta = Infinity; });
    (window.limpezas || []).forEach(tenta);
    // todo mundo some: pessoas, fila e pedidos
    tenta(() => { while (npcs.length) tiraNPC(npcs[npcs.length - 1]); vagas.forEach(v => { v.npc = null; }); });
    tenta(() => { tarefas.length = 0; fila.length = 0; });
    tenta(() => fechaTelas());
    tenta(() => atualizaSetas());
  }
  // forte = o BUM depois do aviso; fraco = a batida de coração que repete até o fim
  // uma batida de coração: o mesmo impacto grave, só que curtinho (pra dar o tum-tum sem embolar)
  function batida(vol, quando) {
    try {
      const c = ctxAudio, t = Math.max(c.currentTime, quando || 0);
      const eco = c.createDelay(1), volta = c.createGain(), abafa = c.createBiquadFilter(), saida = c.createGain(), mestre = c.createGain();
      eco.delayTime.value = 0.32; volta.gain.value = 0.18; abafa.type = 'lowpass'; abafa.frequency.value = 700;
      eco.connect(abafa); abafa.connect(volta); volta.connect(eco); abafa.connect(saida);
      saida.gain.value = 0.45 * vol; saida.connect(c.destination);
      mestre.gain.value = 0.55 * vol; mestre.connect(c.destination);
      const toca = no => { no.connect(mestre); no.connect(eco); };
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.28);
      g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(1.6, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      o.connect(g); toca(g); o.start(t); o.stop(t + 0.36);
      const o2 = c.createOscillator(), g2 = c.createGain();
      o2.type = 'triangle'; o2.frequency.setValueAtTime(52, t); o2.frequency.exponentialRampToValueAtTime(26, t + 0.25);
      g2.gain.setValueAtTime(0.8, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      o2.connect(g2); toca(g2); o2.start(t); o2.stop(t + 0.3);
      const n = c.createBuffer(1, c.sampleRate * 0.12, c.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const r = c.createBufferSource(), fr = c.createBiquadFilter(), gr = c.createGain();
      r.buffer = n; fr.type = 'lowpass'; fr.frequency.value = 420; gr.gain.value = 0.8;
      r.connect(fr); fr.connect(gr); toca(gr); r.start(t);
      setTimeout(() => { try { saida.disconnect(); volta.disconnect(); mestre.disconnect(); } catch (e) {} }, 3000);
    } catch (e) {}
    const atraso = quando && ctxAudio ? Math.max(0, (quando - ctxAudio.currentTime) * 1000) : 0;
    setTimeout(() => { if (typeof shakeCamera === 'function' && estado === 'jogando') shakeCamera(0.07 * vol); }, atraso);
  }
  function impacto(vol = 1, eco0 = 0.5) {
    try {
      const c = ctxAudio, t = c.currentTime;
      // eco: o som volta algumas vezes, cada vez mais baixo e abafado
      const eco = c.createDelay(1.5), volta = c.createGain(), abafa = c.createBiquadFilter(), saida = c.createGain();
      eco.delayTime.value = 0.32; volta.gain.value = eco0; abafa.type = 'lowpass'; abafa.frequency.value = 900;
      eco.connect(abafa); abafa.connect(volta); volta.connect(eco); abafa.connect(saida);
      saida.gain.value = 0.8 * vol; saida.connect(c.destination);
      const mestre = c.createGain(); mestre.gain.value = vol; mestre.connect(c.destination);
      const toca = no => { no.connect(mestre); no.connect(eco); };
      // pancada grave
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(28, t + 1.1);
      g.gain.setValueAtTime(1.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      o.connect(g); toca(g); o.start(t); o.stop(t + 1.5);
      const o2 = c.createOscillator(), g2 = c.createGain();
      o2.type = 'triangle'; o2.frequency.setValueAtTime(55, t); o2.frequency.exponentialRampToValueAtTime(22, t + 0.9);
      g2.gain.setValueAtTime(0.9, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      o2.connect(g2); toca(g2); o2.start(t); o2.stop(t + 1.2);
      // estalo do impacto (ruído)
      const n = c.createBuffer(1, c.sampleRate * 0.4, c.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const r = c.createBufferSource(), fr = c.createBiquadFilter(), gr = c.createGain();
      r.buffer = n; fr.type = 'lowpass'; fr.frequency.value = 520; gr.gain.value = 1.1;
      r.connect(fr); fr.connect(gr); toca(gr); r.start(t);
      setTimeout(() => { try { saida.disconnect(); volta.disconnect(); mestre.disconnect(); } catch (e) {} }, 5000);
    } catch (e) {}
    if (vol < 1) { if (typeof shakeCamera === 'function') shakeCamera(0.12); return; }
    if (typeof shakeCamera === 'function') shakeCamera(0.8);
    if (navigator.vibrate) navigator.vibrate([120, 60, 220]);
    flash.className = ''; void flash.offsetWidth; flash.className = 'on';
  }
  function comecaCaos() {
    window._ult10On = true; tBate = 1.6;   // agora tudo esquenta (ver ULTIMOS10 em jogo.js)
    document.body.classList.add('ult10');
    try {
      proxMicrofonia = minuto + 0.4; proxInterferencia = minuto + 1.1; proxProjetorFalha = minuto + 1.8;
      proxExtra = minuto; ultimaMudancaImprevisto = -999;
    } catch (e) {}
  }
  function solta() {   // descongela (e o tempo parado não conta como demora pra atender)
    if (estado === 'ult10') estado = 'jogando';
    document.body.classList.remove('ult10Para');
    const pausa = performance.now() - t0;
    try { tarefas.forEach(t => { if (t.criadaEm) t.criadaEm += pausa; }); } catch (e) {}
  }
  function cancela() {
    const tinha = timers.length > 0;
    timers.forEach(clearTimeout); timers = [];
    if (tinha && estado === 'ult10') estado = 'jogando';
    document.body.classList.remove('ult10Para');
    tx.className = '';
  }
  function apaga() { cancela(); document.body.classList.remove('ult10'); window._ult10On = false; flash.className = ''; }
  function mostra() {
    avisou = true; t0 = performance.now();
    tx.className = 'entra'; document.body.classList.add('ult10Para');   // nada junto: só o aviso
    estado = 'ult10';   // tudo para (nenhuma atualização do jogo roda, nada aparece de novo)
    // nada some e nada é resolvido: o jogo congela só pelo aviso e continua de onde parou, mais difícil
    // ...só a pausa da oração: ela é interrompida na hora pelos 15 minutos finais (e não volta mais)
    try {
      pausaOracaoAtiva = false; pausaOracaoRestante = 0; proxPausaOracao = DURACAO + 99;
      document.getElementById('pausaOracao').classList.remove('visivel');
      if (letreiroOracao.congela) { letreiroOracao.congela = 0; clearTimeout(letreiroOracao.t); }
      const og = document.getElementById('oracaoGrande'); if (og) og.classList.remove('on', 'trava');
    } catch (e) {}
    try { explosaoSom(); bip(98, 0.7, 0.22, 'sawtooth'); setTimeout(() => bip(73, 0.9, 0.22, 'sawtooth'), 380); } catch (e) {}
    depois(T_TEXTO, () => { tx.className = 'sai'; document.body.classList.remove('ult10Para'); });
    depois(T_TEXTO + 450, () => { if (tx.className === 'sai') tx.className = ''; });
    depois(T_BUM, () => { timers = []; solta(); impacto(); comecaCaos(); });
  }
  // batida de coração: o mesmo som, mais baixo, em loop, cada vez mais rápido até 22:30
  // o batimento (tum-tum) é tocado pela percussão de fundo (percussao.js), no mesmo compasso
  let tBate = 2;
  atualizacoes.push(() => {
    if (!avisou && !modoTutorial && minuto >= DURACAO - MIN_FINAIS && minuto < DURACAO) mostra();
  });
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => { zera(); avisou = false; apaga(); };
  const acaba = fim;
  fim = venceu => { cancela(); acaba(venceu); };
  window._ult10 = { mostra, apaga, limpaTudo, impacto, batida };
})();
