// ================= Cabos embaixo da mesa =================
// De vez em quando um cabo se solta (ou é ligado no lugar errado) embaixo da mesa de som e um canal fica mudo.
// Aparece o botão ❗⬇: a câmera desce pra baixo da mesa e você liga cada cabo na entrada da MESMA COR.
// Tudo certo: volta ao normal e você sobe de novo.
let caboProblema = null;     // { canal } enquanto tem cabo errado
let embaixoDaMesa = false;
(() => {
  const CORES = [
    { nome: 'vermelho', cor: '#ef4444' }, { nome: 'amarelo', cor: '#facc15' }, { nome: 'azul', cor: '#3b82f6' },
    { nome: 'verde', cor: '#22c55e' }, { nome: 'branco', cor: '#f1f5f9' },
  ];
  const NOME_CANAL = { pulpito: 'PÚLPITO', mic1: 'MIC 1', mic2: 'MIC 2', pc: 'COMPUTADOR' };
  let proxCabo = 22 + Math.random() * 20;
  registraImprevisto('cabo', () => caboProblema || embaixoDaMesa);

  // ---------- o que tem embaixo da mesa (3D) ----------
  const baixo = new THREE.Group(); scene.add(baixo);
  box(2.3, 0.012, 0.75, 0x2a2420, 0.25, 0.006, -1.05, baixo);                 // chão escurinho embaixo da mesa
  box(0.5, 0.05, 0.1, 0xf4f4f2, 0.0, 0.03, -1.2, baixo);                     // régua de tomadas
  for (let i = 0; i < 4; i++) box(0.05, 0.012, 0.035, 0x333333, -0.18 + i * 0.12, 0.058, -1.2, baixo);
  box(0.7, 0.32, 0.04, 0x1c1f24, 0.3, 0.42, -1.395, baixo);                  // caixa de conexões presa na frente da mesa
  for (let i = 0; i < 5; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), mat(parseInt(CORES[i].cor.slice(1), 16)));
    c.rotation.x = Math.PI / 2; c.position.set(0.06 + i * 0.12, 0.47, -1.37); baixo.add(c);
  }
  // emaranhado de cabos descendo da mesa
  [[0x111111, -0.5], [0xef4444, -0.2], [0xfacc15, 0.05], [0x3b82f6, 0.4], [0x22c55e, 0.7], [0x111111, 1.0], [0xf1f5f9, 0.55]].forEach(([cor, x], i) => {
    const pts = [new THREE.Vector3(x, 0.78, -1.3 + (i % 3) * 0.08), new THREE.Vector3(x + 0.1, 0.4, -1.1), new THREE.Vector3(x * 0.6, 0.06, -1.0 - (i % 2) * 0.15), new THREE.Vector3(0.0 + i * 0.03, 0.04, -1.2)];
    const tubo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.011, 5, false), mat(cor));
    baixo.add(tubo);
  });

  // ---------- botão ❗⬇ e o painel do minigame ----------
  const btn = document.createElement('button');
  btn.id = 'btnCabo'; btn.innerHTML = '<span class="bcIcone">❗<br>⬇</span><span class="bcTxt">Problema embaixo da mesa!</span>';
  document.body.appendChild(btn);
  const painel = document.createElement('div');
  painel.id = 'cabos'; painel.className = 'telaCabos';
  painel.innerHTML = `<div class="cabosTopo"><b>🔌 Ligue cada cabo na entrada da mesma cor</b><em id="cabosConta"></em><span id="cabosCanal"></span></div>
    <svg id="cabosSvg" viewBox="0 0 600 330"></svg>
    <div class="cabosRodape"><span id="cabosMsg">Arraste a ponta do cabo até a entrada certa.</span><button id="cabosSobe">⬆ Subir</button></div>`;
  document.body.appendChild(painel);
  const svg = painel.querySelector('#cabosSvg');
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, at, pai = svg) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); pai.appendChild(e); return e; };

  // estado do quebra-cabeça
  let n = 4, esq = [], dir = [], liga = [], arrasto = null, resolvido = false;
  // desvantagem Cabos Teimosos: arrumou, embaralha de novo (tem que arrumar 2 vezes)
  let rodadas = 1, feitas = 0;
  const mostraConta = () => { const c = document.getElementById('cabosConta'); c.textContent = rodadas > 1 ? `${feitas}/${rodadas}` : ''; c.style.display = rodadas > 1 ? '' : 'none'; };
  const LX = 90, RX = 510;
  const yDe = i => 50 + i * (240 / (n - 1));
  function sorteiaFios() {
    n = nd() >= 4 ? 5 : 4;
    const idx = [...Array(n).keys()];
    esq = [...idx].sort(() => Math.random() - 0.5);
    dir = [...idx].sort(() => Math.random() - 0.5);
    liga = esq.map(c => dir.indexOf(c));           // começa tudo certo...
    const quebrados = [...Array(n).keys()].sort(() => Math.random() - 0.5).slice(0, nd() <= 2 ? 2 : 3);
    // ...e estraga alguns: dois trocados de lugar (o amarelo ligado no azul, por ex.) e o resto solto
    if (quebrados.length >= 2 && Math.random() < 0.6) {
      const [a, b] = quebrados; [liga[a], liga[b]] = [liga[b], liga[a]];
      quebrados.slice(2).forEach(i => { liga[i] = -1; });
    } else quebrados.forEach(i => { liga[i] = -1; });
    resolvido = false;
  }
  const certo = i => liga[i] >= 0 && dir[liga[i]] === esq[i];
  function desenha() {
    svg.innerHTML = '';
    el('rect', { x: 8, y: 8, width: 584, height: 314, rx: 18, fill: '#1c1f24', stroke: '#3a3f47', 'stroke-width': 4 });
    [[24, 24], [576, 24], [24, 306], [576, 306]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 6, fill: '#555b64' }));
    el('text', { x: LX, y: 26, fill: '#9aa3ae', 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700 }).textContent = 'CABOS';
    el('text', { x: RX, y: 26, fill: '#9aa3ae', 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700 }).textContent = 'ENTRADAS DA MESA';
    // entradas (direita)
    dir.forEach((c, j) => {
      const y = yDe(j);
      el('rect', { x: RX - 4, y: y - 20, width: 70, height: 40, rx: 8, fill: '#2b2f36' });
      el('circle', { cx: RX, cy: y, r: 17, fill: '#0b0c0e', stroke: CORES[c].cor, 'stroke-width': 6, class: 'cbEntrada', 'data-j': j });
      el('rect', { x: RX + 24, y: y - 9, width: 34, height: 18, rx: 4, fill: CORES[c].cor });
    });
    // cabos (esquerda)
    esq.forEach((c, i) => {
      const y = yDe(i);
      let fx, fy, solto = false;
      if (arrasto && arrasto.i === i) { fx = arrasto.x; fy = arrasto.y; }
      else if (liga[i] >= 0) { fx = RX; fy = yDe(liga[i]); }
      else { fx = LX + 95; fy = y + 34; solto = true; }
      const meio = (LX + fx) / 2;
      const d = solto ? `M ${LX} ${y} C ${LX + 60} ${y}, ${fx - 20} ${fy + 30}, ${fx} ${fy}` : `M ${LX} ${y} C ${meio} ${y + 30}, ${meio} ${fy + 30}, ${fx} ${fy}`;
      el('path', { d, stroke: '#000', 'stroke-opacity': 0.45, 'stroke-width': 17, fill: 'none', 'stroke-linecap': 'round' });
      el('path', { d, stroke: CORES[c].cor, 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'round' });
      // ponta (o plugue) que dá pra arrastar
      el('circle', { cx: fx, cy: fy, r: solto || (arrasto && arrasto.i === i) ? 15 : 9, fill: CORES[c].cor, stroke: '#111', 'stroke-width': 3, class: 'cbPonta', 'data-i': i });
      if (liga[i] >= 0 && !(arrasto && arrasto.i === i)) el('text', { x: fx - 34, y: fy - 14, 'font-size': 16, 'text-anchor': 'middle' }).textContent = certo(i) ? '✅' : '❌';
      el('rect', { x: LX - 66, y: y - 16, width: 60, height: 32, rx: 6, fill: CORES[c].cor, stroke: '#111', 'stroke-width': 3 });
      el('circle', { cx: LX, cy: y, r: 11, fill: CORES[c].cor, stroke: '#111', 'stroke-width': 3, class: 'cbPonta', 'data-i': i });
    });
  }
  const ptSvg = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  svg.addEventListener('pointerdown', e => {
    if (resolvido) return;
    const alvo = e.target.closest('.cbPonta');
    let i = alvo ? +alvo.dataset.i : -1;
    const p = ptSvg(e);
    if (i < 0) {   // pegou perto de uma ponta (dedo grosso no celular)
      let melhor = 40;
      esq.forEach((c, k) => {
        const fx = liga[k] >= 0 ? RX : LX + 95, fy = liga[k] >= 0 ? yDe(liga[k]) : yDe(k) + 34;
        const d = Math.min(Math.hypot(p.x - fx, p.y - fy), Math.hypot(p.x - LX, p.y - yDe(k)));
        if (d < melhor) { melhor = d; i = k; }
      });
    }
    if (i < 0) return;
    e.preventDefault();
    arrasto = { i, x: p.x, y: p.y };
    if (liga[i] >= 0) { liga[i] = -1; bip(300, 0.04, 0.08, 'square'); }   // puxou o cabo da entrada
    try { svg.setPointerCapture(e.pointerId); } catch (er) {}
    desenha();
  });
  svg.addEventListener('pointermove', e => { if (!arrasto) return; const p = ptSvg(e); arrasto.x = p.x; arrasto.y = p.y; desenha(); });
  const solta = e => {
    if (!arrasto) return;
    const p = ptSvg(e), i = arrasto.i; arrasto = null;
    let j = -1, melhor = 42;
    dir.forEach((c, k) => { const d = Math.hypot(p.x - RX, p.y - yDe(k)); if (d < melhor) { melhor = d; j = k; } });
    if (j >= 0) {
      const outro = liga.indexOf(j); if (outro >= 0) liga[outro] = -1;   // tira o que estava ali
      liga[i] = j;
      if (dir[j] === esq[i]) { bip(880, 0.06, 0.12, 'sine'); setTimeout(() => bip(1320, 0.08, 0.1, 'sine'), 70); }
      else { bip(120, 0.18, 0.18, 'sawtooth'); shakeCamera(0.12); }
    }
    desenha(); confere();
  };
  svg.addEventListener('pointerup', solta); svg.addEventListener('pointercancel', solta);

  function confere() {
    if (resolvido || !esq.every((c, i) => certo(i))) return;
    resolvido = true;
    if (feitas + 1 < rodadas) {   // ainda não acabou: embaralha tudo de novo
      feitas++; mostraConta();
      bip(660, 0.06, 0.1, 'triangle');
      document.getElementById('cabosMsg').textContent = '😩 Ligou… e os cabos se embaralharam DE NOVO! Mais uma vez.';
      setTimeout(() => {
        if (!caboProblema) return;
        sorteiaFios(); arrasto = null; desenha();
        erroSom(); if (embaixoDaMesa) shakeCamera(0.15);
      }, 650);
      return;
    }
    feitas = rodadas; mostraConta();
    caboProblema = null;
    stats.problemasResolvidos++; combo++; ganha(3); okSom();
    disparaPopup(combo >= 2 ? `CABOS LIGADOS! ×${combo}` : 'CABOS LIGADOS!');
    document.getElementById('cabosMsg').textContent = '✅ Tudo ligado certinho! O som voltou.';
    painel.classList.add('ok');
    sobe(true);   // terminou: volta pra cima na hora
  }

  // ---------- descer / subir ----------
  let anim = null;   // { de, para, t }
  const POS_CIMA = () => ({ x: window.camX || 0, y: 1.35, z: 0, rx: -0.12 });
  const POS_BAIXO = { x: 0.3, y: 0.4, z: -0.42, rx: -0.2 };
  function desce() {
    if (!caboProblema || embaixoDaMesa || estado !== 'jogando' || window.modoCoop) return;
    if (telaAberta) fechaTelas();
    if (telaAberta || window.reclamando) return;
    embaixoDaMesa = true;
    passos = 0; alvo = 0; atualizaSetas();
    bip(420, 0.05, 0.08, 'triangle'); setTimeout(() => bip(300, 0.07, 0.08, 'triangle'), 90);
    anim = { de: POS_CIMA(), para: POS_BAIXO, t: 0, desc: true };
    telaAberta = 'cabos';
    painel.classList.remove('ok');
    document.getElementById('cabosCanal').textContent = caboProblema ? `🔇 ${NOME_CANAL[caboProblema.canal]} sem som` : '';
    document.getElementById('cabosMsg').textContent = 'Arraste a ponta do cabo até a entrada da mesma cor.';
    arrasto = null; desenha(); mostraConta();
    atualizaSetas();
  }
  function sobe(rapido) {
    if (!embaixoDaMesa) return;
    painel.classList.remove('aberta');
    arrasto = null;
    if (telaAberta === 'cabos') telaAberta = null;
    anim = rapido ? null : { de: { x: window.camX, y: window.camY, z: window.camZ, rx: camera.rotation.x }, para: { x: 0, y: 1.35, z: 0, rx: -0.12 }, t: 0, desc: false };
    if (rapido) { embaixoDaMesa = false; window.camX = 0; window.camY = 1.35; window.camZ = 0; camera.rotation.x = -0.12; }
    atualizaSetas();
  }
  btn.addEventListener('click', e => { e.stopPropagation(); desce(); });
  document.getElementById('cabosSobe').addEventListener('click', () => sobe());
  addEventListener('keydown', e => {
    if ((e.key === 'q' || e.key === 'Q') && caboProblema && !embaixoDaMesa) desce();
  });
  const fechaOrig = fechaTelas;
  fechaTelas = () => { if (telaAberta === 'cabos') { sobe(); return; } fechaOrig(); };
  const girarOrig = girar;
  girar = lado => { if (embaixoDaMesa) return; girarOrig(lado); };

  // ---------- o problema em si ----------
  const ativoOrig = canalAtivo;
  canalAtivo = c => (caboProblema && caboProblema.canal === c) ? false : ativoOrig(c);
  let tAlarme = 0;
  atualizacoes.push(dt => {
    // animação da câmera
    if (anim) {
      anim.t = Math.min(1, anim.t + dt / 0.55);
      const k = anim.t < 0.5 ? 2 * anim.t * anim.t : 1 - Math.pow(-2 * anim.t + 2, 2) / 2;
      const { de, para } = anim;
      window.camX = de.x + (para.x - de.x) * k; window.camY = de.y + (para.y - de.y) * k; window.camZ = de.z + (para.z - de.z) * k;
      camera.rotation.x = de.rx + (para.rx - de.rx) * k;
      if (anim.t >= 1) {
        if (anim.desc) painel.classList.add('aberta');
        else { embaixoDaMesa = false; window.camX = 0; window.camY = 1.35; window.camZ = 0; }
        anim = null;
      }
    } else if (embaixoDaMesa) { camera.rotation.x = POS_BAIXO.rx; alvo = atual = 0; }
    btn.classList.toggle('visivel', !!caboProblema && !embaixoDaMesa && estado === 'jogando');
    if (window.modoCoop || modoTutorial) return;
    if (!caboProblema && minuto >= proxCabo && minuto < 140 && liberado('cabo') && podeImprevisto('cabo')) quebra();
    if (caboProblema) {
      perde(1.4 * dt, null, embaixoDaMesa ? null : btn);
      tAlarme -= dt;
      if (tAlarme <= 0 && !embaixoDaMesa) { tAlarme = 2.2; bip(980, 0.06, 0.07, 'square'); setTimeout(() => bip(740, 0.08, 0.07, 'square'), 110); }
    }
  });

  // ---------- recomeço / fim ----------
  const resetOrig = resetarEstadoPartida;
  resetarEstadoPartida = (...a) => { caboProblema = null; sobe(true); btn.classList.remove('visivel'); proxCabo = 22 + Math.random() * 20; return resetOrig(...a); };
  (window.limpezas = window.limpezas || []).push(() => { caboProblema = null; sobe(true); btn.classList.remove('visivel'); });
  const fimOrig = fim;
  fim = (...a) => { const r = fimOrig(...a); caboProblema = null; sobe(true); btn.classList.remove('visivel'); return r; };

  (window._agenda = window._agenda || {}).cabo = m => { proxCabo = m; };
  function quebra(canalQuer) {
    if (caboProblema) return false;
    const canal = canalQuer || sorteia(['pulpito', 'mic1', 'mic2', 'pc']);
    caboProblema = { canal };
    rodadas = window.maldicao && maldicao('cabos2') ? 2 : 1; feitas = 0;
    sorteiaFios();
    proxCabo = minuto + (38 + Math.random() * 30) * (1 + 0.2 * nivel('fita'));   // loja: Fita nos Cabos
    erroSom();
    aviso(`🔌 Deu problema nos cabos embaixo da mesa! ${NOME_CANAL[canal]} sem som. Aperte o ❗⬇`, true);
    apresenta('cabo', 'Problema nos CABOS: aperte o botão ❗⬇' + (modoMobile() ? '' : ' (ou Q)') + ' pra descer embaixo da mesa e ligue cada cabo na entrada da MESMA COR.');
    return true;
  }
  window._cabos = { quebra, forca: () => { proxCabo = 0; }, desce, sobe, estado: () => ({ caboProblema, embaixoDaMesa, esq, dir, liga, n }), resolve: () => { feitas = Math.max(feitas, rodadas - 1); resolvido = false; liga = esq.map(c => dir.indexOf(c)); desenha(); confere(); }, liga: (i, j) => { liga[i] = j; desenha(); confere(); } };
})();
