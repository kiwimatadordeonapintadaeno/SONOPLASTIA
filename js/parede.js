// ================= Lado direito: parede com janela (+X) =================
const dir = new THREE.Group(); scene.add(dir);
// parede com um buraco onde fica a janela (pra dar pra ver a rua lá fora)
box(0.15, 3.7, 0.35, PAREDE, 1.85, 1.8, -1.325, dir);     // antes da janela
box(0.15, 3.7, 3.15, PAREDE, 1.85, 1.8, 1.525, dir);      // depois da janela
box(0.15, 1.125, 1.1, PAREDE, 1.85, 0.5125, -0.6, dir);   // embaixo
box(0.15, 1.625, 1.1, PAREDE, 1.85, 2.8375, -0.6, dir);   // em cima
// janela (à esquerda de quem olha = -Z), com grade e vidro basculante
const jan = janela(1.76, 1.55, -0.6, 1.1, 0.95, -Math.PI / 2, dir);
box(0.06, 0.04, 1.2, 0xbfbfbf, 1.72, 2.1, -0.6, dir);
// tomada com cabo preto descendo
box(0.03, 0.14, 0.09, 0xf4f4f2, 1.76, 2.0, 0.35, dir);
box(0.04, 0.06, 0.05, 0x333333, 1.73, 2.05, 0.35, dir);  // carregador
const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.0, 5), mat(PRETO));
cabo.position.set(1.74, 1.0, 0.38); dir.add(cabo);
const cabo2 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.6, 5), mat(PRETO));
cabo2.position.set(1.73, 2.3, 0.42); cabo2.rotation.x = 0.3; dir.add(cabo2);
// estante (à direita de quem olha = +Z)
box(0.4, 1.6, 0.6, 0x2b2b2e, 1.6, 0.8, 1.7, dir);
box(0.38, 0.03, 0.58, 0x3a3a3d, 1.55, 0.9, 1.6, dir);
