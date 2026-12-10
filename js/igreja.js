// Congregação que reage, clima de noite e telão em miniatura
(() => {
  const fieis = [], roupas = [0x35507a,0x7a3540,0x2f5e48,0x6b5a80,0x8a6a35,0x444a55];
  for (let r = 0; r < 9; r++) for (const x of [-4,-3,-1.8,1.8,3,4]) {
    if (Math.random() < .25) continue;
    const g = new THREE.Group();
    box(.4,.5,.22, roupas[fieis.length%6], 0,.75,0, g);
    box(.22,.24,.22, [0xc68a5e,0x8d5a3b,0xe0ac80][r%3], 0,1.14,0, g);
    box(.24,.08,.24, 0x2a1d14, 0,1.29,0, g);
    box(.04,.04,.02, 0xffffff, -.05,1.16,-.12, g); box(.04,.04,.02, 0xffffff, .05,1.16,-.12, g);
    g.position.set(x + Math.random()*.3-.15, 0, -2.75-r);
    scene.add(g); fieis.push({ g, f: Math.random()*6, brio: Math.random() });
  }
  const luzes = scene.children.filter(o => o.isLight);
  scene.background.set(0x07080f);
  luzes[0].color.set(0xffe2bd); luzes[0].groundColor.set(0x2a2438);
  document.body.appendChild(telaoCanvas); telaoCanvas.id = 'mini';
  const fala = document.createElement('div'); fala.id = 'povo'; document.body.appendChild(fala);
  let t = 0, tFala = 0;
  atualizacoes.push(dt => {
    t += dt; tFala -= dt;
    const mal = !!(microfonia || interferencia || projetorFalhando || motivoQueixa);
    const raiva = Math.min(1, (100-paciencia)/100 + (mal ? .5 : 0));
    const canta = tocando && !mutados.pc && niveis.pc >= 30 && !mal;
    fieis.forEach((p,i) => {
      p.g.visible = paciencia > 50 || p.brio < .35 + paciencia/80;
      const vira = p.brio < raiva ? Math.PI : 0;
      p.g.rotation.y += (vira - p.g.rotation.y) * Math.min(1, dt*(2+i%3));
      p.g.rotation.z = canta ? Math.sin(t*3+p.f)*.07 : 0;
      p.g.position.y = canta ? Math.abs(Math.sin(t*3+p.f))*.04 : 0;
    });
    luzes[0].intensity = mal ? .5 + (Math.random() < .08 ? -.25 : 0) : .65;
    luzes[1].intensity = .2;
    if (tFala <= 0) {
      const l = motivoQueixa ? [motivoQueixa] : microfonia ? ['Ai, meu ouvido!','Esse apito de novo?!']
        : interferencia ? ['Tá chiando tudo…'] : projetorFalhando ? ['Sumiu a letra!','Cadê o telão?']
        : paciencia < 40 ? ['Quem tá no som hoje?','Chama o ancião…'] : canta ? ['Amém!','Que hino lindo'] : ['*cof cof*','…'];
      fala.textContent = '💬 ' + l[Math.floor(Math.random()*l.length)];
      if (!mal && !tocando) ruido(.12,.12,900);
      tFala = 3.5;
    }
  });
})();
