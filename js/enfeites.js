// ================= Enfeites: deixa a igreja mais colorida e alegre =================
(() => {
  // ---------- luzes extras: palco iluminado e cabine quentinha ----------
  // (sem luz pontual: pesa no celular. O palco já brilha com o carpete e a cruz dourada)

  // ---------- tapete vermelho no corredor do meio ----------
  box(1.45, 0.014, 11.2, 0xb3203a, 0, 0.007, -7.9, salao);
  [-0.74, 0.74].forEach(x => box(0.07, 0.016, 11.2, 0xe0a93a, x, 0.008, -7.9, salao));   // bordas douradas

  // ---------- lambri azul-petróleo embaixo das paredes, com friso dourado ----------
  [-1, 1].forEach(l => {
    box(0.04, 1.0, 19.6, 0x2c7a8c, l * 5.38, 0.52, -6, salao);
    box(0.06, 0.07, 19.6, 0xe0a93a, l * 5.37, 1.04, -6, salao);
  });
  box(10.6, 1.0, 0.04, 0x2c7a8c, 0, 0.52, -15.88, salao);   // atrás do palco também

  // ---------- vigas de madeira no teto ----------
  for (let z = -1; z >= -15; z -= 2) box(10.8, 0.12, 0.2, 0xb87a42, 0, 3.53, z, salao);

  // vários objetos iguais viram UM só (InstancedMesh): fica leve até em celular fraco
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3(), _c = new THREE.Color();
  function instancias(geo, material, lista) {   // lista: [x, y, z, cor, rotX]
    const im = new THREE.InstancedMesh(geo, material, lista.length);
    lista.forEach(([x, y, z, cor, rx = 0], i) => {
      _m4.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, 0, 0)), _s); im.setMatrixAt(i, _m4);
      im.setColorAt(i, _c.setHex(cor));
    });
    salao.add(im); return im;
  }

  // ---------- almofadas azuis nos bancos ----------
  const almofadas = [];
  for (let i = 0; i < 10; i++) [-2.75, 2.75].forEach(cx => almofadas.push([cx, 0.5, -2.71 - i, 0x2557a8]));
  instancias(new THREE.BoxGeometry(3.36, 0.035, 0.36), new THREE.MeshPhongMaterial({ flatShading: true, shininess: 0 }), almofadas);

  // ---------- vitrais coloridos nas janelas laterais ----------
  const texVitral = texCanvas(128, 224, (g, w, h) => {
    const cores = ['#e11d48', '#f59e0b', '#16a34a', '#2563eb', '#9333ea', '#06b6d4', '#facc15', '#f97316'];
    const n = 4, m = 7, cw = w / n, ch = h / m;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      g.fillStyle = cores[(i * 3 + j * 5 + (i * j) % 3) % cores.length]; g.fillRect(i * cw, j * ch, cw, ch);
    }
    // arco e cruz no meio
    g.fillStyle = '#fde68a'; g.fillRect(w / 2 - 6, h * .18, 12, h * .5); g.fillRect(w / 2 - 26, h * .3, 52, 12);
    // chumbo (as linhas pretas entre os vidros)
    g.strokeStyle = '#1f1a17'; g.lineWidth = 4;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * cw, 0); g.lineTo(i * cw, h); g.stroke(); }
    for (let j = 0; j <= m; j++) { g.beginPath(); g.moveTo(0, j * ch); g.lineTo(w, j * ch); g.stroke(); }
  });
  const matVitral = new THREE.MeshBasicMaterial({ map: texVitral, color: 0xdddddd });
  [-3.2, -6, -8.8, -11.6].forEach(z => [-1, 1].forEach(l => {
    const v = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.66), matVitral);
    v.position.set(l * 5.33, 1.85, z); v.rotation.y = -l * Math.PI / 2; salao.add(v);
  }));

  // ---------- cruz dourada no painel do altar e faixa ----------
  const ouro = new THREE.MeshBasicMaterial({ color: 0xf5c451 });
  box(0.14, 1.5, 0.04, ouro, 0, 1.75, -15.8, salao);
  box(0.8, 0.14, 0.04, ouro, 0, 2.15, -15.8, salao);
  const texFaixa = texCanvas(512, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#7c3aed'); gr.addColorStop(.5, '#db2777'); gr.addColorStop(1, '#f59e0b');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.font = 'bold 34px system-ui'; g.textAlign = 'center'; g.fillText('✝  SANTO AO SENHOR  ✝', w / 2, 44);
  });
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.52), new THREE.MeshBasicMaterial({ map: texFaixa }));
  faixa.position.set(-3.6, 2.75, -15.86); salao.add(faixa);
  const faixa2 = faixa.clone(); faixa2.position.x = 3.6; salao.add(faixa2);

  // ---------- flores coloridas nos vasos do palco ----------
  const FLORES = [0xf472b6, 0xfacc15, 0xffffff, 0xef4444, 0xa855f7], flores = [];
  [[-2.4, -15.3], [2.4, -15.3], [-4.5, -15.2]].forEach(([x, z], k) => {
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2 + k, r = 0.3;
      flores.push([x + Math.cos(a) * r, 1.15 + Math.sin(i * 2.3) * 0.15, z + Math.sin(a) * r * 0.7, FLORES[(i + k) % FLORES.length]]);
    }
  });
  instancias(new THREE.IcosahedronGeometry(0.09, 0), new THREE.MeshBasicMaterial(), flores);

  // ---------- bandeirinhas coloridas cruzando o teto (perto do palco) ----------
  const CORES_BAND = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6, 0xa855f7, 0xec4899];
  const band = [];
  [-10.5, -12.5].forEach(z => {
    for (let i = 0; i < 22; i++) band.push([-5.2 + i * 0.5, 3.25 - Math.sin(i / 21 * Math.PI) * 0.35, z, CORES_BAND[i % CORES_BAND.length], Math.PI]);
  });
  instancias(new THREE.ConeGeometry(0.13, 0.26, 3), new THREE.MeshBasicMaterial(), band);
})();

// ---------- cartaz colorido na parede da cabine (lado do computador) ----------
(() => {
  const tex = texCanvas(256, 352, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#f97316'); gr.addColorStop(.5, '#ec4899'); gr.addColorStop(1, '#7c3aed');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fde047'; g.beginPath(); g.arc(w / 2, 110, 62, 0, 7); g.fill();
    g.fillStyle = '#7c2d12'; g.font = '64px system-ui'; g.textAlign = 'center'; g.fillText('🎶', w / 2, 132);
    g.fillStyle = '#fff'; g.font = 'bold 34px system-ui'; g.fillText('CONGRESSO', w / 2, 226); g.fillText('DE JOVENS', w / 2, 264);
    g.font = '22px system-ui'; g.fillText('sábado · 19h30', w / 2, 306);
    g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
  });
  const cartaz = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.69), new THREE.MeshBasicMaterial({ map: tex, color: 0xeeeeee }));
  cartaz.position.set(-2.515, 1.52, 0.78); cartaz.rotation.y = Math.PI / 2; pc.add(cartaz);
})();
