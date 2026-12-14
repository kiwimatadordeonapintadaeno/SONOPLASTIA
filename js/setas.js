// ================= Setas que mostram onde está o problema =================
// Problema no lado que você está olhando: uma seta pulando em cima da coisa (⬇).
// Problema em outro lado: uma seta grande na beirada da tela mostrando pra que lado virar (toque nela pra virar).
(() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const LUGAR = {
    mixer: { lado: 0, pos: V(0.45, 1.05, -1.0) },
    receptor: { lado: 0, pos: V(-0.5, 1.12, -0.95) },
    frequencia: { lado: 0, pos: V(-0.5, 1.2, -0.95) },
    monitor: { lado: 1, pos: V(-1.5, 1.42, 0.2) },
    estojo: { lado: 1, pos: V(-1.28, 0.98, 0.62) },
    janela: { lado: -1, pos: V(1.76, 2.2, -0.6) },
    marombeiro: { lado: 0, pos: V(0.25, 1.9, -1.7) },
    pedrinho: { lado: 0, get pos() { const p = window._crianca && _crianca.pos(), v = V(0.4, 1.5, -1.62); if (p) { v.copy(p); v.y += 1.45; } return v; } },
    usb: { lado: 1, pos: V(-1.15, 1.24, 0.87) },
    pessoaJuju: { lado: 0, get pos() { const n = window._jujuNPC && _jujuNPC(), v = V(0, 2, -1.6); if (n && n.grupo) { n.grupo.getWorldPosition(v); v.y += 2.1; } return v; } },
    mauricio: { lado: 0, get pos() { const p = window._mauricio && _mauricio.pos(), v = V(0.35, 2, -1.6); if (p) { v.copy(p); v.y += 2.5; } return v; } },
    pessoaPendrive: { lado: 0, get pos() { const n = window._pendriveNPC && _pendriveNPC(), v = V(0, 2, -1.6); if (n && n.grupo) { n.grupo.getWorldPosition(v); v.y += 2.2; } return v; } },
    // quem pediu a caneta (a seta vai pra cima da pessoa quando a caneta já está na mão)
    pessoaCaneta: { lado: 0, get pos() { const n = pedidoCanetaNPC, v = V(0, 2, -1.6); if (n && n.grupo) { n.grupo.getWorldPosition(v); v.y += 2.1 * (n.escala || 1); } return v; } },
  };
  // a lista de problemas agora: [lugar, ícone]
  function problemas() {
    const l = [];
    if (typeof microfonia !== 'undefined' && microfonia) l.push(['mixer', '📢']);
    if (typeof interferencia !== 'undefined' && interferencia) l.push(['mixer', '⚡']);
    if (projetorFalhando) l.push(['monitor', '📺']);
    if (window.telaAzulAtiva) l.push(['monitor', '💻']);
    if (typeof disparoAtivo !== 'undefined' && disparoAtivo) l.push(['monitor', '🎵']);
    if (modoAta && telaAberta !== 'pc') l.push(['monitor', '📜']);
    if (window.homemNaJanela && !(window.janelaSilenciosa && janelaSilenciosa())) l.push(['janela', '🪟']);
    if (typeof halterAtivo !== 'undefined' && halterAtivo) l.push(['marombeiro', '💪']);
    if (mics.some((m, i) => (m.bateria <= 8 || m.temPilha === false) && !mutados['mic' + (i + 1)])) l.push(['receptor', '🔋']);
    if (window._freqAtiva && _freqAtiva()) l.push(['frequencia', '📶']);
    if (window._crianca) { const sc = _crianca.seta(); if (sc) l.push(sc); }
    if (window._mauricio) { const sm = _mauricio.seta(); if (sm) l.push(sm); }
    // caneta: primeiro o estojo; com a caneta na mão, a pessoa que pediu
    if (typeof pedidoCanetaNPC !== 'undefined' && pedidoCanetaNPC && pedidoCanetaNPC.chegou && !pedidoCanetaNPC.saindo) l.push([canetaNaMao ? 'pessoaCaneta' : 'estojo', '✏️']);
    // pedidos de quem já chegou na cabine: aponta onde se resolve
    for (const t of tarefas) {
      if (t.feita || !t.npc || !t.npc.chegou || !naVez(t.npc) || t.falso) continue;   // só quem está na vez
      if (t.tipo === 'telefone') { if (telaAberta !== 'telaJuju') l.push(['pessoaJuju', '📱']); continue; }
      if (t.tipo === 'pendrive') { const sp = window._pendriveSeta && _pendriveSeta(); if (sp) l.push(sp); continue; }
      if (categoriaPedido(t) === 'mesa') l.push(['mixer', '🎤']);
      else if (t.tipo === 'pregacao' && telaoAtual === t.telao) l.push(['mixer', '🎚️']);   // telão pronto: agora é na mesa
      else l.push(['monitor', '🖥️']);
    }
    return l;
  }

  const borda = { 1: document.createElement('button'), [-1]: document.createElement('button') };
  borda[1].className = 'setaBorda esq'; borda[-1].className = 'setaBorda dir';
  Object.entries(borda).forEach(([lado, b]) => {
    document.body.appendChild(b);
    b.addEventListener('click', e => {
      e.stopPropagation();
      if (telaAberta) fechaTelas();
      girar(+lado > 0 ? 1 : -1);
    });
  });
  window._setaInfo = { LUGAR, borda };
  const pulos = [];
  const pulo = i => { while (pulos.length <= i) { const d = document.createElement('div'); d.className = 'setaAqui'; document.body.appendChild(d); pulos.push(d); } return pulos[i]; };

  setInterval(() => {
    const on = estado === 'jogando' && !modoTutorial && !embaixoDaMesa && !window.reclamando && !(window.ehAndarilho && window.ehAndarilho());
    const lista = on ? problemas() : [];
    // lados que não estou olhando
    const outros = { 1: [], [-1]: [] };
    const aqui = new Map();
    for (const [lugar, ic] of lista) {
      const L = LUGAR[lugar];
      if (L.lado === passos && !telaAberta && Math.abs(alvo - atual) < 0.08) { if (!aqui.has(lugar)) aqui.set(lugar, []); if (!aqui.get(lugar).includes(ic)) aqui.get(lugar).push(ic); }
      else if (L.lado !== passos) {
        const dir = L.lado > passos ? 1 : -1;   // +1 = virar pra esquerda
        if (!outros[dir].includes(ic)) outros[dir].push(ic);
      }
    }
    for (const lado of [1, -1]) {
      const b = borda[lado], ics = outros[lado];
      b.classList.toggle('visivel', ics.length > 0);
      if (ics.length) { const h = `<span class="sbIcones">${ics.slice(0, 3).join('')}</span><span class="sbSeta">${lado > 0 ? '⬅' : '➡'}</span>`; if (b.innerHTML !== h) b.innerHTML = h; }
    }
    let i = 0;
    for (const [lugar, ics] of aqui) {
      const s = naTela(LUGAR[lugar].pos), d = pulo(i++);
      const ve = s.frente && s.x > 0 && s.x < innerWidth && s.y > 0 && s.y < innerHeight;
      d.style.display = ve ? 'block' : 'none';
      if (ve) { d.style.left = s.x + 'px'; d.style.top = s.y + 'px'; const h = `<span>${ics.slice(0, 3).join('')}</span>⬇`; if (d.innerHTML !== h) d.innerHTML = h; }
    }
    for (; i < pulos.length; i++) pulos[i].style.display = 'none';
  }, 100);
})();
