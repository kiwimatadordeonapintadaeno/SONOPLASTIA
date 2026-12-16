// ================= NPCs: pessoas que vêm até a cabine pedir coisas =================
// Eles saem de um banco, vêm pelo corredor e fazem FILA na frente da mesa (o primeiro na frente,
// os outros atrás). Quando vão embora, voltam pro banco, sentam e somem no meio do povo.
const vagas = [{ x: 0.7, z: -2.25, npc: null }, { x: 0.5, z: -2.95, npc: null }, { x: 0.3, z: -3.65, npc: null }];
const npcs = [];
// só quem está na frente da fila (ou o pastor no púlpito) fala e tem o tempo correndo; os outros esperam calados
function naVez(n) { return !!n && (!!n.pulpito || n.vaga === vagas[0]); }
// quantos podem estar na fila ao mesmo tempo (cresce com as noites)
const maxPessoasNaCabine = () => {
  if (typeof noite === 'undefined' || modoTutorial) return vagas.length;
  if (noite <= (ehNormal() ? 2 : 1)) return typeof minuto !== 'undefined' && minuto >= 110 ? 2 : 1;   // só no finalzinho vêm dois
  return nd() <= 4 ? 2 : 3;
};
// ---- bancos: de onde cada um sai e pra onde volta ----
const XS_BANCO = [-4.25, -3.55, -2.85, -2.15, -1.45, 1.45, 2.15, 2.85, 3.55, 4.25];
const assentosUsados = new Set();
function escolheAssento() {
  const ocupado = (x, z) => (window._fieis || []).some(f => Math.abs(f.g.position.x - x) < 0.3 && Math.abs(f.g.position.z - z) < 0.3);
  const livres = [];
  for (let r = 1; r < 8; r++) for (const x of XS_BANCO) {
    const z = -2.75 - r, k = x + ',' + z;
    if (Math.abs(x) > 2.9 || assentosUsados.has(k) || ocupado(x, z)) continue;   // perto do corredor, num lugar vago
    livres.push([x, z]);
  }
  if (!livres.length) for (let r = 1; r < 8; r++) for (const x of [-1.45, 1.45]) livres.push([x, -2.75 - r]);
  const a = livres[Math.floor(Math.random() * livres.length)];
  assentosUsados.add(a[0] + ',' + a[1]);
  return a;
}
// caminho do banco até a fila (e o contrário): sai pela frente do banco, anda até o corredor e sobe por ele
const ALT_SENTADO = -0.42;
function caminhoIda(assento, vaga) {
  const [sx, sz] = assento, corredor = Math.sign(sx) * 0.55, passagem = sz - 0.47;
  return [[sx, passagem], [corredor, passagem], [vaga.x, vaga.z]];
}
function caminhoVolta(assento) {
  const [sx, sz] = assento, corredor = Math.sign(sx) * 0.55, passagem = sz - 0.47;
  return [[corredor, passagem], [sx, passagem], [sx, sz]];
}
const vagaLivre = () => vagas.filter(v => v.npc).length < maxPessoasNaCabine() && vagas.some(v => !v.npc);

// personagens de foto: um painel recortado (pixelado) que sempre olha pra cabine
const _texFotos = {};
function modeloFoto(p) {
  const g = new THREE.Group();
  const mola = new THREE.Group(); g.add(mola); g.userData.mola = mola;   // pivô nos pés: pulinhos e squash
  const carrega = id => {
    let t = _texFotos[id];
    if (!t) {
      t = _texFotos[id] = new THREE.TextureLoader().load(FOTOS_HOMEM[id]);
      t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    }
    return t;
  };
  const t = carrega(p.foto);
  // quem tem foto de costas mostra as costas quando anda pra longe / ajoelha virado pro altar
  if (p.fotoCostas) g.userData.texs = { frente: t, costas: carrega(p.fotoCostas) };
  // pose de quem cansou de esperar (braços cruzados), se tiver
  if (p.fotoEspera) { g.userData.espera = carrega(p.fotoEspera); g.userData.propEspera = PROP_HOMEM[p.fotoEspera] / PROP_HOMEM[p.foto]; }
  // pose de quando chega na cabine (acenando), se tiver
  if (p.fotoChega) { g.userData.chega = carrega(p.fotoChega); g.userData.propChega = PROP_HOMEM[p.fotoChega] / PROP_HOMEM[p.foto]; }
  const alt = p.altFoto, larg = p.largFoto || alt * PROP_HOMEM[p.foto];
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.5, color: 0xe2e2e2, side: THREE.DoubleSide }));
  m.position.y = alt / 2; mola.add(m);
  g.userData.foto = m; g.userData.texFrente = t;
  return g;
}
// anima o personagem de foto: pulinhos quando anda, respiração quando está parado
function animaFoto(n, andando) {
  const mola = n.grupo.userData.mola; if (!mola) return;
  mola.rotation.y = -n.grupo.rotation.y;            // sempre de frente pra câmera
  const ud = n.grupo.userData, texs = ud.texs, t = performance.now() / 1000;
  const deCostas = Math.cos(n.grupo.rotation.y) < 0;
  if (andando || deCostas) n.paradoDesde = null; else if (n.paradoDesde == null) n.paradoDesde = t;
  if (texs || ud.espera || ud.chega) {
    const mt = ud.foto.material;
    const parado = n.paradoDesde != null ? t - n.paradoDesde : -1;
    const chegando = ud.chega && !n.orando && parado >= 0 && parado < 1.6;            // acena quando chega
    const impaciente = ud.espera && parado > 2.5;   // cruza os braços esperando
    const quer = n.recebe && ud.espera && !deCostas ? ud.espera : deCostas && texs ? texs.costas : chegando ? ud.chega : impaciente ? ud.espera : ud.texFrente;
    if (mt.map !== quer) { mt.map = quer; mt.needsUpdate = true; ud.foto.scale.x = quer === ud.chega ? ud.propChega : quer === ud.espera ? ud.propEspera : 1; }
  }
  if (andando) {
    const fase = (t * 5.2 + n.fasePulo) % 1, salto = Math.sin(fase * Math.PI);   // um pulinho por passo
    n.grupo.position.y = (n.chao || 0) + salto * 0.11;
    const ch = fase < 0.18 ? 1 - fase / 0.18 : 0;   // amassa quando encosta no chão
    const e = 1 + salto * 0.07 - ch * 0.12;
    mola.scale.set(1 / Math.sqrt(e), e, 1);
    mola.rotation.z = Math.sin(t * 2.6 * Math.PI + n.fasePulo * 6) * 0.05;
  } else {
    const e = 1 + Math.sin(t * 2.2 + n.fasePulo * 6) * 0.015;
    mola.scale.set(1 / Math.sqrt(e), e, 1);
    mola.rotation.z = 0;
  }
}

function modeloPessoa(p) {
  if (p.foto) return modeloFoto(p);
  const g = new THREE.Group();
  const pele = mat(p.pele || 0xc68a5e);
  const calca = p.saia ? mat(p.camisa) : mat(0x2b2b33);
  if (p.saia) {
    const saia = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.26, 0.6, 6), calca); saia.position.y = 0.55; g.add(saia);
    box(0.08, 0.3, 0.08, pele, -0.08, 0.15, 0, g); box(0.08, 0.3, 0.08, pele, 0.08, 0.15, 0, g);
  } else {
    box(0.13, 0.82, 0.16, calca, -0.09, 0.41, 0, g); box(0.13, 0.82, 0.16, calca, 0.09, 0.41, 0, g);
  }
  box(0.42, 0.58, 0.24, mat(p.camisa), 0, 1.12, 0, g);                 // tronco
  box(0.1, 0.55, 0.12, mat(p.camisa), -0.27, 1.1, 0, g);              // braços
  box(0.1, 0.55, 0.12, mat(p.camisa), 0.27, 1.1, 0, g);
  box(0.08, 0.1, 0.1, pele, -0.27, 0.78, 0, g); box(0.08, 0.1, 0.1, pele, 0.27, 0.78, 0, g);
  const cabeca = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), pele); cabeca.position.y = 1.58; g.add(cabeca);
  box(0.28, 0.08, 0.26, mat(p.cabelo || 0x2a1d14), 0, 1.7, -0.02, g); // cabelo
  box(0.035, 0.035, 0.02, PRETO, -0.055, 1.6, 0.14, g);                // olhos
  box(0.035, 0.035, 0.02, PRETO, 0.055, 1.6, 0.14, g);
  if (p.cabeloLongo) { box(0.32, 0.5, 0.1, mat(p.cabelo || 0x2a1d14), 0, 1.47, -0.14, g); box(0.06, 0.34, 0.2, mat(p.cabelo || 0x2a1d14), -0.16, 1.5, -0.04, g); box(0.06, 0.34, 0.2, mat(p.cabelo || 0x2a1d14), 0.16, 1.5, -0.04, g); }
  if (p.gravata) box(0.06, 0.35, 0.02, mat(0x8b1d1d), 0, 1.2, 0.125, g);
  return g;
}

// quem pede pra ligar o microfone não vem na cabine: vai até o PÚLPITO, pega o microfone e levanta ele
const MIC_NO_PULPITO = false;   // desligado: quem pede microfone vem na cabine, como antes
const VAGA_PULPITO = { x: 0, z: -14.62, npc: null, pulpito: true };
const ALT_PALCO = 0.35;
function modeloMicNaMao() {
  const m = new THREE.Group();
  box(0.09, 0.11, 0.09, 0xc68a62, 0, 0, 0, m);                                   // mão
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.2, 8), mat(0x1f2937)); cabo.position.y = 0.09; m.add(cabo);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), mat(0x9ca3af)); cab.position.y = 0.21; m.add(cab);
  const luz = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.01), new THREE.MeshBasicMaterial({ color: 0xff3b30 })); luz.position.set(0, 0.11, 0.022); m.add(luz);
  m.userData.luz = luz;
  return m;
}
function chamaNPC(pessoa, tarefa) {
  const noPulpito = MIC_NO_PULPITO && tarefa && tarefa.tipo === 'microfone' && !VAGA_PULPITO.npc;
  if (!noPulpito) avancaFila();   // quem já está esperando anda antes: quem chega agora vai pro fim da fila
  const vaga = noPulpito ? VAGA_PULPITO : vagas.find(v => !v.npc);
  const grupo = modeloPessoa(pessoa);
  const assento = escolheAssento();
  grupo.position.set(assento[0], ALT_SENTADO, assento[1]); grupo.rotation.y = Math.PI;   // começa sentado no banco
  if (noPulpito) grupo.position.set(-5.4, ALT_PALCO, -14.62);                      // entra pela lateral do palco
  scene.add(grupo);
  const balao = document.createElement('div'); balao.className = 'balao';
  document.getElementById('hud').appendChild(balao);
  const npc = { pessoa, tarefa, vaga, grupo, balao, fala: null, chegou: false, saindo: false, tSair: 0, escala: pessoa.baixinha ? .74 : 1, fasePulo: Math.random(),
    assento, levanta: 0.55, rota: null,
    altBalao: pessoa.foto ? pessoa.altFoto + 0.18 : null };
  grupo.scale.setScalar(npc.escala);
  vaga.npc = npc;
  if (noPulpito) {
    npc.pulpito = true; npc.chao = ALT_PALCO;
    npc.rota = [[-0.2, -14.62], [0, -14.62]];
    npc.mic = modeloMicNaMao();
    npc.mic.position.set(0.36, 1.05, 0.12); npc.mic.scale.setScalar(1.7); npc.mic.visible = false;
    (grupo.userData.mola || grupo).add(npc.mic);
    npc.altBalao = (pessoa.foto ? pessoa.altFoto + 0.18 : 1.95) + 0.45;
  }
  clicavel(grupo, 'npc', npc);
  npcs.push(npc);
  return npc;
}

function dispensaNPC(npc, fala) {
  npc.fala = fala;
  npc.tSair = 1.8;
}

function clicaNPC(npc) {
  const t = npc.tarefa;
  if (t.tipo === 'caneta' && !t.feita) { aviso('Pegue a caneta no estojo da mesa do computador!'); return; }
  if (t.tipo !== 'pilha' || t.feita) return;
  if (!mao) { aviso('Você não tem pilha na mão. Pegue no carregador (parede da direita).'); erroSom(); return; }
  const m = mics[t.mic];
  m.bateria = mao.carga; m.temPilha = true;
  if (mao.carga < 60) aviso(`Essa pilha só tinha ${Math.round(mao.carga)}%... vai acabar logo.`);
  mao = null;
  t.entregue = true;
}

// Formata a frase destacando a palavra-chave (ou termos em MAIÚSCULO / entre aspas) em vermelho
function formataFalaNPC(texto, palavraChave) {
  if (!texto) return '';
  if (palavraChave) {
    const esc = palavraChave.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return texto.replace(new RegExp(`(${esc})`, 'gi'), '<span class="kw">$1</span>');
  }
  // Fallback: destaca palavras inteiras em MAIÚSCULO (ex: AVISOS, MIC 1, INFORMATIVO)
  return texto.replace(/\b([A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}(?:\s+[A-Z0-9ÁÉÍÓÚÂÊÔÃÕÇ]+)*)\b/g, '<span class="kw">$1</span>');
}

const _cab = new THREE.Vector3();
// lugares pra ajoelhar na pausa da oração: no vão entre os bancos, perto do corredor do meio
const LUGARES_ORACAO = [[-1.3, -4.18], [1.3, -4.18], [-1.3, -5.18], [1.3, -5.18], [-1.3, -6.18], [1.3, -6.18]];
function andaRota(n, dt) {
  const g = n.grupo, [tx, tz] = n.rota[0];
  const dx = tx - g.position.x, dzz = tz - g.position.z, d = Math.hypot(dx, dzz), p = 1.6 * dt * (window.maldicao && maldicao('correria') ? 1.3 : 1) * (ultimosDez() ? 1.75 * 1.7 : 1);   // últimos 15 min: 1,7x mais rápido que antes
  if (d <= p) { g.position.x = tx; g.position.z = tz; n.rota.shift(); }
  else { g.position.x += dx / d * p; g.position.z += dzz / d * p; g.rotation.y = Math.atan2(dx, dzz); }
  g.position.y = (n.chao || 0) + Math.abs(Math.sin(performance.now() / 120)) * 0.04;
  animaFoto(n, true);
}
function tiraNPC(n) {
  scene.remove(n.grupo);
  n.balao.remove();
  const k = clicaveis.indexOf(n.grupo); if (k >= 0) clicaveis.splice(k, 1);
  if (n.vaga && n.vaga.npc === n) n.vaga.npc = null;
  if (n.assento) assentosUsados.delete(n.assento[0] + ',' + n.assento[1]);
  const i = npcs.indexOf(n); if (i >= 0) npcs.splice(i, 1);
}
// a fila anda: cada vaga livre fica com quem está logo atrás dela (na ordem da fila, sem ninguém furar)
function avancaFila() {
  for (let j = 0; j < vagas.length; j++) {
    if (vagas[j].npc) continue;
    let n = null;
    for (let k = j + 1; k < vagas.length && !n; k++) { const c = vagas[k].npc; if (c && !c.saindo && !c.pulpito) n = c; }
    if (!n) break;
    n.vaga.npc = null; n.vaga = vagas[j]; vagas[j].npc = n;
    if (!n.levanta && !n.orando) { if (n.rota && n.rota.length) n.rota[n.rota.length - 1] = [n.vaga.x, n.vaga.z]; else n.rota = [[n.vaga.x, n.vaga.z]]; }
  }
}
function atualizaNPCs(dt) {
  // segurança: ninguém fica na fila "sem lugar" (senão fica parado pra sempre e os outros passam por ele)
  for (const n of npcs) {
    if (n.saindo || n.pulpito || n.vaga.npc === n) continue;
    if (!n.vaga.npc) n.vaga.npc = n;
    else { const v = vagas.find(x => !x.npc); if (v) { n.vaga = v; v.npc = n; if (!n.levanta && !n.orando) n.rota = [[v.x, v.z]]; } }
  }
  avancaFila();
  for (let i = npcs.length - 1; i >= 0; i--) {
    const n = npcs[i], g = n.grupo;
    if (n.tSair > 0) { n.tSair -= dt; if (n.tSair <= 0) n.saindo = true; }
    if (n.saindo && !n.voltando) {   // vai embora: libera a vaga na hora (a fila anda) e volta pro banco
      n.voltando = true; n.orando = false;
      if (n.vaga.npc === n) n.vaga.npc = null;
      n.rota = caminhoVolta(n.assento);
      n.balao.style.display = 'none';
    }
    // levantando do banco
    if (n.levanta > 0) {
      n.levanta -= dt;
      const k = 1 - Math.max(0, n.levanta) / 0.55;
      g.position.y = ALT_SENTADO * (1 - k); g.rotation.y = Math.PI * (1 - k);
      animaFoto(n, false);
      if (n.voltando) { n.levanta = 0; n.rota = []; continue; }   // mandaram embora enquanto levantava: senta de volta ali mesmo (não vai pra frente da mesa)
      if (n.levanta <= 0) { n.levanta = 0; n.rota = caminhoIda(n.assento, n.vaga); }
      n.balao.style.display = 'none';
      continue;
    }

    // ---- pausa da oração: vai pro banco, ajoelha e ora; quando acaba, volta pra fila ----
    const oracao = pausaOracaoAtiva && !n.saindo && n.tSair <= 0 && !n.pulpito;
    if (oracao && !n.orando) {
      n.orando = true; n.chegou = false;
      // volta pro PRÓPRIO banco e ajoelha ali (antes ficavam ajoelhados no corredor, na frente da cabine)
      if (n.assento) { n.rota = caminhoVolta(n.assento).slice(0, 2); }
      else { const [kx, kz] = LUGARES_ORACAO[npcs.indexOf(n) % LUGARES_ORACAO.length]; n.rota = [[0.5, Math.min(g.position.z, -2.25)], [0.5, kz], [kx, kz]]; }
    } else if (!oracao && n.orando) {
      n.orando = false;
      n.rota = n.saindo ? caminhoVolta(n.assento) : n.assento ? caminhoIda(n.assento, n.vaga).slice(1) : [[0.5, g.position.z], [n.vaga.x, n.vaga.z]];
    }
    if (n.rota && n.rota.length) { andaRota(n, dt); n.balao.style.display = 'none'; continue; }
    if (n.voltando) {   // chegou no banco: senta e some no meio do povo
      n.sentado = (n.sentado || 0) + dt;
      g.rotation.y = Math.PI;
      g.position.y += (ALT_SENTADO - g.position.y) * Math.min(1, dt * 8);
      animaFoto(n, false);
      if (n.sentado > 1.4) tiraNPC(n);
      continue;
    }
    if (n.orando) {
      g.position.y = -0.3;             // ajoelhado
      g.rotation.y = Math.PI;          // virado pro altar
      animaFoto(n, false);
      n.balao.style.display = 'none';
      continue;
    }
    // na fila, de frente pra cabine
    g.rotation.y = 0;
    g.position.y = n.chao || 0;
    animaFoto(n, false);
    n.chegou = true;
    // levanta o microfone e balança, pedindo pra ligar
    if (n.mic && n.chegou && !n.saindo && naVez(n)) {
      n.tMic = (n.tMic || 0) + dt;
      const k = Math.min(1, n.tMic / 0.5), e = 1 - Math.pow(1 - k, 3);
      n.mic.visible = true;
      n.mic.position.y = 1.05 + e * 0.95 + Math.sin(n.tMic * 7) * 0.035 * e;
      n.mic.rotation.z = -0.25 + Math.sin(n.tMic * 3.5) * 0.18 * e;
      n.mic.userData.luz.material.color.setHex(n.tarefa.feita ? 0x22c55e : (n.tMic % 0.8 < 0.4 ? 0xff3b30 : 0x400000));
    }
    // balão de fala
    if (n.mic && !naVez(n) && !n.tarefa.feita) { n.mic.visible = false; n.tMic = 0; }
    const mostra = n.chegou && !n.saindo && (naVez(n) || (n.agradeceAqui && n.tSair > 0)) && passos === 0 && Math.abs(alvo - atual) < 0.05 && !telaAberta;
    n.balao.style.display = mostra ? 'block' : 'none';
    if (mostra) {
      _cab.set(g.position.x, (n.chao || 0) + (n.altBalao || 1.95 * n.escala + .05), g.position.z);
      const p = naTela(_cab);
      n.balao.style.left = p.x + 'px'; n.balao.style.top = p.y + 'px';
      let txt = n.fala ? n.fala : formataFalaNPC(n.tarefa.texto, n.tarefa.chave);
      if (!n.fala && n.tarefa.tipo === 'pilha' && mao) txt += '<i>👉 Clique em mim pra entregar a pilha</i>';
      // a cor da fala é a mesma da aba do computador onde está o que a pessoa pediu
      const cat = typeof categoriaPC === 'function' ? categoriaPC(n.tarefa) : null;
      n.balao.classList.toggle('fala-musica', cat === 'musicas');
      n.balao.classList.toggle('fala-video', cat === 'videos');
      n.balao.classList.toggle('fala-abertura', cat === 'aberturas');
      n.balao.classList.toggle('fala-ata', cat === 'ata');
      n.balao.classList.toggle('fala-recados', cat === 'recados');
      n.balao.innerHTML = `<b>${n.pessoa.nome}</b>${txt}`;
    }
  }
}
atualizaNPCs.naAta = true;   // continuam andando/escondendo o balão mesmo com o culto parado
atualizacoes.push(atualizaNPCs);


// ================= NPC Raro: Falador de Sílabas / Perseguidor =================
const SILABAS_RARAS = ['BA', 'KE', 'ZRU', 'TA', 'VO', 'PEX', 'MI', 'KRA', 'DO', 'NYX', 'SHU', 'TU', 'GA', 'VRE'];
let stalker = null;

function limpaStalker() {
  if (!stalker) return;
  if (stalker.grupo) {
    scene.remove(stalker.grupo);
    const idx = clicaveis.indexOf(stalker.grupo);
    if (idx >= 0) clicaveis.splice(idx, 1);
  }
  if (stalker.balao) stalker.balao.remove();
  stalker = null;
}

function tocaSilabaRara() {
  const s = SILABAS_RARAS[Math.floor(Math.random() * SILABAS_RARAS.length)];
  const baseFreq = 155 + Math.random() * 210;
  bip(baseFreq, 0.075, 0.16, 'sawtooth');
  setTimeout(() => bip(baseFreq * 1.22, 0.06, 0.11, 'square'), 45);
  return s;
}

// o braço 3D do jogador: sai do canto da tela e estica até a cara do homem estranho em poucos frames
function socoBraco3D(alvo) {
  const pele = mat(0xd9a07a), manga = mat(0x334155);
  const g = new THREE.Group(); scene.add(g);
  const braco = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1), manga); g.add(braco);
  const punho = new THREE.Group(); g.add(punho);
  box(0.17, 0.15, 0.16, pele, 0, 0, 0, punho);
  for (let i = 0; i < 4; i++) box(0.035, 0.04, 0.04, pele, -0.055 + i * 0.037, 0.04, -0.09, punho);
  const ini = camera.localToWorld(new THREE.Vector3(0.32, -0.34, -0.2));
  const fim = alvo.clone(), ponta = new THREE.Vector3();
  const T_VAI = 0.09, T_FICA = 0.1, T_VOLTA = 0.18;
  let t0 = performance.now();
  (function passo() {
    const t = (performance.now() - t0) / 1000;
    let k = t < T_VAI ? t / T_VAI : t < T_VAI + T_FICA ? 1 : 1 - (t - T_VAI - T_FICA) / T_VOLTA;
    if (k <= 0 && t > T_VAI) { scene.remove(g); return; }
    k = Math.max(0.02, Math.min(1, k));
    ini.copy(camera.localToWorld(new THREE.Vector3(0.32, -0.34, -0.2)));
    ponta.copy(ini).lerp(fim, k < 1 ? 1 - Math.pow(1 - k, 2) : 1);
    const L = ini.distanceTo(ponta);
    braco.scale.z = Math.max(0.01, L);
    braco.position.copy(ini).lerp(ponta, 0.5); braco.lookAt(ponta);
    punho.position.copy(ponta); punho.lookAt(ini);
    requestAnimationFrame(passo);
  })();
}
function disparaAnimacaoSoco(x, y) {
  const pow = document.createElement('div');
  pow.className = 'powBurst';
  pow.textContent = 'POW!';
  pow.style.left = (x || innerWidth * 0.5) + 'px';
  pow.style.top = (y || innerHeight * 0.45) + 'px';
  document.body.appendChild(pow);
  setTimeout(() => pow.remove(), 650);

  const fl = document.getElementById('flash');
  if (fl) {
    fl.classList.remove('ativo');
    void fl.offsetWidth;
    fl.classList.add('ativo');
  }
  explosaoSom();
  if (typeof shakeCamera === 'function') shakeCamera(0.42);
}

function tentarInvocarNpcRaro() {
  if (stalker || estado !== 'jogando') return;
  // Chance rara de aparecer (nem sempre aparece)
  if (Math.random() > 0.525) return;

  const pessoaRara = {
    nome: '???',
    camisa: 0x18181b,
    pele: 0xd4d4d8,
    cabelo: 0x09090b,
  };
  const grupo = modeloPessoa(pessoaRara);
  // Olhos vermelhos brilhantes no NPC raro
  const olhoMat = new THREE.MeshBasicMaterial({ color: 0xff1e2d });
  const oEsq = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.025), olhoMat);
  oEsq.position.set(-0.055, 1.6, 0.145);
  const oDir = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.025), olhoMat);
  oDir.position.set(0.055, 1.6, 0.145);
  grupo.add(oEsq, oDir);

  const startX = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.55);
  const startZ = -11.5 - Math.random() * 2.5;
  grupo.position.set(startX, 0, startZ);
  scene.add(grupo);
  clicavel(grupo, 'stalker');

  const balao = document.createElement('div');
  balao.className = 'balao stalkerBalao';
  document.getElementById('hud').appendChild(balao);

  stalker = {
    grupo,
    balao,
    velocidadeZ: 0,
    etapas: 0,
    posicoes: [
      [-1.7, -9.2, 'longe'], [1.8, -7.1, 'janela'], [-2.6, -5.5, 'banco'],
      [2.4, -4.0, 'banco'], [-0.8, -2.9, 'perto'], [0.9, -1.9, 'muito perto']
    ],
    silabaAtual: tocaSilabaRara(),
    tSilaba: 0.55,
    estado: 'aproximando', // 'aproximando' | 'ragdoll' | 'jumpscare'
    vx: 0,
    vy: 0,
    vz: 0,
    rotVelX: 0,
    rotVelY: 0,
    rotVelZ: 0,
  };
  aviso('👁️ Tem alguém estranho no fundo da igreja...', true);
}

function golpearStalker(clientX, clientY) {
  if (!stalker || stalker.estado !== 'aproximando') return;
  stalker.estado = 'ragdoll';
  window.conquista && window.conquista('stalker');
  const g = stalker.grupo;
  const idx = clicaveis.indexOf(g);
  if (idx >= 0) clicaveis.splice(idx, 1);
  if (stalker.balao) stalker.balao.style.display = 'none';

  { const cab = g.position.clone(); cab.y += 1.55; socoBraco3D(cab); }
  disparaAnimacaoSoco(clientX, clientY);
  combo++;
  ganha(4);
  if (typeof disparaPopup === 'function') disparaPopup('SOCO! POW! +4%');
  aviso('💥 POW! Você deu um socão e ele saiu voando!', false, true);

  // Impulso de ragdoll voando para longe
  const dirX = g.position.x >= 0 ? 1 : -1;
  stalker.vx = dirX * (7.5 + Math.random() * 3.5);
  stalker.vy = 6.2 + Math.random() * 2.2;
  stalker.vz = -(9.5 + Math.random() * 3.5);
  stalker.rotVelX = (Math.random() - 0.5) * 18;
  stalker.rotVelY = (Math.random() - 0.5) * 16;
  stalker.rotVelZ = -dirX * 14;
}

function acionarJumpscareStalker() {
  if (!stalker || stalker.estado === 'jumpscare') return;
  stalker.estado = 'jumpscare';
  if (stalker.balao) stalker.balao.remove();
  stalker.balao = null;

  // Cara bem perto do jogador e jumpscare imediato
  stalker.grupo.position.set(0, -0.18, -0.45);
  stalker.grupo.rotation.set(0.08, Math.PI, 0);
  stalker.grupo.scale.set(1.55, 1.55, 1.55);

  explosaoSom();
  bip(140, 0.45, 0.35, 'sawtooth');
  bip(920, 0.25, 0.25, 'square');
  if (typeof shakeCamera === 'function') shakeCamera(0.75);

  const fl = document.getElementById('flash');
  if (fl) {
    fl.classList.remove('ativo');
    void fl.offsetWidth;
    fl.classList.add('ativo');
  }

  setTimeout(() => {
    limpaStalker();
    if (estado === 'jogando') {
      paciencia = 0;
      fim(false);
    }
  }, 550);
}

atualizacoes.push(dt => {
  if (!stalker) return;
  const g = stalker.grupo;

  if (stalker.estado === 'aproximando') {
    // Ele só avança quando o jogador retorna à visão central dos bancos.
    const mostra = passos === 0 && Math.abs(alvo - atual) < 0.08 && !telaAberta;
    if (mostra && !stalker.naVisaoCentral) {
      const jaEstavaNoUltimoPonto = stalker.etapas >= stalker.posicoes.length;
      stalker.naVisaoCentral = true;
      if (jaEstavaNoUltimoPonto) { acionarJumpscareStalker(); return; }
      const pos = stalker.posicoes[Math.min(stalker.etapas, stalker.posicoes.length - 1)];
      if (pos) {
        g.position.set(pos[0], 0, pos[1]);
        stalker.etapas++;
      }
      tocaSilabaRara();
    }
    if (!mostra) stalker.naVisaoCentral = false;
    g.rotation.y = Math.atan2(camera.position.x - g.position.x, camera.position.z - g.position.z);
    g.rotation.x = 0;
    g.rotation.z = Math.sin(performance.now() / 110) * 0.035;
    // Em posições de banco, deixa apenas a cabeça e parte dos ombros visíveis.
    const escondido = stalker.etapas === 4 || stalker.etapas === 5;
    g.position.y = escondido ? -0.92 : 0;
    stalker.balao.style.display = mostra ? 'block' : 'none';
    if (mostra) {
      _cab.set(g.position.x, escondido ? 0.85 : 1.92, g.position.z);
      const p = naTela(_cab);
      stalker.balao.style.left = p.x + 'px';
      stalker.balao.style.top = p.y + 'px';
      stalker.balao.innerHTML = `<b>${stalker.etapas >= stalker.posicoes.length ? '⚠️ CLIQUE NA CARA DELE!' : '???'}</b>${stalker.silabaAtual}!`;
    }
  } else if (stalker.estado === 'ragdoll') {
    // voa por um tempo e depois some (antes ele podia parar no chão e ficar girando ali pra sempre)
    stalker.tVoo = (stalker.tVoo || 0) + dt;
    if (stalker.tVoo > 1.1) g.scale.setScalar(Math.max(0.01, 1 - (stalker.tVoo - 1.1) / 0.4));
    if (stalker.tVoo > 1.5) { limpaStalker(); return; }
    stalker.vy -= 18.5 * dt;
    g.position.x += stalker.vx * dt;
    g.position.y += stalker.vy * dt;
    g.position.z += stalker.vz * dt;
    g.rotation.x += stalker.rotVelX * dt;
    g.rotation.y += stalker.rotVelY * dt;
    g.rotation.z += stalker.rotVelZ * dt;
    if (g.position.y < 0.12) {
      g.position.y = 0.12;
      stalker.vy = Math.abs(stalker.vy) * 0.35;
      stalker.vx *= 0.72;
      stalker.vz *= 0.72;
    }
    if (g.position.z < -15.5 || Math.abs(g.position.x) > 9) {
      limpaStalker();
    }
  }
});
