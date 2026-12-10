// ================= Salão (frente, -Z) =================
const salao = new THREE.Group(); scene.add(salao);
// piso e teto
box(11, 0.1, 22, PISO, 0, -0.05, -6, salao);
box(11, 0.1, 22, TETO, 0, 3.65, -6, salao);
// paredes laterais, fundo e trás
box(0.2, 3.7, 20, PAREDE, -5.5, 1.8, -6, salao);
box(0.2, 3.7, 20, PAREDE, 5.5, 1.8, -6, salao);
box(11, 3.7, 0.2, PAREDE, 0, 1.8, -16, salao);
box(11, 3.7, 0.2, PAREDE, 0, 1.8, 3.2, salao);
// rodapé de cerâmica
box(0.05, 0.12, 20, 0xc9c4ba, -5.38, 0.06, -6, salao);
box(0.05, 0.12, 20, 0xc9c4ba, 5.38, 0.06, -6, salao);

// janelas com grade nas laterais
[-3.2, -6, -8.8, -11.6].forEach(z => {
  janela(-5.38, 1.85, z, 0.95, 1.7, Math.PI / 2, salao);
  janela(5.38, 1.85, z, 0.95, 1.7, -Math.PI / 2, salao);
});

// ar-condicionado
[-7.4].forEach(z => {
  box(0.22, 0.3, 0.9, 0xf8f8f6, -5.28, 3.05, z, salao);
  box(0.22, 0.3, 0.9, 0xf8f8f6, 5.28, 3.05, z, salao);
});

// caixas de som pretas nas paredes
[[-5.2, -12.8, 0.4], [5.2, -12.8, -0.4]].forEach(([x, z, r]) => {
  const c = box(0.35, 0.55, 0.35, PRETO, x, 2.75, z, salao);
  c.rotation.y = r;
});

// luminárias quadradas no teto
const matLuz = new THREE.MeshBasicMaterial({ color: 0xffffff });
for (let z = -2; z >= -14; z -= 2) {
  [-3.6, -1.2, 1.2, 3.6].forEach(x => {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.03, 0.55), matLuz);
    l.position.set(x, 3.59, z);
    salao.add(l);
  });
}

// bancos de madeira (dois blocos, corredor no meio)
function banco(cx, z) {
  const g = new THREE.Group();
  const L = 3.5;
  box(L, 0.07, 0.42, MADEIRA, 0, 0.45, 0, g);               // assento
  box(L, 0.5, 0.06, 0x8a5629, 0, 0.75, 0.2, g);             // encosto
  box(L, 0.08, 0.1, 0xa36b37, 0, 1.02, 0.2, g);             // topo do encosto
  box(0.07, 0.95, 0.55, 0x7d4d24, -L / 2, 0.48, 0.05, g);   // laterais
  box(0.07, 0.95, 0.55, 0x7d4d24, L / 2, 0.48, 0.05, g);
  box(L, 0.05, 0.05, 0x7d4d24, 0, 0.12, 0.15, g);           // travessa
  g.position.set(cx, 0, z);
  salao.add(g);
}
for (let i = 0; i < 10; i++) {
  const z = -2.7 - i * 1.0;
  banco(-2.75, z);
  banco(2.75, z);
}

// altar / púlpito no fundo
box(11, 0.35, 2.6, 0x9b1d3f, 0, 0.17, -14.7, salao);       // palco (carpete vinho)
box(10.9, 0.05, 0.06, 0xe0a93a, 0, 0.36, -13.4, salao);   // friso dourado
box(2.4, 2.6, 0.06, 0xb02a2f, 0, 1.65, -15.86, salao);     // painel vermelho
box(0.25, 3.0, 0.2, 0xffffff, -1.32, 1.85, -15.8, salao);  // colunas brancas
box(0.25, 3.0, 0.2, 0xffffff, 1.32, 1.85, -15.8, salao);
box(2.9, 0.3, 0.2, 0xffffff, 0, 3.3, -15.8, salao);
box(0.8, 1.1, 0.5, 0x8a5629, 0, 0.9, -14.2, salao);       // púlpito
box(0.9, 0.06, 0.6, 0xa36b37, 0, 1.47, -14.2, salao);
// vasos com plantas
[[-2.4, -15.3], [2.4, -15.3], [-4.5, -15.2]].forEach(([x, z]) => {
  box(0.35, 0.4, 0.35, 0xe8e4dc, x, 0.55, z, salao);
  const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), mat(0x3f8a3c));
  p.position.set(x, 1.05, z); salao.add(p);
});
// mesinha de som no palco
box(0.6, 0.6, 0.4, PRETO, 4.3, 0.65, -15.4, salao);
