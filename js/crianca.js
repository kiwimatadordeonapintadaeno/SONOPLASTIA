// ================= Anthony, a criança da bagunça (noite 6+) =================
// Não entra na fila: levanta correndo de um banco, vem até a frente da mesa de som e fuça em tudo.
// Se você tocar nele antes, ele foge. Se não, TODOS os volumes vão pro máximo: abaixe na mesa de som
// (até 80 ou menos) antes que a igreja perca a paciência com o som estourado.
(function () {
  const VEL = 5.6, T_FUCA = 2.6, LIMITE = 80;
  let k = null;               // a criança em cena
  let estourado = false;
  registraImprevisto('crianca', () => !!k || estourado);

  // rodeia os blocos de bancos correndo (sobe o corredor do meio, volta pelo corredor do lado e
  // atravessa o fundo, passando bem na frente da mesa de som) e só na última volta para pra fuçar
  const FRENTE = -12.2, FUNDO = -2.1, MEIO = 0.5, LADO = 4.95;
  const volta = s => [[s * MEIO, FRENTE], [s * LADO, FRENTE], [s * LADO, FUNDO], [s * MEIO, FUNDO]];
  function rota(x, z) {
    let s = Math.sign(x), r = [[s * MEIO, z]];
    const n = (noite >= 7 ? 2 : 1) + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) {
      if (i > 0 && Math.random() < 0.5) { s = -s; r.push([s * MEIO, FUNDO]); }
      r.push(...volta(s));
    }
    r.push([0.4, -1.62]);   // encostado na frente da mesa de som
    return r;
  }
  function vem() {
    if (k || estourado || estado !== 'jogando' || modoTutorial || window.modoCoop || pausaOracaoAtiva || modoAta) return false;
    const g = modeloPessoa(PESSOAS.crianca);
    g.scale.setScalar(0.72);
    const x = [-1.45, -2.15, 1.45, 2.15][Math.floor(Math.random() * 4)], z = -4.75 - Math.floor(Math.random() * 4);
    g.position.set(x, ALT_SENTADO, z); g.rotation.y = Math.PI;
    scene.add(g);
    const bracos = g.children.filter(c => Math.abs(Math.abs(c.position.x) - 0.27) < 0.01);
    const fuca = montaFuca(); g.add(fuca);
    k = { g, bracos, fuca, fase: 'levanta', t: 0, rota: rota(x, z), i: 0, volta: [[Math.sign(x) * MEIO, FUNDO], [Math.sign(x) * MEIO, z], [x, z]], fala: null };
    clicavel(g, 'crianca', k);
    try { bip(880, 0.06, 0.08, 'square'); setTimeout(() => bip(1175, 0.08, 0.08, 'square'), 90); } catch (e) {}
    aviso('😜 O Anthony saiu correndo pela igreja! Fica de olho na mesa de som!', true);
    atualizaSetas();
    return true;
  }
  // as mãos em cima da mesa mexendo rápido, tudo embolado numa nuvem de briga de desenho animado
  const BRANCO = new THREE.MeshBasicMaterial({ color: 0xffffff }), CINZA = new THREE.MeshBasicMaterial({ color: 0xe5e7eb });
  const CONTORNO = new THREE.MeshBasicMaterial({ color: 0x1f2937, side: THREE.BackSide });
  const ESTRELA = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  function montaFuca() {
    const f = new THREE.Group(); f.visible = false;
    const pele = mat(PESSOAS.crianca.pele), camisa = mat(PESSOAS.crianca.camisa);
    f.userData.maos = [-1, 1].map(l => {
      const b = new THREE.Group(); b.position.set(l * 0.24, 1.36, 0.05); f.add(b);
      const braco = box(0.1, 0.1, 0.5, camisa, 0, 0, 0.25, b); braco.rotation.x = 0.1;
      box(0.11, 0.08, 0.12, pele, 0, -0.06, 0.52, b);
      b.rotation.x = 0.28;
      return b;
    });
    const bolas = [];
    for (let i = 0; i < 11; i++) {
      const r = 0.1 + Math.random() * 0.09;
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), i % 3 ? BRANCO : CINZA);
      const borda = new THREE.Mesh(m.geometry, CONTORNO); borda.scale.setScalar(1.12); m.add(borda);
      const a = i / 11 * Math.PI * 2;
      m.userData.base = [Math.cos(a) * 0.3, 1.2 + Math.sin(a) * 0.14 + (Math.random() - 0.5) * 0.08, 0.5 + (Math.random() - 0.5) * 0.2];
      m.userData.fase = Math.random() * 6;
      f.add(m); bolas.push(m);
    }
    const estrelas = [];
    for (let i = 0; i < 3; i++) {
      const e = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), ESTRELA); f.add(e); estrelas.push(e);
    }
    f.userData.bolas = bolas; f.userData.estrelas = estrelas;
    return f;
  }
  function animaFuca(f, t) {
    f.userData.maos.forEach((b, i) => {
      b.position.x = (i ? 1 : -1) * 0.24 + Math.sin(t * 38 + i * 2) * 0.07;
      b.position.z = 0.05 + Math.sin(t * 31 + i) * 0.06;
      b.rotation.y = Math.sin(t * 27 + i * 3) * 0.35;
    });
    f.userData.bolas.forEach(m => {
      const [x, y, z] = m.userData.base, ph = m.userData.fase;
      m.position.set(x + Math.sin(t * 9 + ph) * 0.05, y + Math.sin(t * 13 + ph) * 0.04, z + Math.cos(t * 11 + ph) * 0.04);
      m.scale.setScalar(0.8 + Math.abs(Math.sin(t * 12 + ph)) * 0.45);
    });
    f.userData.estrelas.forEach((e, i) => {
      const a = t * 7 + i * 2.1;
      e.position.set(Math.cos(a) * 0.42, 1.42 + Math.sin(t * 15 + i) * 0.06, 0.5 + Math.sin(a) * 0.15);
      e.rotation.set(t * 6, t * 8 + i, 0);
    });
  }
  function mostraFuca(sim) {
    if (!k) return;
    k.fuca.visible = sim;
    k.bracos.forEach(b => { b.visible = !sim; });
  }
  function tira() {
    if (!k) return;
    scene.remove(k.g);
    const i = clicaveis.indexOf(k.g); if (i >= 0) clicaveis.splice(i, 1);
    k = null; atualizaSetas();
  }
  // volta pro banco sem atravessar os bancos: pelos corredores
  function caminhoDeVolta() {
    const p = k.g.position, [sx, sz] = k.volta[2], s0 = Math.sign(sx), s = Math.sign(p.x) || s0;
    const a = Math.abs(p.x) > 2.75 ? s * LADO : s * MEIO, r = [[a, p.z]];
    if (s !== s0) r.push([a, FUNDO], [s0 * MEIO, FUNDO]);
    const a0 = s !== s0 ? s0 * MEIO : a;
    r.push([a0, sz], [sx, sz]);
    return r;
  }
  function foge(espantado) {
    if (!k || k.fase === 'foge') return;
    mostraFuca(false);
    k.fase = 'foge'; k.i = 0; k.rota = caminhoDeVolta();
    if (espantado) {
      combo++; ganha(2); okSom();
      disparaPopup('ESPANTOU O ANTHONY! 😤');
      aviso('Você espantou o Anthony antes dele mexer em tudo!', false, true);
    }
  }
  function sabota() {
    Object.keys(niveis).forEach(c => { niveis[c] = 100; });
    try { atualizaMixerUI(); } catch (e) {}
    estourado = true;
    try { [200, 260, 330].forEach((f, i) => setTimeout(() => bip(f, 0.25, 0.16, 'sawtooth'), i * 70)); } catch (e) {}
    if (typeof shakeCamera === 'function') shakeCamera(0.4);
    disparaPopup('HIHIHI! 😜', true);
    aviso('🔊 O Anthony aumentou TODOS os volumes! Abaixe na mesa de som (até 80).', true);
    atualizaSetas();
  }
  window.clicaCrianca = function () {
    if (!k) return;
    if (k.fase === 'foge') return;
    foge(true);
  };

  atualizacoes.push(dt => {
    // som estourado: vai irritando até baixar todos os volumes ligados
    if (estourado) {
      const altos = Object.keys(niveis).filter(c => niveis[c] > LIMITE && !mutados[c]);
      if (!altos.length) {
        estourado = false; ganha(3); combo++; okSom();
        disparaPopup('VOLUMES NO LUGAR! 👍'); atualizaSetas();
      } else perde(1.6 * dt * (typeof ultimosDez === 'function' && ultimosDez() ? 1.5 : 1));
    }
    if (!k) return;
    const g = k.g; k.t += dt;
    if (k.fase === 'levanta') {
      g.position.y += (0 - g.position.y) * Math.min(1, dt * 10);
      if (k.t > 0.25) { k.fase = 'corre'; g.position.y = 0; }
      return;
    }
    if (k.fase === 'corre' || k.fase === 'foge') {
      const alvo = k.rota[k.i];
      const dx = alvo[0] - g.position.x, dz = alvo[1] - g.position.z, d = Math.hypot(dx, dz), passo = VEL * dt * (k.fase === 'foge' ? 1.1 : 1);
      if (d <= passo) {
        g.position.x = alvo[0]; g.position.z = alvo[1];
        if (++k.i >= k.rota.length) {
          if (k.fase === 'foge') { tira(); return; }
          k.fase = 'fuca'; k.t = 0; g.rotation.y = 0; g.rotation.z = 0; mostraFuca(true);
          aviso('😜 O Anthony tá fuçando na mesa! Toque nele pra espantar!', true);
          atualizaSetas();
        }
      } else {
        g.position.x += dx / d * passo; g.position.z += dz / d * passo;
        g.rotation.y = Math.atan2(dx, dz);
      }
      g.position.y = Math.abs(Math.sin(k.t * 16)) * 0.09;     // correndo pulando
      g.rotation.z = Math.sin(k.t * 16) * 0.08;
      return;
    }
    if (k.fase === 'fuca') {
      // mãos na mesa, mexendo rápido, embolado na fumaça de desenho
      g.rotation.z = Math.sin(k.t * 30) * 0.04;
      g.position.y = Math.abs(Math.sin(k.t * 14)) * 0.03;
      g.rotation.y = 0;
      animaFuca(k.fuca, k.t);
      if (Math.random() < dt * 6) try { bip(600 + Math.random() * 900, 0.03, 0.04, 'square'); } catch (e) {}
      if (k.t >= T_FUCA * (noite >= 7 ? 0.85 : 1)) { sabota(); foge(false); }
    }
  });

  window._crianca = {
    vem, ativo: () => !!k || estourado,
    seta: () => k && k.fase === 'fuca' ? ['pedrinho', '😜'] : k && k.fase === 'corre' ? ['pedrinho', '😜'] : estourado ? ['mixer', '🔊'] : null,
    pos: () => k ? k.g.position : null, estado: () => ({ fase: k && k.fase, estourado }),
  };
  function limpa() { tira(); estourado = false; }
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = function () { const r = zera.apply(this, arguments); limpa(); return r; };
  (window.limpezas = window.limpezas || []).push(limpa);
})();
