// ================= Segredo do 67 =================
// Se todos os volumes da mesa ficarem em 67: o jogo trava, o som fica em loop/eco,
// fecha tudo, você fica olhando pro púlpito e "ele" sobe de trás da mesa.
// 1ª vez: encara, chiado rápido e volta ao normal. 2ª vez: sobe bem perto e dá jumpscare.
(() => {
  let vezes = 0, rodando = false, estava67 = false;

  // ---------- figura 3D (sobe de trás da mesa) ----------
  const tex = new THREE.TextureLoader().load(FOTO_67.sobe);
  const ALT = 2.05, LARG = ALT * FOTO_67.propSobe;
  const figura = new THREE.Mesh(new THREE.PlaneGeometry(LARG, ALT),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4, fog: false }));
  figura.visible = false; scene.add(figura);

  // ---------- overlays ----------
  const chiado = document.createElement('canvas'); chiado.id = 'chiado67'; chiado.width = 160; chiado.height = 90;
  document.body.appendChild(chiado);
  const cx = chiado.getContext('2d');
  const susto = document.createElement('div'); susto.id = 'jumpscare67'; susto.innerHTML = '<img alt="">';
  document.body.appendChild(susto);
  susto.querySelector('img').src = FOTO_67.zumbi;

  const espera = ms => new Promise(r => setTimeout(r, ms));
  const anima = (dur, f) => new Promise(r => {
    const t0 = performance.now();
    const passo = () => { const k = Math.min(1, (performance.now() - t0) / dur); f(k); k < 1 ? requestAnimationFrame(passo) : r(); };
    passo();
  });

  // ---------- áudio: trava / loop / eco ----------
  let rota = null;
  function travaAudio() {
    if (!ctxAudio || !master) return;
    const t = ctxAudio.currentTime;
    const corte = ctxAudio.createGain(), entrada = ctxAudio.createGain(), atraso = ctxAudio.createDelay(1), volta = ctxAudio.createGain(), saida = ctxAudio.createGain();
    try { master.disconnect(); } catch (e) {}
    master.connect(corte); master.connect(entrada);
    corte.connect(ctxAudio.destination);
    entrada.connect(atraso); atraso.connect(volta); volta.connect(atraso); atraso.connect(saida); saida.connect(ctxAudio.destination);
    atraso.delayTime.value = 0.13;
    volta.gain.setValueAtTime(0.55, t); volta.gain.linearRampToValueAtTime(0.97, t + 0.9);   // eco vai virando loop
    saida.gain.value = 1.1;
    // "trrr": picota o som seco e depois corta, sobrando só o loop
    for (let i = 0, x = t; x < t + 2.6; i++, x += 0.055) {
      corte.gain.setValueAtTime(i % 2 ? 0 : 1, x);
      entrada.gain.setValueAtTime(x < t + 0.9 ? (i % 2 ? 0 : 1) : 0, x);
    }
    corte.gain.setValueAtTime(0, t + 0.9);
    // engasgo digital por cima pra garantir que se ouve algo mesmo com o jogo quieto
    for (let x = t; x < t + 0.9; x += 0.11) {
      const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
      o.type = 'square'; o.frequency.value = 90 + Math.random() * 500;
      g.gain.setValueAtTime(0.12, x); g.gain.setValueAtTime(0, x + 0.04);
      o.connect(g); g.connect(entrada); o.start(x); o.stop(x + 0.05);
    }
    rota = { corte, entrada, atraso, volta, saida };
  }
  function soltaAudio() {
    if (!rota) return;
    Object.values(rota).forEach(n => { try { n.disconnect(); } catch (e) {} });
    try { master.disconnect(); } catch (e) {}
    master.connect(ctxAudio.destination);
    rota = null;
  }
  function ruidoBranco(dur, vol) {
    if (!ctxAudio) return;
    const buf = ctxAudio.createBuffer(1, Math.ceil(ctxAudio.sampleRate * dur), ctxAudio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctxAudio.createBufferSource(), g = ctxAudio.createGain();
    s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(ctxAudio.destination); s.start();
  }
  function gritoZumbi() {
    if (!ctxAudio) return;
    const t = ctxAudio.currentTime, dur = 2.6;
    const saida = ctxAudio.createGain();
    saida.gain.setValueAtTime(3, t); saida.gain.setValueAtTime(3, t + dur - 0.3); saida.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const dist = ctxAudio.createWaveShaper(), c = new Float32Array(256);
    for (let i = 0; i < 256; i++) c[i] = Math.tanh((i / 128 - 1) * 5);
    dist.curve = c; dist.connect(saida); saida.connect(ctxAudio.destination);
    [[180, 'sawtooth'], [267, 'square'], [410, 'sawtooth']].forEach(([f, tipo], i) => {
      const o = ctxAudio.createOscillator(), l = ctxAudio.createOscillator(), lg = ctxAudio.createGain(), g = ctxAudio.createGain();
      o.type = tipo; o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.3);
      l.frequency.value = 9 + i * 5; lg.gain.value = f * 0.2; l.connect(lg); lg.connect(o.frequency);
      g.gain.value = 0.35; o.connect(g); g.connect(dist); o.start(t); l.start(t); o.stop(t + dur); l.stop(t + dur);
    });
    const buf = ctxAudio.createBuffer(1, ctxAudio.sampleRate * dur, ctxAudio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = ctxAudio.createBufferSource(), ng = ctxAudio.createGain(); n.buffer = buf; ng.gain.value = 0.45;
    n.connect(ng); ng.connect(dist); n.start(t);
    const b = ctxAudio.createOscillator(), bg = ctxAudio.createGain();
    b.frequency.setValueAtTime(110, t); b.frequency.exponentialRampToValueAtTime(30, t + 0.7);
    bg.gain.setValueAtTime(1.6, t); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
    b.connect(bg); bg.connect(ctxAudio.destination); b.start(t); b.stop(t + 0.95);
  }

  // ---------- chiado na tela ----------
  async function chiar(ms) {
    chiado.classList.add('ativo'); ruidoBranco(ms / 1000, 0.55);
    const img = cx.createImageData(160, 90), d = img.data;
    const t0 = performance.now();
    while (performance.now() - t0 < ms) {
      for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
      cx.putImageData(img, 0, 0);
      await new Promise(r => requestAnimationFrame(r));
    }
    chiado.classList.remove('ativo');
  }

  // ---------- sequência ----------
  async function dispara() {
    rodando = true; vezes++;
    window.conquista && window.conquista('seisSete');
    const segunda = vezes >= 2;
    estado = 'segredo';                                  // congela o culto (o loop só desenha)
    try { atualizaSetas(); } catch (e) {}
    const tela = renderer.domElement;
    // 1) trava: imagem engasgando + som em loop
    travaAudio();
    tela.classList.add('trava67');
    if (navigator.vibrate) navigator.vibrate([60, 40, 60, 40, 60, 40, 120]);
    await espera(2300);
    // 2) fecha tudo
    try { fechaTelas(); } catch (e) {}
    try { paraPlayback(); microfoniaSom(false); interferenciaSom(false); } catch (e) {}
    if (typeof fechaTodosAnuncios === 'function') fechaTodosAnuncios();
    soltaAudio();
    tela.classList.remove('trava67');
    const volGuardado = master ? master.gain.value : 0;
    if (master) master.gain.value = 0;                  // silêncio total
    passos = 0; alvo = 0;                                // olha pro púlpito e não vira mais
    try { atualizaSetas(); } catch (e) {}
    document.body.classList.add('modo67');
    await espera(1100);
    // 3) ele sobe de trás da mesa
    const z = segunda ? -0.78 : -1.8, topoFim = segunda ? 1.62 : 1.72;
    const yIni = (segunda ? -0.3 : 0.55) - ALT / 2, yFim = topoFim - ALT / 2;
    figura.position.set(0.05, yIni, z); figura.rotation.set(0, 0, 0); figura.visible = true;
    await anima(segunda ? 700 : 1700, k => {
      const e = k < 1 ? 1 - Math.pow(1 - k, 2) : 1;
      figura.position.y = yIni + (yFim - yIni) * e;
      figura.position.x = 0.05 + Math.sin(k * 9) * 0.006;
    });
    // encara um pouquinho
    await anima(segunda ? 380 : 700, k => { figura.rotation.z = Math.sin(k * 40) * (segunda ? 0.02 : 0.006); });
    if (segunda) {
      // 4b) jumpscare: perde na hora
      figura.visible = false;
      susto.classList.remove('ativo'); void susto.offsetWidth; susto.classList.add('ativo');
      if (master) master.gain.value = volGuardado;
      gritoZumbi();
      if (navigator.vibrate) navigator.vibrate([400, 80, 600, 80, 900]);
      await espera(2700);
      susto.classList.remove('ativo');
      document.body.classList.remove('modo67');
      vezes = 0; rodando = false;
      estado = 'jogando';
      fim(false);
      const t = document.getElementById('fimTitulo');
      if (t) t.textContent = 'Você não devia ter sincronizado de novo...';
      return;
    }
    // 4a) chiado rapidinho e volta ao normal
    await chiar(450);
    figura.visible = false;
    document.body.classList.remove('modo67');
    if (master) master.gain.value = volGuardado;
    rodando = false;
    estado = 'jogando';
    try { atualizaSetas(); } catch (e) {}
  }

  elMixer.addEventListener('input', () => {
    const todos67 = CANAIS.every(([id]) => Math.round(niveis[id]) === 67);
    if (todos67 && !estava67 && !rodando && estado === 'jogando' && !modoTutorial && !window.modoCoop) dispara();
    estava67 = todos67;
  });
  window._segredo67 = { dispara, info: () => ({ vezes, rodando, figura: figura.visible, y: figura.position.y }) };
})();
