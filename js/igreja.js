// Congregação que reagee clima de noite
(() => {
  // ---------- Irmãos sentados: mais gente e roupas variadas ----------
  const fieis = [];
  const ROUPAS = [0x35507a,0x7a3540,0x2f5e48,0x6b5a80,0x8a6a35,0x444a55,0xe8e2d4,0xb0413e,0x2b6cb0,0x5a7d3a,
    0xd69e2e,0x805ad5,0x1f2937,0xc05621,0x9b2c6b,0x4a8c8c,0xf4f1ea,0x6b4226,0x3c6e71,0xa0aec0];
  const PELES = [0xc68a5e,0x8d5a3b,0xe0ac80,0x6b4228,0xf1c9a5,0xa86f4a];
  const CABELOS = [0x2a1d14,0x120c08,0x5a3a22,0x8a8a8a,0xd8d8d8,0xb8893a,0x3b2414];
  const pega = a => a[Math.floor(Math.random() * a.length)];
  function irmao(x, z) {
    const g = new THREE.Group();
    const roupa = pega(ROUPAS), pele = pega(PELES), cabelo = pega(CABELOS);
    const crianca = Math.random() < .12;
    const estilo = Math.random();
    box(.42, .64, .24, roupa, 0, .82, 0, g);                                 // tronco (ombros aparecem acima do banco)
    box(.1, .4, .12, roupa, -.25, .9, -.02, g); box(.1, .4, .12, roupa, .25, .9, -.02, g); // braços
    if (Math.random() < .25) box(.12, .3, .01, 0xf8f8f8, 0, .98, -.125, g);  // gola/camisa por baixo
    box(.23, .25, .23, pele, 0, 1.28, 0, g);                                // cabeça
    if (estilo < .12) {
      // careca: sem cabelo
    } else if (estilo < .5) {
      box(.27, .26, .1, cabelo, 0, 1.24, .1, g);                            // cabelo comprido (atrás)
      box(.25, .08, .25, cabelo, 0, 1.43, 0, g);
    } else if (estilo < .62) {
      box(.25, .08, .25, cabelo, 0, 1.43, 0, g);
      box(.12, .11, .1, cabelo, 0, 1.45, .14, g);                           // coque
    } else {
      box(.25, .08, .25, cabelo, 0, 1.43, 0, g);                            // cabelo curto
    }
    // olhos: quadrado branco com a pupila preta dentro (a pupila acompanha o player quando eles viram)
    const pupilas = [-.055, .055].map(x => {
      box(.075, .075, .012, 0xffffff, x, 1.3, -.121, g);
      return box(.034, .034, .012, 0x000000, x, 1.3, -.131, g);
    });
    if (crianca) g.scale.setScalar(.78);
    g.position.set(x + Math.random() * .16 - .08, 0, z);
    g.rotation.y = Math.random() * .3 - .15;
    scene.add(g);
    fieis.push({ g, f: Math.random() * 6, brio: Math.random(), ry: g.rotation.y, pupilas });
  }
  window._fieis = fieis;   // o npc.js usa pra achar banco vazio
  for (let r = 0; r < 10; r++) {
    for (const x of [-4.25, -3.55, -2.85, -2.15, -1.45, 1.45, 2.15, 2.85, 3.55, 4.25]) {
      if (Math.random() < .3) continue;
      irmao(x, -2.75 - r);
    }
  }

  // ---------- Gente andando na frente de vez em quando ----------
  // pontos [x, z, altura do chão]; o palco é mais alto (0.35)
  const ROTAS = [
    [[-5.6, -14.5, .35], [5.6, -14.5, .35]],                      // atravessa o palco
    [[5.6, -14.5, .35], [-5.6, -14.5, .35]],
    [[-5.6, -13.1], [5.6, -13.1]],                                // atravessa na frente do altar
    [[5.6, -13.1], [-5.6, -13.1]],
    [[-5.6, -13.0], [0.1, -13.0], [0.1, -4.4], [-0.1, -13.0], [5.6, -13.0]], // desce o corredor do meio e volta
    [[5.6, -13.0], [-0.1, -13.0], [-0.1, -5.5], [0.1, -13.0], [-5.6, -13.0]],
    [[-5.0, -2.4], [-5.0, -13.0], [-5.7, -13.0]],                 // corredores dos lados
    [[5.0, -2.4], [5.0, -13.0], [5.7, -13.0]],
  ];
  const andantes = [];
  let proxAndante = 4;
  function chamaAndante() {
    if (typeof modeloPessoa !== 'function') return;
    const pessoa = { camisa: pega(ROUPAS), pele: pega(PELES), cabelo: pega(CABELOS), saia: Math.random() < .45, gravata: Math.random() < .2 };
    const g = modeloPessoa(pessoa);
    const rota = pega(ROTAS);
    g.position.set(rota[0][0], 0, rota[0][1]);
    scene.add(g);
    andantes.push({ g, rota, i: 1, vel: .8 + Math.random() * .45, f: Math.random() * 6, base: rota[0][2] || 0 });
  }
  function limpaAndantes() { while (andantes.length) scene.remove(andantes.pop().g); }
  if (typeof resetarEstadoPartida === 'function') {
    const zera = resetarEstadoPartida;
    resetarEstadoPartida = () => { zera(); limpaAndantes(); proxAndante = 4; };
    (window.limpezas = window.limpezas || []).push(() => { limpaAndantes(); proxAndante = 3; });
  }
  atualizacoes.push(dt => {
    proxAndante -= dt;
    if (!pausaOracaoAtiva && proxAndante <= 0 && andantes.length < 3) { chamaAndante(); proxAndante = 5 + Math.random() * 8; }
    for (let k = andantes.length - 1; k >= 0; k--) {
      const a = andantes[k], g = a.g, alvoP = a.rota[a.i];
      if (pausaOracaoAtiva) { g.position.y = a.base - .38; g.rotation.y = Math.PI; continue; } // para e ajoelha onde está
      const dx = alvoP[0] - g.position.x, dz = alvoP[1] - g.position.z, d = Math.hypot(dx, dz);
      const passo = a.vel * dt;
      if (d <= passo) {
        g.position.x = alvoP[0]; g.position.z = alvoP[1];
        if (++a.i >= a.rota.length) { scene.remove(g); andantes.splice(k, 1); continue; }
      } else {
        g.position.x += dx / d * passo; g.position.z += dz / d * passo;
        const alvoRot = Math.atan2(dx, dz);
        let dr = alvoRot - g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
        g.rotation.y += dr * Math.min(1, dt * 8);
      }
      a.f += dt * a.vel * 9;
      g.position.y = a.base + Math.abs(Math.sin(a.f)) * .035;
    }
  });

  // a pupila anda dentro do olho pra mirar exatamente na câmera
  const _c = new THREE.Vector3();
  function olha(p, bravo) {
    for (const pu of p.pupilas) {
      let ox = 0, oy = 0;
      if (bravo && p.g.visible) {
        camera.getWorldPosition(_c); p.g.worldToLocal(_c);
        const dx = _c.x - pu.userData.x0, dy = _c.y - 1.3, dz = -(_c.z + .131);   // o rosto olha pra -z
        if (dz > .05) { ox = Math.max(-.018, Math.min(.018, dx / dz * .08)); oy = Math.max(-.018, Math.min(.018, dy / dz * .08)); }
      }
      pu.position.x = pu.userData.x0 + ox; pu.position.y = 1.3 + oy;
    }
  }
  fieis.forEach(p => p.pupilas.forEach(pu => { pu.userData.x0 = pu.position.x; }));
  const luzes = scene.children.filter(o => o.isLight);
  scene.background.set(0x07080f);
  luzes[0].color.set(0xfff1dc); luzes[0].groundColor.set(0xd2c3ec);   // luz clara e quente, com rebatida lilás
  window._fieis = fieis;   // pra testes
  // começo de noite: todo mundo sentado normal, olhando pra frente (nada do fim da noite passada)
  (window.visualInicial = window.visualInicial || []).push(() => fieis.forEach(p => {
    p.g.visible = true; p.g.rotation.set(0, p.ry, 0); p.g.position.y = 0; olha(p, false);
  }));
  const fala = document.createElement('div'); fala.id = 'povo'; document.body.appendChild(fala);
  window.visualInicial.push(() => { fala.textContent = ''; });
  let t = 0, tFala = 0;
  atualizacoes.push(dt => {
    t += dt; tFala -= dt;
    const disparo = typeof disparoAtivo !== 'undefined' && !!disparoAtivo;
    const mal = !!(microfonia || interferencia || projetorFalhando || motivoQueixa || disparo);
    const raiva = Math.min(1, (100-paciencia)/100 + (mal ? .5 : 0));
    const canta = tocando && !mutados.pc && niveis.pc >= 30 && !mal;
    fieis.forEach((p,i) => {
      p.g.visible = paciencia > 50 || p.brio < .35 + paciencia/80;
      const bravo = (p.brio < raiva || disparo) && !pausaOracaoAtiva;   // música sozinha: todo mundo olha pra trás
      let vira = p.ry;
      if (bravo) {   // vira o rosto direto pro player
        vira = Math.atan2(-(camera.position.x - p.g.position.x), -(camera.position.z - p.g.position.z));
        if (vira < 0) vira += Math.PI * 2;
      }
      p.g.rotation.y += (vira - p.g.rotation.y) * Math.min(1, dt*(2+i%3));
      olha(p, bravo);
      if (pausaOracaoAtiva) {
        // ajoelhados, cabeça baixa
        p.g.rotation.z = 0;
        p.g.rotation.x += (-.32 - p.g.rotation.x) * Math.min(1, dt * 4);
        p.g.position.y += (-.14 - p.g.position.y) * Math.min(1, dt * 4);
        return;
      }
      p.g.rotation.x += (0 - p.g.rotation.x) * Math.min(1, dt * 4);
      p.g.rotation.z = canta ? Math.sin(t*3+p.f)*.07 : 0;
      p.g.position.y = canta ? Math.abs(Math.sin(t*3+p.f))*.04 : 0;
    });
    luzes[0].intensity = mal ? .72 + (Math.random() < .08 ? -.22 : 0) : .84;
    luzes[1].intensity = .36;
    if (tFala <= 0) {
      const l = disparo ? ['Quem colocou essa música?!', 'Ninguém pediu música agora!', 'Desliga isso aí!'] : motivoQueixa ? [motivoQueixa] : microfonia ? ['Ai, meu ouvido!','Esse apito de novo?!']
        : interferencia ? ['Tá chiando tudo…'] : projetorFalhando ? ['Sumiu a letra!','Cadê o telão?']
        : paciencia < 40 ? ['Quem tá no som hoje?','Chama o ancião…'] : canta ? ['Amém!','Que hino lindo'] : ['*cof cof*','…'];
      fala.textContent = '💬 ' + l[Math.floor(Math.random()*l.length)];
      if (!mal && !tocando) ruido(.12,.12,900);
      tFala = 3.5;
    }
  });
})();
