// ================= Aparelho de FREQUÊNCIA (o 3º em cima dos receptores) =================
// Uma telinha azul com a onda da frequência. De vez em quando ela dispara: a onda fica alta e
// instável, a tela pisca vermelho/branco e apita. Toque nele e arraste a manete pra cima/baixo
// até a frequência ficar na faixa verde por um tempinho: estabilizou.
(() => {
  // ---------- o aparelho na mesa ----------
  const cv = document.createElement('canvas'); cv.width = 160; cv.height = 56;
  const cx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  const g = new THREE.Group();
  const corpo = box(0.36, 0.07, 0.2, 0x34363b, 0, 0, 0.05, g);
  const tela3d = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.05), new THREE.MeshBasicMaterial({ map: tex }));
  tela3d.position.set(-0.04, 0, 0.152); g.add(tela3d);
  const led = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.014), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  led.position.set(0.12, 0.012, 0.152); g.add(led);
  const botao = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 12), mat(0xd4d4d8));
  botao.rotation.x = Math.PI / 2; botao.position.set(0.12, -0.014, 0.152); g.add(botao);
  g.position.set(-0.5, 1.05, -0.95); g.rotation.y = 0.15;
  mesaSom.add(g);
  clicavel(corpo, 'frequencia');

  // ---------- estado ----------
  // a frequência certa é uma altura escondida da manete: quanto mais perto, mais verde e mais calma a onda,
  // e menos chiado. Tem que achar o ponto EXATO e segurar um pouquinho.
  let ativo = false, proxFreq = 30, t = 0, alvo = 0.5, manete = 0.5, prog = 0, tBip = 0;
  const EXATO = 0.035, LONGE = 0.4;
  const dist = () => Math.abs(manete - alvo);
  const qualidade = () => ativo ? Math.max(0, Math.min(1, 1 - (dist() - EXATO) / (LONGE - EXATO))) : 1;   // 0 = vermelho, 1 = verde
  const noPonto = () => dist() <= EXATO;
  registraImprevisto('frequencia', () => ativo);
  window._freqAtiva = () => ativo;
  (window._agenda = window._agenda || {}).frequencia = m => { proxFreq = m; };

  // ---------- chiado (ruído que some conforme você acerta) ----------
  let ruido = null;
  function chiado(vol) {
    try {
      const c = ctxAudio; if (!c) return;
      if (!ruido) {
        const buf = c.createBuffer(1, c.sampleRate * 1.5, c.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
        const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.7;
        const g = c.createGain(); g.gain.value = 0;
        src.connect(f); f.connect(g); g.connect(typeof master !== 'undefined' ? master : c.destination); src.start();
        ruido = { g, f };
      }
      ruido.g.gain.setTargetAtTime(vol, c.currentTime, 0.05);
      ruido.f.frequency.setTargetAtTime(1200 + vol * 6000, c.currentTime, 0.1);
    } catch (e) {}
  }

  function dispara() {
    ativo = true; prog = 0; t = 0;
    alvo = 0.15 + Math.random() * 0.7;
    apresenta('frequencia', 'FREQUÊNCIA INSTÁVEL: toque no aparelho em cima dos receptores e mova a manete até a tela ficar VERDE.');
    aviso('📶 A frequência disparou! Toque no aparelho em cima dos receptores.', true);
    try { erroSom(); } catch (e) {}
    atualizaSetas();
  }
  function estabiliza() {
    ativo = false; chiado(0);
    stats.problemasResolvidos++; combo++; ganha(3); okSom();
    disparaPopup(combo >= 2 ? `FREQUÊNCIA OK! ×${combo}` : 'FREQUÊNCIA ESTÁVEL! 📶');
    proxFreq = minuto + (proxCooldownImprevisto() + 10) * (1 + 0.2 * nivel('antena'));   // loja: Antena Nova
    tela.classList.add('ok');
    setTimeout(() => { tela.classList.remove('ok'); if (telaAberta === 'telaFreq') fechaTelas(); }, 700);
    atualizaSetas();
  }

  // ---------- telinha 3D ----------
  function desenha3d() {
    const W = cv.width, H = cv.height, pisca = ativo && Math.floor(performance.now() / 220) % 2 === 0;
    cx.fillStyle = ativo ? (pisca ? '#dc2626' : '#f8fafc') : '#1d4ed8'; cx.fillRect(0, 0, W, H);
    cx.strokeStyle = ativo ? (pisca ? '#fff' : '#dc2626') : '#93c5fd'; cx.lineWidth = 3; cx.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const y = ativo ? H / 2 + (Math.sin(x * 0.3 + t * 14) * 0.6 + (Math.random() - 0.5) * 0.8) * H * 0.4 : H / 2 + Math.sin(x * 0.09 + t * 4) * H * 0.14;
      x ? cx.lineTo(x, y) : cx.moveTo(x, y);
    }
    cx.stroke();
    tex.needsUpdate = true;
    led.material.color.setHex(ativo ? (pisca ? 0xef4444 : 0xffffff) : 0x22c55e);
  }

  // ---------- minijogo: só a manete ----------
  const tela = document.createElement('div');
  tela.className = 'tela'; tela.id = 'telaFreq';
  tela.innerHTML = `<div class="fqCaixa">
    <div class="fqTopo"><b>📶 Frequência</b><span id="fqStatus">CHIANDO</span></div>
    <div class="fqMeio">
      <canvas id="fqOnda" width="420" height="220"></canvas>
      <div class="fqTrilho" id="fqTrilho"><div class="fqManete" id="fqManete"><span>☰</span></div></div>
    </div>
    <div class="fqBarra"><i id="fqProg"></i></div>
    <div class="fqDica" id="fqDica">↕️ Mova a manete pra <b>cima</b> e pra <b>baixo</b>. Quanto mais perto do ponto certo, mais <b style="color:#4ade80">verde</b> e mais calma fica a linha. Ache o ponto exato!</div>
    <button id="fqFecha">✖ Fechar</button>
  </div>`;
  document.body.appendChild(tela);
  const onda = tela.querySelector('#fqOnda'), ox = onda.getContext('2d');
  const trilho = tela.querySelector('#fqTrilho'), elManete = tela.querySelector('#fqManete');
  tela.querySelector('#fqFecha').addEventListener('click', () => fechaTelas());
  tela.addEventListener('pointerdown', e => { if (e.target === tela) fechaTelas(); });
  let arrastando = false;
  const pelaPosicao = e => { const r = trilho.getBoundingClientRect(); manete = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height)); vistoDica(); };
  trilho.addEventListener('pointerdown', e => { arrastando = true; try { trilho.setPointerCapture(e.pointerId); } catch (er) {} pelaPosicao(e); e.preventDefault(); });
  trilho.addEventListener('pointermove', e => { if (arrastando) pelaPosicao(e); });
  ['pointerup', 'pointercancel'].forEach(ev => trilho.addEventListener(ev, () => { arrastando = false; }));
  tela.addEventListener('wheel', e => { manete = Math.max(0, Math.min(1, manete - Math.sign(e.deltaY) * 0.02)); vistoDica(); e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => {
    if (telaAberta !== 'telaFreq') return;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { manete = Math.min(1, manete + 0.02); vistoDica(); }
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { manete = Math.max(0, manete - 0.02); vistoDica(); }
  });
  let dicaVista = false; try { dicaVista = localStorage.getItem('sono_freq_dica2') === '1'; } catch (e) {}
  function vistoDica() { if (dicaVista) return; dicaVista = true; try { localStorage.setItem('sono_freq_dica2', '1'); } catch (e) {} setTimeout(() => tela.classList.remove('primeira'), 1500); }

  window.clicaFrequencia = () => {
    if (estado !== 'jogando') return;
    if (!ativo) { aviso('📶 A frequência está estável.', false, true); return; }
    telaAberta = 'telaFreq'; tela.classList.add('aberta'); tela.classList.toggle('primeira', !dicaVista);
    manete = alvo > 0.5 ? 0.08 : 0.92;   // começa longe do ponto certo
    atualizaSetas();
  };
  const mistura = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  function desenhaMinijogo() {
    const W = onda.width, H = onda.height, q = qualidade(), certo = noPonto();
    const fundo = mistura([127, 29, 29], [21, 128, 61], q), linha = mistura([254, 202, 202], [187, 247, 208], q);
    ox.fillStyle = `rgb(${fundo})`; ox.fillRect(0, 0, W, H);
    ox.strokeStyle = '#ffffff14'; ox.lineWidth = 1;
    for (let y = 22; y < H; y += 22) { ox.beginPath(); ox.moveTo(0, y); ox.lineTo(W, y); ox.stroke(); }
    // a linha: bagunçada e alta longe do ponto; perto, vai acalmando até ficar uma ondinha tranquila
    const caos = certo ? 0 : 1 - q, amp = 8 + caos * 90, f = 0.035 + caos * 0.12;
    ox.strokeStyle = `rgb(${linha})`; ox.lineWidth = 3; ox.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const y = H / 2 + Math.sin(x * f + t * (4 + caos * 14)) * amp * (0.6 + 0.4 * Math.sin(x * 0.02 + t * 3)) + (Math.random() - 0.5) * caos * 46;
      x ? ox.lineTo(x, y) : ox.moveTo(x, y);
    }
    ox.stroke();
    elManete.style.bottom = (manete * 100) + '%';
    trilho.style.setProperty('--q', q.toFixed(2));
    tela.querySelector('#fqProg').style.width = (prog * 100) + '%';
    const st = tela.querySelector('#fqStatus');
    const txt = !ativo ? 'ESTÁVEL ✔' : certo ? 'NO PONTO! SEGURA…' : q > 0.75 ? 'QUASE…' : q > 0.4 ? 'ESQUENTANDO' : 'CHIANDO';
    if (st.textContent !== txt) st.textContent = txt;
    st.className = !ativo || certo ? 'bom' : q > 0.6 ? 'meio' : 'ruim';
  }

  // ---------- o tempo ----------
  atualizacoes.push(dt => {
    t += dt;
    if (!ativo && minuto >= proxFreq && liberado('frequencia') && podeImprevisto('frequencia') && !modoTutorial) dispara();
    if (ativo) {
      if (telaAberta === 'telaFreq') prog = Math.max(0, Math.min(1, prog + (noPonto() ? dt * (1 + 2.6 * prog) : -dt * 0.8)));
      if (prog >= 1) { estabiliza(); return; }
      perde((nd() >= 7 ? 1.3 : 1) * dt);
      tBip -= dt;
      if (telaAberta !== 'telaFreq' && tBip <= 0) { tBip = 1.6; try { bip(1400, 0.05, 0.05, 'square'); setTimeout(() => bip(1700, 0.05, 0.05, 'square'), 90); } catch (e) {} }
    }
    chiado(ativo && telaAberta === 'telaFreq' ? (noPonto() ? 0 : 0.02 + (1 - qualidade()) * 0.16) : 0);
  });
  // o aparelho só existe no cenário depois que a frequência foi apresentada (noite em que ela libera)
  const mostra = () => { let v = false; try { v = estado !== 'inicio' && liberado('frequencia'); } catch (e) {} if (g.visible !== v) g.visible = v; };
  g.visible = false;
  setInterval(() => {
    mostra();
    if (estado !== 'jogando' && ruido) chiado(0);
    if (estado === 'inicio') return;
    desenha3d();
  }, 60);
  // o minijogo aberto desenha a cada quadro (a barra anda lisinha)
  (function quadro() { if (telaAberta === 'telaFreq' && estado !== 'inicio') desenhaMinijogo(); requestAnimationFrame(quadro); })();
  desenha3d();

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = (...a) => {
    ativo = false; prog = 0; proxFreq = 20 + Math.random() * 25; chiado(0);
    tela.classList.remove('aberta', 'ok'); if (telaAberta === 'telaFreq') telaAberta = null;
    const r = zera(...a); desenha3d(); mostra(); return r;
  };
  window._freq = { dispara, estabiliza, ativo: () => ativo, alvo: () => alvo, set: v => { manete = v; }, prog: () => prog, qualidade };   // pra testes
})();
