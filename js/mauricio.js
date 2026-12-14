// ================= Maurício, o "técnico" que veio ajudar =================
// Quando aparece algum problema (microfonia, interferência...), o Maurício acha que entende de som:
// entra na cabine e mexe em TUDO. Em 1 segundo cada, bagunça 3 coisas sorteadas: deixa um microfone
// no máximo (microfonia), chiado, desliga o HDMI do projetor, trava o computador, solta um cabo,
// desregula a frequência... Toque nele enquanto ele vem pra mandar ele embora antes.
(function () {
  const VEL = 3.4, VEL_ENTRA = 7.5, T_MEXE = 1;
  let m = null;                      // o Maurício em cena
  let proxMau = 40 + Math.random() * 40, forcado = false;
  (window._agenda = window._agenda || {}).mauricio = t => { proxMau = t; forcado = true; };
  registraImprevisto('mauricio', () => !!m);

  // ---------- as bagunças possíveis ----------
  const BAGUNCAS = [
    { id: 'microfonia', fala: 'Tá baixo isso aí, deixa que eu aumento!', ic: '🎚️', onde: 'mesa', pode: () => liberado('microfonia') && !microfonia,
      faz: () => {
        const c = sorteia(['pulpito', 'mic1', 'mic2']);
        niveis[c] = 100; mutados[c] = false;
        microfonia = { canal: c, tempo: 0, provocada: false }; microfoniaSom(true);
        return `deixou o ${c === 'pulpito' ? 'PÚLPITO' : c.toUpperCase()} no máximo (microfonia)`;
      } },
    { id: 'interferencia', fala: 'Esse fio tá frouxo, deixa comigo!', ic: '⚡', onde: 'mesa', pode: () => liberado('interferencia') && !interferencia,
      faz: () => {
        const c = sorteia(['mic1', 'mic2']);
        mutados[c] = false; if (niveis[c] < 45) niveis[c] = 60;
        interferencia = { canal: c, tempo: 0 }; interferenciaSom(true);
        return `encostou no fio do ${c.toUpperCase()} (interferência)`;
      } },
    { id: 'frequencia', fala: 'Vou achar uma frequência melhor!', ic: '📶', onde: 'mesa', pode: () => liberado('frequencia') && window._freq && !_freq.ativo(),
      faz: () => { _freq.dispara(); return 'mexeu na frequência dos receptores'; } },
    { id: 'projetor', fala: 'Isso aí é o HDMI, deixa que eu resolvo!', ic: '📺', onde: 'pc', pode: () => liberado('projetor') && !projetorFalhando,
      faz: () => { setFalhaProjetor(true); return 'desligou o cabo HDMI do projetor'; } },
    { id: 'telaAzul', fala: 'Esse computador tá lento, deixa que eu arrumo!', ic: '💻', onde: 'pc', pode: () => liberado('telaAzul') && !window.telaAzulAtiva && !modoAta && typeof forcaTelaAzul === 'function',
      faz: () => { forcaTelaAzul(); return 'apertou tudo no computador (tela azul)'; } },
    { id: 'cabo', fala: 'Isso aí é cabo, deixa que eu resolvo!', ic: '🔌', onde: 'cabo', pode: () => liberado('cabo') && window._cabos && !_cabos.estado().caboProblema,
      faz: () => { _cabos.quebra(); return 'puxou um cabo debaixo da mesa'; } },
  ];
  // onde ele fica pra mexer em cada coisa (do outro lado da mesa, esticando o braço)
  const LUGAR = { mesa: [0.45, -2.0], cabo: [-0.2, -2.0], pc: [-1.0, -1.95] };
  const ENTRADA = [2.6, -2.25];

  // ---------- o boneco (foto) com balão de fala ----------
  const _cam = new THREE.Vector3();
  function monta() {
    const g = modeloPessoa({ foto: 'mau', altFoto: 1.82 });
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 200;
    const tx = new THREE.CanvasTexture(cv);
    const bal = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false }));
    bal.scale.set(1.15, 0.45, 1); bal.position.y = 2.04; bal.visible = false; bal.renderOrder = 6; g.add(bal);
    g.userData.balao = txt => {
      const c = cv.getContext('2d'); c.clearRect(0, 0, 512, 200);
      if (!txt) { bal.visible = false; return; }
      c.font = 'bold 40px system-ui,sans-serif';
      // quebra em até 2 linhas
      const pal = txt.split(' '), lin = ['']; pal.forEach(w => { const t = (lin[lin.length - 1] + ' ' + w).trim(); if (c.measureText(t).width > 450 && lin[lin.length - 1]) lin.push(w); else lin[lin.length - 1] = t; });
      const h = 30 + lin.length * 48;
      c.fillStyle = '#fff'; c.strokeStyle = '#0f172a'; c.lineWidth = 7;
      c.beginPath(); c.roundRect ? c.roundRect(6, 6, 500, h, 30) : c.rect(6, 6, 500, h); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(230, h + 2); c.lineTo(256, h + 40); c.lineTo(282, h + 2); c.fill(); c.stroke();
      c.fillRect(226, h - 4, 60, 9);
      c.fillStyle = '#0f172a'; c.textAlign = 'center'; c.textBaseline = 'middle';
      lin.forEach((l, k) => c.fillText(l, 256, 6 + 18 + 24 + k * 48));
      tx.needsUpdate = true; bal.visible = true;
    };
    return g;
  }
  function olhaCamera(g) {
    const mola = g.userData.mola; g.rotation.y = 0;
    g.updateMatrixWorld(true); camera.getWorldPosition(_cam); g.worldToLocal(_cam);
    mola.rotation.y = Math.atan2(_cam.x, _cam.z);
  }
  // quem está sendo atendido agora (na frente da fila)
  function daFrente() {
    const n = vagas[0] && vagas[0].npc;
    return n && n.chegou && !n.saindo && !(n.tSair > 0) && n.grupo && n.grupo.parent ? n : null;
  }

  function vem() {
    if (m || estado !== 'jogando' || modoTutorial || window.modoCoop || pausaOracaoAtiva || modoAta) return false;
    const lista = BAGUNCAS.filter(b => { try { return b.pode(); } catch (e) { return false; } });
    if (!lista.length) return false;
    // sorteia 3 e agrupa por lugar (pra ele não ficar indo e voltando)
    const tres = lista.sort(() => Math.random() - 0.5).slice(0, 3);
    const ordem = ['mesa', 'cabo', 'pc'];
    tres.sort((a, b) => ordem.indexOf(a.onde) - ordem.indexOf(b.onde));
    const g = monta();
    g.position.set(ENTRADA[0], 0, ENTRADA[1]); scene.add(g);
    // manda embora todo mundo que estava interagindo com você: fica só ele
    let mandou = [];
    try { if (window.mandaHalterEmbora && mandaHalterEmbora()) mandou.push('o Alessandro'); } catch (e) {}
    try { if (window._crianca && _crianca.foge && _crianca.foge()) mandou.push('o Anthony'); } catch (e) {}
    try { if (window.mandaManoelEmbora && mandaManoelEmbora()) mandou.push('o Seu Manoel'); } catch (e) {}
    const alvo = daFrente();
    m = { g, fase: alvo ? 'esbarra' : 'vem', t: 0, lista: tres, i: 0, feitos: [], alvo, caido: null };
    g.userData.balao('Opa! Dá licença, deixa que eu resolvo!');
    clicavel(g, 'mauricio', m);
    apresenta('mauricio', 'O MAURÍCIO acha que entende de som: se ele chegar na cabine, bagunça 3 coisas! Toque nele antes pra mandar ele embora.');
    aviso(mandou.length ? `🔧 O Maurício chegou e mandou ${mandou.join(', ')} embora! Agora é só ele...` : '🔧 O Maurício veio "ajudar" com o som! Toque nele antes que ele mexa em tudo!', true);
    try { bip(330, 0.08, 0.08, 'square'); setTimeout(() => bip(250, 0.1, 0.08, 'square'), 100); } catch (e) {}
    atualizaSetas();
    return true;
  }
  // quem estava sendo atendido vai embora (o pedido some sem perder paciência)
  function mandaEmbora(n) {
    if (!n || n.saindo || !n.tarefa) return;
    if (!n.tarefa.feita) { n.tarefa.feita = true; if (n.tarefa.tipo === 'pilha' && mics[n.tarefa.mic]) mics[n.tarefa.mic].pedido = false; }
    if (typeof pedidoCanetaNPC !== 'undefined' && n === pedidoCanetaNPC) pedidoCanetaNPC = null;
    try { dispensaNPC(n, 'Tá bom, Maurício... 😒'); } catch (e) {}
    atualizaSetas();
  }
  function tira() {
    if (!m) return;
    if (m.caido && m.caido.npc.grupo) { m.caido.npc.grupo.rotation.z = 0; mandaEmbora(m.caido.npc); }
    scene.remove(m.g);
    const i = clicaveis.indexOf(m.g); if (i >= 0) clicaveis.splice(i, 1);
    m = null; atualizaSetas();
  }
  function vaiEmbora() { if (!m || m.fase === 'sai') return; m.fase = 'sai'; m.t = 0; m.g.userData.balao(null); m.g.userData.mola.position.y = 0; m.g.userData.mola.rotation.z = 0; if (m.caido) m.caido.levanta = 0; atualizaSetas(); }
  window.clicaMauricio = function () {
    if (!m || m.fase === 'sai') return;
    const falta = m.lista.length - m.i;
    if (m.fase === 'vem' || m.fase === 'esbarra') { combo++; ganha(2); okSom(); disparaPopup('MAURÍCIO, DEIXA QUE EU MEXO! 🙅'); aviso('Você mandou o Maurício embora antes dele mexer na cabine!', false, true); }
    else { okSom(); aviso(falta > 0 ? `Você tirou o Maurício da cabine! (${falta} bagunça${falta > 1 ? 's' : ''} a menos)` : 'O Maurício já foi... olha a bagunça que ele deixou!', false, true); }
    vaiEmbora();
  };

  atualizacoes.push(dt => {
    // quando aparece algum problema, ele vem "ajudar" (ou vem de qualquer jeito, se demorar demais)
    if (!m) {
      if (modoTutorial || window.modoCoop || !liberado('mauricio') || minuto < proxMau || minuto > DURACAO - 8) return;
      const temProblema = imprevistosAtivos().some(k => k !== 'mauricio');
      if (!forcado && !temProblema && minuto < proxMau + 25) return;
      if (vem()) { forcado = false; proxMau = minuto + 55 + Math.random() * 35; } else proxMau = minuto + 4;
      return;
    }
    const g = m.g, ud = g.userData; m.t += dt;
    olhaCamera(g);
    // quem levou o esbarrão fica caído de lado até ele terminar a bagunça
    if (m.caido) {
      const c = m.caido, gr = c.npc.grupo;
      if (c.levanta == null) { c.k = Math.min(1, c.k + dt / 0.22); gr.rotation.z = c.lado * 1.45 * (c.k * c.k); }
      else { c.levanta += dt; gr.rotation.z = c.lado * 1.45 * Math.max(0, 1 - c.levanta / 0.4); if (c.levanta >= 0.4) { gr.rotation.z = 0; m.caido = null; mandaEmbora(c.npc); } }
      if (c.levanta == null && c.k >= 1) { c.chao = (c.chao || 0) + dt; if (c.chao > 0.9) c.levanta = 0; }   // fica um tiquinho no chão, levanta e vai embora
    }
    const andando = (x, z, vel) => {
      const dx = x - g.position.x, dz = z - g.position.z, d = Math.hypot(dx, dz), p = vel * dt;
      ud.mola.position.y = Math.abs(Math.sin(m.t * 14)) * 0.07;
      ud.mola.rotation.z = Math.sin(m.t * 14) * 0.05;
      if (d <= p) { g.position.x = x; g.position.z = z; return true; }
      g.position.x += dx / d * p; g.position.z += dz / d * p;
      return false;
    };
    if (m.fase === 'esbarra') {     // vem correndo e dá um encontrão em quem está sendo atendido
      const n = m.alvo, p = n && n.grupo && n.grupo.parent ? n.grupo.position : null;
      if (!p) { m.fase = 'vem'; return; }
      if (andando(p.x + 0.35, p.z + 0.05, VEL_ENTRA)) {
        m.caido = { npc: n, lado: 1, k: 0, levanta: null };
        try { bip(110, 0.18, 0.25, 'square'); shakeCamera && shakeCamera(0.2); } catch (e) {}
        disparaPopup('ESBARROU! 💥', true);
        aviso(`💥 O Maurício derrubou ${(n.pessoa && n.pessoa.nome) || 'quem estava pedindo'} e mandou embora! Agora é só ele...`, true);
        m.fase = 'vem'; m.t = 0;
      }
      return;
    }
    if (m.fase === 'vem' || m.fase === 'anda') {
      const b = m.lista[m.i], [x, z] = LUGAR[b.onde];
      if (andando(x, z, m.fase === 'vem' ? VEL_ENTRA * 0.7 : VEL * 1.6)) {
        m.fase = 'mexe'; m.t = 0; ud.mola.position.y = 0;   // de frente pra cabine
        ud.balao(b.fala);
        if (m.i === 0) aviso('😬 O Maurício entrou na cabine e tá mexendo em tudo!', true);
        atualizaSetas();
      }
      return;
    }
    if (m.fase === 'mexe') {
      const b = m.lista[m.i];
      // braços pra frente, mexendo rápido (agachado se for o cabo)
      ud.mola.position.y = b.onde === 'cabo' ? -0.45 * Math.min(1, m.t / 0.15) + Math.abs(Math.sin(m.t * 20)) * 0.03 : Math.abs(Math.sin(m.t * 18)) * 0.04;
      ud.mola.rotation.z = Math.sin(m.t * 25) * 0.06;
      if (Math.random() < dt * 8) try { bip(500 + Math.random() * 900, 0.03, 0.04, 'square'); } catch (e) {}
      if (m.t >= T_MEXE) {
        let txt = null;
        try { if (b.pode()) txt = b.faz(); } catch (e) {}
        if (txt) {
          m.feitos.push(b.id);
          try { erroSom(); shakeCamera && shakeCamera(0.12); } catch (e) {}
          disparaPopup(`MAURÍCIO ${b.ic}`, true);
          aviso(`🔧 O Maurício ${txt}!`, true);
          if (telaAberta === 'mixer') try { atualizaMixerUI(); } catch (e) {}
        }
        ud.mola.rotation.z = 0; ud.mola.position.y = 0;
        m.i++;
        if (m.i >= m.lista.length) { aviso('🔧 Maurício: "Pronto, arrumei!" 👍 ...arrumou nada!', true); vaiEmbora(); ud.balao('Pronto, arrumei! 👍'); }
        else { m.fase = 'anda'; m.t = 0; }
        atualizaSetas();
      }
      return;
    }
    if (m.fase === 'sai') {
      if (m.t > 1.2) ud.balao(null);
      if (andando(ENTRADA[0], ENTRADA[1], VEL * 1.2)) tira();
    }
  });

  window._mauricio = {
    vem, grupo: () => m && m.fase !== 'sai' ? m.g : null, some: () => tira(), ativo: () => !!m, estado: () => m && { fase: m.fase, i: m.i, lista: m.lista.map(b => b.id), feitos: m.feitos.slice() },
    pos: () => m ? m.g.position : null, seta: () => m && (m.fase === 'vem' || m.fase === 'esbarra' || m.fase === 'mexe' || m.fase === 'anda') ? ['mauricio', '🔧'] : null,
  };
  function limpa() { tira(); }
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = function () { const r = zera.apply(this, arguments); limpa(); proxMau = 40 + Math.random() * 40; forcado = false; return r; };
  (window.limpezas = window.limpezas || []).push(() => { limpa(); proxMau = DURACAO + 99; });
})();
