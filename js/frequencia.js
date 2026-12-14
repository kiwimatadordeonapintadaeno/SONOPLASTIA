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
  let ativo = false, proxFreq = 30, t = 0, desvio = 0, alvoDesvio = 0, manete = 0.5, prog = 0, tBip = 0, feitoEm = 0;
  const FAIXA = 0.1;   // metade da faixa verde (em volta do meio)
  const nivelAgora = () => Math.max(0, Math.min(1, manete + desvio));
  registraImprevisto('frequencia', () => ativo);
  window._freqAtiva = () => ativo;
  (window._agenda = window._agenda || {}).frequencia = m => { proxFreq = m; };

  function dispara() {
    ativo = true; prog = 0; t = 0;
    desvio = 0.32 + Math.random() * 0.12; alvoDesvio = desvio;   // começa lá no alto
    apresenta('frequencia', 'FREQUÊNCIA INSTÁVEL: toque no aparelho de cima dos receptores e arraste pra cima/baixo até ficar no VERDE.');
    aviso('📶 A frequência disparou! Toque no aparelho em cima dos receptores.', true);
    try { erroSom(); } catch (e) {}
    atualizaSetas();
  }
  function estabiliza() {
    ativo = false; feitoEm = performance.now();
    stats.problemasResolvidos++; combo++; ganha(3, 'frequencia'); okSom();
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
    const amp = ativo ? (0.25 + nivelAgora() * 0.7) * H / 2 : H * 0.14, f = ativo ? 0.16 + nivelAgora() * 0.2 : 0.09;
    for (let x = 0; x <= W; x += 3) {
      const y = H / 2 + Math.sin(x * f + t * (ativo ? 14 : 4)) * amp * (ativo ? 0.7 + 0.3 * Math.sin(x * 0.05 + t * 9) : 1);
      x ? cx.lineTo(x, y) : cx.moveTo(x, y);
    }
    cx.stroke();
    tex.needsUpdate = true;
    led.material.color.setHex(ativo ? (pisca ? 0xef4444 : 0xffffff) : 0x22c55e);
  }

  // ---------- minijogo ----------
  const tela = document.createElement('div');
  tela.className = 'tela'; tela.id = 'telaFreq';
  tela.innerHTML = `<div class="fqCaixa">
    <div class="fqTopo"><b>📶 Frequência</b><span id="fqStatus">INSTÁVEL</span></div>
    <div class="fqMeio">
      <canvas id="fqOnda" width="420" height="220"></canvas>
      <div class="fqTrilho" id="fqTrilho"><div class="fqFaixa"></div><div class="fqNivel" id="fqNivel"></div><div class="fqManete" id="fqManete"><span>☰</span></div></div>
    </div>
    <div class="fqBarra"><i id="fqProg"></i></div>
    <div class="fqDica" id="fqDica">↕️ Arraste a manete pra <b>cima</b> e pra <b>baixo</b> pra ajustar a frequência. Segure no <b style="color:#4ade80">VERDE</b>!</div>
    <button id="fqFecha">✖ Fechar</button>
  </div>`;
  document.body.appendChild(tela);
  const onda = tela.querySelector('#fqOnda'), ox = onda.getContext('2d');
  const trilho = tela.querySelector('#fqTrilho'), elManete = tela.querySelector('#fqManete'), elNivel = tela.querySelector('#fqNivel');
  tela.querySelector('#fqFecha').addEventListener('click', () => fechaTelas());
  tela.addEventListener('pointerdown', e => { if (e.target === tela) fechaTelas(); });
  // arrastar (no trilho inteiro ou na manete); a roda do mouse e as setas também ajustam
  let arrastando = false;
  const pelaPosicao = e => { const r = trilho.getBoundingClientRect(); manete = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height)); vistoDica(); };
  trilho.addEventListener('pointerdown', e => { arrastando = true; try { trilho.setPointerCapture(e.pointerId); } catch (er) {} pelaPosicao(e); e.preventDefault(); });
  trilho.addEventListener('pointermove', e => { if (arrastando) pelaPosicao(e); });
  ['pointerup', 'pointercancel'].forEach(ev => trilho.addEventListener(ev, () => { arrastando = false; }));
  tela.addEventListener('wheel', e => { manete = Math.max(0, Math.min(1, manete - Math.sign(e.deltaY) * 0.04)); vistoDica(); e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => {
    if (telaAberta !== 'telaFreq') return;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { manete = Math.min(1, manete + 0.05); vistoDica(); }
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { manete = Math.max(0, manete - 0.05); vistoDica(); }
  });
  // a dica aparece grandona só na primeira vez (depois fica pequenininha)
  let dicaVista = false; try { dicaVista = localStorage.getItem('sono_freq_dica') === '1'; } catch (e) {}
  function vistoDica() { if (dicaVista) return; dicaVista = true; try { localStorage.setItem('sono_freq_dica', '1'); } catch (e) {} setTimeout(() => tela.classList.remove('primeira'), 1200); }

  window.clicaFrequencia = () => {
    if (estado !== 'jogando') return;
    if (!ativo) { aviso('📶 A frequência está estável.', false, true); return; }
    telaAberta = 'telaFreq'; tela.classList.add('aberta'); tela.classList.toggle('primeira', !dicaVista);
    manete = 0.5; atualizaSetas();
  };

  function desenhaMinijogo() {
    const W = onda.width, H = onda.height, nv = nivelAgora(), dentro = Math.abs(nv - 0.5) < FAIXA;
    ox.fillStyle = '#0b2a6b'; ox.fillRect(0, 0, W, H);
    // faixa verde
    ox.fillStyle = '#22c55e33'; ox.fillRect(0, H * (0.5 - FAIXA), W, H * FAIXA * 2);
    ox.strokeStyle = '#ffffff18'; ox.lineWidth = 1;
    for (let y = 0; y < H; y += 22) { ox.beginPath(); ox.moveTo(0, y); ox.lineTo(W, y); ox.stroke(); }
    // a onda: a altura média dela é o nível (alto = em cima)
    const meio = H * (1 - nv), amp = 10 + Math.abs(nv - 0.5) * 120, f = 0.03 + Math.abs(nv - 0.5) * 0.12;
    ox.strokeStyle = dentro ? '#4ade80' : (Math.floor(performance.now() / 200) % 2 ? '#f87171' : '#fff'); ox.lineWidth = 3; ox.beginPath();
    for (let x = 0; x <= W; x += 3) { const y = meio + Math.sin(x * f + t * 10) * amp * (0.6 + 0.4 * Math.sin(x * 0.02 + t * 5)); x ? ox.lineTo(x, y) : ox.moveTo(x, y); }
    ox.stroke();
    elManete.style.bottom = (manete * 100) + '%';
    elNivel.style.bottom = (nv * 100) + '%';
    elNivel.classList.toggle('dentro', dentro);
    tela.querySelector('#fqProg').style.width = (prog * 100) + '%';
    const st = tela.querySelector('#fqStatus');
    const txt = !ativo ? 'ESTÁVEL ✔' : dentro ? 'SEGURA AÍ…' : nv > 0.5 ? 'MUITO ALTA ⬆' : 'MUITO BAIXA ⬇';
    if (st.textContent !== txt) st.textContent = txt;
    st.className = !ativo || dentro ? 'bom' : 'ruim';
  }

  // ---------- o tempo ----------
  atualizacoes.push(dt => {
    t += dt;
    if (!ativo && minuto >= proxFreq && liberado('frequencia') && podeImprevisto('frequencia') && !modoTutorial) dispara();
    if (ativo) {
      // o desvio passeia sozinho (a frequência não fica parada): você vai corrigindo com a manete
      if (Math.random() < dt * 0.9) alvoDesvio = (Math.random() - 0.5) * 0.7;
      desvio += (alvoDesvio - desvio) * Math.min(1, dt * 1.1) + (Math.random() - 0.5) * dt * 0.25;
      const dentro = Math.abs(nivelAgora() - 0.5) < FAIXA;
      if (telaAberta === 'telaFreq') prog = Math.max(0, Math.min(1, prog + (dentro ? dt / 2.2 : -dt * 0.35)));
      if (prog >= 1) { estabiliza(); return; }
      perde((nd() >= 7 ? 1.3 : 1) * dt, null, 'frequencia');
      tBip -= dt;
      if (tBip <= 0) { tBip = telaAberta === 'telaFreq' ? 0.9 : 1.6; try { bip(1400, 0.05, 0.05, 'square'); setTimeout(() => bip(1700, 0.05, 0.05, 'square'), 90); } catch (e) {} }
    }
  });
  setInterval(() => {
    if (estado === 'inicio') return;
    desenha3d();
    if (telaAberta === 'telaFreq') desenhaMinijogo();
  }, 60);
  desenha3d();

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = (...a) => {
    ativo = false; prog = 0; desvio = 0; proxFreq = 20 + Math.random() * 25;
    tela.classList.remove('aberta', 'ok'); if (telaAberta === 'telaFreq') telaAberta = null;
    const r = zera(...a); desenha3d(); return r;
  };
  window._freq = { dispara, estabiliza, ativo: () => ativo, nivel: nivelAgora, set: v => { manete = v; }, prog: () => prog, desvio: v => { desvio = alvoDesvio = v; } };   // pra testes
})();
