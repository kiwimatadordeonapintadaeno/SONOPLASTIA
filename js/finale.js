// ================= Noites finais: as coisas vão se acumulando até a noite 7 vir com tudo =================
// noite 4+: a fila fica impaciente (em jogo.js) · noite 5+: blecaute e pedido duplo · noite 6+: criança da
// pegadinha e o Ancião de olho · noite 7: Seu Manoel volta, Anti-Manoel só 1 vez, Totem fraco e a RETA FINAL
// (22:15 às 22:30, tudo junto). No modo infinito, cada vitória ainda deixa uma DESVANTAGEM que acumula.
(() => {
  const fora = () => modoTutorial || window.modoCoop || estado !== 'jogando';

  // =================== MALDIÇÕES (só no modo infinito) ===================
  const MALDICOES = [
    { id: 'pilhas', ico: '🔋', nome: 'Pilhas Fracas', desc: 'as pilhas gastam 30% mais rápido' },
    { id: 'pressa', ico: '⏩', nome: 'Culto Corrido', desc: 'vêm mais pedidos' },
    { id: 'prazo', ico: '⏱️', nome: 'Gente Apressada', desc: 'os pedidos têm 20% menos tempo' },
    { id: 'exigente', ico: '💸', nome: 'Igreja Exigente', desc: 'tudo tira 20% mais paciência' },
    { id: 'quebra', ico: '⚠️', nome: 'Tudo Quebra', desc: 'os problemas voltam mais rápido' },
    { id: 'luz', ico: '🌑', nome: 'Luz Fraca', desc: 'blecautes mais vezes (até nas primeiras noites)' },
    { id: 'manoel', ico: '😩', nome: 'Manoel Insistente', desc: 'o Seu Manoel vem mais vezes' },
    { id: 'criancas', ico: '😜', nome: 'Crianças Soltas', desc: 'o Anthony vem mais vezes (até nas primeiras noites)' },
    { id: 'correria', ico: '🏃', nome: 'Irmãos Apressados', desc: 'os irmãos da igreja caminham 30% mais rápido', desde: 2 },
    { id: 'luiz', ico: '👀', nome: 'Luis Augusto Curioso', desc: 'o homem da janela aparece 2x mais', desde: 3 },
    { id: 'cabos2', ico: '🔌', nome: 'Cabos Teimosos', desc: 'os cabos embaralham de novo: tem que arrumar 2 vezes', desde: 5 },
  ];
  const KM = () => K('maldicoes');
  const lista = () => { if (modoJogo !== 'infinito') return []; try { return JSON.parse(localStorage.getItem(KM()) || '[]'); } catch (e) { return []; } };
  const salvaLista = l => { try { localStorage.setItem(KM(), JSON.stringify(l)); } catch (e) {} };
  let ativas = [];
  window.maldicao = id => !window.modoCoop && !modoTutorial && ativas.includes(id);
  const podeVir = (m, n) => (m.desde || 1) <= n;   // algumas só aparecem lá na frente
  window._maldicoes = { MALDICOES, podeVir, lista, salva: l => salvaLista(l), zera: () => salvaLista([]) };

  const perdeOrig = perde;
  perde = function (qtd, msg) { return perdeOrig.call(this, maldicao('exigente') ? qtd * 1.2 : qtd, msg); };
  const cdOrig = proxCooldownImprevisto;
  proxCooldownImprevisto = function () {
    let v = cdOrig.apply(this, arguments);
    if (maldicao('quebra')) v *= 0.8;
    if (retaFinal()) v *= 0.35;
    return v;
  };
  const criaOrig = criaTarefa;
  criaTarefa = function (it) {
    const r = criaOrig.apply(this, arguments);
    const t = tarefas[tarefas.length - 1];
    if (t && maldicao('prazo') && isFinite(t.prazo)) { t.prazo *= 0.8; t.prazoInicial *= 0.8; }
    return r;
  };

  // cartão com as maldições no começo da noite
  const cartao = document.createElement('div'); cartao.id = 'maldicoesCard'; document.body.appendChild(cartao);
  function mostraCartao() {
    if (!ativas.length) return;
    cartao.innerHTML = `<b>☠️ Maldições acumuladas (${ativas.length})</b>` + ativas.map(id => { const m = MALDICOES.find(x => x.id === id); return `<div><i>${m.ico}</i><span><b>${m.nome}</b> ${m.desc}</span></div>`; }).join('');
    cartao.classList.remove('on'); void cartao.offsetWidth; cartao.classList.add('on');
    clearTimeout(cartao._t); cartao._t = setTimeout(() => cartao.classList.remove('on'), 6500);
  }

  // =================== RETA FINAL (noite 7+, 22:15 às 22:30) ===================
  window.retaFinal = () => liberado('retaFinal') && !modoTutorial && !window.modoCoop && estado === 'jogando' && minuto >= 135;
  let emReta = false, tBatida = 0;
  const podeOrig = podeImprevisto;
  podeImprevisto = function (nome) {
    if (retaFinal()) { confereImprevistos(); return imprevistosAtivos().filter(k => k !== nome).length < 4; }   // tudo junto, sem folga
    return podeOrig.apply(this, arguments);
  };
  function entraReta() {
    emReta = true; tBatida = 0;
    document.body.classList.add('retaFinal');
    aviso('🚨 RETA FINAL! Os últimos 15 minutos: vai dar TUDO errado ao mesmo tempo!', true);
    explosaoSom(); if (typeof shakeCamera === 'function') shakeCamera(0.5);
    proxMicrofonia = Math.min(proxMicrofonia, minuto + 1);
    proxInterferencia = Math.min(proxInterferencia, minuto + 2.5);
    proxProjetorFalha = Math.min(proxProjetorFalha, minuto + 4);
    tBlec = Math.min(tBlec, 6); tAnciao = Math.min(tAnciao, 14);
  }
  function saiReta() { emReta = false; document.body.classList.remove('retaFinal'); }
  // batida tensa (coração) durante a reta final
  function batida() {
    try {
      const t = ctxAudio.currentTime;
      [0, 0.22].forEach((d, i) => {
        const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(i ? 52 : 62, t + d); o.frequency.exponentialRampToValueAtTime(30, t + d + 0.2);
        g.gain.setValueAtTime(i ? 0.5 : 0.75, t + d); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.25);
        o.connect(g); g.connect(ctxAudio.destination); o.start(t + d); o.stop(t + d + 0.27);
      });
    } catch (e) {}
  }

  // =================== BLECAUTE (noite 5+) ===================
  const escuro = document.createElement('div'); escuro.id = 'blecaute'; document.body.appendChild(escuro);
  let tBlec = 40, blec = 0, piscando = 0, lx = innerWidth / 2, ly = innerHeight / 2;
  const moveLanterna = (x, y) => { lx = x; ly = y; escuro.style.setProperty('--lx', x + 'px'); escuro.style.setProperty('--ly', y + 'px'); };
  // a lanterna fica sempre no meio da tela (as bordas é que ficam no escuro)
  const blecLiberado = () => liberado('blecaute') || maldicao('luz');
  const proxBlecaute = () => (38 + Math.random() * 30) / (nd() >= 7 ? 1.5 : 1) / (maldicao('luz') ? 1.6 : 1) / (retaFinal() ? 2.2 : 1);
  function comecaBlecaute() {
    piscando = 0.9;
    document.body.classList.add('piscaLuz');
    apresenta('blecaute', 'BLECAUTE! A luz caiu: só dá pra ver o meio da tela até a luz voltar.');
  }
  function apaga() {
    document.body.classList.remove('piscaLuz');
    blec = nd() >= 7 ? 10 : 8;
    moveLanterna(innerWidth / 2, innerHeight * 0.5);
    escuro.classList.add('on');
    try { bip(70, 0.35, 0.3, 'square'); bip(45, 0.5, 0.25, 'sawtooth'); } catch (e) {}
    aviso('🌑 A luz caiu!', true);
  }
  function acende() {
    blec = 0; escuro.classList.remove('on');
    try { bip(420, 0.08, 0.08, 'triangle'); setTimeout(() => bip(620, 0.08, 0.08, 'triangle'), 90); } catch (e) {}
  }
  window._blecaute = {   // pra Ellen: a luz volta na hora
    ativo: () => blec > 0 || piscando > 0 || escuro.classList.contains('on'),
    acende: () => { const era = blec > 0 || escuro.classList.contains('on'); piscando = 0; document.body.classList.remove('piscaLuz'); if (era) acende(); },
  };

  // =================== ANCIÃO DE OLHO (noite 6+) ===================
  const anc = document.createElement('div'); anc.id = 'anciaoOlho';
  anc.innerHTML = `<img alt="" src="${(typeof FOTOS_HOMEM !== 'undefined' && FOTOS_HOMEM.fil) || ''}"><div class="aoTxt"><b>👀 Ancião Filipe de olho...</b><span>⚠️ A paciência cai <b class="aoX2">2× MAIS</b> enquanto ele olha!</span><i><u></u></i></div>`;
  document.body.appendChild(anc);
  let tAnciao = 60, olhando = 0;
  const DUR_OLHO = 7;
  const proxAnciao = () => (45 + Math.random() * 30) / (nd() >= 7 ? 1.4 : 1) / (retaFinal() ? 2 : 1);
  const temBagunca = () => {
    const l = [];
    if (microfonia) l.push('microfonia');
    if (interferencia) l.push('interferência');
    if (projetorFalhando) l.push('projetor sem sinal');
    if (typeof caboProblema !== 'undefined' && caboProblema) l.push('cabo solto');
    if (window.telaAzulAtiva) l.push('tela azul');
    if (tarefas.some(t => !t.feita && !t.falso && t.npc && t.npc.chegou && naVez(t.npc) && t.prazo < t.prazoInicial * 0.35)) l.push('pedido esquecido');
    return l;
  };
  function chegaAnciao() {
    olhando = DUR_OLHO;
    const valdir = Math.random() < 0.5;   // Filipe e Valdir se revezam
    if (typeof FOTOS_HOMEM !== 'undefined') anc.querySelector('img').src = FOTOS_HOMEM[valdir ? 'val' : 'fil'] || '';
    anc.querySelector('b').textContent = `👀 Ancião ${valdir ? 'Valdir' : 'Filipe'} de olho...`;
    anc.classList.add('on');
    apresenta('anciao', 'O ANCIÃO está de olho: enquanto ele olha, a paciência cai 2× MAIS! E quando ele sair, não pode ter NENHUM problema rolando (microfonia, projetor, cabo...).');
    aviso('👀 O Ancião está de olho: a paciência cai 2× mais!', true);
    try { psiuSom(); } catch (e) {}
  }
  window._anciaoOlhando = () => olhando > 0 && anc.classList.contains('on');
  function saiAnciao() {
    anc.classList.remove('on');
    const b = temBagunca();
    if (b.length) { combo = 0; perde(10, `O Ancião viu a bagunça: ${b.join(', ')}!`); erroSom(); }
    else { ganha(3); combo++; disparaPopup('O ANCIÃO APROVOU! 👍'); okSom(); }
  }

  // =================== ANTHONY, A CRIANÇA DA BAGUNÇA (noite 4+) ===================
  let proxCrianca = 45, forcaBlec = false, forcaAnc = false;
  (window._agenda = window._agenda || {}).blecaute = () => { tBlec = 0.3; forcaBlec = true; };
  (window._agenda = window._agenda || {}).anciao = () => { tAnciao = 0.3; forcaAnc = true; };
  (window._agenda = window._agenda || {}).crianca = m => { proxCrianca = m; };
  const criancaLiberada = () => liberado('crianca') || maldicao('criancas');
  function pedidoCrianca() {
    if (Math.random() < 0.5) {
      const v = sorteia(VIDEOS), nome = v.titulo.slice(7);
      return { p: 'crianca', tipo: 'falso', falso: true, chave: nome + ' 😜', curto: nome + ' 😜', texto: nome + ' 😜', prazo: 6,
        ok: () => false, armadilha: () => telaoAtual === v.id };
    }
    const h = sorteia(HINOS.filter(x => x.id !== 'h8' && x.id !== tocando));
    return { p: 'crianca', tipo: 'falso', falso: true, chave: h.titulo + ' 😜', curto: h.titulo + ' 😜', texto: h.titulo + ' 😜', prazo: 6,
      ok: () => false, armadilha: () => tocando === h.id && !mutados.pc };
  }

  // =================== laço ===================
  atualizacoes.push(dt => {
    if (modoTutorial || window.modoCoop) return;
    // reta final
    if (retaFinal() && !emReta) entraReta();
    if (emReta) { tBatida -= dt; if (tBatida <= 0) { batida(); tBatida = 0.85; } }
    // blecaute
    if (blecLiberado()) {
      if (piscando > 0) { piscando -= dt; if (piscando <= 0) apaga(); }
      else if (blec > 0) { blec -= dt; if (blec <= 0) { acende(); tBlec = proxBlecaute(); } }
      else if ((minuto > 15 || (forcaBlec && minuto > 3)) && minuto < 147) { tBlec -= dt; if (tBlec <= 0 && !window.reclamando && !modoAta) { forcaBlec = false; comecaBlecaute(); } }
    }
    // ancião
    if (liberado('anciao')) {
      if (olhando > 0) {
        olhando -= dt;
        anc.querySelector('u').style.width = Math.max(0, olhando / DUR_OLHO * 100) + '%';
        if (olhando <= 0) { saiAnciao(); tAnciao = proxAnciao(); }
      } else if ((minuto > 25 || (forcaAnc && minuto > 3)) && minuto < 146) { tAnciao -= dt; if (tAnciao <= 0 && !modoAta) { forcaAnc = false; chegaAnciao(); } }
    }
    // criança
    // agora o Anthony não entra na fila: vem correndo do banco e fuça na mesa de som (crianca.js)
    if (criancaLiberada() && minuto >= proxCrianca && minuto < 140 && window._crianca && !_crianca.ativo() && !window.reclamando && !(typeof halterAtivo !== 'undefined' && halterAtivo)) {
      if (!_crianca.vem()) { proxCrianca = minuto + 3; return; }
      proxCrianca = minuto + (nd() >= 7 ? 18 + Math.random() * 12 : 26 + Math.random() * 14) / (maldicao('criancas') ? 1.5 : 1);
    }
  });

  window._finale = { blecaute: comecaBlecaute, anciao: chegaAnciao, crianca: () => window._crianca && _crianca.vem(), estado: () => ({ blec, piscando, olhando, emReta, ativas: ativas.slice() }) };   // pra testes
  function limpa() {
    saiReta(); acende(); piscando = 0; document.body.classList.remove('piscaLuz');
    olhando = 0; anc.classList.remove('on');
  }
  (window.limpezas = window.limpezas || []).push(() => { limpa(); tBlec = Math.max(tBlec, 8); });
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = function () {
    const r = zera.apply(this, arguments);
    limpa();
    tBlec = 30 + Math.random() * 25; tAnciao = 40 + Math.random() * 25; proxCrianca = 30 + Math.random() * 20;
    ativas = (!window.modoCoop && !modoTutorial) ? lista() : [];
    if (ativas.length) {
      if (maldicao('pilhas')) mics.forEach(m => m.gasto *= 1.3);
      if (maldicao('pressa')) pressa *= 1.25;
    }
    return r;
  };

  // fim da noite: infinito ganha uma maldição a cada vitória e perde todas quando perde
  const fimOrig = fim;
  fim = function (venceu) {
    limpa();
    const infinito = modoJogo === 'infinito' && !window.modoCoop && !modoTutorial;
    const r = fimOrig.apply(this, arguments);
    if (infinito) {
      if (venceu) {
        const l = lista(), livres = MALDICOES.filter(m => !l.includes(m.id) && podeVir(m, noite));
        if (livres.length) {
          const m = sorteia(livres); l.push(m.id); salvaLista(l);
          window._desvNova = m.id;   // aparece marcada como NOVA na abertura da próxima noite
          const rel = document.getElementById('fimRelatorio');
          if (rel) rel.insertAdjacentHTML('afterbegin', `<div class="fimMaldicao">⚠️ Nova desvantagem: <b>${m.ico} ${m.nome}</b> (${m.desc}). Agora são ${l.length}.</div>`);
        }
      } else salvaLista([]);
    }
    return r;
  };
})();
