// Surtos, pontos, recorde, modificadores e reinício rápido
(() => {
  const el = id => { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); return d; };
  const placar = el('pontos'); el('vinheta');
  const MODS = [['Pilhas velhas','as pilhas gastam o dobro'],['Cabos ruins','mais interferência'],['Pastor apressado','mais pedidos'],['Projetor cansado','o sinal cai mais']];
  let mod, pontos, feitas, surtos, emSurto, bate, recorde = 0;
  const base = mics.map(m => m.gasto);
  try { recorde = +localStorage.getItem('sono_rec') || 0; } catch (e) {}
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => {
    zera();
    mod = sorteia(MODS); pontos = feitas = bate = 0; emSurto = false;
    // noite 7 (e depois): três surtos, é o caos
    surtos = noite >= 7 ? [38 + Math.random()*8, 78 + Math.random()*8, 112 + Math.random()*8] : [45 + Math.random()*10, 108 + Math.random()*10];
    mics.forEach((m,i) => m.gasto = base[i] * (mod === MODS[0] ? 2 : 1));
    pressa = mod === MODS[2] ? 1.4 : 1;
    document.body.classList.remove('surto');
    aviso(`Hoje: ${mod[0]}, ${mod[1]}!`, true);
  };
  const acaba = fim;
  fim = venceu => {
    window.ultimosPontos = pontos;
    acaba(venceu);
    const novo = pontos > recorde;
    if (novo) { recorde = Math.round(pontos); try { localStorage.setItem('sono_rec', recorde); } catch (e) {} }
    document.body.classList.remove('surto');
    $('fimRelatorio').insertAdjacentHTML('afterbegin', `<div class="notaGeral"><b>${Math.round(pontos)} pontos</b><span>${novo ? '🏆 Novo recorde!' : `Faltaram ${recorde - Math.round(pontos)} pro recorde`}</span></div>`);
    $('btnDeNovo').textContent += ' (Enter)';
  };
  addEventListener('keydown', e => { if (estado === 'fim' && (e.key === 'Enter' || e.key === 'r')) { e.preventDefault(); $('btnDeNovo').click(); } });
  atualizacoes.push(dt => {
    if (stats.tarefasConcluidas > feitas) { feitas = stats.tarefasConcluidas; pontos += 100 * Math.max(1, combo); }
    if (surtos.length && minuto >= surtos[0] && liberado('caos')) {
      surtos.shift(); emSurto = true;
      proxMicrofonia = proxInterferencia = proxProjetorFalha = minuto;
      document.body.classList.add('surto');
      setTimeout(() => aviso('🚨 SURTO! Tudo falhando ao mesmo tempo!', true), 50);
      explosaoSom();
    } else if (emSurto && !microfonia && !interferencia && !projetorFalhando) {
      emSurto = false; pontos += 500; ganha(6); disparaPopup('SOBREVIVEU AO SURTO! +500');
      document.body.classList.remove('surto');
    }
    if (mod === MODS[1]) proxInterferencia = Math.min(proxInterferencia, minuto + 14);
    if (mod === MODS[3]) proxProjetorFalha = Math.min(proxProjetorFalha, minuto + 22);
    bate -= dt;
    if ((emSurto || paciencia < 35) && bate <= 0) { bip(62,.14,.5,'sine'); setTimeout(() => bip(55,.14,.35,'sine'), 160); bate = paciencia < 20 ? .5 : .85; }
    placar.textContent = modoMobile()
      ? `${Math.round(pontos)} pts${combo > 1 ? ` · ×${combo}` : ''}`
      : `${Math.round(pontos)} pts · combo ×${combo} · recorde ${recorde}`;
  });
})();
