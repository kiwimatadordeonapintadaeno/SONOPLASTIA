// ================= Maurício, o "técnico" que veio ajudar =================
// Quando aparece algum problema (microfonia, interferência...), o Maurício acha que entende de som:
// entra na cabine e mexe em TUDO. Em 1 segundo cada, bagunça 3 coisas sorteadas: deixa um microfone
// no máximo (microfonia), chiado, desliga o HDMI do projetor, trava o computador, solta um cabo,
// desregula a frequência... Toque nele enquanto ele vem pra mandar ele embora antes.
(function () {
  const VEL = 3.4, T_MEXE = 1;
  let m = null;                      // o Maurício em cena
  let proxMau = 40 + Math.random() * 40, forcado = false;
  (window._agenda = window._agenda || {}).mauricio = t => { proxMau = t; forcado = true; };
  registraImprevisto('mauricio', () => !!m);

  // ---------- as bagunças possíveis ----------
  const BAGUNCAS = [
    { id: 'microfonia', ic: '🎚️', onde: 'mesa', pode: () => liberado('microfonia') && !microfonia,
      faz: () => {
        const c = sorteia(['pulpito', 'mic1', 'mic2']);
        niveis[c] = 100; mutados[c] = false;
        microfonia = { canal: c, tempo: 0, provocada: false }; microfoniaSom(true);
        return `deixou o ${c === 'pulpito' ? 'PÚLPITO' : c.toUpperCase()} no máximo (microfonia)`;
      } },
    { id: 'interferencia', ic: '⚡', onde: 'mesa', pode: () => liberado('interferencia') && !interferencia,
      faz: () => {
        const c = sorteia(['mic1', 'mic2']);
        mutados[c] = false; if (niveis[c] < 45) niveis[c] = 60;
        interferencia = { canal: c, tempo: 0 }; interferenciaSom(true);
        return `encostou no fio do ${c.toUpperCase()} (interferência)`;
      } },
    { id: 'frequencia', ic: '📶', onde: 'mesa', pode: () => liberado('frequencia') && window._freq && !_freq.ativo(),
      faz: () => { _freq.dispara(); return 'mexeu na frequência dos receptores'; } },
    { id: 'projetor', ic: '📺', onde: 'pc', pode: () => liberado('projetor') && !projetorFalhando,
      faz: () => { setFalhaProjetor(true); return 'desligou o cabo HDMI do projetor'; } },
    { id: 'telaAzul', ic: '💻', onde: 'pc', pode: () => liberado('telaAzul') && !window.telaAzulAtiva && !modoAta && typeof forcaTelaAzul === 'function',
      faz: () => { forcaTelaAzul(); return 'apertou tudo no computador (tela azul)'; } },
    { id: 'cabo', ic: '🔌', onde: 'cabo', pode: () => liberado('cabo') && window._cabos && !_cabos.estado().caboProblema,
      faz: () => { _cabos.quebra(); return 'puxou um cabo debaixo da mesa'; } },
  ];
  // onde ele fica pra mexer em cada coisa (do outro lado da mesa, esticando o braço)
  const LUGAR = { mesa: [0.45, -2.0], cabo: [-0.2, -2.0], pc: [-1.0, -1.95] };
  const ENTRADA = [2.6, -2.25];

  // ---------- o boneco ----------
  function monta() {
    const g = modeloPessoa({ camisa: 0x0f766e, pele: 0xc68a5e, cabelo: 0x9ca3af });
    // óculos e bigode de quem "entende de tudo"
    box(0.27, 0.05, 0.02, mat(0x111827), 0, 1.6, 0.155, g);
    box(0.13, 0.03, 0.02, mat(0x6b7280), 0, 1.52, 0.15, g);
    // braços que mexem (pivô no ombro)
    g.children.filter(c => Math.abs(Math.abs(c.position.x) - 0.27) < 0.01).forEach(c => { c.visible = false; });
    const bracos = [-1, 1].map(l => {
      const b = new THREE.Group(); b.position.set(l * 0.27, 1.37, 0); g.add(b);
      box(0.1, 0.55, 0.12, mat(0x0f766e), 0, -0.27, 0, b);
      box(0.08, 0.1, 0.1, mat(0xc68a5e), 0, -0.6, 0, b);
      return b;
    });
    g.userData.bracos = bracos;
    // balãozinho com o que ele está aprontando
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const tx = new THREE.CanvasTexture(cv);
    const bal = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false }));
    bal.scale.set(0.5, 0.5, 1); bal.position.y = 2.15; bal.visible = false; bal.renderOrder = 5; g.add(bal);
    g.userData.balao = ic => {
      const c = cv.getContext('2d'); c.clearRect(0, 0, 128, 128);
      if (!ic) { bal.visible = false; return; }
      c.fillStyle = '#fff'; c.strokeStyle = '#111827'; c.lineWidth = 6;
      c.beginPath(); c.arc(64, 58, 48, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(52, 100); c.lineTo(64, 124); c.lineTo(76, 100); c.fill();
      c.font = '56px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ic, 64, 62);
      tx.needsUpdate = true; bal.visible = true;
    };
    return g;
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
    m = { g, fase: 'vem', t: 0, lista: tres, i: 0, feitos: [] };
    clicavel(g, 'mauricio', m);
    apresenta('mauricio', 'O MAURÍCIO acha que entende de som: se ele chegar na cabine, bagunça 3 coisas! Toque nele antes pra mandar ele embora.');
    aviso('🔧 O Maurício veio "ajudar" com o som! Toque nele antes que ele mexa em tudo!', true);
    try { bip(330, 0.08, 0.08, 'square'); setTimeout(() => bip(250, 0.1, 0.08, 'square'), 100); } catch (e) {}
    atualizaSetas();
    return true;
  }
  function tira() {
    if (!m) return;
    scene.remove(m.g);
    const i = clicaveis.indexOf(m.g); if (i >= 0) clicaveis.splice(i, 1);
    m = null; atualizaSetas();
  }
  function vaiEmbora() { if (!m || m.fase === 'sai') return; m.fase = 'sai'; m.t = 0; m.g.userData.balao(null); m.g.position.y = 0; atualizaSetas(); }
  window.clicaMauricio = function () {
    if (!m || m.fase === 'sai') return;
    const falta = m.lista.length - m.i;
    if (m.fase === 'vem') { combo++; ganha(2); okSom(); disparaPopup('MAURÍCIO, DEIXA QUE EU MEXO! 🙅'); aviso('Você mandou o Maurício embora antes dele mexer na cabine!', false, true); }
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
    const andando = (x, z, vel) => {
      const dx = x - g.position.x, dz = z - g.position.z, d = Math.hypot(dx, dz), p = vel * dt;
      g.position.y = Math.abs(Math.sin(m.t * 11)) * 0.05;
      ud.bracos.forEach((b, i) => { b.rotation.x = Math.sin(m.t * 11 + i * Math.PI) * 0.5; });
      if (d <= p) { g.position.x = x; g.position.z = z; return true; }
      g.position.x += dx / d * p; g.position.z += dz / d * p; g.rotation.y = Math.atan2(dx, dz);
      return false;
    };
    if (m.fase === 'vem' || m.fase === 'anda') {
      const b = m.lista[m.i], [x, z] = LUGAR[b.onde];
      if (andando(x, z, m.fase === 'vem' ? VEL : VEL * 1.6)) {
        m.fase = 'mexe'; m.t = 0; g.rotation.y = 0; g.position.y = 0;   // de frente pra cabine
        ud.balao(b.ic);
        if (m.i === 0) aviso('😬 O Maurício entrou na cabine e tá mexendo em tudo!', true);
        atualizaSetas();
      }
      return;
    }
    if (m.fase === 'mexe') {
      const b = m.lista[m.i];
      // braços pra frente, mexendo rápido (agachado se for o cabo)
      ud.bracos.forEach((br, i) => { br.rotation.x = -1.25 + Math.sin(m.t * 34 + i * 2) * 0.35; br.rotation.z = Math.sin(m.t * 27 + i) * 0.2; });
      g.position.y = b.onde === 'cabo' ? -0.35 + Math.abs(Math.sin(m.t * 20)) * 0.03 : Math.abs(Math.sin(m.t * 18)) * 0.03;
      g.rotation.z = Math.sin(m.t * 25) * 0.04;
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
        g.rotation.z = 0; ud.bracos.forEach(br => { br.rotation.set(0, 0, 0); });
        m.i++;
        if (m.i >= m.lista.length) { ud.balao(null); aviso('🔧 Maurício: "Pronto, arrumei!" 👍 ...arrumou nada!', true); vaiEmbora(); }
        else { m.fase = 'anda'; m.t = 0; ud.balao(null); }
        atualizaSetas();
      }
      return;
    }
    if (m.fase === 'sai') {
      if (andando(ENTRADA[0], ENTRADA[1], VEL * 1.2)) tira();
    }
  });

  window._mauricio = {
    vem, ativo: () => !!m, estado: () => m && { fase: m.fase, i: m.i, lista: m.lista.map(b => b.id), feitos: m.feitos.slice() },
    pos: () => m ? m.g.position : null, seta: () => m && (m.fase === 'vem' || m.fase === 'mexe' || m.fase === 'anda') ? ['mauricio', '🔧'] : null,
  };
  function limpa() { tira(); }
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = function () { const r = zera.apply(this, arguments); limpa(); proxMau = 40 + Math.random() * 40; forcado = false; return r; };
  (window.limpezas = window.limpezas || []).push(() => { limpa(); proxMau = DURACAO + 99; });
})();
