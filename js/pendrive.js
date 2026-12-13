// ================= Pendrive do Pastor Neuber =================
// De vez em quando o Pastor Neuber chega com um pendrive. Clique nele pra pegar o pendrive (vai pra sua mão),
// depois coloque na entrada USB do gabinete do computador. Pra copiar os arquivos você joga um
// minijogo no computador (sorteado: dinossauro, passarinho ou frutas): quanto mais joga, mais o download anda.
// Enquanto você está copiando, o tempo dele não corre. É fácil de propósito.
(function () {
  let proxPendrive = 30 + Math.random() * 30;
  let forcado = false;   // a estreia do pendrive (noite 4) passa na frente da fila
  (window._agenda = window._agenda || {}).pendrive = m => { proxPendrive = m; forcado = true; };
  const pd = { tarefa: null, pct: 0, jogo: 'dino', feito: false, naMao: false, plugado: false };
  const JOGOS = {
    dino: { nome: '🦖 Dinossauro', dica: 'Toque / espaço pra pular os cactos' },
    flappy: { nome: '🐦 Passarinho', dica: 'Toque / espaço pra voar entre os canos' },
    fruta: { nome: '🍉 Corta-Fruta', dica: 'Arraste o dedo / mouse pra cortar as frutas (cuidado com a bomba)' },
  };

  // ---------- tela ----------
  const tela = document.createElement('div');
  tela.className = 'tela'; tela.id = 'telaPendrive';
  tela.innerHTML = `<div class="pdCaixa">
    <div class="pdTopo"><b>💾 Pendrive do Pastor Neuber</b><span id="pdJogoNome"></span></div>
    <div style="font-size:12px;opacity:.75;margin:-2px 0 6px">⏸ O culto fica parado enquanto você copia o pendrive</div>
    <div class="pdBarra"><i id="pdEnche"></i><span id="pdPct">0%</span></div>
    <div class="pdArq" id="pdArq">Copiando fotos_batismo_2026…</div>
    <canvas id="pdCanvas" width="600" height="300"></canvas>
    <div class="pdDica" id="pdDica"></div>
    <div class="pdBotoes"><button id="pdPC">🖥️ Usar o computador</button><button id="pdFecha">✖ Fechar</button></div>
  </div>`;
  document.body.appendChild(tela);
  const cv = tela.querySelector('#pdCanvas'), cx = cv.getContext('2d');
  const W = 600, H = 300;
  const ARQS = ['fotos_batismo_2026', 'louvor_domingo.mp4', 'escala_da_limpeza.pdf', 'pregacao_final.pptx', 'hinos_novos.zip', 'video_missoes.mp4'];

  const pendente = () => pd.tarefa && !pd.tarefa.feita && pd.tarefa.npc && pd.tarefa.npc.chegou && !pd.tarefa.npc.saindo && naVez(pd.tarefa.npc);
  // com o pendrive aberto o jogo PARA (inclusive o relógio); só o minijogo roda
  window.jogoCongelado = () => telaAberta === 'telaPendrive' && !pd.feito && !window.modoCoop;
  window._pendrive = { pd, pendente, abre: () => abre(), ganha: v => soma(v), pede: () => pede() };   // (pra testes)

  // ---------- pedido ----------
  function pede() {
    if (!criaTarefa || (pd.tarefa && !pd.tarefa.feita)) return false;
    const it = { p: 'pastorPd', tipo: 'pendrive', chave: 'PENDRIVE', curto: 'PENDRIVE', prazo: 16,
      texto: 'Pega esse PENDRIVE e copia no computador pra mim? Tem umas coisas pro culto.',
      ok: () => pd.pct >= 100, segura: () => telaAberta === 'telaPendrive' };
    if (!forcado && categoriaCheia(it)) return false;
    forcado = false;
    pd.pct = 0; pd.feito = false; pd.naMao = false; pd.plugado = false;
    pd.jogo = ['dino', 'flappy', 'fruta'][Math.floor(Math.random() * 3)];
    criaTarefa(it);
    pd.tarefa = tarefas[tarefas.length - 1];
    return true;
  }
  atualizacoes.push(() => {
    if (modoTutorial || window.modoCoop || !liberado('pendrive') || pausaOracaoAtiva || modoAta) return;
    if (pd.tarefa && !pd.tarefa.feita) return;
    if (minuto < proxPendrive || minuto > DURACAO - 6 || !vagaLivre()) return;
    if (pede()) proxPendrive = minuto + 45 + Math.random() * 30;
    else proxPendrive = minuto + 3;
  });

  // ---------- o pendrive de verdade: mão, entrada USB no gabinete ----------
  function modeloPendrive() {
    const g = new THREE.Group();
    box(0.03, 0.022, 0.085, 0x38bdf8, 0, 0, 0, g);                 // corpo azul
    box(0.022, 0.012, 0.035, 0xd4d4d8, 0, 0, -0.058, g);           // ponta de metal
    box(0.008, 0.013, 0.008, 0x111111, -0.005, 0, -0.06, g); box(0.008, 0.013, 0.008, 0x111111, 0.005, 0, -0.06, g);
    return g;
  }
  // entrada USB na frente do gabinete (dá pra ver olhando pro computador)
  const usb = new THREE.Group();
  box(0.006, 0.045, 0.085, 0x9ca3af, 0, 0, 0, usb);                    // moldura
  box(0.006, 0.022, 0.065, 0x0b0b0c, 0.002, 0, 0, usb);               // o buraco
  box(0.004, 0.006, 0.048, 0x1d4ed8, 0.004, -0.004, 0, usb);   // a lingueta azul de dentro
  usb.position.set(-1.147, 1.13, 0.87); pc.add(usb);
  const usbAlvo = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.2), new THREE.MeshBasicMaterial({ visible: false }));
  usb.add(usbAlvo); clicavel(usb, 'usb');
  const plugado3d = modeloPendrive(); plugado3d.rotation.y = -Math.PI / 2; plugado3d.position.set(0.045, 0, 0); plugado3d.visible = false; usb.add(plugado3d);
  const ledPd = box(0.004, 0.008, 0.012, 0xef4444, 0.02, 0.009, 0.02, plugado3d);

  const maoPd = new THREE.Group();
  const PELE = 0xd9a07a;
  box(0.13, 0.08, 0.1, PELE, 0, 0, 0, maoPd);
  for (let i = 0; i < 4; i++) box(0.028, 0.03, 0.05, PELE, -0.045 + i * 0.03, 0.03, 0.055, maoPd);
  box(0.1, 0.2, 0.09, PELE, -0.02, -0.13, -0.02, maoPd);
  box(0.12, 0.14, 0.11, 0x334155, -0.025, -0.26, -0.03, maoPd);
  const pdMao = modeloPendrive(); pdMao.scale.setScalar(1.6); pdMao.position.set(0, 0.07, 0.03); pdMao.rotation.set(-0.9, 0.3, 0); maoPd.add(pdMao);
  maoPd.rotation.set(0.35, 0.5, -0.25); maoPd.visible = false; camera.add(maoPd);
  const LOCAL = new THREE.Vector3(-0.3, -0.27, -0.6), LOCAL2 = new THREE.Vector3(-0.08, -0.3, -0.6);
  const _m = new THREE.Vector3();
  const posMao = () => camera.localToWorld(_m.copy(typeof canetaNaMao !== 'undefined' && canetaNaMao ? LOCAL2 : LOCAL));
  const posUSB = () => { const v = new THREE.Vector3(); usb.getWorldPosition(v); v.x += 0.05; return v; };
  const posNPC = n => { const v = new THREE.Vector3(); n.grupo.getWorldPosition(v); v.y += 1.15; return v; };
  const voando = []; let entra = 0;
  function voa(de, para, ateMao, depois) {
    const p = modeloPendrive(); p.scale.setScalar(1.4); scene.add(p);
    voando.push({ p, de: de.clone(), para: para && para.clone(), ateMao, t: 0, depois });
    try { bip(ateMao ? 880 : 600, 0.05, 0.08, 'sine'); } catch (e) {}
  }
  // clique no Pastor Neuber: pega o pendrive
  const clicaOrig = clicaNPC;
  clicaNPC = function (npc) {
    if (pd.tarefa && npc === pd.tarefa.npc && !pd.tarefa.feita) {
      if (!npc.chegou || !naVez(npc)) { aviso('Espere o Pastor Neuber chegar na frente da fila.'); return; }
      if (pd.naMao || pd.plugado) { aviso(pd.naMao ? '💾 O pendrive já está na sua mão. Coloque na entrada USB do gabinete!' : '💾 O pendrive já está no computador. Abra o computador!'); return; }
      pd.naMao = true; voa(posNPC(npc), null, true);
      semPendrive(npc);
      aviso('💾 Pegou o pendrive! Coloque na entrada USB do gabinete do computador.', false, true);
      atualizaSetas(); return;
    }
    return clicaOrig.apply(this, arguments);
  };
  // depois de entregar, o pastor fica com a foto normal (sem o pendrive na mão)
  function semPendrive(npc) {
    const ud = npc.grupo.userData; if (!ud.foto) return;
    const t = new THREE.TextureLoader().load(FOTOS_HOMEM.neu);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    ud.texFrente = t; if (ud.texs) ud.texs.frente = t;
    ud.foto.geometry.dispose(); ud.foto.geometry = new THREE.PlaneGeometry(1.82 * PROP_HOMEM.neu, 1.82);
  }
  // clique na entrada USB
  window.clicaUSB = function () {
    if (pd.plugado) { if (!pd.feito) abre(); return; }
    if (!pd.naMao) { aviso('É a entrada USB do computador.'); return; }
    pd.naMao = false;
    voa(posMao(), posUSB(), false, () => {
      pd.plugado = true; plugado3d.visible = true;
      try { bip(520, 0.06, 0.1, 'square'); setTimeout(() => bip(780, 0.08, 0.1, 'square'), 90); } catch (e) {}
      aviso('💾 Pendrive conectado! Copiando…', false, true);
      atualizaSetas(); abre();
    });
    atualizaSetas();
  };
  function tiraPendrive(devolve) {
    if (pd.plugado && devolve && pd.tarefa && pd.tarefa.npc) voa(posUSB(), posNPC(pd.tarefa.npc), false);
    pd.naMao = false; pd.plugado = false; plugado3d.visible = false;
  }
  // a seta: pastor → entrada USB → computador
  window._pendriveSeta = () => !pendente() ? null : pd.plugado ? ['monitor', '💾'] : pd.naMao ? ['usb', '💾'] : ['pessoaPendrive', '💾'];
  window._pendriveNPC = () => pd.tarefa && pd.tarefa.npc;
  atualizacoes.push(dt => {
    if ((pd.naMao || pd.plugado) && !pd.feito && !pendente()) { tiraPendrive(false); atualizaSetas(); }   // o pastor desistiu e foi embora
    const chegando = voando.some(v => v.ateMao);
    const mostra = pd.naMao && !telaAberta && !chegando;
    entra = mostra ? Math.min(1, entra + dt * 5) : 0;
    maoPd.visible = mostra;
    if (mostra) { const L = typeof canetaNaMao !== 'undefined' && canetaNaMao ? LOCAL2 : LOCAL; maoPd.position.set(L.x, L.y - (1 - entra) * 0.25 + Math.sin(performance.now() / 440) * 0.008, L.z); }
    if (plugado3d.visible) ledPd.material.color.setHex(Math.floor(performance.now() / 160) % 2 ? 0xef4444 : 0x450a0a);
    for (let i = voando.length - 1; i >= 0; i--) {
      const v = voando[i];
      v.t = Math.min(1, v.t + dt / 0.4);
      const destino = v.ateMao ? posMao() : v.para;
      const k = v.t * v.t * (3 - 2 * v.t);
      v.p.position.lerpVectors(v.de, destino, k); v.p.position.y += Math.sin(v.t * Math.PI) * 0.2;
      v.p.rotation.set(v.t * 5, v.t * 3, 0.6);
      if (v.t >= 1) { scene.remove(v.p); voando.splice(i, 1); if (v.ateMao) entra = 0.4; if (v.depois) v.depois(); }
    }
  });

  // clicar no computador com o pendrive conectado abre a cópia direto
  const abreOrig = abreTela;
  abreTela = function (nome) {
    if (nome === 'pc' && pendente() && pd.plugado && !pd.feito && !modoAta && !tela._pulaUmaVez) return abre();
    if (nome === 'pc' && pendente() && pd.naMao && !tela._pulaUmaVez) aviso('💾 Coloque o pendrive na entrada USB do gabinete (do lado do monitor).');
    tela._pulaUmaVez = false;
    return abreOrig.apply(this, arguments);
  };
  // botão pra voltar pro pendrive estando no computador
  const volta = document.createElement('button'); volta.id = 'btnPendrive'; volta.textContent = '💾 Voltar pro pendrive';
  document.body.appendChild(volta);
  volta.addEventListener('click', e => { e.stopPropagation(); fechaTelas(); abre(); });

  function abre() {
    if (estado !== 'jogando' || !pendente() || !pd.plugado) return;
    if (telaAberta) fechaTelas();
    telaAberta = 'telaPendrive'; tela.classList.add('aberta'); atualizaSetas();
    tela.querySelector('#pdJogoNome').textContent = JOGOS[pd.jogo].nome;
    tela.querySelector('#pdDica').textContent = JOGOS[pd.jogo].dica;
    comeca();
  }
  tela.querySelector('#pdFecha').addEventListener('click', () => fechaTelas());
  tela.querySelector('#pdPC').addEventListener('click', () => { fechaTelas(); tela._pulaUmaVez = true; abreTela('pc'); });

  function soma(v) {
    if (pd.feito) return;
    pd.pct = Math.max(0, Math.min(100, pd.pct + v));
    if (v >= 3) try { bip(660 + pd.pct * 4, 0.05, 0.07, 'triangle'); } catch (e) {}
    if (v < 0) try { bip(200, 0.12, 0.08, 'triangle'); } catch (e) {}
    if (pd.pct >= 100) {
      pd.feito = true;
      try { [784, 988, 1319].forEach((f, k) => setTimeout(() => bip(f, 0.1, 0.09, 'triangle'), k * 90)); } catch (e) {}
      setTimeout(() => { if (telaAberta === 'telaPendrive') fechaTelas(); tiraPendrive(true); atualizaSetas(); }, 900);
    }
  }

  // ---------- os minijogos ----------
  let J = null, ultimo = 0, rodando = false;
  function comeca() {
    if (!J || J.tipo !== pd.jogo) J = novo(pd.jogo);
    ultimo = performance.now();
    if (!rodando) { rodando = true; requestAnimationFrame(passo); }
  }
  function novo(tipo) {
    if (tipo === 'dino') return { tipo, y: 0, vy: 0, obs: [], prox: 1.2, chao: 250, inv: 0, t: 0 };
    if (tipo === 'flappy') return { tipo, y: 140, vy: 0, canos: [], prox: 0.6, inv: 0, iniciou: false, t: 0 };
    return { tipo, frutas: [], prox: 0.3, rastro: [], inv: 0, t: 0, pedacos: [] };
  }
  function acao() {
    if (!J) return;
    if (J.tipo === 'dino' && J.y === 0) J.vy = -640;
    if (J.tipo === 'flappy') { J.vy = -330; J.iniciou = true; }
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  let cortando = false;
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cortando = true; if (J && J.tipo === 'fruta') J.rastro = [pos(e).concat(performance.now())]; acao(); });
  cv.addEventListener('pointermove', e => {
    if (!J || J.tipo !== 'fruta') return;
    if (!cortando && e.pointerType === 'mouse' && !e.buttons) { J.rastro.push(pos(e).concat(performance.now())); corta(); return; }   // no PC só passar o mouse já corta
    if (!cortando) return;
    J.rastro.push(pos(e).concat(performance.now())); corta();
  });
  addEventListener('pointerup', () => { cortando = false; });
  addEventListener('keydown', e => {
    if (telaAberta !== 'telaPendrive') return;
    if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); acao(); }
  });

  function corta() {
    const r = J.rastro; if (r.length < 2) return;
    const [x1, y1] = r[r.length - 2], [x2, y2] = r[r.length - 1];
    for (const f of J.frutas) {
      if (f.cortada) continue;
      // distância do centro até o segmento do corte
      const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1;
      const k = Math.max(0, Math.min(1, ((f.x - x1) * dx + (f.y - y1) * dy) / L));
      if (Math.hypot(x1 + dx * k - f.x, y1 + dy * k - f.y) < f.r + 6) {
        f.cortada = true;
        if (f.bomba) { soma(-6); J.inv = 0.5; }
        else { soma(24); J.pedacos.push({ x: f.x, y: f.y, vx: -60, vy: -80, cor: f.cor, r: f.r, a: 0 }, { x: f.x, y: f.y, vx: 60, vy: -60, cor: f.cor, r: f.r, a: 0 }); }
      }
    }
  }
  const caixaBate = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function atualiza(dt) {
    J.t += dt; J.inv = Math.max(0, J.inv - dt);
    if (J.tipo === 'dino') {
      J.vy += 1900 * dt; J.y = Math.min(0, J.y + J.vy * dt); if (J.y === 0) J.vy = 0;
      J.prox -= dt;
      if (J.prox <= 0) { J.obs.push({ x: W + 10, w: 16 + Math.random() * 12, h: 28 + Math.random() * 18, passou: false }); J.prox = 1.05 + Math.random() * 0.8; }
      const d = { x: 62, y: J.chao - 44 + J.y, w: 30, h: 42 };
      for (let i = J.obs.length - 1; i >= 0; i--) {
        const o = J.obs[i]; o.x -= 300 * dt;
        if (!o.passou && o.x + o.w < d.x) { o.passou = true; soma(31); }   // 3 cactos e pronto
        if (!o.bateu && J.inv <= 0 && caixaBate({ x: d.x + 5, y: d.y + 4, w: d.w - 10, h: d.h - 6 }, { x: o.x, y: J.chao - o.h, w: o.w, h: o.h })) { o.bateu = true; o.passou = true; soma(-4); J.inv = 0.8; }
        if (o.x < -40) J.obs.splice(i, 1);
      }
    } else if (J.tipo === 'flappy') {
      if (J.iniciou) { J.vy += 1050 * dt; J.y += J.vy * dt; } else J.y = 140 + Math.sin(J.t * 4) * 8;
      J.prox -= dt;
      if (J.iniciou && J.prox <= 0) { J.canos.push({ x: W + 20, vao: 70 + Math.random() * 130, passou: false }); J.prox = 1.45; }
      const b = { x: 140, y: J.y - 12, w: 26, h: 22 };
      if (J.y < 12) { J.y = 12; J.vy = Math.max(0, J.vy); }   // o teto não machuca
      let bateu = J.y > H - 14;
      for (let i = J.canos.length - 1; i >= 0; i--) {
        const c = J.canos[i]; c.x -= 150 * dt;
        if (!c.passou && c.x + 52 < b.x) { c.passou = true; soma(31); }   // 3 canos e pronto
        const GAP = 125;
        if (J.inv <= 0 && (caixaBate(b, { x: c.x, y: 0, w: 52, h: c.vao }) || caixaBate(b, { x: c.x, y: c.vao + GAP, w: 52, h: H }))) bateu = true;
        if (c.x < -60) J.canos.splice(i, 1);
      }
      if (bateu && J.inv <= 0) { soma(-4); J.inv = 1; J.y = 140; J.vy = -200; J.canos = J.canos.filter(c => c.x > 300 || c.x < 60); }
      J.y = Math.max(8, Math.min(H - 14, J.y));
    } else {
      J.prox -= dt;
      if (J.prox <= 0) {
        const bomba = J.t > 3 && Math.random() < 0.12;
        const CORES = [['#16a34a', '#ef4444'], ['#dc2626', '#fde68a'], ['#f97316', '#fed7aa'], ['#facc15', '#fef9c3'], ['#7c3aed', '#ddd6fe']];
        const c = CORES[Math.floor(Math.random() * CORES.length)];
        J.frutas.push({ x: 90 + Math.random() * (W - 180), y: H + 30, vx: (Math.random() - .5) * 120, vy: -(470 + Math.random() * 110), r: 24 + Math.random() * 6, cor: c, bomba, cortada: false });
        J.prox = 0.55 + Math.random() * 0.35;
      }
      for (let i = J.frutas.length - 1; i >= 0; i--) {
        const f = J.frutas[i]; f.vy += 520 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
        if (f.y > H + 50 && f.vy > 0 || f.cortada) J.frutas.splice(i, 1);
      }
      for (let i = J.pedacos.length - 1; i >= 0; i--) { const p = J.pedacos[i]; p.vy += 700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 6; if (p.y > H + 40) J.pedacos.splice(i, 1); }
      const agora = performance.now(); J.rastro = J.rastro.filter(r => agora - r[2] < 160);
    }
  }

  function desenha() {
    const c = cx;
    if (J.tipo === 'dino') {
      c.fillStyle = '#f7f7f7'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#535353'; c.fillRect(0, J.chao, W, 2);
      for (let i = 0; i < 12; i++) c.fillRect((i * 67 - J.t * 300 % 67 + W) % W, J.chao + 8 + (i % 3) * 5, 6, 2);
      const x = 62, y = J.chao - 44 + J.y;
      c.globalAlpha = J.inv > 0 && Math.floor(J.inv * 12) % 2 ? .35 : 1;
      c.fillRect(x + 12, y, 22, 16); c.fillStyle = '#f7f7f7'; c.fillRect(x + 26, y + 4, 4, 4); c.fillStyle = '#535353';   // cabeça e olho
      c.fillRect(x + 4, y + 14, 18, 18); c.fillRect(x, y + 14, 6, 10); c.fillRect(x + 20, y + 20, 6, 3);
      const perna = J.y === 0 && Math.floor(J.t * 10) % 2;
      c.fillRect(x + 6, y + 32, 5, perna ? 10 : 6); c.fillRect(x + 15, y + 32, 5, perna ? 6 : 10);
      c.globalAlpha = 1;
      for (const o of J.obs) { const by = J.chao - o.h; c.fillRect(o.x + o.w * .3, by, o.w * .4, o.h); c.fillRect(o.x, by + o.h * .3, o.w * .3, 5); c.fillRect(o.x, by + o.h * .15, 4, o.h * .2); c.fillRect(o.x + o.w * .7, by + o.h * .45, o.w * .3, 5); c.fillRect(o.x + o.w - 4, by + o.h * .25, 4, o.h * .25); }
    } else if (J.tipo === 'flappy') {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7dd3fc'); g.addColorStop(1, '#e0f2fe'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const nx = (i * 170 - J.t * 20) % (W + 120); c.beginPath(); c.arc((nx + W + 120) % (W + 120) - 60, 50 + i * 22, 24, 0, 7); c.fill(); }
      for (const cn of J.canos) {
        c.fillStyle = '#22c55e'; c.fillRect(cn.x, 0, 52, cn.vao); c.fillRect(cn.x, cn.vao + 125, 52, H);
        c.fillStyle = '#15803d'; c.fillRect(cn.x - 4, cn.vao - 18, 60, 18); c.fillRect(cn.x - 4, cn.vao + 125, 60, 18);
      }
      c.fillStyle = '#a16207'; c.fillRect(0, H - 8, W, 8);
      c.save(); c.translate(153, J.y); c.rotate(Math.max(-.5, Math.min(1, J.vy / 500)));
      c.globalAlpha = J.inv > 0 && Math.floor(J.inv * 12) % 2 ? .35 : 1;
      c.fillStyle = '#facc15'; c.beginPath(); c.ellipse(0, 0, 15, 12, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(6, -4, 5, 0, 7); c.fill(); c.fillStyle = '#000'; c.fillRect(7, -5, 3, 3);
      c.fillStyle = '#f97316'; c.fillRect(11, 1, 9, 5); c.fillStyle = '#fde68a'; c.fillRect(-10, -1, 10, 6);
      c.restore(); c.globalAlpha = 1;
      if (!J.iniciou) { c.fillStyle = 'rgba(0,0,0,.55)'; c.font = 'bold 20px system-ui'; c.textAlign = 'center'; c.fillText('Toque pra voar!', W / 2, 90); }
    } else {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7c4a24'); g.addColorStop(1, '#4a2a12'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, i * 50); c.lineTo(W, i * 50 + 6); c.stroke(); }
      for (const f of J.frutas) {
        if (f.bomba) {
          c.fillStyle = '#111'; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill();
          c.strokeStyle = '#fbbf24'; c.lineWidth = 3; c.beginPath(); c.moveTo(f.x + 8, f.y - f.r + 2); c.lineTo(f.x + 14, f.y - f.r - 10); c.stroke();
          c.fillStyle = '#ef4444'; c.beginPath(); c.arc(f.x + 15, f.y - f.r - 12, 4, 0, 7); c.fill();
          c.fillStyle = '#fff'; c.font = 'bold 16px system-ui'; c.textAlign = 'center'; c.fillText('✕', f.x, f.y + 6);
        } else {
          c.fillStyle = f.cor[0]; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill();
          c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(f.x - f.r * .35, f.y - f.r * .35, f.r * .3, 0, 7); c.fill();
          c.fillStyle = '#15803d'; c.beginPath(); c.ellipse(f.x + 5, f.y - f.r, 8, 4, -.5, 0, 7); c.fill();
        }
      }
      for (const p of J.pedacos) {
        c.save(); c.translate(p.x, p.y); c.rotate(p.a * (p.vx > 0 ? 1 : -1));
        c.fillStyle = p.cor[0]; c.beginPath(); c.arc(0, 0, p.r, 0, Math.PI); c.fill();
        c.fillStyle = p.cor[1]; c.beginPath(); c.ellipse(0, 0, p.r * .9, p.r * .25, 0, 0, Math.PI); c.fill();
        c.restore();
      }
      if (J.rastro.length > 1) {
        c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
        J.rastro.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
      }
      if (J.inv > 0) { c.fillStyle = `rgba(239,68,68,${J.inv * .5})`; c.fillRect(0, 0, W, H); }
    }
    if (pd.feito) {
      c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#4ade80'; c.font = 'bold 34px system-ui'; c.textAlign = 'center'; c.fillText('✅ Copiado!', W / 2, H / 2 + 12);
    }
  }

  function passo(agora) {
    if (telaAberta !== 'telaPendrive') { rodando = false; return; }
    if (!pendente() && !pd.feito) { rodando = false; fechaTelas(); return; }
    const dt = Math.min(0.05, (agora - ultimo) / 1000);
    if (window.jogoCongelado() && estado === 'jogando') try { tarefas.forEach(t => { if (t.criadaEm) t.criadaEm += agora - ultimo; }); } catch (e) {}   // o tempo parado não conta
    ultimo = agora;
    if (!pd.feito && estado === 'jogando') { atualiza(dt); soma(dt * 1.5); }   // o download anda sozinho devagarinho também
    desenha();
    tela.querySelector('#pdEnche').style.width = pd.pct + '%';
    tela.querySelector('#pdPct').textContent = Math.floor(pd.pct) + '%';
    tela.querySelector('#pdArq').textContent = pd.feito ? 'Tudo copiado! O pastor agradece.' : `Copiando ${ARQS[Math.min(ARQS.length - 1, Math.floor(pd.pct / 100 * ARQS.length))]}…`;
    requestAnimationFrame(passo);
  }

  // botão de voltar: só aparece com o computador aberto e o pendrive esperando
  setInterval(() => { volta.classList.toggle('on', telaAberta === 'pc' && !!pendente() && pd.plugado && !pd.feito && !modoAta); }, 250);

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = function () { const r = zera.apply(this, arguments); pd.tarefa = null; pd.pct = 0; pd.feito = false; tiraPendrive(false); voando.forEach(v => scene.remove(v.p)); voando.length = 0; maoPd.visible = false; J = null; proxPendrive = 30 + Math.random() * 30; forcado = false; if (telaAberta === 'telaPendrive') fechaTelas(); return r; };
  (window.limpezas = window.limpezas || []).push(() => { if (telaAberta === 'telaPendrive') fechaTelas(); tiraPendrive(false); pd.tarefa = null; proxPendrive = DURACAO + 99; });
})();
