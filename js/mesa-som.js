// ================= Mesa de som (frente imediata) =================
const mesaSom = new THREE.Group(); scene.add(mesaSom);
box(2.4, 0.06, 0.8, 0xb07c48, 0.25, 0.82, -1.05, mesaSom);       // tampo
box(2.4, 0.78, 0.04, 0x9c6b3c, 0.25, 0.4, -1.43, mesaSom);       // frente
box(0.05, 0.78, 0.8, 0x9c6b3c, -0.93, 0.4, -1.05, mesaSom);
box(0.05, 0.78, 0.8, 0x9c6b3c, 1.43, 0.4, -1.05, mesaSom);

// mixer
const matMixerTop = new THREE.MeshLambertMaterial({ map: texMixer });
const matMixerLado = mat(0x2e3135);
const mixer = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 0.62),
  [matMixerLado, matMixerLado, matMixerTop, matMixerLado, matMixerLado, matMixerLado]);
mixer.position.set(0.45, 0.9, -1.0);
mixer.rotation.x = 0.12;
mesaSom.add(mixer);
clicavel(mixer, 'mixer');

// receptores de microfone sem fio (empilhados, à esquerda)
// o visor laranja mostra a pilha do microfone (fica vermelho quando está acabando)
const displaysMic = [];
function receptor(y) {
  const g = new THREE.Group();
  box(0.42, 0.07, 0.3, 0x2a2a2d, 0, 0, 0, g);
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.035), new THREE.MeshBasicMaterial({ color: 0xff5a1f }));
  disp.position.set(-0.05, 0, 0.152); g.add(disp);
  displaysMic.push(disp);
  clicavel(g, 'receptor', displaysMic.length - 1);
  box(0.02, 0.18, 0.02, PRETO, -0.18, 0.12, -0.12, g);           // antenas
  box(0.02, 0.18, 0.02, PRETO, 0.18, 0.12, -0.12, g);
  g.position.set(-0.5, y, -0.95);
  g.rotation.y = 0.15;
  mesaSom.add(g);
}
receptor(0.89); receptor(0.97);
// controle remoto branco
box(0.05, 0.02, 0.16, 0xf2f2f2, -0.25, 0.86, -0.75, mesaSom).rotation.y = 0.3;
