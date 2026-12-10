// ================= Online: o terceiro jogador anda pela igreja =================
// Quem escolhe "🚶 Igreja" anda pelo salão (WASD + mouse no PC, joystick + arrastar no celular)
// e resolve os problemas da igreja: microfone pro púlpito, pilha da caixa do palco, criança correndo,
// celular tocando, porta batendo, irmão passando mal e lâmpada piscando.
// O anfitrião é quem cria/termina as tarefas; o estado vai junto no pacote do coop.js.
(() => {
  const api = () => window.coopApi;
  const ehAndarilho = () => !!(window.ehAndarilho && window.ehAndarilho());
  const souHost = () => window.modoCoop && !window.souConvidado;
  const temAndarilho = () => window.modoCoop && api() && api().andarilhoId() != null;
  const $i = id => document.getElementById(id);

  // ---------- cenário extra: bebedouro, armário e porta lateral ----------
  const extra = new THREE.Group(); scene.add(extra);
  box(0.42, 0.95, 0.4, 0xe9e9e6, 4.98, 0.475, 2.62, extra);                       // bebedouro
  const galao = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 10), new THREE.MeshLambertMaterial({ color: 0x7cc4f2, transparent: true, opacity: 0.85 }));
  galao.position.set(4.98, 1.16, 2.62); extra.add(galao);
  box(0.06, 0.05, 0.06, 0x2b6cb0, 4.98, 0.8, 2.4, extra);
  box(0.5, 1.9, 0.95, 0x8a5629, -5.15, 0.95, 2.5, extra);                         // armário de materiais
  box(0.02, 1.8, 0.02, 0x5c3a1c, -4.89, 0.95, 2.5, extra);
  box(0.04, 0.12, 0.04, 0xd4af37, -4.88, 1.0, 2.38, extra); box(0.04, 0.12, 0.04, 0xd4af37, -4.88, 1.0, 2.62, extra);
  box(0.02, 2.12, 0.92, 0x141b2b, -5.39, 1.06, -12.6, extra);                      // vão da porta (rua escura lá fora)
  box(0.08, 0.1, 1.12, 0xf2efe8, -5.38, 2.17, -12.6, extra);                        // batente
  box(0.08, 2.2, 0.1, 0xf2efe8, -5.38, 1.1, -12.09, extra); box(0.08, 2.2, 0.1, 0xf2efe8, -5.38, 1.1, -13.11, extra);
  const portaPivo = new THREE.Group(); portaPivo.position.set(-5.34, 0, -12.15); extra.add(portaPivo);
  box(0.05, 2.1, 0.88, 0x7a4a22, 0, 1.05, -0.45, portaPivo);
  box(0.06, 0.05, 0.12, 0xd4af37, 0.05, 1.0, -0.78, portaPivo);

  // lâmpadas do teto (do salao.js) que podem piscar
  const lampadaEm = (x, z) => salao.children.find(o => o.geometry && o.geometry.parameters && o.geometry.parameters.height === 0.03 && Math.abs(o.position.x - x) < 0.01 && Math.abs(o.position.z - z) < 0.01);

  // ---------- tipos de tarefa ----------
  const PEGA = {
    cabine: { p: [0.25, -1.9], m: [0.25, 1.35, -1.2], nome: 'balcão da cabine de som' },
    bebedouro: { p: [4.98, 2.05], m: [4.98, 1.75, 2.62], nome: 'bebedouro (fundo da igreja, lado direito)' },
    armario: { p: [-4.6, 2.5], m: [-5.0, 2.2, 2.5], nome: 'armário (fundo da igreja, lado esquerdo)' },
  };
  const banco = () => { const lado = Math.random() < 0.5 ? -1 : 1, r = Math.floor(Math.random() * 9); return [lado * 1.45, -2.75 - r]; };
  const TIPOS = {
    mic: { icone: '🎤', nome: 'Microfone pro púlpito', item: 'o microfone', pega: 'cabine', onde: 'o púlpito', alvo: () => [0, -13.65], raio: 1.25,
      feito: 'Microfone entregue no púlpito!', falhou: 'O pregador ficou sem microfone!' },
    pilha: { icone: '🔋', nome: 'Pilha da caixinha do palco', item: 'uma pilha', pega: 'cabine', onde: 'a caixinha de som do palco (canto direito)', alvo: () => [4.3, -14.95], raio: 1.35,
      feito: 'Caixinha do palco funcionando!', falhou: 'A caixinha do palco apagou de vez!' },
    agua: { icone: '🥤', nome: 'Irmão passando mal', item: 'um copo d’água', pega: 'bebedouro', onde: 'o irmão passando mal (🤢)', alvo: banco, raio: 1.3, marca: '🤢',
      feito: 'O irmão bebeu a água e melhorou!', falhou: 'Tiveram que levar o irmão lá pra fora...' },
    lampada: { icone: '💡', nome: 'Lâmpada piscando', item: 'uma lâmpada nova', pega: 'armario', onde: 'a lâmpada que está piscando', raio: 1.3,
      alvo: () => [(Math.random() < 0.5 ? -1 : 1) * 1.2, -4 - 2 * Math.floor(Math.random() * 5)],
      feito: 'Lâmpada trocada!', falhou: 'A lâmpada queimou e ficou escuro...' },
    celular: { icone: '📱', nome: 'Celular tocando no banco', verbo: 'pedir pra desligar o celular', alvo: banco, raio: 1.3,
      feito: 'Celular desligado!', falhou: 'O celular tocou o culto inteiro!' },
    porta: { icone: '🚪', nome: 'Porta batendo com o vento', verbo: 'fechar a porta', alvo: () => [-5.0, -12.6], raio: 1.4,
      feito: 'Porta fechada!', falhou: 'A porta bateu e assustou todo mundo!' },
    crianca: { icone: '👶', nome: 'Criança correndo no corredor', item: 'a criança', onde: 'a mãe dela (👩)', alvo: banco, raio: 1.3, marca: '👩',
      feito: 'A criança voltou pro banco!', falhou: 'A criança subiu no púlpito!' },
  };
  const PRAZO = { mic: 55, pilha: 60, agua: 60, lampada: 65, celular: 40, porta: 40, crianca: 55 };

  // estado da igreja (o anfitrião manda; os outros só copiam)
  // l: tarefas { id, tipo, fase, prazo, ax, az }; c: id da tarefa cujo item o andarilho carrega; k: [x, z] da criança
  const IG = { l: [], c: null, k: null };
  let seq = 0, proxTarefa = 12, kidAlvo = null;

  function limpa() {
    IG.l = []; IG.c = null; IG.k = null; kidAlvo = null; proxTarefa = 12;
    visuais();
  }

  // ---------- o que dá pra fazer num ponto (usado pelo anfitrião pra agir e pelo andarilho pra mostrar a dica) ----------
  function analisa(x, z) {
    const perto = (p, r = 1.3) => Math.hypot(p[0] - x, p[1] - z) <= r;
    const carregada = IG.c != null ? IG.l.find(t => t.id === IG.c) : null;
    if (carregada) {
      const d = TIPOS[carregada.tipo];
      if (perto([carregada.ax, carregada.az], d.raio)) return { acao: 'entrega', t: carregada, texto: carregada.tipo === 'crianca' ? 'Devolver a criança pra mãe' : `Entregar ${d.item}` };
      return { acao: 'levando', t: carregada, texto: null, aviso: `Você está levando ${d.item}. Leve até ${d.onde}.` };
    }
    for (const t of IG.l) {
      if (t.tipo === 'crianca' && t.fase === 0 && IG.k && perto(IG.k, 1.15)) return { acao: 'pegaCrianca', t, texto: 'Pegar a criança' };
      const d = TIPOS[t.tipo];
      if (!d.item && perto([t.ax, t.az], d.raio)) return { acao: 'resolve', t, texto: d.verbo[0].toUpperCase() + d.verbo.slice(1) };
    }
    for (const k in PEGA) {
      if (!perto(PEGA[k].p, 1.3)) continue;
      const t = IG.l.find(t => TIPOS[t.tipo].pega === k);
      if (t) return { acao: 'pega', t, texto: `Pegar ${TIPOS[t.tipo].item}` };
    }
    for (const t of IG.l) {
      const d = TIPOS[t.tipo];
      if (d.pega && perto([t.ax, t.az], d.raio)) return { acao: 'falta', t, texto: null, aviso: `Precisa de ${d.item}: pegue no ${PEGA[d.pega].nome}.` };
    }
    return { acao: 'nada', texto: null };
  }

  // ---------- anfitrião: executa ----------
  const avisaAndarilho = (txt, ruim, bom) => api().avisa(txt, ruim, bom, api().andarilhoId());
  function executa(x, z) {
    const r = analisa(x, z), t = r.t, d = t && TIPOS[t.tipo];
    if (r.acao === 'entrega' || r.acao === 'resolve') return conclui(t);
    if (r.acao === 'pegaCrianca') { IG.c = t.id; IG.k = null; t.fase = 1; okSom(); avisaAndarilho(`👶 Pegou a criança! Leve até ${d.onde}.`, false, true); return; }
    if (r.acao === 'pega') { IG.c = t.id; t.fase = 1; bip(700, 0.06, 0.12, 'sine'); avisaAndarilho(`${d.icone} Pegou ${d.item}! Leve até ${d.onde}.`, false, true); return; }
    if (r.aviso) avisaAndarilho(r.aviso);
  }
  function conclui(t) {
    const d = TIPOS[t.tipo];
    IG.l = IG.l.filter(x => x !== t);
    if (IG.c === t.id) IG.c = null;
    if (t.tipo === 'crianca') IG.k = null;
    ganha(3); okSom();
    disparaPopup(`⛪ ${d.feito} (+3%)`);
    if (typeof stats !== 'undefined') stats.tarefasConcluidas++;
  }
  function falha(t) {
    const d = TIPOS[t.tipo];
    IG.l = IG.l.filter(x => x !== t);
    if (IG.c === t.id) IG.c = null;
    if (t.tipo === 'crianca') IG.k = null;
    perde(10, `⛪ ${d.falhou}`);
  }
  function novaTarefa(tipo) {
    const ativos = IG.l.map(t => t.tipo);
    if (!tipo) {
      const livres = Object.keys(TIPOS).filter(k => !ativos.includes(k));
      if (!livres.length) return;
      tipo = livres[Math.floor(Math.random() * livres.length)];
    }
    if (ativos.includes(tipo)) return;
    let [ax, az] = TIPOS[tipo].alvo();
    // dois problemas no mesmo banco confunde: sorteia de novo
    for (let i = 0; i < 6 && IG.l.some(t => Math.hypot(t.ax - ax, t.az - az) < 1); i++) [ax, az] = TIPOS[tipo].alvo();
    const t = { id: ++seq, tipo, fase: 0, prazo: PRAZO[tipo] * (noite <= 1 ? 1.25 : 1), ax, az };
    IG.l.push(t);
    if (tipo === 'crianca') { IG.k = [0, -6 - Math.random() * 5]; kidAlvo = null; }
    if (typeof psiuSom === 'function') psiuSom();
    api().avisa(`⛪ ${TIPOS[tipo].icone} ${TIPOS[tipo].nome}!`, false, false, api().andarilhoId());
    return t;
  }
  // criança corre pelo corredor do meio e pela frente do palco
  function andaCrianca(dt) {
    if (!IG.k) return;
    if (!kidAlvo || Math.hypot(kidAlvo[0] - IG.k[0], kidAlvo[1] - IG.k[1]) < 0.2) {
      kidAlvo = Math.random() < 0.7 ? [Math.random() * 1.2 - 0.6, -2.3 - Math.random() * 9.6] : [Math.random() * 8 - 4, -12.3 - Math.random() * 0.8];
    }
    // se o alvo é na frente e ela está no corredor, primeiro vai até o fim do corredor (não atravessa banco)
    let ax = kidAlvo[0], az = kidAlvo[1];
    const naFrente = p => p[1] < -12.1, noCorredor = p => Math.abs(p[0]) < 0.75;
    if (naFrente(kidAlvo) !== naFrente(IG.k)) { if (!noCorredor(IG.k)) { ax = 0; az = IG.k[1]; } else { ax = 0; az = naFrente(kidAlvo) ? -12.6 : -11.9; } }
    const dx = ax - IG.k[0], dz = az - IG.k[1], d = Math.hypot(dx, dz) || 1, v = Math.min(d, 1.7 * dt);
    IG.k = [IG.k[0] + dx / d * v, IG.k[1] + dz / d * v];
  }
  atualizacoes.push(dt => {
    if (!souHost()) return;
    if (!temAndarilho()) { if (IG.l.length) limpa(); return; }
    proxTarefa -= dt;
    const max = noite <= 1 ? 2 : 3;
    if (proxTarefa <= 0) {
      if (IG.l.length < max) novaTarefa();
      proxTarefa = (noite <= 1 ? 24 : 16) + Math.random() * 10;
    }
    if (IG.l.length) paciencia = Math.max(0, paciencia - dt * 0.08 * IG.l.length);   // problema na igreja irrita o povo
    for (const t of [...IG.l]) { t.prazo -= dt; if (t.prazo <= 0) falha(t); }
    if (IG.l.some(t => t.tipo === 'crianca' && t.fase === 0)) andaCrianca(dt);
  });

  // ---------- andar (só quem é da igreja) ----------
  const R = 0.25;
  const OBST = [
    [-2.72, 1.97, -1.65, 3.3],          // a cabine inteira (mesa, paredes)
    [-0.45, 0.45, -14.47, -13.93],      // púlpito
    [-2.6, -2.2, -15.5, -15.1], [2.2, 2.6, -15.5, -15.1], [-4.7, -4.3, -15.4, -15.0],   // vasos
    [4.0, 4.6, -15.6, -15.2],           // mesinha de som do palco
    [4.75, 5.5, 2.4, 2.85],             // bebedouro
    [-5.5, -4.88, 2.0, 3.0],            // armário
  ];
  for (let i = 0; i < 10; i++) { const z = -2.7 - i; OBST.push([-4.55, -0.97, z - 0.24, z + 0.3], [0.97, 4.55, z - 0.24, z + 0.3]); }
  const bate = (x, z) => {
    if (x < -5.4 + R || x > 5.4 - R || z < -15.85 + R || z > 3.1 - R) return true;
    return OBST.some(([x1, x2, z1, z2]) => x + R > x1 && x - R < x2 && z + R > z1 && z - R < z2);
  };
  const teclas = {};
  const TECLA = { KeyW: 'f', ArrowUp: 'f', KeyS: 't', ArrowDown: 't', KeyA: 'e', ArrowLeft: 'e', KeyD: 'd', ArrowRight: 'd', ShiftLeft: 'c', ShiftRight: 'c' };
  addEventListener('keydown', e => {
    if (!ehAndarilho() || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return;
    if (TECLA[e.code]) { teclas[TECLA[e.code]] = true; e.preventDefault(); }
    if ((e.code === 'KeyE' || e.code === 'Space') && !e.repeat && estado === 'jogando' && !telaAberta) { e.preventDefault(); usar(); }
  });
  addEventListener('keyup', e => { if (TECLA[e.code]) teclas[TECLA[e.code]] = false; });
  addEventListener('blur', () => { for (const k in teclas) teclas[k] = false; });

  // joystick do celular
  const joy = document.createElement('div'); joy.id = 'joyCoop'; joy.innerHTML = '<div id="joyBola"></div>'; document.body.appendChild(joy);
  const btnUsar = document.createElement('button'); btnUsar.id = 'igUsar'; btnUsar.textContent = '✋'; document.body.appendChild(btnUsar);
  let joyVet = { x: 0, y: 0 }, joyId = null, joyC = null;
  joy.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation();
    joyId = e.pointerId; const r = joy.getBoundingClientRect(); joyC = [r.left + r.width / 2, r.top + r.height / 2];
    try { joy.setPointerCapture(e.pointerId); } catch (er) {}
    joyMove(e);
  });
  const joyMove = e => {
    if (e.pointerId !== joyId) return;
    const max = joy.offsetWidth * 0.42;
    let dx = e.clientX - joyC[0], dy = e.clientY - joyC[1];
    const d = Math.hypot(dx, dy); if (d > max) { dx *= max / d; dy *= max / d; }
    joyVet = { x: dx / max, y: dy / max };
    $i('joyBola').style.transform = `translate(${dx}px, ${dy}px)`;
  };
  joy.addEventListener('pointermove', e => { e.stopPropagation(); joyMove(e); });
  const joySolta = e => { if (e.pointerId !== joyId) return; joyId = null; joyVet = { x: 0, y: 0 }; $i('joyBola').style.transform = ''; };
  joy.addEventListener('pointerup', joySolta); joy.addEventListener('pointercancel', joySolta);
  btnUsar.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); usar(); });

  let fasePasso = 0, alturaPalco = 0;
  atualizacoes.push(dt => {
    if (!ehAndarilho()) return;
    let f = 0, s = 0;
    if (estado === 'jogando' && !telaAberta) {
      f = (teclas.f ? 1 : 0) - (teclas.t ? 1 : 0) - joyVet.y;
      s = (teclas.d ? 1 : 0) - (teclas.e ? 1 : 0) + joyVet.x;
    }
    const mag = Math.hypot(f, s);
    if (mag > 1) { f /= mag; s /= mag; }
    const vel = (teclas.c ? 4.0 : 2.7) * dt, y = api().yaw();
    const mx = (-Math.sin(y) * f + Math.cos(y) * s) * vel, mz = (-Math.cos(y) * f - Math.sin(y) * s) * vel;
    let x = window.camX, z = window.camZ;
    if (!bate(x + mx, z)) x += mx;
    if (!bate(x, z + mz)) z += mz;
    if (bate(x, z)) { x = 0; z = -1.95; }   // nunca fica preso dentro de algo
    window.camX = x; window.camZ = z;
    const andando = Math.min(1, mag) * (vel > 0 ? 1 : 0);
    fasePasso += dt * 9 * (andando > 0.1 ? 1 : 0);
    alturaPalco += ((z < -13.4 ? 0.35 : 0) - alturaPalco) * (1 - Math.exp(-dt * 12));
    window.camY = 1.6 + alturaPalco + (andando > 0.1 ? Math.sin(fasePasso) * 0.03 : 0);
  });

  function usar() {
    if (!ehAndarilho() || estado !== 'jogando') return;
    if (souHost()) executa(window.camX, window.camZ);
    else api().manda({ t: 'igE', x: window.camX, z: window.camZ });
  }

  // ---------- marcadores, sons e coisas que mexem (todo mundo vê) ----------
  const texEmoji = {};
  function spriteEmoji(e) {
    if (!texEmoji[e]) {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fill();
      g.lineWidth = 6; g.strokeStyle = '#ea580c'; g.stroke();
      g.font = '72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(e, 64, 70);
      texEmoji[e] = new THREE.CanvasTexture(c);
    }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texEmoji[e], depthTest: false, transparent: true }));
    s.renderOrder = 10; scene.add(s);
    return s;
  }
  const marcas = new Map();   // chave -> sprite
  function marca(chave, emoji, x, y, z, escala, vivas) {
    let s = marcas.get(chave);
    if (!s || s.userData.e !== emoji) { if (s) { scene.remove(s); s.material.dispose(); } s = spriteEmoji(emoji); s.userData.e = emoji; marcas.set(chave, s); }
    // perto demais o marcador tampa a visão: some (a dica do [E] aparece no lugar) e vai surgindo com a distância
    const d = Math.hypot(x - camera.position.x, y - camera.position.y, z - camera.position.z);
    s.material.opacity = Math.max(0, Math.min(1, (d - 1.4) / 1.4));
    s.visible = s.material.opacity > 0.02; s.position.set(x, y + Math.sin(performance.now() / 260) * 0.06, z); s.scale.setScalar(escala);
    vivas.add(chave);
  }
  // criança
  const crianca = new THREE.Group(); crianca.visible = false; scene.add(crianca);
  box(0.3, 0.38, 0.2, 0xf59e0b, 0, 0.62, 0, crianca);
  const pernasK = [-0.07, 0.07].map(x => { const p = new THREE.Group(); p.position.set(x, 0.43, 0); crianca.add(p); box(0.1, 0.4, 0.1, 0x1d4ed8, 0, -0.2, 0, p); return p; });
  box(0.22, 0.22, 0.22, 0xe0ac80, 0, 0.94, 0, crianca);
  box(0.24, 0.07, 0.24, 0x3b2414, 0, 1.06, 0, crianca);
  let kVis = null, faseK = 0, tRing = 0, tPorta = 0, piscaT = 0, portaAng = 0, portaVel = 0;
  const lampadasPiscando = new Set();
  const distCam = (x, z) => Math.hypot(x - (window.camX || 0), z - (window.camZ || 0));
  const volPorDist = (x, z, base) => base / (1 + distCam(x, z) * 0.35);

  function visuais(dt = 0) {
    const vivas = new Set();
    const on = window.modoCoop && estado !== 'fim';
    const lampAgora = new Set();
    if (on) {
      for (const t of IG.l) {
        const d = TIPOS[t.tipo], carregando = IG.c === t.id;
        const yAlvo = t.tipo === 'lampada' ? 3.1 : (t.az < -13.4 ? 2.05 : 1.75);
        if (t.tipo === 'crianca' && !carregando) { if (IG.k) marca('t' + t.id, d.icone, IG.k[0], 1.45, IG.k[1], 0.42, vivas); }
        else marca('t' + t.id, carregando ? (d.marca || d.icone) : (d.marca || d.icone), t.ax, yAlvo, t.az, carregando ? 0.5 : 0.42, vivas);
        if (d.pega && t.fase === 0 && IG.c == null) { const p = PEGA[d.pega].m; marca('p' + t.id, d.icone, p[0], p[1], p[2], 0.3, vivas); }
        if (t.tipo === 'lampada') { const l = lampadaEm(t.ax, t.az); if (l) lampAgora.add(l); }
      }
    }
    for (const [k, s] of marcas) if (!vivas.has(k)) s.visible = false;
    // lâmpada piscando
    piscaT -= dt;
    for (const l of lampadasPiscando) if (!lampAgora.has(l)) { l.visible = true; lampadasPiscando.delete(l); }
    for (const l of lampAgora) { lampadasPiscando.add(l); if (piscaT <= 0) l.visible = Math.random() < 0.45; }
    if (piscaT <= 0) piscaT = 0.06 + Math.random() * 0.12;
    // criança correndo
    const kOn = on && IG.k && IG.l.some(t => t.tipo === 'crianca' && t.fase === 0);
    crianca.visible = !!kOn;
    if (kOn) {
      if (!kVis) kVis = [...IG.k];
      const k = 1 - Math.exp(-dt * 10), ox = kVis[0], oz = kVis[1];
      kVis[0] += (IG.k[0] - kVis[0]) * k; kVis[1] += (IG.k[1] - kVis[1]) * k;
      const mx = kVis[0] - ox, mz = kVis[1] - oz;
      if (Math.hypot(mx, mz) > 0.002) crianca.rotation.y = Math.atan2(-mx, -mz);
      faseK += dt * 14;
      pernasK[0].rotation.x = Math.sin(faseK) * 0.7; pernasK[1].rotation.x = -Math.sin(faseK) * 0.7;
      crianca.position.set(kVis[0], kVis[1] < -13.4 ? 0.35 : 0, kVis[1]);
      if (Math.random() < dt * 0.6) bip(1100 + Math.random() * 300, 0.05, volPorDist(kVis[0], kVis[1], 0.08), 'triangle');   // risadinha
    } else kVis = null;
    // celular tocando
    const cel = on && IG.l.find(t => t.tipo === 'celular');
    tRing -= dt;
    if (cel && tRing <= 0) {
      tRing = 1.3;
      const v = volPorDist(cel.ax, cel.az, 0.16);
      [0, 0.12, 0.24, 0.36].forEach((a, i) => setTimeout(() => bip(i % 2 ? 1320 : 1560, 0.09, v, 'square'), a * 1000));
    }
    // porta batendo
    const porta = on && IG.l.find(t => t.tipo === 'porta');
    if (porta) {
      tPorta -= dt;
      if (tPorta <= 0) { portaVel = 2.6 + Math.random() * 1.5; tPorta = 1.4 + Math.random() * 1.6; }
      portaVel -= dt * 5.5; portaAng += portaVel * dt;
      if (portaAng <= 0) { if (portaVel < -1) { ruidoBatida(volPorDist(-5.3, -12.6, 0.5)); } portaAng = 0; portaVel = 0; }
      portaAng = Math.min(portaAng, 1.4);
    } else portaAng += (0 - portaAng) * (1 - Math.exp(-dt * 6));
    portaPivo.rotation.y = portaAng;
  }
  function ruidoBatida(v) {
    bip(70, 0.12, v, 'square'); bip(110, 0.08, v * 0.7, 'sawtooth');
    if (v > 0.12 && typeof shakeCamera === 'function' && ehAndarilho()) shakeCamera(0.12);
  }
  atualizacoes.push(dt => visuais(dt));
  atualizacoes[atualizacoes.length - 1].naAta = true;

  // ---------- HUD ----------
  const hud = document.createElement('div'); hud.id = 'igHud'; document.body.appendChild(hud);
  const mao = document.createElement('div'); mao.id = 'igMao'; document.body.appendChild(mao);
  const dica = document.createElement('div'); dica.id = 'igDica'; document.body.appendChild(dica);
  const ajuda = document.createElement('div'); ajuda.id = 'igAjuda'; document.body.appendChild(ajuda);
  let ultimoHud = '';
  setInterval(() => {
    const mostra = temAndarilho() && (estado === 'jogando' || estado === 'contagem');
    hud.style.display = mostra ? '' : 'none';
    const eu = mostra && ehAndarilho();
    document.body.classList.toggle('igAndando', !!eu);
    if (!mostra) { mao.style.display = dica.style.display = ajuda.style.display = 'none'; return; }
    const linhas = IG.l.map(t => {
      const d = TIPOS[t.tipo], urg = t.prazo < 15 ? ' urgente' : '';
      let sub = '';
      if (eu) {
        if (IG.c === t.id) sub = `leve até ${d.onde}`;
        else if (t.tipo === 'crianca') sub = 'pegue ela no corredor';
        else if (d.pega) sub = `pegue no ${PEGA[d.pega].nome}`;
        else sub = d.verbo;
      }
      return `<div class="igLinha${urg}"><span>${d.icone} ${d.nome}</span><b>${Math.max(0, Math.ceil(t.prazo))}s</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
    });
    const html = `<div class="igTitulo">⛪ Igreja${eu ? ' (você)' : ''}</div>` + (linhas.length ? linhas.join('') : '<div class="igLinha calma">Tudo em ordem 🙏</div>');
    if (html !== ultimoHud) { hud.innerHTML = html; ultimoHud = html; }
    if (!eu) { mao.style.display = dica.style.display = ajuda.style.display = 'none'; return; }
    const levando = IG.c != null && IG.l.find(t => t.id === IG.c);
    mao.style.display = levando ? '' : 'none';
    if (levando) mao.textContent = `Levando: ${TIPOS[levando.tipo].icone} ${TIPOS[levando.tipo].item}`;
    const r = estado === 'jogando' ? analisa(window.camX, window.camZ) : { texto: null };
    dica.style.display = r.texto ? '' : 'none';
    if (r.texto) dica.textContent = (modoMobile() ? '✋ ' : '[E] ') + r.texto;
    btnUsar.classList.toggle('pronto', !!r.texto);
    ajuda.style.display = '';
    ajuda.textContent = modoMobile() ? '🕹️ joystick anda · arraste pra olhar · ✋ usa' : 'WASD anda · Shift corre · mouse olha · E usa';
  }, 120);

  // ---------- rede ----------
  window.coopExt = {
    comeca: () => { limpa(); seq = 0; },
    termina: () => { limpa(); for (const k in teclas) teclas[k] = false; },
    snap: s => { if (temAndarilho()) s.ig = { l: IG.l.map(t => [t.id, t.tipo, t.fase, +t.prazo.toFixed(1), t.ax, t.az]), c: IG.c, k: IG.k ? [+IG.k[0].toFixed(2), +IG.k[1].toFixed(2)] : null }; },
    aplica: s => {
      if (!s.ig) { if (IG.l.length) limpa(); return; }
      IG.l = s.ig.l.map(([id, tipo, fase, prazo, ax, az]) => ({ id, tipo, fase, prazo, ax, az }));
      IG.c = s.ig.c; IG.k = s.ig.k;
    },
    msg: (m, de) => {
      if (m.t === 'igE' && souHost() && de && de === api().andarilhoId()) executa(m.x, m.z);
    },
    usar,
  };
  window._igreja = { IG, novaTarefa, analisa, executa, bate, TIPOS, PEGA, teclas, joy: v => { joyVet = v; } };
})();
