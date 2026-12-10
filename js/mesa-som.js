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
// na frente: 5 barrinhas verticais de bateria (apagam da direita pra esquerda),
// uma luzinha de "ligado" e o furinho da pilha, onde dá pra ver se tem pilha dentro
const displaysMic = [];
function receptor(y) {
  const g = new THREE.Group();
  box(0.42, 0.07, 0.3, 0x2a2a2d, 0, 0, 0, g);
  const painel = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.052), new THREE.MeshBasicMaterial({ color: 0x0b0d10 }));
  painel.position.set(-0.1, 0, 0.151); g.add(painel);
  const barras = [];
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.036), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    b.position.set(-0.144 + i * 0.022, 0, 0.152); g.add(b); barras.push(b);
  }
  const led = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.012), new THREE.MeshBasicMaterial({ color: 0x333333 }));
  led.position.set(-0.02, 0.012, 0.152); g.add(led);
  // furinho da pilha (compartimento escuro) e a pilha deitada lá dentro
  box(0.13, 0.05, 0.01, 0x050505, 0.09, 0, 0.148, g);
  box(0.14, 0.006, 0.012, 0x5b5b60, 0.09, 0.028, 0.149, g);
  box(0.14, 0.006, 0.012, 0x5b5b60, 0.09, -0.028, 0.149, g);
  const pilhaRec = new THREE.Group();
  const matPilhaRec = new THREE.MeshPhongMaterial({ color: 0x2f9e44, flatShading: true, shininess: 30 });
  pilhaRec.add(new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.1, 10), matPilhaRec));
  const poloRec = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 6), mat(0xd4d4d8)); poloRec.position.y = 0.055; pilhaRec.add(poloRec);
  pilhaRec.rotation.z = Math.PI / 2; pilhaRec.position.set(0.09, 0, 0.152); g.add(pilhaRec);
  displaysMic.push({ barras, led, pilha: pilhaRec, matPilha: matPilhaRec });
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
