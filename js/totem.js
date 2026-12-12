// ================= Totem: o microfone dourado que te traz de volta =================
// Comprado na loja (2250 moedas). Quando você perde, a tela de derrota aparece, trava, e o totem
// quebra ela em pedaços; o culto continua com metade da paciência. Vale uma vez por noite (não funciona no online).
(() => {
  let usado = false;

  const css = document.createElement('style');
  css.textContent = `
  #totemTela{position:fixed;inset:0;z-index:9000;pointer-events:all;overflow:hidden}
  #totemTela .ttFundo{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#3b2a0688,#000c 75%);opacity:0;transition:opacity .35s}
  #totemTela.on .ttFundo{opacity:1}
  #totemTela .ttRaios{position:absolute;left:50%;top:50%;width:160vmax;height:160vmax;margin:-80vmax 0 0 -80vmax;
    background:repeating-conic-gradient(from 0deg,#fde04733 0 6deg,transparent 6deg 18deg);opacity:0;animation:ttGira 6s linear infinite;transition:opacity .5s}
  #totemTela.on .ttRaios{opacity:1}
  @keyframes ttGira{to{transform:rotate(360deg)}}
  #totemTela .ttMic{position:absolute;left:50%;top:46%;width:min(34vmin,240px);height:min(34vmin,240px);transform:translate(-50%,-50%) scale(0);
    filter:drop-shadow(0 0 24px #facc15) drop-shadow(0 0 60px #f59e0b);transition:transform .55s cubic-bezier(.2,1.6,.4,1)}
  #totemTela.on .ttMic{transform:translate(-50%,-50%) scale(1)}
  #totemTela .ttMic.bate{animation:ttBate .35s ease-out}
  @keyframes ttBate{0%{transform:translate(-50%,-50%) scale(1.35)}100%{transform:translate(-50%,-50%) scale(1)}}
  #totemTela .ttMic svg{width:100%;height:100%}
  #totemTela .ttTxt{position:absolute;left:0;right:0;top:calc(46% + min(19vmin,135px));text-align:center;font:900 clamp(22px,5vmin,44px) system-ui,sans-serif;
    color:#fde047;text-shadow:0 0 18px #f59e0b,0 3px 0 #78350f;letter-spacing:2px;opacity:0;transform:scale(.6);transition:all .4s .25s}
  #totemTela.on .ttTxt{opacity:1;transform:none}
  #totemTela svg.ttRachas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  #totemTela svg.ttRachas path{fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;filter:drop-shadow(0 0 3px #fff8);
    stroke-dasharray:var(--l);stroke-dashoffset:var(--l);animation:ttRacha .28s ease-out forwards}
  @keyframes ttRacha{to{stroke-dashoffset:0}}
  #totemTela .ttCaco{position:absolute;inset:0;background-size:100% 100%;will-change:transform,opacity;
    box-shadow:inset 0 0 0 2px #ffffff55}
  #totemTela .ttCacos{position:absolute;inset:0;pointer-events:none}
  #totemTela .ttCaco{position:fixed;inset:0;display:grid!important;margin:0}
  #fim.congelado,#fim.congelado *{animation:none!important;transition:none!important}
  #totemTela .ttFlash{position:absolute;inset:0;background:radial-gradient(circle,#fff,#fde047 40%,transparent 75%);opacity:0;pointer-events:none}
  `;
  document.head.appendChild(css);

  function somTotem(t0 = 0) {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => bip(f, 0.35, 0.12, 'triangle'), t0 + i * 110));
  }
  function somVidro() {
    try {
      const t = ctxAudio.currentTime, n = ctxAudio.createBufferSource();
      const buf = ctxAudio.createBuffer(1, ctxAudio.sampleRate * 0.9, ctxAudio.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5) * (Math.random() < 0.08 ? 1 : 0.35);
      const hp = ctxAudio.createBiquadFilter(), g = ctxAudio.createGain();
      n.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 2200; g.gain.value = 0.9;
      n.connect(hp); hp.connect(g); g.connect(ctxAudio.destination); n.start(t);
    } catch (e) {}
    [2600, 3400, 4100, 3000].forEach((f, i) => setTimeout(() => bip(f, 0.08, 0.06, 'sine'), 40 + i * 70));
  }

  // pedaços da tela: leque de triângulos saindo de um ponto de impacto, cortados num anel
  function geraCacos(cx, cy) {
    const borda = [];
    const N = 14;
    for (let i = 0; i < N; i++) {
      const a = (i + Math.random() * 0.6) / N * Math.PI * 2;
      const dx = Math.cos(a), dy = Math.sin(a);
      // até onde o raio encosta na borda (0..100)
      const tx = dx > 0 ? (100 - cx) / dx : dx < 0 ? -cx / dx : 1e9;
      const ty = dy > 0 ? (100 - cy) / dy : dy < 0 ? -cy / dy : 1e9;
      const t = Math.min(tx, ty);
      borda.push([cx + dx * t, cy + dy * t, a]);
    }
    const cantos = [[0, 0], [100, 0], [100, 100], [0, 100]].map(([x, y]) => [x, y, Math.atan2(y - cy, x - cx)]);
    const pts = borda.map(p => [p[0], p[1], (p[2] + Math.PI * 2) % (Math.PI * 2)]);
    cantos.forEach(c => pts.push([c[0], c[1], (c[2] + Math.PI * 2) % (Math.PI * 2)]));
    pts.sort((a, b) => a[2] - b[2]);
    const cacos = [], rachas = [];
    const k = 0.32 + Math.random() * 0.1;
    const meio = p => [cx + (p[0] - cx) * (k + (Math.random() - 0.5) * 0.12), cy + (p[1] - cy) * (k + (Math.random() - 0.5) * 0.12)];
    const mids = pts.map(meio);
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length;
      const a = pts[i], b = pts[j], ma = mids[i], mb = mids[j];
      cacos.push([[cx, cy], ma, mb]);
      cacos.push([ma, a, b, mb]);
      rachas.push([[cx, cy], ma, a]);
      rachas.push([ma, mb]);
    }
    return { cacos, rachas };
  }


  // ---------- a tela de derrota "de mentira": igual à de verdade, mas não salva nada ----------
  const fmt = n => Math.round(n).toLocaleString('pt-BR');
  let salvoFim = null;
  function mostraDerrota() {
    const fimEl = document.getElementById('fim');
    const frag = document.createDocumentFragment();
    while (fimEl.firstChild) frag.appendChild(fimEl.firstChild);
    salvoFim = { frag, cls: fimEl.className, pe: fimEl.style.pointerEvents };
    const c = window._pontos ? window._pontos.calcula() : { itens: [], total: 0 };
    const inf = modoJogo === 'infinito' && !window.modoCoop;
    const lsN = k => { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } };
    const antes = inf && noite > 1 ? lsN('sono_ptsRun') : 0, rec = inf ? lsN('sono_recInf') : 0;
    const total = antes + (c.total || 0), max = Math.max(rec, total, 1);
    const linhas = (c.itens || []).filter(l => l[1] > 0).slice(0, 4).map(l => `<div class="vis"><span>${l[0]}</span><b>+${fmt(l[1])}</b></div>`).join('');
    fimEl.className = 'tela capa cine cinePerdeu aberta totemFalso';
    fimEl.style.pointerEvents = 'none';
    fimEl.innerHTML = `<div class="cineTit"><h2>VOCÊ PERDEU</h2><small>NOITE ${noite}</small></div>
      <div class="caixa">
        <p class="cineVis">A igreja perdeu a paciência com o som…</p>
        <div class="relatorio cineVis">
          <div class="ptsBloco${inf ? '' : ' semBarra'} cineVis"><div class="ptsTopo"><div class="ptsAtual"><small>${inf ? 'PONTOS (SOMA DAS NOITES)' : 'PONTOS'}</small><b>${fmt(antes)}</b></div>${inf ? `<div class="ptsRec"><small>🏁 RECORDE</small><b>${rec ? fmt(rec) : '—'}</b></div>` : ''}</div>
            ${inf ? `<div class="ptsBarra"><i style="width:${antes / max * 100}%"></i><span class="ptsBand" style="left:${rec ? rec / max * 100 : 100}%">🏁</span><em class="ptsFrente"></em></div>` : ''}
            <div class="ptsLinhas">${linhas}</div></div>
          <div class="fimMoedas fimPerdeu cineVis"><div class="fmGanho">💀 ${inf ? 'Você perdeu tudo!' : 'Não foi dessa vez…'}</div></div>
        </div>
        <button class="cineVis">Jogar de novo</button><button class="btnSecundario cineVis">Menu inicial</button>
      </div>`;
    requestAnimationFrame(() => fimEl.querySelector('.cineTit').classList.add('on'));
    try { erroSom(); bip(110, 0.6, 0.18, 'sawtooth'); } catch (e) {}
    if (typeof shakeCamera === 'function') shakeCamera(0.5);
    setTimeout(() => fimEl.classList.add('sobe'), 1000);
    // os pontos sobem até onde chegou
    const t0 = performance.now() + 1300, num = () => fimEl.querySelector('.ptsAtual b'), barra = fimEl.querySelector('.ptsBarra i');
    const sobe = agora => {
      if (!fimEl.classList.contains('totemFalso') || fimEl.classList.contains('congelado')) return;
      const k = Math.max(0, Math.min(1, (agora - t0) / 1100)), v = antes + (total - antes) * (1 - Math.pow(1 - k, 2));
      if (num()) num().textContent = fmt(v);
      if (barra) barra.style.width = v / max * 100 + '%';
      if (k < 1) requestAnimationFrame(sobe);
    };
    requestAnimationFrame(sobe);
    return fimEl;
  }
  function devolveFim() {
    if (!salvoFim) return;
    const fimEl = document.getElementById('fim');
    fimEl.innerHTML = ''; fimEl.appendChild(salvoFim.frag);
    fimEl.className = salvoFim.cls; fimEl.style.pointerEvents = salvoFim.pe; fimEl.style.background = ''; fimEl.style.filter = '';
    salvoFim = null;
  }


  function limpaProblemas() {
    try { microfonia = null; microfoniaSom(false); proxMicrofonia = Math.max(proxMicrofonia, minuto + 6); } catch (e) {}
    try { interferencia = null; interferenciaSom(false); proxInterferencia = Math.max(proxInterferencia, minuto + 6); } catch (e) {}
    try { if (projetorFalhando) setFalhaProjetor(false); } catch (e) {}
    try { if (window._janelaRede && window._janelaRede.some) window._janelaRede.some(18); } catch (e) {}
    try { if (typeof limpaStalker === 'function') limpaStalker(); } catch (e) {}
    try { if (typeof fechaTodosAnuncios === 'function') fechaTodosAnuncios(); } catch (e) {}
    try { document.body.classList.remove('modo67'); } catch (e) {}
    try { tarefas.forEach(t => { if (!t.feita) t.prazo = Math.max(t.prazo, 12); }); } catch (e) {}
    try { fechaTelas(); } catch (e) {}
  }

  function revive() {
    usado = true;
    estado = 'jumpscare';                       // congela o jogo durante a animação
    try { paraPlayback(); microfoniaSom(false); interferenciaSom(false); } catch (e) {}
    try { fechaTelas(); } catch (e) {}
    // 1) aparece a tela de derrota normal (título, pontos, barra…)
    const fimEl = mostraDerrota();
    // 2) ela trava: congela, perde a cor… e o totem aparece pra quebrar ela
    setTimeout(() => {
      fimEl.style.background = getComputedStyle(fimEl).backgroundColor;
      fimEl.classList.add('congelado');
      fimEl.style.filter = 'grayscale(.55) brightness(.85)';
      try { bip(70, 0.25, 0.2, 'square'); setTimeout(() => bip(52, 0.3, 0.18, 'square'), 120); } catch (e) {}
      if (navigator.vibrate) navigator.vibrate(80);
      setTimeout(() => quebra(fimEl), 650);
    }, 3300);
  }
  function quebra(fimEl) {
    window.conquista && window.conquista('totem');
    const cx = 50, cy = 46;
    const { cacos, rachas } = geraCacos(cx, cy);

    const tela = document.createElement('div');
    tela.id = 'totemTela';
    tela.innerHTML = `<div class="ttFundo"></div><div class="ttRaios"></div>
      <div class="ttMic">${(window.ICO_TOTEM || '').replace(/gTot/g, 'gTotVolta')}</div><div class="ttTxt">TOTEM!</div><div class="ttFlash"></div>`;
    document.body.appendChild(tela);
    requestAnimationFrame(() => tela.classList.add('on'));
    somTotem();
    if (navigator.vibrate) navigator.vibrate([60, 60, 60]);

    // 1) o totem bate e a tela racha
    setTimeout(() => {
      const mic = tela.querySelector('.ttMic');
      mic.classList.remove('bate'); void mic.offsetWidth; mic.classList.add('bate');
      const W = innerWidth, H = innerHeight;
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('class', 'ttRachas'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      rachas.forEach((r, i) => {
        const p = document.createElementNS(ns, 'path');
        const d = r.map((q, k) => (k ? 'L' : 'M') + (q[0] * W / 100).toFixed(1) + ' ' + (q[1] * H / 100).toFixed(1)).join(' ');
        p.setAttribute('d', d);
        let l = 0; for (let k = 1; k < r.length; k++) l += Math.hypot((r[k][0] - r[k - 1][0]) * W / 100, (r[k][1] - r[k - 1][1]) * H / 100);
        p.style.setProperty('--l', Math.ceil(l));
        p.style.animationDelay = (i % 2 ? 0.12 : 0) + Math.random() * 0.1 + 's';
        svg.appendChild(p);
      });
      tela.appendChild(svg);
      somVidro();
      if (typeof shakeCamera === 'function') shakeCamera(0.35);
      if (navigator.vibrate) navigator.vibrate([120, 40, 200]);
    }, 900);

    // 2) os cacos voam e o jogo aparece por trás
    setTimeout(() => {
      tela.querySelector('.ttFundo').style.opacity = 0;
      tela.querySelector('.ttRaios').style.opacity = 0;
      tela.querySelector('.ttMic').style.cssText += ';transition:transform .5s,opacity .5s;transform:translate(-50%,-50%) scale(2.2);opacity:0';
      tela.querySelector('.ttTxt').style.opacity = 0;
      const svg = tela.querySelector('svg.ttRachas'); if (svg) svg.style.display = 'none';
      const fl = tela.querySelector('.ttFlash');
      fl.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 650, easing: 'ease-out', fill: 'forwards' });
      // os cacos SÃO a tela de derrota: voam e deixam o jogo à vista
      const fundoCacos = document.createElement('div'); fundoCacos.className = 'ttCacos'; tela.insertBefore(fundoCacos, tela.firstChild);
      cacos.forEach(poly => {
        const c = fimEl.cloneNode(true);      // cada caco é um pedaço da tela de derrota
        c.classList.add('ttCaco');
        c.style.clipPath = 'polygon(' + poly.map(q => q[0].toFixed(2) + '% ' + q[1].toFixed(2) + '%').join(',') + ')';
        const cx0 = fimEl.querySelector('.caixa'), cc = c.querySelector('.caixa');
        if (cx0 && cc) cc.scrollTop = cx0.scrollTop;
        fundoCacos.appendChild(c);
        const mx = poly.reduce((s, q) => s + q[0], 0) / poly.length, my = poly.reduce((s, q) => s + q[1], 0) / poly.length;
        const dx = mx - cx, dy = my - cy, dist = Math.hypot(dx, dy) || 1;
        const forca = 30 + Math.random() * 40;
        const vx = dx / dist * forca, vy = dy / dist * forca * 0.6 - 10;
        const rot = (Math.random() - 0.5) * 140;
        const dur = 900 + Math.random() * 500;
        c.style.transformOrigin = `${mx}% ${my}%`;
        c.animate([
          { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
          { transform: `translate(${vx * 0.45}vw,${vy * 0.45 + 6}vh) rotate(${rot * 0.5}deg) scale(1.03)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${vx}vw,${vy + 70}vh) rotate(${rot}deg) scale(.9)`, opacity: 0 },
        ], { duration: dur, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' });
      });
      fundoCacos.querySelectorAll('.caixa').forEach((cc, i) => { const o = fimEl.querySelector('.caixa'); if (o) cc.scrollTop = o.scrollTop; });
      devolveFim();
      tela.style.pointerEvents = 'none';
      somTotem(0);
    }, 1550);

    // 3) volta o jogo
    setTimeout(() => {
      limpaProblemas();
      paciencia = Math.max(paciencia, noite >= 7 ? 25 : 50);   // na noite 7 ele volta fraquinho
      estado = 'jogando';
      try { atualizaSetas(); } catch (e) {}
      try { disparaPopup('🏆 TOTEM! Você voltou!'); } catch (e) {}
      try { aviso('🏆 O Totem te salvou! Ele só vale 1 vez por noite.', false, true); } catch (e) {}
    }, 1700);
    setTimeout(() => tela.remove(), 3300);
  }

  const fimOriginal = fim;
  fim = function (venceu) {
    if (!venceu && !usado && temItem('totem') && !window.modoCoop && !modoTutorial && estado !== 'fim') {
      revive();
      return;
    }
    return fimOriginal.apply(this, arguments);
  };

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = function () {
    usado = false;
    const t = document.getElementById('totemTela'); if (t) t.remove();
    devolveFim();
    return zera.apply(this, arguments);
  };

  window._totem = { usado: () => usado, revive };
})();
