// ================= Pilhas: caixa aberta (visual), carregador (parede da direita) e microfones =================
const TEMPO_CARGA = 22;      // segundos pra carregar de 0 a 100%
const TEMPO_EXPLODIR = 10;   // segundos depois de 100% até explodir

// prateleira com o carregador ligado na tomada
box(0.32, 0.04, 1.35, 0xdedad2, 1.7, 0.98, 0.2, dir);
box(0.2, 0.08, 0.8, 0x2a2a2d, 1.68, 1.04, 0.5, dir);

const slots = [0.25, 0.5, 0.75].map((z, i) => {
  box(0.1, 0.02, 0.09, 0x111111, 1.68, 1.085, z, dir);                    // encaixe
  const pilha = new THREE.Group();
  const matCorpo = new THREE.MeshPhongMaterial({ color: 0x2f9e44, flatShading: true, shininess: 0 });
  pilha.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.15, 8), matCorpo));
  const polo = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 6), mat(0xc9c9c9));
  polo.position.y = 0.085; pilha.add(polo);
  pilha.position.set(1.68, 1.17, z); pilha.visible = false; dir.add(pilha);
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.03, 0.05), new THREE.MeshBasicMaterial({ color: 0x333333 }));
  led.position.set(1.575, 1.04, z); dir.add(led);
  const area = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, 0.24), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  area.position.set(1.66, 1.12, z); dir.add(area);
  clicavel(area, 'slot', i);
  const rotulo = document.createElement('div'); rotulo.className = 'rotulo';
  document.getElementById('hud').appendChild(rotulo);
  return { estado: 'vazio', carga: 0, excesso: 0, bipT: 0, pilha, matCorpo, led, rotulo, pos: new THREE.Vector3(1.68, 1.33, z) };
});

// ================= Caixa de pilhas ABERTA (visual das pilhas deitadas dentro) =================
const texCaixaFrente = texCanvas(256, 128, (g, w, h) => {
  g.fillStyle = '#e0b23a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#222'; g.textAlign = 'center';
  g.font = 'bold 46px system-ui'; g.fillText('PILHAS', w / 2, 62);
  g.font = '22px system-ui'; g.fillText('reserva', w / 2, 98);
});
const matCaixaExt = mat(0xd9a92e);
const matCaixaInt = mat(0x7c5c16);
const grupoCaixa = new THREE.Group();
grupoCaixa.position.set(1.68, 1.0, -0.22);
dir.add(grupoCaixa);

// Fundo e 4 paredes baixas da caixa aberta (sem tampa)
box(0.30, 0.02, 0.36, matCaixaInt, 0, 0.01, 0, grupoCaixa);
box(0.30, 0.14, 0.02, matCaixaExt, 0, 0.07, -0.17, grupoCaixa);
box(0.30, 0.14, 0.02, matCaixaExt, 0, 0.07,  0.17, grupoCaixa);
box(0.02, 0.14, 0.36, matCaixaExt, 0.14, 0.07, 0, grupoCaixa);
const frenteCaixa = new THREE.Mesh(
  new THREE.BoxGeometry(0.02, 0.14, 0.36),
  [matCaixaExt, new THREE.MeshLambertMaterial({ map: texCaixaFrente }), matCaixaExt, matCaixaExt, matCaixaExt, matCaixaExt]
);
frenteCaixa.position.set(-0.14, 0.07, 0);
grupoCaixa.add(frenteCaixa);

// Abas abertas pra fora
const abaEsq = box(0.10, 0.015, 0.36, matCaixaExt, -0.18, 0.145, 0, grupoCaixa);
abaEsq.rotation.z = 0.45;
const abaDir = box(0.30, 0.015, 0.09, matCaixaExt, 0, 0.145, -0.20, grupoCaixa);
abaDir.rotation.x = -0.45;

// Pilhas visíveis deitadas dentro da caixa aberta (até 5 visuais na caixa)
const POSICOES_PILHAS_CAIXA = [
  { x: -0.05, z: -0.09, y: 0.052, rot: 0.15 },
  { x:  0.04, z: -0.08, y: 0.052, rot: -0.1 },
  { x: -0.04, z:  0.08, y: 0.052, rot: -0.2 },
  { x:  0.05, z:  0.09, y: 0.052, rot: 0.12 },
  { x:  0.00, z:  0.00, y: 0.105, rot: 0.25 },
];
const estoqueCaixa = [
  { carga: 15 },
  { carga: 18 },
  { carga: 12 },
  { carga: 20 },
];
const meshesEstoque = POSICOES_PILHAS_CAIXA.map(pos => {
  const p = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 8), mat(0xd97706));
  const polo = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.018, 6), mat(0xd4d4d8));
  polo.position.y = 0.078;
  p.add(corpo, polo);
  p.rotation.z = Math.PI / 2;
  p.rotation.y = pos.rot;
  p.position.set(pos.x, pos.y, pos.z);
  grupoCaixa.add(p);
  return p;
});

function atualizaVisuaisCaixa() {
  meshesEstoque.forEach((m, idx) => {
    m.visible = idx < estoqueCaixa.length;
  });
}
atualizaVisuaisCaixa();

const areaCaixa = new THREE.Mesh(
  new THREE.BoxGeometry(0.38, 0.28, 0.44),
  new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
);
areaCaixa.position.set(0, 0.12, 0);
grupoCaixa.add(areaCaixa);
clicavel(areaCaixa, 'caixa');

// pilha que o jogador está segurando (ou null)
let mao = null;
let timerReabastecerCaixa = 0;

// microfones sem fio: a pilha SÓ gasta quando o microfone está LIGADO (em uso)!
const mics = [
  { nome: 'Mic 1', canal: 'mic1', bateria: 65, gasto: 100 / 110, pedido: false },
  { nome: 'Mic 2', canal: 'mic2', bateria: 90, gasto: 100 / 150, pedido: false },
];

// Ícone da bateria do microfone: silhueta de microfone com 5 barras verdes
// que vão se apagando de cima pra baixo conforme a pilha gasta.
function barrasBateria(pct) { return pct <= 0 ? 0 : Math.min(5, Math.ceil(pct / 20)); }
function iconeMicBateria(pct, chave) {
  const n = barrasBateria(pct);
  const acesa = n === 1 ? '#ef4444' : '#22c55e';
  const id = 'micClip-' + chave;
  let barras = '';
  for (let i = 0; i < 5; i++) {          // i = 0 é a barra de cima
    const ligada = i >= 5 - n;
    barras += `<rect x="2" y="${3.4 + i * 4.6}" width="20" height="3.6" fill="${ligada ? acesa : '#3b4048'}"/>`;
  }
  return `<svg class="iconeMic" viewBox="0 0 24 52" aria-label="bateria ${n} de 5">
    <defs><clipPath id="${id}"><rect x="3" y="2" width="18" height="24" rx="9"/></clipPath></defs>
    <rect x="2" y="1" width="20" height="26" rx="10" fill="#15181c" stroke="#e2e8f0" stroke-width="1.4"/>
    <g clip-path="url(#${id})">${barras}</g>
    <rect x="5" y="27.5" width="14" height="3" rx="1" fill="#9ca3af"/>
    <path d="M7 31 L17 31 L15.2 49 Q12 51.5 8.8 49 Z" fill="#4b5563" stroke="#1f2937" stroke-width="1"/>
  </svg>`;
}

// cor da pilha conforme a carga (pra dar pra ver de longe)
function corDaPilha(c) { return c >= 60 ? 0x2f9e44 : c >= 25 ? 0xd9a21b : 0xc2410c; }

function repoePilhasNaCaixa(qtd = 3) {
  for (let i = 0; i < qtd; i++) {
    if (estoqueCaixa.length < POSICOES_PILHAS_CAIXA.length) {
      estoqueCaixa.push({ carga: 12 + Math.floor(Math.random() * 14) });
    }
  }
  atualizaVisuaisCaixa();
}

function clicaCaixa() {
  if (mao) {
    if (estoqueCaixa.length < POSICOES_PILHAS_CAIXA.length) {
      estoqueCaixa.push({ carga: mao.carga });
    }
    mao = null;
    atualizaVisuaisCaixa();
    aviso('Guardou a pilha na caixa.');
  } else {
    if (!estoqueCaixa.length) {
      repoePilhasNaCaixa(2);
    }
    const p = estoqueCaixa.pop();
    mao = { carga: p.carga };
    atualizaVisuaisCaixa();
    aviso(`Pegou uma pilha (${Math.round(mao.carga)}%). Coloque no carregador.`);
  }
  bip(520, 0.05, 0.1, 'sine');
}

function clicaSlot(i) {
  const s = slots[i];
  if (s.estado === 'queimado') { aviso('Esse encaixe queimou. Use outro.'); erroSom(); return; }
  if (s.estado === 'vazio') {
    if (!mao) { aviso('Pegue uma pilha na caixa primeiro.'); return; }
    s.estado = 'carregando'; s.carga = mao.carga; s.excesso = 0; mao = null;
  } else {
    if (mao) { aviso('Sua mão já está ocupada.'); return; }
    mao = { carga: Math.min(100, s.carga) };
    s.estado = 'vazio'; s.carga = 0; s.excesso = 0;
    aviso(`Pegou a pilha (${Math.round(mao.carga)}%). Leve pra quem pediu.`);
  }
  bip(700, 0.05, 0.1, 'sine');
}

function explode(s) {
  s.estado = 'queimado';
  s.matCorpo.color.setHex(0x1a1a1a);
  explosaoSom();
  const flash = document.getElementById('flash');
  flash.classList.remove('ativo'); void flash.offsetWidth; flash.classList.add('ativo');
  perde(25, 'Uma pilha EXPLODIU no carregador!');
}

atualizacoes.push(dt => {
  const t = performance.now() / 1000;
  const olhandoDireita = passos === -1 && Math.abs(alvo - atual) < 0.05 && !telaAberta;

  // Garante que nunca falte pilha disponível: se a caixa esvaziar e ninguém estiver com pilha na mão, repõe após alguns segundos
  const semPilhasDisponiveis = estoqueCaixa.length === 0 && !mao && slots.every(s => s.estado === 'vazio');
  if (semPilhasDisponiveis || (estoqueCaixa.length === 0 && !mao)) {
    timerReabastecerCaixa += dt;
    if (timerReabastecerCaixa >= 5) {
      timerReabastecerCaixa = 0;
      repoePilhasNaCaixa(3);
      if (olhandoDireita) {
        bip(620, 0.06, 0.08, 'sine');
      }
    }
  } else {
    timerReabastecerCaixa = 0;
  }

  // Carregador
  slots.forEach(s => {
    s.pilha.visible = s.estado !== 'vazio';
    if (s.estado === 'carregando') {
      if (s.carga < 100) s.carga = Math.min(100, s.carga + dt * 100 / TEMPO_CARGA * (temItem('carregRapido') ? 2 : 1));
      else if (temItem('carregSeguro')) { s.excesso = 0; }   // loja: carregador inteligente desliga sozinho
      else if (!temItem('carregSeguro')) {
        s.excesso += dt;
        s.bipT -= dt;
        if (s.bipT <= 0) { bip(1900, 0.06, 0.18); s.bipT = Math.max(0.1, 0.9 - s.excesso * 0.09); }
        if (s.excesso >= TEMPO_EXPLODIR) explode(s);
      }
    }
    let cor = 0x333333, texto = 'vazio', classe = '';
    if (s.estado === 'carregando' && s.carga < 100) { cor = 0xff3b30; texto = Math.floor(s.carga) + '%'; }
    else if (s.estado === 'carregando' && temItem('carregSeguro')) { cor = 0x00ff66; texto = '100% ✔'; }
    else if (s.estado === 'carregando') { cor = (t * (2 + s.excesso)) % 1 < 0.5 ? 0x00ff66 : 0xff2020; texto = '100% ⚠'; classe = 'perigo'; }
    else if (s.estado === 'queimado') { cor = 0x000000; texto = 'QUEIMOU'; classe = 'queimado'; }
    s.led.material.color.setHex(cor);

    s.rotulo.style.display = olhandoDireita ? 'block' : 'none';
    if (olhandoDireita) {
      const p = naTela(s.pos);
      s.rotulo.style.left = p.x + 'px'; s.rotulo.style.top = p.y + 'px';
      s.rotulo.textContent = texto; s.rotulo.className = 'rotulo ' + classe;
    }
  });

  // Microfones: SÓ gastam bateria quando o canal do microfone estiver LIGADO (!mutados[m.canal])!
  mics.forEach((m, i) => {
    const emUso = typeof mutados !== 'undefined' ? !mutados[m.canal] : false;
    if (emUso && m.bateria > 0) {
      m.bateria = Math.max(0, m.bateria - dt * m.gasto);
    }
    // receptor: barrinhas acesas da esquerda pra direita, a última pisca vermelha
    const d = displaysMic[i], n = barrasBateria(m.bateria);
    d.barras.forEach((b, k) => {
      let cor = 0x1c1f24;
      if (k < n) cor = n === 1 ? (t % 0.6 < 0.3 ? 0xff1a1a : 0x4a0d0d) : n === 2 ? 0xf59e0b : 0x22c55e;
      b.material.color.setHex(cor);
    });
    d.led.material.color.setHex(emUso && m.bateria > 0 ? 0x4ade80 : 0x3a1010);
    d.pilha.visible = m.temPilha !== false;
    d.matPilha.color.setHex(corDaPilha(m.bateria));
  });
});
