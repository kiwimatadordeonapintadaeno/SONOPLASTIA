// ================= Halter: o marombeiro sobe de trás da mesa =================
// Do nada um irmão bombado sobe de trás da mesa de som, aponta pra você e joga um halter.
// Cada repetição é levantar E abaixar o halter; ele vai contando nos balões.
// Completou a série a tempo: ganha pontos. Não deu: perde paciência.
let halterAtivo = false;
(() => {
  // ---------- o marombeiro (modelo 3D) ----------
  const PELE = 0xc98a5a, REGATA = 0xdc2626;
  const marombeiro = new THREE.Group();
  const corpo = new THREE.Group(); marombeiro.add(corpo);
  box(0.34, 0.7, 0.26, 0x1f2937, 0, 0.35, 0, corpo);                      // bermuda / quadril
  box(0.62, 0.62, 0.32, REGATA, 0, 1.0, 0, corpo);                        // tronco largo
  box(0.4, 0.28, 0.06, REGATA, 0, 1.18, 0.15, corpo);                     // peitoral
  box(0.3, 0.12, 0.3, PELE, -0.36, 1.28, 0, corpo);                       // ombros
  box(0.3, 0.12, 0.3, PELE, 0.36, 1.28, 0, corpo);
  box(0.16, 0.14, 0.16, PELE, 0, 1.36, 0, corpo);                         // pescoço grosso
  const cabeca = new THREE.Group(); cabeca.position.y = 1.55; corpo.add(cabeca);
  box(0.27, 0.3, 0.26, PELE, 0, 0, 0, cabeca);                            // cabeça quadrada
  box(0.28, 0.06, 0.27, 0x111111, 0, 0.16, -0.005, cabeca);              // cabelo raspado
  box(0.24, 0.07, 0.02, 0x111111, 0, 0.04, 0.135, cabeca);                // óculos escuros
  box(0.08, 0.016, 0.02, 0x111111, -0.06, 0.1, 0.135, cabeca);            // sobrancelha normal
  const sobr = box(0.08, 0.016, 0.02, 0x111111, 0.06, 0.12, 0.135, cabeca); // sobrancelha erguida
  sobr.rotation.z = 0.35;
  box(0.1, 0.018, 0.02, 0x5a2a1a, 0.025, -0.08, 0.135, cabeca).rotation.z = 0.25; // sorrisinho de lado
  box(0.2, 0.06, 0.04, PELE, 0, -0.14, 0.11, cabeca);                     // queixo
  // braços: um aponta pra você, o outro faz muque
  function braco(lado) {
    const ombro = new THREE.Group(); ombro.position.set(lado * 0.42, 1.24, 0); corpo.add(ombro);
    box(0.2, 0.42, 0.2, PELE, 0, -0.2, 0, ombro);                         // bíceps enorme
    const cot = new THREE.Group(); cot.position.y = -0.4; ombro.add(cot);
    box(0.16, 0.38, 0.16, PELE, 0, -0.18, 0, cot);                        // antebraço
    box(0.14, 0.12, 0.14, PELE, 0, -0.4, 0, cot);                         // mão
    return { ombro, cot };
  }
  const bDir = braco(-1), bEsq = braco(1);
  const dedo = box(0.04, 0.14, 0.04, PELE, 0, -0.5, 0, bDir.cot);          // dedo apontando
  marombeiro.position.set(0.15, -1.6, -2.0);
  marombeiro.scale.setScalar(0.85);
  marombeiro.visible = false;
  scene.add(marombeiro);

  // ---------- HUD: balão de fala e o halter pra arrastar ----------
  const balao = document.createElement('div'); balao.className = 'balao balaoHalter';
  document.getElementById('hud').appendChild(balao);
  const area = document.createElement('div'); area.id = 'halterArea';
  area.innerHTML = `
    <div class="halterTempo"><i></i></div>
    <div class="halterTrilho"><div class="halterPeso"><span></span><b></b><span></span></div></div>
    <div class="halterDica">⬆ levanta · ⬇ abaixa</div>
    <div class="halterConta">0 / 0</div>`;
  document.body.appendChild(area);
  const peso = area.querySelector('.halterPeso'), trilho = area.querySelector('.halterTrilho');
  const barraTempo = area.querySelector('.halterTempo i'), contaEl = area.querySelector('.halterConta');

  // ---------- estado ----------
  let fase = 'fora';            // 'subindo' | 'apontando' | 'serie' | 'descendo' | 'fora'
  let t = 0, sub = 0, reps = 0, meta = 0, tempo = 0, tempoTotal = 0, pos = 0, emCima = false, arrastando = false;
  let fala = '', tFala = 0, pulo = 0;

  function diz(txt, seg = 99) { fala = txt; tFala = seg; }
  function mostraArea(v) { area.classList.toggle('visivel', v); }
  function desenhaPeso() {
    peso.style.bottom = `calc(${pos * 100}% - ${pos * 64}px)`;
    contaEl.textContent = `${reps} / ${meta}`;
  }

  window.iniciaDesafioHalter = () => {
    if (halterAtivo || estado !== 'jogando' || pausaOracaoAtiva || modoAta || modoTutorial) return;
    halterAtivo = true; fase = 'subindo'; t = 0; sub = 0; reps = 0; pos = 0; emCima = false;
    meta = 5 + Math.floor(Math.random() * 3) - (temItem('whey') ? 2 : 0);   // loja: Whey Protein
    tempoTotal = tempo = 8 + meta * 2.1 + (temItem('whey') ? 3 : 0);   // subir é pesado: dá mais tempo
    marombeiro.visible = true;
    diz('E aí, frango! 😏');
    bip(110, 0.18, 0.2, 'sawtooth'); setTimeout(() => bip(165, 0.16, 0.2, 'sawtooth'), 160);
    if (passos !== 0) aviso('💪 Tem um marombeiro atrás da mesa de som! Vire pro meio!', true);
    desenhaPeso();
  };
  function acaba(venceu) {
    fase = 'descendo'; t = 0; arrastando = false; mostraArea(false);
    if (venceu) {
      diz('MONSTRO!! 💪🔥 Tá saindo da jaula!', 2.2);
      combo++; stats.problemasResolvidos++; ganha(4); okSom();
      disparaPopup(combo >= 2 ? `SÉRIE COMPLETA! ×${combo}` : 'SÉRIE COMPLETA! 💪');
    } else {
      diz('Fraco... muito fraco. 😏', 2.2);
      combo = 0; erroSom(); perde(9, 'O marombeiro te humilhou! Faltaram repetições.');
    }
  }
  window._halter = () => ({ fase, pos, reps, meta, emCima });   // pra testes
  window.resetaHalter = () => {
    halterAtivo = false; fase = 'fora'; marombeiro.visible = false; marombeiro.position.y = -1.6;
    balao.style.display = 'none'; mostraArea(false); arrastando = false;
  };

  // ---------- arrastar o halter: cima e baixo = 1 repetição ----------
  function posDoDedo(e) {
    const r = trilho.getBoundingClientRect();
    return THREE.MathUtils.clamp((r.bottom - 32 - e.clientY) / Math.max(1, r.height - 64), 0, 1);
  }
  // subir é PESADO (o halter vai atrás do dedo devagar, tremendo); descer é leve;
  // se soltar, ele cai sozinho
  let alvoDedo = 0, velQueda = 0;
  area.addEventListener('pointerdown', e => {
    if (fase !== 'serie') return;
    arrastando = true; area.setPointerCapture(e.pointerId);
    alvoDedo = posDoDedo(e);
  });
  area.addEventListener('pointermove', e => {
    if (!arrastando || fase !== 'serie') return;
    alvoDedo = posDoDedo(e);
  });
  const solta = () => { arrastando = false; };
  area.addEventListener('pointerup', solta); area.addEventListener('pointercancel', solta);
  function fisicaHalter(dt) {
    let subindo = false;
    if (arrastando) {
      velQueda = 0;
      if (alvoDedo > pos) {                                         // pra cima: devagar, com esforço
        const vel = temItem('whey') ? 1.25 : 0.95;
        pos = Math.min(alvoDedo, pos + dt * vel * (0.55 + 0.45 * Math.min(1, (alvoDedo - pos) * 3)));
        subindo = alvoDedo - pos > 0.01;
      } else pos += (alvoDedo - pos) * (1 - Math.exp(-dt * 22));   // pra baixo: leve
    } else if (pos > 0) {                                       // soltou: cai
      velQueda += dt * 5; pos = Math.max(0, pos - velQueda * dt);
      if (pos === 0) { velQueda = 0; bip(90, 0.06, 0.1, 'square'); }
    }
    area.classList.toggle('pesado', subindo);
    if (!emCima && pos > 0.82) { emCima = true; bip(330, 0.04, 0.06, 'triangle'); }
    if (emCima && pos < 0.18) {                      // desceu de novo: conta uma
      emCima = false; reps++; pulo = 1;
      bip(300 + reps * 45, 0.08, 0.12, 'square');
      diz(reps >= meta ? `${reps}!!! 💪` : `${reps}!`);
      peso.animate([{ transform: 'translateX(-50%) scale(1.18)' }, { transform: 'translateX(-50%) scale(1)' }], 180);
      if (reps >= meta) acaba(true);
    }
    desenhaPeso();
  }

  // ---------- animação e tempo ----------
  const _p = new THREE.Vector3();
  atualizacoes.push(dt => {
    if (fase === 'fora') return;
    t += dt;
    const olhando = passos === 0 && !telaAberta;
    // ele sobe de trás da mesa
    if (fase === 'subindo') {
      sub = Math.min(1, sub + dt / 0.9);
      const e = 1 - Math.pow(1 - sub, 3);
      marombeiro.position.y = -1.6 + e * 1.6 + Math.sin(sub * Math.PI) * 0.12;
      if (sub >= 1 && olhando) { fase = 'apontando'; t = 0; diz('Você aí! Pega esse halter e faz a série! 👉'); }
    } else if (fase === 'apontando') {
      if (t > 1.6) { fase = 'serie'; t = 0; diz(`Bora! ${meta} repetições! Sobe e desce!`); mostraArea(olhando); bip(520, 0.06, 0.1, 'sine'); }
    } else if (fase === 'serie') {
      mostraArea(olhando);
      fisicaHalter(dt);
      if (olhando) tempo -= dt;                        // o tempo só corre enquanto você vê ele
      const f = Math.max(0, tempo / tempoTotal);
      barraTempo.style.width = (f * 100) + '%';
      barraTempo.style.background = f > .5 ? '#22c55e' : f > .25 ? '#f59e0b' : '#ef4444';
      if (tempo <= 0) acaba(false);
    } else if (fase === 'descendo') {
      if (t > 2) marombeiro.position.y -= dt * 2.6;
      if (marombeiro.position.y < -1.6) { resetaHalter(); }
    }
    // poses: apontando pra você, depois fazendo muque no ritmo da série
    const apontar = fase === 'subindo' || fase === 'apontando';
    bDir.ombro.rotation.x = apontar ? -1.45 + Math.sin(t * 6) * 0.05 : -0.2;
    bDir.ombro.rotation.z = apontar ? 0.15 : -1.35;
    bDir.cot.rotation.z = apontar ? 0 : -1.6 - Math.sin(t * 5) * 0.25;
    dedo.visible = apontar;
    bEsq.ombro.rotation.z = 1.35; bEsq.cot.rotation.z = 1.6 + Math.sin(t * 5 + 1) * 0.25;
    pulo = Math.max(0, pulo - dt * 4);
    const respira = 1 + Math.sin(t * 4) * 0.02 + pulo * 0.08;
    corpo.scale.set(1 + pulo * 0.05, respira, 1);
    cabeca.rotation.z = Math.sin(t * 2.2) * 0.08;
    // balão em cima da cabeça
    if (tFala > 0) { tFala -= dt; if (tFala <= 0) fala = ''; }
    const mostra = fala && olhando && marombeiro.position.y > -0.5;
    balao.style.display = mostra ? 'block' : 'none';
    if (mostra) {
      _p.set(marombeiro.position.x, marombeiro.position.y + 1.72, marombeiro.position.z);
      const p = naTela(_p);
      balao.style.left = p.x + 'px'; balao.style.top = p.y + 'px';
      const html = `<b>Irmão Marombeiro</b>${fala}`;
      if (balao.innerHTML !== html) balao.innerHTML = html;
    }
  });

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => { zera(); resetaHalter(); };
})();
