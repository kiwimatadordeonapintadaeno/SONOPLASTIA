// ================= Telão + hinos + vídeos =================
const HINOS = [
  { id: 'h1', numero: '032', titulo: 'Grandioso És Tu', base: 196.0, bpm: 76, tags: 'senhor meu deus quando eu maravilhado' },
  { id: 'h2', numero: '056', titulo: 'Castelo Forte', base: 220.0, bpm: 88, tags: 'lutero refugio fortaleza' },
  { id: 'h3', numero: '185', titulo: 'Mais Perto Quero Estar', base: 174.6, bpm: 66, tags: 'meu deus de ti cruz' },
  { id: 'h4', numero: '214', titulo: 'Sou Feliz com Jesus', base: 246.9, bpm: 92, tags: 'paz como um rio alma' },
  { id: 'h5', numero: '028', titulo: 'Tu És Fiel, Senhor', base: 207.7, bpm: 72, tags: 'ofertorio fidelidade pai celeste' },
  { id: 'h6', numero: '001', titulo: 'Santo! Santo! Santo!', base: 233.1, bpm: 70, tags: 'trindade adoracao abertura' },
  { id: 'h7', numero: '112', titulo: 'Vencendo Vem Jesus', base: 261.6, bpm: 96, tags: 'gloria aleluia volta' },
  { id: 'h8', numero: '340', titulo: 'Fala-me ao Coração', base: 185.0, bpm: 64, tags: 'fundo instrumental oracao pregacao suave' },
  { id: 'h9', numero: '412', titulo: 'Rude Cruz', base: 196.0, bpm: 74, tags: 'calvario salvacao' },
  { id: 'h10', numero: '489', titulo: 'Porque Ele Vive', base: 220.0, bpm: 80, tags: 'posso crer no amanha ressurreicao' },
];

const VIDEOS = [
  { id: 'v_anuncios', titulo: 'Vídeo: Informativo da Semana', duracao: '1:30', cor1: '#1e40af', cor2: '#0f172a' },
  { id: 'v_missoes',  titulo: 'Vídeo: Carta Missionária', duracao: '2:15', cor1: '#047857', cor2: '#064e3b' },
  { id: 'v_batismo',  titulo: 'Vídeo: Testemunho de Batismo', duracao: '1:50', cor1: '#6d28d9', cor2: '#2e1065' },
  { id: 'v_jovens',   titulo: 'Vídeo: Chamada Acampamento', duracao: '1:10', cor1: '#b45309', cor2: '#451a03' },
];

const SLIDES = [
  { id: 'preta', nome: 'Tela preta' },
  { id: 'avisos', nome: 'Avisos' },
  { id: 'oracao', nome: 'Oração' },
  { id: 'leitura', nome: 'Leitura bíblica' },
  { id: 'infantil', nome: 'Adoração Infantil' },
  { id: 'sermao', nome: 'Sermão' },
  ...HINOS.map(h => ({ id: h.id, nome: 'Hino: ' + h.titulo, hino: h })),
  ...VIDEOS.map(v => ({ id: v.id, nome: v.titulo, video: v })),
];
const slidePorId = id => SLIDES.find(s => s.id === id) || SLIDES[0];

let projetorFalhando = false;
let videoTocando = null;

function desenhaSlide(g, w, h, id) {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const f = w / 1024;

  // Tela de erro caso o projetor tenha dado problema
  if (projetorFalhando) {
    g.fillStyle = '#0b1d51'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ef4444'; g.fillRect(w * 0.15, h * 0.22, w * 0.7, h * 0.56);
    g.fillStyle = '#fff'; g.textAlign = 'center';
    g.font = `800 ${46 * f}px ui-monospace, monospace`;
    g.fillText('⚠ SEM SINAL HDMI', w / 2, h * 0.46);
    g.font = `600 ${26 * f}px system-ui`;
    g.fillText('Reinicie o projetor no ProjetaCulto!', w / 2, h * 0.62);
    return;
  }

  if (id === 'preta') return;
  const s = slidePorId(id);

  if (s.video) {
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, s.video.cor1); grad.addColorStop(1, s.video.cor2);
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    // moldura cinematográfica
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(0, 0, w, h * 0.12);
    g.fillRect(0, h * 0.88, w, h * 0.12);
    // botão play estilizado
    g.fillStyle = 'rgba(255,255,255,.2)';
    g.beginPath(); g.arc(w / 2, h * 0.36, 52 * f, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(w / 2 - 16 * f, h * 0.36 - 24 * f);
    g.lineTo(w / 2 + 26 * f, h * 0.36);
    g.lineTo(w / 2 - 16 * f, h * 0.36 + 24 * f);
    g.closePath(); g.fill();

    g.textAlign = 'center';
    g.font = `700 ${26 * f}px system-ui`; g.fillStyle = '#fde68a';
    g.fillText('▶ REPRODUZINDO VÍDEO (' + s.video.duracao + ')', w / 2, h * 0.58);
    g.font = `800 ${54 * f}px system-ui`; g.fillStyle = '#fff';
    g.fillText(s.video.titulo.replace('Vídeo: ', ''), w / 2, h * 0.72, w * 0.88);
    return;
  }

  const temas = { avisos: ['#1d3b6b', '#0e1d38'], oracao: ['#3b2a5c', '#1a1230'], leitura: ['#5c3b1d', '#2e1d0e'], infantil: ['#f59e0b', '#db2777'], sermao: ['#1d5c4a', '#0e2e25'] };
  const [c1, c2] = temas[id] || ['#14324f', '#07121f'];
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, c1); grad.addColorStop(1, c2);
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  let topo = '', titulo = '', sub = '';
  if (s.hino) { topo = 'HINÁRIO ADVENTISTA' + (s.hino.numero ? ' · Nº ' + s.hino.numero : ''); titulo = s.hino.titulo; sub = '♪ Cantemos juntos ♪'; }
  else if (id === 'avisos') { topo = 'AVISOS DA SEMANA'; titulo = 'Bem-vindos!'; sub = 'Culto jovem no sábado à tarde · Escola Sabatina às 9h'; }
  else if (id === 'oracao') { titulo = 'Momento de Oração'; sub = 'Vamos orar'; }
  else if (id === 'leitura') { topo = 'LEITURA BÍBLICA'; titulo = 'Salmo 23'; sub = 'Acompanhe na sua Bíblia'; }
  else if (id === 'infantil') { topo = 'ADORAÇÃO INFANTIL'; titulo = '🎈 Adoração Infantil 🎈'; sub = 'Crianças, venham aqui na frente!'; }
  else if (id === 'sermao') { topo = 'MENSAGEM'; titulo = 'Sermão'; sub = 'Pastor Neuber'; }
  g.textAlign = 'center'; g.fillStyle = '#fff';
  g.globalAlpha = 0.75; g.font = `600 ${30 * f}px system-ui`; g.fillText(topo, w / 2, h * 0.28);
  g.globalAlpha = 1;
  let tam = 88 * f;
  g.font = `800 ${tam}px system-ui`;
  while (g.measureText(titulo).width > w * 0.9) { tam -= 2; g.font = `800 ${tam}px system-ui`; }
  g.fillText(titulo, w / 2, h * 0.56);
  g.globalAlpha = 0.85; g.font = `400 ${32 * f}px system-ui`; g.fillText(sub, w / 2, h * 0.76, w * 0.9);
  g.globalAlpha = 1;
}

// telão na parede da frente, ao lado do altar
const telaoCanvas = document.createElement('canvas'); telaoCanvas.width = 1024; telaoCanvas.height = 576;
const telaoCtx = telaoCanvas.getContext('2d');
const telaoTex = new THREE.CanvasTexture(telaoCanvas);
box(3.4, 1.98, 0.05, PRETO, 3.2, 2.3, -15.87);
const telao = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshBasicMaterial({ map: telaoTex }));
telao.position.set(3.2, 2.3, -15.84);
scene.add(telao);

let telaoAtual = 'preta';
function atualizaTelaoCanvas() {
  desenhaSlide(telaoCtx, 1024, 576, telaoAtual);
  telaoTex.needsUpdate = true;
}

function projeta(id) {
  telaoAtual = id;
  const s = slidePorId(id);
  videoTocando = s.video ? id : null;
  if (s.video && typeof tocando !== 'undefined' && tocando && typeof paraPlayback === 'function') {
    paraPlayback(true);
  }
  atualizaTelaoCanvas();
  aoMudarPC();
}

function setFalhaProjetor(estadoFalha) {
  projetorFalhando = estadoFalha;
  atualizaTelaoCanvas();
  aoMudarPC();
}

projeta('preta');
