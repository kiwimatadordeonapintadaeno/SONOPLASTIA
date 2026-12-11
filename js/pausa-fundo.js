// ================= Pause: fade pro preto, fundo com a fachada da igreja (3D) e as desvantagens =================
(() => {
  const elP = document.getElementById('pauseMenu');
  if (!elP) return;

  // ---------- a fachada da igreja em 3D, desenhada uma vez numa imagem ----------
  let fundoURL = null;
  function desenhaFachada() {
    const W = 1280, H = 720;
    const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setSize(W, H, false); r.setPixelRatio(1);
    const cena = new THREE.Scene();
    // céu nublado (degradê)
    const cv = document.createElement('canvas'); cv.width = 2; cv.height = 256;
    const g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#4b5563'); gr.addColorStop(.55, '#9aa3ad'); gr.addColorStop(1, '#c9ced3');
    g.fillStyle = gr; g.fillRect(0, 0, 2, 256);
    cena.background = new THREE.CanvasTexture(cv);
    cena.fog = new THREE.Fog(0xaab2ba, 26, 60);
    cena.add(new THREE.HemisphereLight(0xe8eef4, 0x5d6b55, 0.85));
    const sol = new THREE.DirectionalLight(0xffffff, 0.55); sol.position.set(-6, 10, 8); cena.add(sol);
    const M = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
    const caixa = (w, h, d, c, x, y, z, pai = cena) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); pai.add(m); return m; };
    const PAREDE = 0xd3df9a, VERDE = 0x1d7a3c, TELHA = 0x8b9197, PEDRA = 0x9c9182, GRADE = 0xd9dbd3;

    // chão: rua, calçada e o pátio
    caixa(80, 0.1, 40, 0x6b6f73, 0, -0.05, 6);
    caixa(80, 0.12, 3, 0xa8a39a, 0, 0.0, 7.2);
    caixa(30, 0.14, 8, 0xb9ad9b, 2, 0.02, 2);
    // casas lá no fundo e umas árvores
    [[16, 4, -16, 0xcdbf9f], [24, 6, -20, 0xb7c3c9], [-26, 5, -18, 0xc9b49a], [11, 3.4, -9, 0xe0d6c2]].forEach(([x, h, z, c]) => {
      caixa(8, h, 6, c, x, h / 2, z);
      const tel = caixa(8.6, 0.2, 6.6, 0x7b4a36, x, h + 0.1, z); tel.rotation.x = 0.06;
    });
    [[-18, -8], [14.5, -4], [20, -12]].forEach(([x, z]) => {
      caixa(0.35, 2.4, 0.35, 0x5b4636, x, 1.2, z);
      const copa = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8, 0), M(0x3f6b3a)); copa.position.set(x, 3.4, z); cena.add(copa);
    });
    // vizinho da esquerda
    caixa(10, 5.2, 10, 0xd8c9a3, -12.5, 2.6, -4);
    caixa(1.6, 1.4, 0.1, 0x2f6fa3, -9.5, 2.2, 1.02); caixa(1.6, 1.4, 0.1, 0xcfd6dc, -13, 2.2, 1.02);
    // salão principal (frente em "triângulo" pra rua)
    const SX = 3.2, SW = 10, SH = 4.6, SZ = -6, SD = 12;
    caixa(SW, SH, SD, PAREDE, SX, SH / 2, SZ);
    caixa(SW + 0.05, 0.55, SD + 0.05, PEDRA, SX, 0.27, SZ);
    // empena (triângulo) da frente
    const tri = new THREE.Shape(); tri.moveTo(-SW / 2, 0); tri.lineTo(SW / 2, 0); tri.lineTo(0, 2.3); tri.lineTo(-SW / 2, 0);
    const emp = new THREE.Mesh(new THREE.ShapeGeometry(tri), M(PAREDE)); emp.position.set(SX, SH, SZ + SD / 2 + 0.01); cena.add(emp);
    // telhado de duas águas, com beiral
    for (const lado of [-1, 1]) {
      const larg = Math.hypot(SW / 2 + 0.9, 2.3 + 0.45);
      const t = caixa(larg, 0.14, SD + 1.6, TELHA, SX + lado * (SW / 4 + 0.45), SH + 1.15 - 0.2, SZ);
      t.rotation.z = -lado * Math.atan2(2.3 + 0.45, SW / 2 + 0.9);
      caixa(larg, 0.08, 0.12, 0x5f656b, SX + lado * (SW / 4 + 0.45), SH + 1.15 - 0.32, SZ + SD / 2 + 0.8).rotation.z = t.rotation.z;
    }
    // pilares verdes na frente e na lateral
    for (const x of [-1.6, 0.2, 2.4, 4.6, 6.8, 8.2]) caixa(0.42, SH + (x > 0 && x < 7 ? 1.2 - Math.abs(x - SX) * 0.33 : 0), 0.3, VERDE, x, (SH + (x > 0 && x < 7 ? 1.2 - Math.abs(x - SX) * 0.33 : 0)) / 2, SZ + SD / 2 + 0.12);
    for (let z = SZ + SD / 2 - 1.2; z > SZ - SD / 2; z -= 2.4) caixa(0.3, SH, 0.42, VERDE, SX + SW / 2 + 0.12, SH / 2, z);
    // janela alta e estreita (escura) e o ar-condicionado
    caixa(0.6, 3.2, 0.05, 0x2b3138, SX - 0.2, 2.4, SZ + SD / 2 + 0.03);
    caixa(1.1, 0.75, 0.5, 0xeef0f0, SX + SW / 2 + 0.4, 3.4, SZ + SD / 2 - 2.6);
    // anexo da frente (mais baixo), com a placa
    const AX = -1.6, AW = 5.6, AH = 3.4, AZ = 1.2, AD = 3.6;
    caixa(AW, AH, AD, PAREDE, AX, AH / 2, AZ);
    caixa(AW + 0.05, 0.5, AD + 0.05, PEDRA, AX, 0.25, AZ);
    caixa(AW + 1.2, 0.16, AD + 1.4, TELHA, AX, AH + 0.25, AZ + 0.1).rotation.x = 0.12;
    caixa(1.2, 2.5, 0.05, 0x3d3a35, AX + AW / 2 - 0.9, 1.25, AZ + AD / 2 + 0.03);   // porta
    // placa (texto num canvas)
    const pc = document.createElement('canvas'); pc.width = 512; pc.height = 256;
    const p = pc.getContext('2d');
    p.fillStyle = '#d3df9a'; p.fillRect(0, 0, 512, 256);
    p.fillStyle = '#9a8f6a'; p.textAlign = 'center';
    p.font = 'bold 30px Georgia, serif'; p.fillText('Igreja', 256, 120);
    p.font = 'bold 52px Georgia, serif'; p.fillText('ADVENTISTA', 256, 172);
    p.font = 'bold 30px Georgia, serif'; p.fillText('do Sétimo Dia', 256, 212);
    p.strokeStyle = '#9a8f6a'; p.lineWidth = 6; p.beginPath(); p.moveTo(256, 20); p.quadraticCurveTo(300, 50, 262, 90); p.moveTo(244, 26); p.quadraticCurveTo(206, 60, 250, 92); p.stroke();
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(pc) }));
    placa.position.set(AX - 0.4, 2.1, AZ + AD / 2 + 0.03); cena.add(placa);
    // a grade da frente: trilhos, barras com ponta de lança e dois postes grossos
    const GZ = 5.4;
    for (const y of [0.55, 2.35]) caixa(34, 0.07, 0.07, GRADE, 2, y, GZ);
    const barra = new THREE.CylinderGeometry(0.025, 0.025, 2.4, 5), ponta = new THREE.ConeGeometry(0.07, 0.22, 4);
    const mg = M(GRADE);
    for (let x = -15; x <= 19; x += 0.32) {
      const b = new THREE.Mesh(barra, mg); b.position.set(x, 1.3, GZ); cena.add(b);
      const t = new THREE.Mesh(ponta, mg); t.position.set(x, 2.6, GZ); cena.add(t);
    }
    for (const x of [-7.5, 1.0]) {
      const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 3.4, 10), M(0xa9c2a0));
      poste.position.set(x, 1.7, GZ + 0.1); cena.add(poste);
    }
    const cam = new THREE.PerspectiveCamera(50, W / H, 0.1, 100);
    cam.position.set(-5.2, 1.5, 12.5); cam.lookAt(1.5, 3.0, -1);
    r.render(cena, cam);
    try { fundoURL = r.domElement.toDataURL('image/jpeg', 0.85); } catch (e) { fundoURL = null; }
    r.dispose(); try { r.forceContextLoss(); } catch (e) {}
    if (fundoURL) { document.documentElement.style.setProperty('--fundoMenu', `url(${fundoURL})`); document.documentElement.classList.add('temFachada'); }
  }
  const prepara = () => { if (!fundoURL) try { desenhaFachada(); } catch (e) {} };
  setTimeout(prepara, 0);   // desenha assim que o jogo abre: é o fundo do menu inicial

  // ---------- fade pro preto quando pausa / quando volta ----------
  const fade = document.createElement('div'); fade.id = 'fadePausa'; document.body.appendChild(fade);
  const desv = document.createElement('div'); desv.id = 'pauseDesv'; document.body.appendChild(desv);
  let aberto = false;
  new MutationObserver(() => {
    const agora = elP.classList.contains('aberta');
    if (agora === aberto) return;
    aberto = agora;
    if (agora && estado === 'pausado') {
      elP.classList.add('fundoIgreja');
      fade.className = 'entra'; void fade.offsetWidth;
      setTimeout(() => { if (fade.className === 'entra') fade.className = ''; }, 800);
      // desvantagens do modo infinito num canto
      const l = (modoJogo === 'infinito' && !window.modoCoop && !modoTutorial && window._maldicoes) ? _maldicoes.lista() : [];
      if (l.length) {
        desv.innerHTML = `<b>DESVANTAGENS (${l.length}):</b>` + l.map(id => { const m = _maldicoes.MALDICOES.find(x => x.id === id) || { ico: '❔', nome: id, desc: '' }; return `<div>— ${m.ico} <b>${m.nome}</b><span>${m.desc}</span></div>`; }).join('');
        desv.classList.add('on');
      }
    } else if (!agora) {
      desv.classList.remove('on');
      if (elP.classList.contains('fundoIgreja')) {
        elP.classList.remove('fundoIgreja');
        if (estado === 'jogando') { fade.className = 'sai'; setTimeout(() => { if (fade.className === 'sai') fade.className = ''; }, 600); }
      }
    }
  }).observe(elP, { attributes: true, attributeFilter: ['class'] });
  window._pausaFundo = { prepara, url: () => fundoURL };
})();
