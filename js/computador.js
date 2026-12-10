// ================= Lado esquerdo: mesa do computador (-X) =================
const pc = new THREE.Group(); scene.add(pc);
box(0.15, 3.7, 4.8, PAREDE, -2.6, 1.8, 0.7, pc);
box(1.7, 1.0, 0.12, PAREDE, -1.8, 0.5, -1.55, pc);
box(1.75, 0.05, 0.2, 0xdedad2, -1.8, 1.02, -1.55, pc);
janela(-2.51, 1.85, -0.55, 0.8, 1.3, Math.PI / 2, pc);
box(0.75, 0.05, 1.7, 0xb8875a, -1.3, 0.75, 0.2, pc);
box(0.05, 0.73, 1.7, 0x9c6b3c, -1.65, 0.37, 0.2, pc);
box(0.75, 0.73, 0.04, 0x9c6b3c, -1.3, 0.37, 1.03, pc);
box(0.75, 0.73, 0.04, 0x9c6b3c, -1.3, 0.37, -0.63, pc);
box(0.45, 0.45, 0.2, 0x151517, -1.38, 1.0, 0.85, pc);
box(0.005, 0.38, 0.12, 0x2a2a2d, -1.15, 1.0, 0.87, pc);
const ledPc = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.06), new THREE.MeshBasicMaterial({ color: 0xffcc33 }));
ledPc.position.set(-1.153, 0.85, 0.77); ledPc.rotation.y = Math.PI / 2; pc.add(ledPc);

const mon = new THREE.Group(); pc.add(mon);
box(0.04, 0.4, 0.62, PRETO, 0, 0, 0, mon);
const monCanvas = document.createElement('canvas'); monCanvas.width = 512; monCanvas.height = 320;
const monCtx = monCanvas.getContext('2d');
const monTex = new THREE.CanvasTexture(monCanvas);
const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), new THREE.MeshBasicMaterial({ map: monTex }));
tela.position.x = 0.021; tela.rotation.y = Math.PI / 2; mon.add(tela);
box(0.03, 0.12, 0.05, PRETO, -0.02, -0.24, 0, mon);
box(0.16, 0.015, 0.22, PRETO, 0, -0.3, 0, mon);
mon.position.set(-1.5, 1.08, 0.2);

const matTec = new THREE.MeshLambertMaterial({ map: texTeclado });
const matTecLado = mat(0x111111);
const teclado = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.46),
  [matTecLado, matTecLado, matTec, matTecLado, matTecLado, matTecLado]);
teclado.material[2].map.center.set(0.5, 0.5);
teclado.material[2].map.rotation = Math.PI / 2;
teclado.position.set(-1.12, 0.79, 0.2);
pc.add(teclado);
clicavel(mon, 'pc');
clicavel(teclado, 'pc');

const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.008, 8), mat(0x2f6fd6));
pad.position.set(-1.1, 0.78, -0.33); pc.add(pad);
box(0.1, 0.03, 0.06, PRETO, -1.08, 0.795, -0.33, pc);
box(0.25, 0.006, 0.2, 0xf6f6f2, -1.4, 0.778, -0.35, pc).rotation.y = 0.1;
box(0.22, 0.006, 0.18, 0xeaeaea, -1.45, 0.782, -0.2, pc).rotation.y = -0.15;
box(0.55, 0.75, 0.6, 0x9da0a6, -2.2, 0.38, -0.85, pc);
box(0.2, 0.05, 0.28, 0x5a2d1c, -2.2, 0.78, -0.85, pc);
const bola = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), mat(0xd62f2f));
bola.position.set(-2.3, 2.2, 0.1); pc.add(bola);
box(0.3, 0.04, 0.9, 0xdedad2, -2.38, 1.9, 0.4, pc);
box(0.3, 0.3, 0.3, 0xc8b28a, -2.35, 2.07, 0.7, pc);
box(0.01, 0.4, 0.01, PRETO, -1.62, 0.55, 0.1, pc);
box(0.01, 0.4, 0.01, PRETO, -1.62, 0.55, 0.3, pc);

function atualizaMonitor() {
  const g = monCtx;
  if (window.telaAzulAtiva) {               // travou: tela azul também no monitor de verdade
    g.fillStyle = '#0a5cd6'; g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#fff'; g.textAlign = 'left';
    g.font = 'bold 90px system-ui'; g.fillText(':(', 34, 120);
    g.font = '19px system-ui';
    g.fillText('Seu computador encontrou um problema', 34, 175);
    g.fillText('e precisa ser reiniciado.', 34, 200);
    g.font = 'bold 17px system-ui'; g.fillText('Abra e segure o botão de ligar ⏻', 34, 255);
    monTex.needsUpdate = true;
    return;
  }
  g.fillStyle = '#1f4e8c'; g.fillRect(0, 0, 512, 320);
  g.fillStyle = '#0d2a52'; g.fillRect(0, 0, 512, 34);
  g.fillStyle = '#fff'; g.textAlign = 'left';
  g.font = 'bold 18px system-ui'; g.fillText('ProjetaCulto', 12, 23);
  g.save(); g.translate(20, 50); desenhaSlide(g, 280, 158, telaoAtual); g.restore();
  g.strokeStyle = projetorFalhando ? '#ff4d4d' : '#fff'; g.lineWidth = 3; g.strokeRect(20, 50, 280, 158);
  g.font = '15px system-ui'; g.fillStyle = '#cfe0ff';
  g.fillText('No telão:', 315, 70); g.fillText('No ar:', 315, 140);
  g.font = 'bold 15px system-ui'; g.fillStyle = projetorFalhando ? '#ff7b7b' : '#fff';
  g.fillText(projetorFalhando ? '⚠ FALHA HDMI' : slidePorId(telaoAtual).nome.replace('Hino: ', ''), 315, 92, 185);
  const h = HINOS.find(x => x.id === tocando);
  g.fillStyle = h ? '#6ee7b7' : '#cbd5e1';
  g.fillText(h ? '♪ ' + h.titulo : 'Silêncio', 315, 162, 185);
  g.font = '14px system-ui'; g.fillStyle = '#cfe0ff';
  g.fillText('Clique para abrir o computador', 20, 290);
  monTex.needsUpdate = true;
}
atualizaMonitor();

// Estojo com caneta: fica na mesa de som (canto da frente, à esquerda)
const estojoCanetas = new THREE.Group();
box(0.28, 0.055, 0.13, 0xd97706, 0, 0, 0, estojoCanetas);
box(0.25, 0.012, 0.105, 0xfbbf24, 0, 0.034, 0, estojoCanetas);
const canetaMesa = box(0.018, 0.018, 0.22, 0x2563eb, 0, 0.055, 0, estojoCanetas); canetaMesa.rotation.y = 0.18;
estojoCanetas.position.set(-0.72, 0.88, -0.74); estojoCanetas.rotation.y = 0.35; mesaSom.add(estojoCanetas);
clicavel(estojoCanetas, 'estojo');
