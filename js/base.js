// ================= Base =================
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf2f0ea);

const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.05, 60);
camera.position.set(0, 1.35, 0);
camera.rotation.order = 'YXZ';
camera.rotation.x = -0.12;

scene.add(new THREE.HemisphereLight(0xffffff, 0xb8b4ac, 0.85));
const luz = new THREE.DirectionalLight(0xffffff, 0.45);
luz.position.set(2, 6, 3);
scene.add(luz);

// ---------- Loja: moedas (ofertas) e itens comprados, salvos no navegador ----------
// Dois modos, cada um com o seu próprio progresso salvo:
//  • 'infinito': perdeu uma noite, perde tudo (chaves sono_*)
//  • 'normal': 7 noites; perdeu, tenta de novo a mesma noite e as melhorias ficam (chaves sono_n_*)
let modoJogo = 'infinito';
const K = k => (modoJogo === 'normal' ? 'sono_n_' : 'sono_') + k;
const NOITES_NORMAL = 20;
let moedas = 0, compras = {}, equipados = [], noiteMax = 1, sequencia = 0, recordeSequencia = 0;
function carregaModo(m) {
  if (m) modoJogo = m;
  moedas = 0; compras = {}; equipados = []; noiteMax = 1; sequencia = 0; recordeSequencia = 0;
  try {
    moedas = +localStorage.getItem(K('moedas')) || 0; compras = JSON.parse(localStorage.getItem(K('loja')) || '{}') || {};
    equipados = JSON.parse(localStorage.getItem(K('equip')) || '[]') || [];
    if (compras.antiManoel > 1) compras.antiManoel = 1;   // o Anti-Manoel voltou a ser compra única (quem tinha usos fica com ele pra sempre)
    noiteMax = +localStorage.getItem(K('noiteMax')) || +localStorage.getItem(K('noite')) || 1;
    sequencia = +localStorage.getItem(K('seq')) || 0; recordeSequencia = +localStorage.getItem(K('recSeq')) || 0;
    // loja antiga (sem níveis): o que já tinha sido comprado vira o nível que dá o mesmo efeito de antes
    if (localStorage.getItem(K('lojaV2')) !== '1') {
      const EQUIVALE = { pilhas: 4, carregRapido: 4, carregSeguro: 4, oracao: 4, supressor: 4, cabos: 4, projetor: 4, antivirus: 5, jo: 4, tranca: 4, whey: 2, ataImpressa: 4 };
      for (const k in compras) if (compras[k] && EQUIVALE[k]) compras[k] = EQUIVALE[k];
      localStorage.setItem(K('loja'), JSON.stringify(compras)); localStorage.setItem(K('lojaV2'), '1');
    }
  } catch (e) {}
  if (typeof noite !== 'undefined') { try { noite = +localStorage.getItem(K('noite')) || 1; } catch (e) { noite = 1; } }
}
carregaModo('infinito');
function salvaNoite() { try { localStorage.setItem(K('noite'), noite); } catch (e) {} }
function salvaSequencia() { try { localStorage.setItem(K('seq'), sequencia); localStorage.setItem(K('recSeq'), recordeSequencia); } catch (e) {} }
const totalSlots = () => Math.min(6, 2 + Math.floor((noiteMax - 1) / 2));
// loja com níveis: compras[id] = nível comprado (0 = não tem). Tudo que foi comprado já vale.
const nivel = id => Math.max(0, +(compras && compras[id]) || 0);
const temItem = id => nivel(id) > 0;
function salvaLoja() { try { localStorage.setItem(K('moedas'), moedas); localStorage.setItem(K('loja'), JSON.stringify(compras)); localStorage.setItem(K('equip'), JSON.stringify(equipados)); localStorage.setItem(K('noiteMax'), noiteMax); } catch (e) {} }

const mats = {};
function mat(c) { return mats[c] || (mats[c] = new THREE.MeshPhongMaterial({ color: c, flatShading: true, shininess: 0 })); }
function box(w, h, d, m, x, y, z, parent = scene) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'number' ? mat(m) : m);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function texCanvas(w, h, desenha) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  desenha(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

// cores
const PAREDE = 0xfbe8c8, TETO = 0xfff8ea, PISO = 0xe8cfa6, MADEIRA = 0xa8662c, PRETO = 0x1c1c1e;   // cores quentinhas

// ================= Texturas =================
// grade das janelas (venezianas cinza escuro)
const texGrade = texCanvas(128, 192, (g, w, h) => {
  g.fillStyle = '#5b5f63'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a3d40';
  for (let y = 4; y < h; y += 9) g.fillRect(0, y, w, 4);
  g.fillStyle = '#8b8f93';
  for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 3, h);
});
const matGrade = new THREE.MeshLambertMaterial({ map: texGrade });

// superfície da mesa de som
const texMixer = texCanvas(1024, 400, (g, w, h) => {
  g.fillStyle = '#4a4e55'; g.fillRect(0, 0, w, h);
  const canais = 24, larg = (w - 120) / canais;
  const coresKnob = ['#c9c9c9', '#c9c9c9', '#3d7fd1', '#3d7fd1', '#d8c23a', '#c9c9c9', '#d24a3a'];
  for (let c = 0; c < canais; c++) {
    const x = 10 + c * larg + larg / 2;
    g.strokeStyle = '#3a3d42'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(10 + c * larg, 0); g.lineTo(10 + c * larg, h); g.stroke();
    coresKnob.forEach((cor, i) => {
      g.fillStyle = '#222'; g.beginPath(); g.arc(x, 22 + i * 30, 10, 0, 7); g.fill();
      g.fillStyle = cor; g.beginPath(); g.arc(x, 22 + i * 30, 7, 0, 7); g.fill();
    });
    g.fillStyle = '#222'; g.fillRect(x - 3, 240, 6, 140);
    g.fillStyle = '#ddd'; g.fillRect(x - 9, 290 + (c * 37 % 60), 18, 12);
    g.fillStyle = c % 3 ? '#4ad25a' : '#e04a3a'; g.fillRect(x - 3, 228, 6, 6);
  }
  // seção master
  g.fillStyle = '#3c4046'; g.fillRect(w - 110, 0, 110, h);
  for (let i = 0; i < 6; i++) { g.fillStyle = '#222'; g.fillRect(w - 95 + i * 15, 240, 6, 140); g.fillStyle = '#ddd'; g.fillRect(w - 100 + i * 15, 300, 16, 10); }
  for (let i = 0; i < 8; i++) { g.fillStyle = '#c9c9c9'; g.beginPath(); g.arc(w - 80 + (i % 3) * 25, 30 + Math.floor(i / 3) * 30, 8, 0, 7); g.fill(); }
});

// teclado
const texTeclado = texCanvas(512, 160, (g, w, h) => {
  g.fillStyle = '#111'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2b2b2e';
  for (let r = 0; r < 6; r++) for (let c = 0; c < 22; c++) {
    if (c > 14 && c < 16) continue;
    g.fillRect(8 + c * 22.5, 8 + r * 25, 19, 21);
  }
});

// janela com moldura e grade (usada em todos os lados)
function janela(x, y, z, larg, alt, rotY, parent = scene) {
  const g = new THREE.Group();
  box(larg + 0.12, alt + 0.12, 0.06, 0xdedad2, 0, 0, 0, g);           // moldura
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), matGrade);
  vidro.position.z = 0.035; g.add(vidro);
  box(larg + 0.2, 0.05, 0.12, 0xdedad2, 0, -alt / 2 - 0.06, 0.04, g);  // peitoril
  g.position.set(x, y, z); g.rotation.y = rotY;
  parent.add(g);
  return g;
}

// ================= Interação =================
const atualizacoes = [];   // funções chamadas a cada quadro com f(dt)
const clicaveis = [];      // objetos que dá pra clicar
let telaAberta = null;     // 'pc' | 'mixer' | null
function clicavel(obj, acao, dados) {
  obj.userData.acao = acao;
  obj.userData.dados = dados;
  clicaveis.push(obj);
  return obj;
}
// posição 3D -> posição na tela (px)
const _v = new THREE.Vector3();
function naTela(pos) {
  _v.copy(pos).project(camera);
  return { x: (_v.x + 1) / 2 * innerWidth, y: (1 - _v.y) / 2 * innerHeight, frente: _v.z < 1 };
}
// chamada quando o telão ou a música mudam
function aoMudarPC() {
  if (typeof atualizaMonitor === 'function') atualizaMonitor();
  if (typeof atualizaPCUI === 'function') atualizaPCUI();
}
// no celular em pé, abre o campo de visão pra caber mais coisa
function ajustaCamera() {
  camera.aspect = innerWidth / innerHeight;
  const hMin = 75 * Math.PI / 180;
  const v = 2 * Math.atan(Math.tan(hMin / 2) / camera.aspect) * 180 / Math.PI;
  camera.fov = Math.min(100, Math.max(68, v));
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
ajustaCamera();
