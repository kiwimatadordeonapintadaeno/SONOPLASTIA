// Surtos, pontos, recorde, modificadores e reinício rápido
(() => {
  const el = id => { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); return d; };
  const placar = el('pontos'); el('vinheta');
  const MODS = [['Pilhas velhas','as pilhas gastam o dobro'],['Cabos ruins','mais interferência'],['Pastor apressado','mais pedidos'],['Projetor cansado','o sinal cai mais']];
  let recIni = 0, mod, pontos, feitas, surtos, emSurto, bate, recorde = 0, partes = {}, maxCombo = 0;
  const base = mics.map(m => m.gasto);
  // recorde e pontos acumulados só existem no modo infinito (a soma das noites da sequência)
  const ehInf = () => typeof modoJogo !== 'undefined' && modoJogo === 'infinito' && !window.modoCoop && !modoTutorial;
  const lsN = k => { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } };
  const lsS = (k, v) => { try { localStorage.setItem(k, Math.round(v)); } catch (e) {} };
  recorde = lsN('sono_recInf');
  const acumulado = () => (typeof noite !== 'undefined' && noite <= 1) ? 0 : lsN('sono_ptsRun');
  // pontos da noite: cada coisa dá um pouco e no fim o multiplicador (pelo maior combo) multiplica tudo
  function calcula() {
    const nP = partes.nPed || 0;
    const itens = [
      [`✅ Pedidos atendidos <small>(${nP} × 100)</small>`, nP * 100],
      ['⚡ Velocidade <small>(atendeu rápido)</small>', partes.velocidade || 0],
      [`🎵 Louvores certos <small>(${stats.louvoresCertos} × 150)</small>`, stats.louvoresCertos * 150],
      [`🛠️ Problemas resolvidos <small>(${stats.problemasResolvidos} × 120)</small>`, stats.problemasResolvidos * 120],
      [`🎯 Precisão <small>(${stats.errosTotais} ${stats.errosTotais === 1 ? 'erro' : 'erros'})</small>`, Math.max(0, Math.min(600, nP * 50) - stats.errosTotais * 100)],
      [`🚨 Surtos sobrevividos <small>(${partes.nSurtos || 0} × 500)</small>`, partes.surtos || 0],
    ];
    const soma = itens.reduce((a, l) => a + l[1], 0);
    const mult = Math.round((1 + Math.min(20, maxCombo) * 0.1) * 10) / 10;
    return { itens, base: soma, mult, maxCombo, total: Math.round(soma * mult) };
  }
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => {
    zera();
    mod = sorteia(MODS); pontos = feitas = bate = maxCombo = 0; emSurto = false; recIni = recorde = lsN('sono_recInf');
    partes = { nPed: 0, velocidade: 0, surtos: 0, nSurtos: 0 };   // de onde veio cada ponto (aparece no fim da noite)
    // noite 7 (e depois): três surtos, é o caos
    (window._agenda = window._agenda || {}).caos = m => { if (surtos.length) surtos[0] = m; };
    surtos = (typeof noiteCaos === 'function' && noiteCaos()) ? [20 + Math.random()*5, 45 + Math.random()*6, 70 + Math.random()*6, 95 + Math.random()*6, 118 + Math.random()*5]   // noite 20: cinco surtos
      : nd() >= 7 ? [38 + Math.random()*8, 78 + Math.random()*8, 112 + Math.random()*8] : [45 + Math.random()*10, 108 + Math.random()*10];
    mics.forEach((m,i) => m.gasto = base[i] * (mod === MODS[0] ? 2 : 1));
    pressa = mod === MODS[2] ? 1.4 : 1;
    document.body.classList.remove('surto');
    aviso(`Hoje: ${mod[0]}, ${mod[1]}!`, true);
  };
  const acaba = fim;
  fim = venceu => {
    const c = calcula(); pontos = c.total;
    const inf = ehInf(), antes = inf ? acumulado() : 0, soma = antes + pontos;
    window.ultimosPontos = pontos; window.ultimasPartes = c; window.ptsInfinito = inf;
    window.ptsAcumAntes = antes; window.recordeAntes = inf ? recIni : 0;
    acaba(venceu);
    let novo = false;
    if (inf) {
      lsS('sono_ptsRun', venceu ? soma : 0);   // perdeu: a sequência (e a soma) recomeça
      novo = soma > recIni; if (soma > recorde) recorde = soma; lsS('sono_recInf', recorde);
    }
    document.body.classList.remove('surto');
    $('fimRelatorio').insertAdjacentHTML('afterbegin', `<div class="notaGeral ptsBloco"><b>${soma} pontos</b><span>${inf ? (novo ? '🏆 Novo recorde!' : `Faltaram ${recorde - soma} pro recorde`) : ''}</span></div>`);
    $('btnDeNovo').textContent += ' (Enter)';
  };
  addEventListener('keydown', e => { if (estado === 'fim' && (e.key === 'Enter' || e.key === 'r')) { e.preventDefault(); if (modoJogo === 'normal' && !window.modoCoop && window._fimToca) { const bm = document.querySelector('#fim .fimBtnMapa'); if (bm) bm.click(); else window._fimToca(); } else $('btnDeNovo').click(); } });
  atualizacoes.push(dt => {
    while (stats.tarefasConcluidas > feitas) {
      const seg = stats.temposResposta[feitas] != null ? stats.temposResposta[feitas] : 30;
      feitas++; partes.nPed++;
      partes.velocidade += Math.max(0, Math.round(150 - seg * 5));   // 10s = +100, 30s = nada
    }
    maxCombo = Math.max(maxCombo, combo);
    pontos = calcula().total;
    // infinito: o recorde é salvo na hora (se fechar o app no meio da noite, os pontos não somem)
    if (ehInf() && acumulado() + pontos > recorde) { recorde = Math.round(acumulado() + pontos); lsS('sono_recInf', recorde); }
    if (surtos.length && minuto >= surtos[0] && liberado('caos')) {
      surtos.shift(); emSurto = true;
      proxMicrofonia = proxInterferencia = proxProjetorFalha = minuto;
      document.body.classList.add('surto');
      setTimeout(() => aviso('🚨 SURTO! Tudo falhando ao mesmo tempo!', true), 50);
      explosaoSom();
    } else if (emSurto && !microfonia && !interferencia && !projetorFalhando) {
      emSurto = false; partes.surtos += 500; partes.nSurtos++; ganha(6); disparaPopup('SOBREVIVEU AO SURTO! +500');
      document.body.classList.remove('surto');
    }
    if (mod === MODS[1]) proxInterferencia = Math.min(proxInterferencia, minuto + 14);
    if (mod === MODS[3]) proxProjetorFalha = Math.min(proxProjetorFalha, minuto + 22);
    bate -= dt;
    if ((emSurto || paciencia < 35) && bate <= 0) { bip(62,.14,.5,'sine'); setTimeout(() => bip(55,.14,.35,'sine'), 160); bate = paciencia < 20 ? .5 : .85; }
    placar.textContent = modoMobile()
      ? `${Math.round(pontos)} pts${combo > 1 ? ` · ×${combo}` : ''}`
      : `${Math.round(pontos)} pts · combo ×${combo}` + (ehInf() ? ` · total ${acumulado() + Math.round(pontos)} · recorde ${recorde}` : '');
  });
  window._pontos = { calcula, zeraSequencia: () => lsS('sono_ptsRun', 0) };
})();
