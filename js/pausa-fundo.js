// ================= Pause: lista de desvantagens (infinito) e fade pro preto ao sair =================
(() => {
  const elP = document.getElementById('pauseMenu');
  // ---------- pause: lista de desvantagens no canto; fade pro preto só quando aperta Sair ----------
  const fade = document.createElement('div'); fade.id = 'fadePausa'; document.body.appendChild(fade);
  const desv = document.createElement('div'); desv.id = 'pauseDesv'; document.body.appendChild(desv);
  let aberto = false, saindo = false;
  new MutationObserver(() => {
    const agora = elP.classList.contains('aberta');
    if (agora === aberto) return;
    aberto = agora;
    if (agora && estado === 'pausado') {
      // desvantagens do modo infinito num canto
      const l = (modoJogo === 'infinito' && !window.modoCoop && !modoTutorial && window._maldicoes) ? _maldicoes.lista() : [];
      if (l.length) {
        desv.innerHTML = `<b>DESVANTAGENS (${l.length}):</b>` + l.map(id => { const m = _maldicoes.MALDICOES.find(x => x.id === id) || { ico: '❔', nome: id, desc: '' }; return `<div>— ${m.ico} <b>${m.nome}</b><span>${m.desc}</span></div>`; }).join('');
        desv.classList.add('on');
      }
    } else if (!agora) desv.classList.remove('on');
  }).observe(elP, { attributes: true, attributeFilter: ['class'] });
  // Sair: escurece tudo, troca pro menu por trás do preto e clareia de novo
  elP.addEventListener('click', e => {
    const b = e.target.closest('[data-sair]');
    if (!b || saindo) return;
    e.stopImmediatePropagation(); e.preventDefault();
    saindo = true; fade.className = 'escurece';
    setTimeout(() => {
      b.click();   // agora passa direto (saindo = true)
      saindo = false;
      fade.className = 'clareia';
      setTimeout(() => { if (fade.className === 'clareia') fade.className = ''; }, 700);
    }, 550);
  }, true);
})();
