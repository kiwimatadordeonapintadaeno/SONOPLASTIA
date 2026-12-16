// ================= AJUDANTES =================
// Comprados na loja ficam na conta pra sempre (nem perder no modo infinito tira).
// Você leva até 3 por noite: cada um vira uma bolinha no canto da tela. Tocou, assobio, ele entra e faz a habilidade.
// Por enquanto é tudo grátis, mas pra adquirir precisa da senha (só pra testes).
(function () {
  const LS = 'sono_ajudantes';
  const AJUDANTES = [
    { id: 'lucas', nome: 'Lucas', ic: '🔧', logo: LOGOS_AJUD.lucas, cor: '#f97316', cd: 20, pronto: true, noite: 5,
      desc: 'Chame quando o som estiver dando problema: ele vem, mexe na mesa e CONSERTA até 2 problemas de uma vez (microfonia, interferência, cabo, frequência, projetor, tela azul, pilha acabando).' },
    { id: 'luizf', nome: 'Luiz Felipe', ic: '🥊', logo: LOGOS_AJUD.luizf, cor: '#ef4444', cd: 15, pronto: true, noite: 10,
      desc: 'Chame quando o Luis Augusto estiver na janela: ele aparece atrás e dá uma surra nele. O Luis Augusto volta de olho roxo e aparece metade das vezes na noite.' },
    { id: 'mateus', nome: 'Mateus', ic: '🎚️', cor: '#22c55e', desc: 'Habilidade em breve.' },
    { id: 'joaop', nome: 'João Pedro', ic: '🛡️', cor: '#3b82f6', desc: 'Habilidade em breve.' },
    { id: 'nycoly', nome: 'Nycoly', ic: '😂', logo: LOGOS_AJUD.nycoly, cor: '#ec4899', cd: 15, pronto: true, noite: 15,
      desc: 'Ela aparece e solta uma GARGALHADA: a primeira pessoa da fila leva um susto e vai embora (o pedido some sem perder paciência). Se o Anthony estiver mexendo na mesa, ele foge também.' },
    { id: 'ellen', nome: 'Ellen G. White', ic: '✨', logo: LOGOS_AJUD.ellen, cor: '#facc15', cd: 25, pronto: true, secreto: true,
      desc: 'Ajudante SECRETA. Quando ela aparece, TODO MUNDO vai embora (fila, Seu Manoel, Alessandro, Anthony, Maurício...) e a paciência da igreja fica INFINITA por 10 segundos.' },
  ];
  const MAX_EQ = 3;
  let salvo = { tem: [], eq: [] };
  try { salvo = Object.assign(salvo, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) {}
  if (!Array.isArray(salvo.eq)) salvo.eq = salvo.eq ? [salvo.eq] : [];   // antes era só 1
  const equipado = id => salvo.eq.includes(id);
  const grava = () => { try { localStorage.setItem(LS, JSON.stringify(salvo)); } catch (e) {} };
  // a cada 5 noites do modo normal vencidas, um ajudante novo fica liberado (sem comprar nada)
  const maxN = () => (typeof noiteMax !== 'undefined' ? noiteMax : 1);
  const liberouNoite = a => a.noite && maxN() > a.noite;
  const tem = id => salvo.tem.includes(id) || liberouNoite(def(id) || {});
  function checaLiberados() {
    AJUDANTES.forEach(a => {
      if (!a.pronto || !liberouNoite(a) || (salvo.vistos || []).includes(a.id)) return;
      (salvo.vistos = salvo.vistos || []).push(a.id);
      if (!salvo.tem.includes(a.id)) salvo.tem.push(a.id);
      if (salvo.eq.length < MAX_EQ && !salvo.eq.includes(a.id)) salvo.eq.push(a.id);
      grava();
      try { aviso(`🎁 Ajudante novo liberado: ${a.nome}! Já está na sua equipe.`, false, true); } catch (e) {}
    });
  }
  window.ajudDaNoite = (n, feita) => {
    const a = AJUDANTES.find(x => x.noite === n); if (!a) return '';
    return `<em class="mpAjudLib${feita ? ' ok' : ''}">${feita ? '✅' : '🎁'} ${feita ? 'Liberou' : 'Vença e libere'} o ajudante <b>${a.nome}</b></em>`;
  };
  const def = id => AJUDANTES.find(a => a.id === id);
  // senha de testes (guardada só como hash)
  const hash = s => { let x = 2166136261; for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } return x.toString(36); };
  const SENHA = '4rm3s9';

  // ---------- TELA DOS AJUDANTES (botão ao lado da loja, no mapa) ----------
  const tela = document.createElement('div'); tela.className = 'tela capa'; tela.id = 'ajudTela';
  tela.innerHTML = `<div class="caixa ajudCaixa"><div id="ajudLoja"></div>
    <div class="noitesRodape"><button id="ajudFecha" class="btnSecundario">← Voltar</button></div></div>`;
  document.body.appendChild(tela);
  const sec = tela.querySelector('#ajudLoja');
  const btnAj = document.createElement('button'); btnAj.id = 'noitesAjud'; btnAj.className = 'mpLojaBtn mpAjudBtn';
  btnAj.innerHTML = '👥 Ajudantes<small id="mpAjudEq"></small>';
  const lojaBtn = document.getElementById('noitesLoja'); if (lojaBtn) lojaBtn.insertAdjacentElement('beforebegin', btnAj);
  const contaEq = () => { const e = document.getElementById('mpAjudEq'); if (e) e.textContent = `${salvo.eq.length}/${MAX_EQ} na equipe`; };
  function abreAjud() { desenhaLoja(); tela.classList.add('aberta'); try { bip(700, 0.05, 0.08, 'sine'); } catch (e) {} }
  btnAj.addEventListener('click', e => { e.stopPropagation(); abreAjud(); });
  tela.querySelector('#ajudFecha').addEventListener('click', () => { tela.classList.remove('aberta'); contaEq(); });
  window.abreAjudantes = abreAjud;
  setInterval(() => { checaLiberados(); contaEq(); }, 1000); contaEq();
  function desenhaLoja() {
    sec.innerHTML = `<div class="ajTit">👥 PERSONAGENS QUE TE AJUDAM <small>leve até ${MAX_EQ} por noite (${salvo.eq.length}/${MAX_EQ} equipados) · são seus pra sempre</small></div>
      <div class="ajGrade">${AJUDANTES.filter(a => !a.secreto || tem(a.id)).map(a => {
        const t = tem(a.id), eq = equipado(a.id);
        const bt = !a.pronto ? '<button disabled>EM BREVE</button>'
          : !t ? `<button data-ajcompra="${a.id}">🔒 ${a.noite ? 'Vença a noite ' + a.noite : 'Bloqueado'}</button>`
          : eq ? `<button data-ajeq="${a.id}" class="ajEq">✔ EQUIPADO</button>` : `<button data-ajeq="${a.id}">EQUIPAR</button>`;
        return `<div class="ajCard${t ? ' tem' : ''}${eq ? ' eq' : ''}${a.pronto ? '' : ' breve'}" data-aj="${a.id}">
          <button class="ajVerDesc" data-ajdesc="${a.id}" aria-label="Ver descrição">ℹ️</button>
          <div class="ajCara${a.logo ? ' foto' : ''}" style="--c:${a.cor}">${a.logo ? `<img src="${a.logo}" alt="">` : a.ic}</div>
          <b class="ajNome">${a.nome}</b>
          ${bt}
          <div class="ajBalao">${a.desc}</div></div>`;
      }).join('')}</div>`;
  }
  {
    tela.addEventListener('click', e => {
      const d = e.target.closest('[data-ajdesc]');
      sec.querySelectorAll('.ajCard.desc').forEach(x => { if (!d || x !== d.parentNode) x.classList.remove('desc'); });
      if (d) { d.parentNode.classList.toggle('desc'); try { bip(700, 0.04, 0.06, 'sine'); } catch (er) {} return; }
      const c = e.target.closest('[data-ajcompra]'), q = e.target.closest('[data-ajeq]');
      if (c) { pedeSenha(c.dataset.ajcompra); return; }
      if (q) {
        const id = q.dataset.ajeq;
        if (equipado(id)) salvo.eq = salvo.eq.filter(x => x !== id);
        else if (salvo.eq.length >= MAX_EQ) { try { erroSom(); } catch (er) {} q.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 200); aviso(`Só dá pra levar ${MAX_EQ} ajudantes. Desequipe um primeiro.`); return; }
        else salvo.eq.push(id);
        grava(); desenhaLoja();
        try { bip(equipado(id) ? 880 : 440, 0.06, 0.09, 'triangle'); } catch (er) {}
      }
    });
  }
  // janelinha da senha
  const caixaSenha = document.createElement('div'); caixaSenha.id = 'ajSenha';
  caixaSenha.innerHTML = `<div class="ajsBox"><b>🔒 Senha pra adquirir</b><small id="ajsQuem"></small>
    <input id="ajsInput" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="••••••">
    <div class="ajsErro" id="ajsErro"></div>
    <div class="ajsBotoes"><button id="ajsOk">Adquirir</button><button id="ajsCancela">Cancelar</button></div></div>`;
  document.body.appendChild(caixaSenha);
  let compraDe = null;
  function pedeSenha(id) {
    compraDe = id;
    document.getElementById('ajsQuem').textContent = def(id).nome;
    document.getElementById('ajsErro').textContent = '';
    const inp = document.getElementById('ajsInput'); inp.value = '';
    caixaSenha.className = 'on'; setTimeout(() => inp.focus(), 50);
  }
  function confirma() {
    const inp = document.getElementById('ajsInput');
    if (hash(inp.value.trim()) !== SENHA) {
      document.getElementById('ajsErro').textContent = 'Senha errada.';
      try { erroSom(); } catch (e) {}
      inp.value = ''; return;
    }
    if (!tem(compraDe)) salvo.tem.push(compraDe);
    if (salvo.eq.length < MAX_EQ && !equipado(compraDe)) salvo.eq.push(compraDe);
    grava(); caixaSenha.className = ''; desenhaLoja();
    try { okSom(); [880, 1175, 1480].forEach((f, k) => setTimeout(() => bip(f, 0.07, 0.1, 'triangle'), k * 90)); } catch (e) {}
  }
  document.getElementById('ajsOk').onclick = confirma;
  document.getElementById('ajsCancela').onclick = () => { caixaSenha.className = ''; };
  document.getElementById('ajsInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); confirma(); } if (e.key === 'Escape') caixaSenha.className = ''; });

  // ---------- NO JOGO: a bolinha ----------
  // uma bolinha pra cada ajudante equipado (até 3); você escolhe qual chamar e quando
  const bolas = Array.from({ length: MAX_EQ }, (_, i) => {
    const b = document.createElement('button'); b.className = 'ajBola'; b.id = i ? 'ajBola' + i : 'ajBola'; b.style.setProperty('--i', i);
    b.innerHTML = '<span class="ajbCara"></span><i class="ajbAnel"></i><b class="ajbTempo"></b><small class="ajbNome"></small>';
    document.body.appendChild(b); return b;
  });
  const esperas = {}; const cenas = {};     // cooldown de cada um (individual); quem está agindo agora (dá pra ter dois ao mesmo tempo)
  const equipe = () => salvo.eq.filter(id => tem(id) && def(id) && def(id).pronto).map(def);
  const atual = () => equipe()[0] || null;
  const jogavel = () => !modoTutorial && !window.modoCoop;
  function assobio() {
    try {
      const c = ctxAudio, t = c.currentTime;
      [[0, 1400, 2300, 0.16], [0.24, 1300, 2600, 0.3]].forEach(([d, f1, f2, dur]) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f1, t + d); o.frequency.exponentialRampToValueAtTime(f2, t + d + dur * 0.7);
        if (d) o.frequency.exponentialRampToValueAtTime(f1 * 0.9, t + d + dur);
        g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.13, t + d + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d + dur);
        o.connect(g); g.connect(master); o.start(t + d); o.stop(t + d + dur + 0.02);
      });
    } catch (e) {}
  }
  function podeAgora(a) {
    if (a.id === 'lucas') {
      if (!problemasSom().length) return 'Só dá pra chamar o Lucas quando tiver algum problema no som pra consertar.';
      return null;
    }
    if (a.id === 'luizf') {
      const J = window._janelaRede;
      if (!J || !J.ativo()) return 'Só dá pra chamar o Luiz Felipe quando o Luis Augusto estiver na janela.';
      return null;
    }
    if (a.id === 'nycoly') {
      if (!(window._crianca && _crianca.fucando()) && !daFrente().length) return 'Só dá pra chamar a Nycoly quando tiver alguém na frente da fila (ou o Anthony mexendo na mesa).';
      return null;
    }
    if (a.id === 'ellen') return null;
    return 'Esse ajudante ainda não tem habilidade.';
  }
  bolas.forEach(bola => bola.addEventListener('pointerdown', e => {
    e.stopPropagation(); e.preventDefault();
    const a = def(bola.dataset.aj || '');
    if (!a || !jogavel() || estado !== 'jogando') return;
    const espera = esperas[a.id] || 0;
    if (cenas[a.id]) { aviso(`${a.nome} já está agindo!`); return; }
    if (espera > 0) { aviso(`⏱ ${a.nome} ainda tá descansando: ${Math.ceil(espera)}s`); try { bip(300, 0.06, 0.06, 'square'); } catch (er) {} return; }
    const motivo = podeAgora(a);
    if (motivo && a.id === 'lucas') return;   // sem problema no som, o Lucas nem deixa clicar
    if (motivo) { aviso(motivo); try { erroSom(); } catch (er) {} bola.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 220); return; }
    assobio();
    esperas[a.id] = a.cd;
    bola.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], 300);
    if (a.id === 'lucas') chamaLucasConserta(); else if (a.id === 'luizf') chamaLuizF(); else if (a.id === 'nycoly') chamaNycoly(); else if (a.id === 'ellen') chamaEllen();
  }));
  function desenhaBola() {
    // com a mesa, o computador ou qualquer tela aberta, as bolinhas somem (pra não tampar os botões)
    const eq = jogavel() && ['jogando', 'pausado', 'ult10'].includes(estado) && !telaAberta ? equipe() : [];
    bolas.forEach((bola, i) => {
      const a = eq[i];
      if (!a) { bola.className = 'ajBola'; bola.dataset.aj = ''; return; }
      const espera = esperas[a.id] || 0;
      bola.className = 'ajBola on' + (espera > 0 || cenas[a.id] ? ' espera' : '') + (!cenas[a.id] && espera <= 0 && !podeAgora(a) ? ' pronto' : '') + (!cenas[a.id] && espera <= 0 && a.id === 'lucas' && podeAgora(a) ? ' bloq' : '');
      if (bola.dataset.aj !== a.id) { bola.dataset.aj = a.id; bola.querySelector('.ajbCara').innerHTML = a.logo ? `<img src="${a.logo}" alt="">` : a.ic; bola.style.setProperty('--c', a.cor); bola.querySelector('.ajbNome').textContent = a.nome; }
      const fr = espera > 0 ? espera / a.cd : 0;
      bola.querySelector('.ajbAnel').style.setProperty('--p', (fr * 100).toFixed(1) + '%');
      bola.querySelector('.ajbTempo').textContent = espera > 0 ? Math.ceil(espera) : '';
    });
  }
  setInterval(desenhaBola, 150);
  atualizacoes.push(dt => {
    for (const k in esperas) if (esperas[k] > 0) esperas[k] = Math.max(0, esperas[k] - dt);
    for (const k in cenas) { try { cenas[k].passo(dt); } catch (e) { console.error(e); try { cenas[k].limpa && cenas[k].limpa(); } catch (e2) {} delete cenas[k]; } }   // um erro num ajudante nunca trava o jogo
  });

  // ---------- bonecos: braços com pivô no ombro (pra levantar, socar, fazer joinha) ----------
  function boneco(p) {
    const g = modeloPessoa(p);
    g.children.filter(c => Math.abs(Math.abs(c.position.x) - 0.27) < 0.01).forEach(c => { c.visible = false; });
    const camisa = mat(p.camisa), pele = mat(p.pele);
    const bracos = [-1, 1].map(l => {
      const b = new THREE.Group(); b.position.set(l * 0.27, 1.37, 0); g.add(b);
      box(0.1, 0.55, 0.12, camisa, 0, -0.27, 0, b);
      const mao = box(0.08, 0.1, 0.1, pele, 0, -0.6, 0, b);
      b.userData.mao = mao;
      return b;
    });
    g.userData.bracos = bracos;   // [esquerdo, direito]
    return g;
  }
  // ---------- ajudante de foto: painel recortado que sempre olha pra cabine, com troca de pose ----------
  const _tex = {};
  const texDe = id => { let t = _tex[id]; if (!t) { t = _tex[id] = new THREE.TextureLoader().load(FOTOS_HOMEM[id]); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; } return t; };
  // contorno na cor tema (personagem usável): cópias só da silhueta, um tiquinho deslocadas, atrás da foto
  const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const FRAG = 'uniform sampler2D map; uniform vec3 cor; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < 0.5) discard; gl_FragColor = vec4(cor, 1.0); }';
  function contorno(m, cor) {
    const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: m.material.map }, cor: { value: new THREE.Color(cor) } }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
    const d = 0.02;
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2, c = new THREE.Mesh(m.geometry, mat);
      c.position.set(Math.cos(a) * d, Math.sin(a) * d, -0.006); m.add(c);
    }
    return mat;
  }
  function fotoAjud(id, alt, cor) {
    const g = modeloPessoa({ foto: id, altFoto: alt });
    const borda = cor ? contorno(g.userData.foto, cor) : null;
    g.userData.pose = (idp, espelha) => {
      const m = g.userData.foto, t = texDe(idp);
      if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; if (borda) borda.uniforms.map.value = t; }
      m.scale.x = PROP_HOMEM[idp] / PROP_HOMEM[id] * (espelha ? -1 : 1);
    };
    return g;
  }
  const _cam = new THREE.Vector3();
  function olhaCabine(g) {   // vira o painel pra câmera (só no eixo vertical)
    const mola = g.userData.mola; if (!mola) return;
    g.updateMatrixWorld(true); camera.getWorldPosition(_cam); mola.worldToLocal(_cam);
    mola.rotation.y += Math.atan2(_cam.x, _cam.z);
  }
  const pulinho = (g, t) => { g.userData.mola.position.y = Math.abs(Math.sin(t * 12)) * 0.06; };
  const andaPara = (g, x, z, vel, dt) => {
    const dx = x - g.position.x, dz = z - g.position.z, d = Math.hypot(dx, dz), p = vel * dt;
    if (d <= p) { g.position.x = x; g.position.z = z; return true; }
    g.position.x += dx / d * p; g.position.z += dz / d * p; g.rotation.y = Math.atan2(dx, dz);
    return false;
  };
  const passinho = (g, t) => { g.position.y = Math.abs(Math.sin(t * 12)) * 0.06; g.userData.bracos.forEach((b, i) => { b.rotation.x = Math.sin(t * 12 + i * Math.PI) * 0.6; }); };

  // quem já foi atendido e está indo embora: tocou, sai na hora (não fica enrolando na frente)
  const _clicaAntes = clicaNPC;
  clicaNPC = function (npc) {
    if (npc && npc.grupo && npc.grupo.parent && !npc.pulpito && (npc.saindo || npc.tSair > 0 || (npc.tarefa && npc.tarefa.feita))) {
      if (typeof pedidoCanetaNPC !== 'undefined' && pedidoCanetaNPC === npc) { try { pedidoCanetaNPC = null; } catch (e) {} }
      tiraNPC(npc); try { bip(500, 0.05, 0.08, 'sine'); } catch (e) {}
      return;
    }
    return _clicaAntes.apply(this, arguments);
  };

  // ---------- LUCAS: vem e CONSERTA 2 problemas do som (igual o Maurício, mas arrumando) ----------
  const PROBLEMAS = [
    { id: 'microfonia', nome: 'a microfonia', onde: 'mesa', tem: () => !!microfonia, arruma: () => { try { niveis[microfonia.canal] = 55; atualizaMixerUI(); } catch (e) {} microfonia = null; try { microfoniaSom(false); proxMicrofonia = Math.max(proxMicrofonia, minuto + 6); } catch (e) {} } },
    { id: 'interferencia', nome: 'a interferência', onde: 'mesa', tem: () => !!interferencia, arruma: () => { try { mutados[interferencia.canal] = false; atualizaMixerUI(); } catch (e) {} interferencia = null; try { interferenciaSom(false); proxInterferencia = Math.max(proxInterferencia, minuto + 6); } catch (e) {} } },
    { id: 'cabo', nome: 'o cabo', onde: 'cabo', tem: () => !!(window._cabos && _cabos.estado().caboProblema), arruma: () => _cabos.resolve() },
    { id: 'frequencia', nome: 'a frequência', onde: 'mesa', tem: () => !!(window._freq && _freq.ativo()), arruma: () => _freq.estabiliza() },
    { id: 'projetor', nome: 'o projetor', onde: 'pc', tem: () => !!projetorFalhando, arruma: () => resolveFalhaProjetor() },
    { id: 'telaAzul', nome: 'a tela azul', onde: 'pc', tem: () => !!window.telaAzulAtiva && !!window._telaAzulVoltou, arruma: () => _telaAzulVoltou() },
    { id: 'pilha', nome: 'a pilha', onde: 'mesa', tem: () => mics.some(m => m.bateria < 25), arruma: () => { mics.forEach(m => { if (m.bateria < 25) { m.bateria = 100; m.temPilha = true; m.pedido = false; } }); } },
  ];
  const problemasSom = () => PROBLEMAS.filter(p => { try { return p.tem(); } catch (e) { return false; } });
  // o Lucas, quando vai na mesa, arruma TUDO o que tiver de errado nela (microfonia + interferência + pilha...)
  function passosLucas() {
    const ps = problemasSom(), mesa = () => problemasSom().filter(q => q.onde === 'mesa');
    const out = []; let jaMesa = false;
    ps.forEach(p => {
      if (p.onde !== 'mesa') { out.push(p); return; }
      if (jaMesa) return; jaMesa = true;
      const n = ps.filter(q => q.onde === 'mesa').length;
      out.push({ id: 'mesa', onde: 'mesa', nome: n > 1 ? 'a mesa inteira' : p.nome, tem: () => mesa().length > 0, arruma: () => mesa().forEach(q => { try { if (q.tem()) q.arruma(); } catch (e) { console.error(e); } }) });
    });
    return out;
  }
  const LUGAR_L = { mesa: [0.45, -2.0], cabo: [-0.2, -2.0], pc: [-1.0, -1.95] };
  function chamaLucasConserta() {
    const lista = passosLucas().slice(0, 2); if (!lista.length) return;
    const g = fotoAjud('lucas', 1.78, '#f97316');
    g.userData.pose('lucas');
    g.position.set(4.5, 0, -2.25); scene.add(g);
    aviso('🔧 Lucas tá chegando pra consertar!', false, true);
    let fase = 'vai', t = 0, i = 0;
    cenas.lucas = { passo(dt) {
      t += dt; olhaCabine(g);
      const mola = g.userData.mola, p = lista[i];
      if (fase === 'vai') {
        const [x, z] = LUGAR_L[p.onde];
        g.userData.pose('lucas', x > g.position.x);
        pulinho(g, t);
        if (andaPara(g, x, z, 7, dt)) { fase = 'mexe'; t = 0; mola.position.y = 0; }
        return;
      }
      if (fase === 'mexe') {   // abaixa e mexe rápido (cabo: agacha embaixo da mesa)
        const baixo = p.onde === 'cabo' ? -0.45 : -0.12;
        mola.position.y = baixo * Math.min(1, t / 0.12) + Math.abs(Math.sin(t * 26)) * 0.03;
        mola.rotation.z = Math.sin(t * 30) * 0.04;
        if (Math.random() < dt * 8) try { bip(500 + Math.random() * 700, 0.03, 0.05, 'triangle'); } catch (e) {}
        if (t >= 0.6) {
          mola.rotation.z = 0; mola.position.y = 0;
          try { if (p.tem()) p.arruma(); } catch (e) { console.error(e); }
          try { okSom(); } catch (e) {}
          disparaPopup(`🔧 Lucas arrumou ${p.nome}!`);
          i++; t = 0;
          // o próximo problema que ainda existir
          while (i < lista.length && !lista[i].tem()) i++;
          fase = i < lista.length ? 'vai' : 'sai';
        }
        return;
      }
      if (fase === 'sai') {
        g.userData.pose('lucas', true);   // vai embora pela direita, até sair da visão
        pulinho(g, t);
        if (andaPara(g, 7, -2.25, 7, dt)) { scene.remove(g); delete cenas.lucas; }
      }
    }, limpa() { scene.remove(g); } };
  }

  // ---------- NYCOLY: aparece do lado do Anthony e solta uma gargalhada; ele se assusta e foge ----------
  function gargalhada() {
    try {
      [0, 1, 2, 3, 4, 5].forEach(i => setTimeout(() => { bip(780 - i * 45 + Math.random() * 40, 0.09, 0.14, 'triangle'); bip(1560 - i * 90, 0.05, 0.05, 'sine'); }, i * 130));
    } catch (e) {}
  }
  // as 2 primeiras pessoas da fila (quem está te pedindo algo agora)
  const daFrente = () => vagas.slice(0, 1).map(v => v.npc).filter(okNPC);   // ela espanta só 1
  function chamaNycoly() {
    // sobe de trás da mesa de som (igual o Alessandro), gargalha e desce
    const g = fotoAjud('nycf', 1.62, '#ec4899');
    const Y0 = -1.7;
    g.position.set(-0.55, Y0, -2.0); scene.add(g);
    let t = 0, riu = false;
    cenas.nycoly = { passo(dt) {
      t += dt; olhaCabine(g);
      const mola = g.userData.mola;
      if (t < 0.4) {   // subindo, com um pulinho no fim
        const k = t / 0.4, e = 1 - Math.pow(1 - k, 3);
        g.position.y = Y0 + (0 - Y0) * e + Math.sin(k * Math.PI) * 0.12;
        return;
      }
      if (!riu) {
        riu = true; g.position.y = 0; g.userData.pose('nycr'); gargalhada();
        disparaPopup('HAHAHAHA! 😂');
        setTimeout(() => {
          try { if (_crianca.fucando()) _crianca.assusta(); } catch (e) {}
          // as 2 da frente da fila levam um susto e vão embora (o pedido some sem perder paciência)
          daFrente().forEach(n => {
            const tf = n.tarefa; if (tf) { tf.feita = true; if (tf.tipo === 'pilha' && mics[tf.mic]) mics[tf.mic].pedido = false; }
            if (typeof pedidoCanetaNPC !== 'undefined' && n === pedidoCanetaNPC) { try { pedidoCanetaNPC = null; } catch (e) {} }
            dispensaNPC(n, 'Que susto! 😳'); n.tSair = 0.3;
          });
        }, 250);
      }
      if (t > 1.2 && t < 1.25) g.userData.pose('nycm');
      if (t < 2.0) {   // chacoalhando de rir
        mola.position.y = Math.abs(Math.sin(t * 18)) * 0.05;
        mola.rotation.x = -0.12 + Math.sin(t * 9) * 0.05;
        return;
      }
      mola.position.y = 0; mola.rotation.x = 0;
      const k = Math.min(1, (t - 2.0) / 0.4);   // desce de volta pra trás da mesa
      g.position.y = Y0 * k * k;
      if (k >= 1) { scene.remove(g); delete cenas.nycoly; }
    }, limpa() { scene.remove(g); } };
  }

  // ---------- ELLEN G. WHITE (secreta): todo mundo vai embora + paciência infinita por 10s ----------
  window._pacInfAte = 0;
  const pacInf = () => performance.now() < window._pacInfAte && estado === 'jogando';
  const perdeEl = perde;
  perde = function (qtd, msg) { if (pacInf()) { paciencia = 100; return; } return perdeEl.apply(this, arguments); };
  const zeraEl = resetarEstadoPartida;
  resetarEstadoPartida = function () { window._pacInfAte = 0; window._ellenLimpaAte = 0; document.body.classList.remove('pacInf'); return zeraEl.apply(this, arguments); };
  window._ellenLimpaAte = 0;
  function ellenLimpa() {   // resolve tudo o que tiver (e o que aparecer nos 5s seguintes)
    problemasSom().forEach(p => { try { if (p.tem()) p.arruma(); } catch (e) { console.error(e); } });
    try { mics.forEach(m => { if (m.bateria < 100) { m.bateria = 100; m.temPilha = true; m.pedido = false; } }); } catch (e) {}   // pilha descarregando volta a carregar
    try { if (window._blecaute && _blecaute.ativo()) _blecaute.acende(); } catch (e) {}   // o escuro some
    todosEmbora();
  }
  atualizacoes.push(() => {
    if (performance.now() < window._ellenLimpaAte) ellenLimpa();
    const on = pacInf();
    if (on) paciencia = 100;
    document.body.classList.toggle('pacInf', on);
  });
  function todosEmbora() {
    npcs.slice().forEach(n => {
      if (!n || n.pulpito || n.saindo || n.tSair > 0) return;
      const tf = n.tarefa; if (tf) { tf.feita = true; if (tf.tipo === 'pilha' && mics[tf.mic]) mics[tf.mic].pedido = false; }
      try { dispensaNPC(n, '🙏'); n.tSair = 0.2 + Math.random() * 0.4; } catch (e) {}
    });
    try { if (typeof pedidoCanetaNPC !== 'undefined') pedidoCanetaNPC = null; } catch (e) {}
    try { window.mandaManoelEmbora && mandaManoelEmbora(); } catch (e) {}
    try { window.mandaHalterEmbora && mandaHalterEmbora(); } catch (e) {}
    try { window._crianca && _crianca.foge && _crianca.foge(true); } catch (e) {}
    try { window._mauricio && _mauricio.some(); } catch (e) {}
    try { window._janelaRede && _janelaRede.some && _janelaRede.some(); } catch (e) {}
  }
  function impactoEllen() {   // o mesmo impacto (com eco) dos 15 minutos finais
    try { window._ult10 && _ult10.impacto(0.99); } catch (e) {}
    try { shakeCamera(0.35); } catch (e) {}
  }
  function chamaEllen() {
    const g = fotoAjud('ellen', 1.62, '#facc15');
    const Y0 = -1.7;
    g.position.set(0.2, Y0, -2.0); scene.add(g);
    const luz = new THREE.PointLight(0xfff3b0, 0, 4); luz.position.set(0.2, 1.2, -1.6); scene.add(luz);
    let t = 0, foi = false;
    try { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => bip(f, 0.25, 0.07, 'sine'), i * 90)); } catch (e) {}
    cenas.ellen = { passo(dt) {
      t += dt; olhaCabine(g);
      if (t < 0.5) { const k = t / 0.5, e = 1 - Math.pow(1 - k, 3); g.position.y = Y0 * (1 - e); luz.intensity = k * 3; return; }
      if (!foi) {
        foi = true; g.position.y = 0;
        todosEmbora();
        ellenLimpa(); window._ellenLimpaAte = performance.now() + 5000;   // e tudo se resolve (inclusive o que aparecer nos próximos 5s)
        try { atualizaSetas(); } catch (e) {}
        window._pacInfAte = performance.now() + 10000;
        paciencia = 100;
        impactoEllen();
        // uma coisa de cada vez: primeiro a paciência, depois os problemas
        const fx = document.createElement('div'); fx.className = 'ellenFx';
        fx.innerHTML = '<b>✨ PACIÊNCIA INFINITA ✨</b><span>TODOS OS PROBLEMAS RESOLVIDOS</span>';
        document.body.appendChild(fx);
        setTimeout(() => { fx.classList.add('dois'); try { [784, 988, 1175].forEach((f, i) => setTimeout(() => bip(f, 0.18, 0.08, 'triangle'), i * 70)); } catch (e) {} }, 900);
        setTimeout(() => fx.remove(), 3600);
        try { shakeCamera(0.08); } catch (e) {}
      }
      g.userData.mola.position.y = Math.sin(t * 3) * 0.03;
      luz.intensity = 2.2 + Math.sin(t * 6) * 0.6;
      if (t < 2.6) return;
      const k = Math.min(1, (t - 2.6) / 0.5);
      g.position.y = Y0 * k * k; luz.intensity = 3 * (1 - k);
      if (k >= 1) { scene.remove(g); scene.remove(luz); delete cenas.ellen; }
    }, limpa() { scene.remove(g); scene.remove(luz); } };
  }

  // ---------- LUCAS: agarra quem está na mesa e arremessa longe ----------
  // QUALQUER um que estiver te atrapalhando: Maurício, Seu Manoel, Alessandro, Anthony, quem está na frente da fila, quem pediu caneta
  const okNPC = n => n && n.chegou && !n.saindo && !(n.tSair > 0) && n.tarefa && !n.tarefa.feita && n.grupo && n.grupo.parent;
  function deFora(nome, api) {   // personagem que não é da fila: o Lucas leva uma cópia e o original some na hora
    const o = api && api.grupo && api.grupo(); if (!o) return null;
    return { nome, grupo: o, pega() {
      o.updateMatrixWorld(true);
      // o userData das fotos aponta pra pedaços do próprio modelo (mola, foto): o clone do three tenta virar isso em JSON e estoura a pilha
      const dados = []; o.traverse(x => { dados.push([x, x.userData]); x.userData = {}; });
      let c; try { c = o.clone(true); } finally { dados.forEach(([x, u]) => { x.userData = u; }); }
      o.matrixWorld.decompose(c.position, c.quaternion, c.scale); c.visible = true; c.rotation.x = c.rotation.z = 0;
      try { api.some(); } catch (e) {}
      // cada personagem tem o ponto de origem num lugar (o Seu Manoel é no meio do corpo):
      // embrulha num grupo com a origem nos pés, no centro, pra ele ficar certinho nas mãos do Lucas
      const box = new THREE.Box3().setFromObject(c), ctr = box.getCenter(new THREE.Vector3());
      const w = new THREE.Group(); w.position.set(ctr.x, box.min.y, ctr.z);
      c.position.sub(w.position); w.add(c);
      const alt = box.max.y - box.min.y; if (alt > 1.9) w.scale.setScalar(1.75 / alt);   // gente grande demais (Seu Manoel) fica do tamanho de uma pessoa
      scene.add(w); return w;
    } };
  }
  function alvoLucas() {
    const fora = deFora('o Maurício', window._mauricio) || deFora('o Seu Manoel', window._lucasManoel) || deFora('o Alessandro', window._lucasHalter) || deFora('o Anthony', window._crianca);
    if (fora) return fora;
    const n = okNPC(vagas[0] && vagas[0].npc) ? vagas[0].npc : (typeof pedidoCanetaNPC !== 'undefined' && pedidoCanetaNPC && pedidoCanetaNPC.chegou && !pedidoCanetaNPC.saindo && pedidoCanetaNPC.grupo.parent ? pedidoCanetaNPC : null);
    if (!n) return null;
    return { nome: n.pessoa.nome, grupo: n.grupo, npc: n, pega() {
      const tf = n.tarefa;
      if (tf) { tf.feita = true; if (tf.tipo === 'pilha' && mics[tf.mic]) mics[tf.mic].pedido = false; }
      if (typeof pedidoCanetaNPC !== 'undefined' && n === pedidoCanetaNPC) { try { pedidoCanetaNPC = null; } catch (e) {} }
      tiraNPC(n); scene.add(n.grupo);
      return n.grupo;
    } };
  }
  // onde fica a pessoa carregada: deitada em cima das mãos dele (no espaço da foto, acompanha a inclinação)
  const _mao = new THREE.Vector3();
  function naMao(g, n) {
    const mola = g.userData.mola;
    g.updateMatrixWorld(true);
    // deitada, o corpo cresce pro lado: os pés ficam meio corpo pra esquerda pra ela ficar centrada nas mãos
    mola.localToWorld(_mao.set(-(n._alt || 1.7) / 2, 1.58, 0.2));
    n.grupo.position.copy(_mao);
    n.grupo.rotation.set(-mola.rotation.x, g.rotation.y + mola.rotation.y, -Math.PI / 2, 'YXZ');
  }
  function chamaLucas() {
    const A = alvoLucas(); if (!A) return;
    const n = { grupo: A.grupo, _alt: 1.7 };   // quem ele carrega (vira a cópia, se for alguém de fora da fila)
    const _w = new THREE.Vector3();
    const ondeAlvo = () => { if (A.grupo.parent) { A.grupo.getWorldPosition(_w); alvoX = _w.x; alvoZ = Math.max(-3.2, Math.min(-2.35, _w.z)); } };
    const g = fotoAjud('lucas', 1.78, '#f97316');
    g.userData.pose('lucas');   // a foto original já olha pra esquerda (ele chega andando pra esquerda)
    g.userData.mola.rotation.order = 'YXZ';   // inclinar pra frente/trás no plano da foto
    let alvoX = 0, alvoZ = -2.2; ondeAlvo();
    g.position.set(2.6, 0, -2.25); scene.add(g);
    aviso('💪 Lucas tá chegando!', false, true);
    let fase = 'vem', t = 0, voo = null;
    const ini = { x: 0, y: 0, z: 0 };
    // a pessoa voando (continua mesmo depois que ele já foi embora)
    function voa(dt) {
      if (!voo) return;
      voo.t += dt; const k = Math.min(1, voo.t / 0.9);
      n.grupo.position.set(ini.x + (voo.x - ini.x) * k, ini.y + Math.sin(k * Math.PI) * 1.4 - k * 0.6, ini.z + (voo.z - ini.z) * k);
      n.grupo.rotation.z = -Math.PI / 2 + k * 9;   // sai rodopiando
      if (k >= 1) { scene.remove(n.grupo); voo = null; try { bip(70, 0.3, 0.2, 'sine'); shakeCamera(0.15); } catch (e) {} }
    }
    cenas.lucas = { passo(dt) {
      t += dt;
      voa(dt);
      olhaCabine(g);
      const mola = g.userData.mola;
      if (fase === 'vem') {
        pulinho(g, t); ondeAlvo();   // o alvo pode estar andando (Anthony, Maurício)
        if (andaPara(g, alvoX + 0.55, alvoZ, 6.5, dt)) { fase = 'pega'; t = 0; mola.position.y = 0; g.rotation.y = 0; olhaCabine(g); g.userData.pose('lucasb'); agarra(); }
        return;
      }
      if (fase === 'pega') {          // agacha e sobe a pessoa pras mãos (rapidinho)
        mola.scale.y = 1 - Math.sin(Math.min(1, t / 0.2) * Math.PI) * 0.07;
        const k = Math.min(1, t / 0.22), e = k * k * (3 - 2 * k);
        naMao(g, n);
        // sai de onde ela estava e vai pras mãos
        n.grupo.position.x = alvoX + (n.grupo.position.x - alvoX) * e;
        n.grupo.position.z = alvoZ + (n.grupo.position.z - alvoZ) * e;
        n.grupo.position.y *= e;
        n.grupo.rotation.z = -Math.PI / 2 * e;
        n.grupo.position.y += Math.sin(t * 30) * 0.03 * k;   // esperneando
        if (t >= 0.32) { fase = 'gira'; t = 0; try { bip(140, 0.15, 0.18, 'sawtooth'); } catch (e2) {} }
        return;
      }
      if (fase === 'gira') {          // antecipação: inclina pra trás, agachadinho, levando a pessoa junto
        const w = Math.min(1, t / 0.32), we = w * w * (3 - 2 * w);
        mola.rotation.x = 0.34 * we;
        mola.scale.y = 1 - 0.07 * we;
        naMao(g, n);
        n.grupo.position.y += Math.sin(t * 30) * 0.02;
        if (t >= 0.36) {
          fase = 'joga'; t = 0;
          ini.x = n.grupo.position.x; ini.y = n.grupo.position.y; ini.z = n.grupo.position.z;
          voo = { t: 0, x: (Math.random() < 0.5 ? -1 : 1) * (1 + Math.random() * 1.5), z: -8.5 - Math.random() * 2 };
          whoosh();
          disparaPopup('ARREMESSADO! 💪');
        }
        return;
      }
      if (fase === 'joga') {          // joga o corpo pra frente de uma vez e balança (bounce) até endireitar
        mola.position.y = Math.sin(Math.min(1, t / 0.2) * Math.PI) * 0.12;
        const ta = t - 0.07;
        mola.rotation.x = t < 0.07 ? 0.34 + (-0.5 - 0.34) * (t / 0.07) : -0.5 * Math.exp(-ta * 6) * Math.cos(ta * 14);
        mola.scale.y = t < 0.07 ? 0.93 + 0.17 * (t / 0.07) : 1 + 0.1 * Math.exp(-ta * 7) * Math.cos(ta * 16);
        if (t >= 0.45) { fase = 'sai'; t = 0; }
        return;
      }
      if (fase === 'sai') {
        g.userData.pose('lucas', true);   // volta andando pra direita: espelhado
        mola.rotation.x = 0; mola.scale.y = 1;
        pulinho(g, t);
        if (andaPara(g, 7, -2.25, 6.5, dt) && !voo) { scene.remove(g); delete cenas.lucas; }   // só some bem fora da visão
      }
    }, limpa() { scene.remove(g); if (n) scene.remove(n.grupo); } };
    function agarra() {
      // tira a pessoa do jogo (o pedido some sem perder paciência), mas o boneco fica com o Lucas
      n.grupo = A.pega();
      const p0 = n.grupo.position; alvoX = p0.x; alvoZ = p0.z;
      n.grupo.rotation.set(0, 0, 0);
      try { const bb = new THREE.Box3().setFromObject(n.grupo); n._alt = Math.max(0.8, Math.min(2.1, bb.max.y - bb.min.y)); } catch (e) { n._alt = 1.7; }
      if (n.grupo.userData.mola) n.grupo.userData.mola.rotation.set(0, 0, 0);
      try { atualizaSetas(); } catch (e) {}
      try { bip(220, 0.08, 0.15, 'square'); setTimeout(() => bip(330, 0.08, 0.12, 'square'), 90); } catch (e) {}
      aviso(`💪 O Lucas levantou ${A.nome}!`, false, true);
    }
  }
  function whoosh() {
    try {
      const c = ctxAudio, t = c.currentTime, dur = 0.7;
      const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = buf; f.type = 'bandpass'; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2200, t + dur); f.Q.value = 2;
      g.gain.value = 0.5; s.connect(f); f.connect(g); g.connect(master); s.start(t);
    } catch (e) {}
  }

  // ---------- LUIZ FELIPE: aparece atrás do Luis Augusto na janela e dá uma surra ----------
  const BRANCO = new THREE.MeshBasicMaterial({ color: 0xffffff }), CINZA = new THREE.MeshBasicMaterial({ color: 0xe5e7eb });
  const CONTORNO = new THREE.MeshBasicMaterial({ color: 0x1f2937, side: THREE.BackSide }), ESTRELA = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  function nuvem() {
    const f = new THREE.Group(), bolas = [], estrelas = [];
    for (let i = 0; i < 13; i++) {
      const r = 0.13 + Math.random() * 0.1, m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), i % 3 ? BRANCO : CINZA);
      const borda = new THREE.Mesh(m.geometry, CONTORNO); borda.scale.setScalar(1.12); m.add(borda);
      const a = i / 13 * Math.PI * 2;
      m.userData.base = [Math.cos(a) * 0.36, Math.sin(a) * 0.3, (Math.random() - 0.5) * 0.2]; m.userData.fase = Math.random() * 6;
      f.add(m); bolas.push(m);
    }
    for (let i = 0; i < 4; i++) { const e = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), ESTRELA); f.add(e); estrelas.push(e); }
    f.userData.anima = t => {
      bolas.forEach(m => { const [x, y, z] = m.userData.base, ph = m.userData.fase; m.position.set(x + Math.sin(t * 9 + ph) * 0.06, y + Math.sin(t * 13 + ph) * 0.05, z + Math.cos(t * 11 + ph) * 0.05); m.scale.setScalar(0.8 + Math.abs(Math.sin(t * 12 + ph)) * 0.5); });
      estrelas.forEach((e, i) => { const a = t * 7 + i * 1.6; e.position.set(Math.cos(a) * 0.5, 0.3 + Math.sin(t * 15 + i) * 0.08, 0.1 + Math.sin(a) * 0.15); e.rotation.set(t * 6, t * 8 + i, 0); });
    };
    return f;
  }
  function chamaLuizF() {
    const J = window._janelaRede;
    if (!J || !J.ativo()) return;
    J.trava(true);
    const g = fotoAjud('luizf', 1.2, '#ef4444');
    const Y0 = -2.05, Y1 = -0.8, VISIVEL = -1.6;
    g.position.set(0.3, Y0, -0.42); g.rotation.y = -0.35;     // fora da janela, atrás do Luis Augusto
    J.jan.add(g);
    const fumaca = nuvem(); fumaca.position.set(0.08, 0.05, -0.28); fumaca.visible = false; J.jan.add(fumaca);
    aviso('🥊 Luiz Felipe chegou por trás do Luis Augusto!', false, true);
    let fase = 'sobe', t = 0;
    const joinha = (() => {   // 👍 que aparece do lado dele no fim
      const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.font = '52px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('👍', 32, 36);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true })); sp.scale.setScalar(0.35); sp.position.set(0.45, 0.95, 0.1); sp.visible = false; g.userData.mola.add(sp); return sp;
    })();
    cenas.luizf = { passo(dt) {
      t += dt;
      olhaCabine(g);
      if (fase === 'sobe') {
        g.position.y = Y0 + Math.min(1, t / 0.5) * (Y1 - Y0); g.visible = g.position.y > VISIVEL;
        if (t > 0.55) { fase = 'ameaca'; t = 0; }
        return;
      }
      if (fase === 'ameaca') {        // puxa o braço pra trás e ameaça o soco
        const m = g.userData.mola; m.rotation.z = Math.sin(t * 22) * 0.05; m.scale.setScalar(1 + Math.abs(Math.sin(t * 9)) * 0.06);   // treme de raiva
        if (t > 0.9) { fase = 'briga'; t = 0; fumaca.visible = true; J.homem.visible = true; shakeCamera(0.25); }
        return;
      }
      if (fase === 'briga') {         // 3 segundos de fumaça de desenho
        fumaca.userData.anima(t);
        g.visible = false; J.homem.visible = false;
        if (Math.random() < dt * 9) try { bip(120 + Math.random() * 300, 0.05, 0.12, Math.random() < 0.5 ? 'square' : 'sawtooth'); } catch (e) {}
        if (Math.random() < dt * 2) shakeCamera(0.12);
        if (t > 3) { fase = 'joinha'; t = 0; fumaca.visible = false; g.visible = true; J.apanhou(); g.userData.mola.rotation.z = 0; g.userData.mola.scale.setScalar(1); joinha.visible = true;
          stats.problemasResolvidos++; combo++; ganha(3); disparaPopup('LUIS AUGUSTO APANHOU! 🥊');
          try { okSom(); } catch (e) {}
          aviso('👍 Luiz Felipe deu um jeito nele. Agora ele vai aparecer bem menos...', false, true);
          J.jan.remove(fumaca);
        }
        return;
      }
      if (fase === 'joinha') {
        joinha.position.y = 0.95 + Math.sin(t * 8) * 0.04;
        if (t > 1.2) { fase = 'desce'; t = 0; }
        return;
      }
      if (fase === 'desce') {
        g.position.y = Y1 - Math.min(1, t / 0.5) * (Y1 - Y0); g.visible = g.position.y > VISIVEL;
        if (t > 0.55) { J.jan.remove(g); delete cenas.luizf; }
      }
    }, limpa() { J.jan.remove(g); J.jan.remove(fumaca); J.trava(false); } };
  }

  // ---------- limpeza ----------
  function limpa() { for (const k in cenas) { try { cenas[k].limpa && cenas[k].limpa(); } catch (e) {} delete cenas[k]; } for (const k in esperas) esperas[k] = 0; esperas.ellen = 7; }   // a Ellen começa a noite com 7s de espera
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = function () { const r = zera.apply(this, arguments); limpa(); return r; };
  (window.limpezas = window.limpezas || []).push(limpa);

  window._ajudantes = { AJUDANTES, salvo, atual, equipe, espera: id => esperas[id || (atual() || {}).id] || 0, emCena: () => Object.keys(cenas).length > 0, cenas: () => Object.keys(cenas), zeraEspera: () => { for (const k in esperas) esperas[k] = 0; }, desenhaLoja,
    daTodos: () => { salvo.tem = AJUDANTES.filter(a => a.pronto).map(a => a.id); grava(); }, equipa: (...ids) => { salvo.eq = ids.slice(0, MAX_EQ); grava(); },
    libera: id => { if (!salvo.tem.includes(id)) salvo.tem.push(id); if (salvo.eq.length < MAX_EQ && !salvo.eq.includes(id)) salvo.eq.push(id); grava(); try { contaEq(); } catch (e) {} } };
})();
