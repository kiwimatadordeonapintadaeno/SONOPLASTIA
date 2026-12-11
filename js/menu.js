// ================= Menu inicial, progresso e tutorial =================
(() => {
  const $m = id => document.getElementById(id);
  const lerRecorde = () => { try { return +localStorage.getItem('sono_recInf') || 0; } catch (e) { return 0; } };
  const jaJogou = () => { try { return !!localStorage.getItem('sono_jogou'); } catch (e) { return false; } };

  // ---------- Menu ----------
  function atualizaMenu() {
    $m('menuNoite').textContent = noite;
    $m('menuRecorde').textContent = lerRecorde();
    $m('menuSeq').textContent = sequencia;
    $m('menuRecSeq').textContent = recordeSequencia;
    $m('avisoSeq').style.display = sequencia > 0 ? '' : 'none';
    $m('avisoSeq').innerHTML = `🔥 Você está numa sequência de <b>${sequencia}</b> ${sequencia === 1 ? 'vitória' : 'vitórias'}. Se perder a próxima noite, perde tudo!`;
    $m('btnZerar').style.display = noite > 1 ? '' : 'none';
    $m('btnZerar').classList.remove('confirmar');
    $m('btnZerar').textContent = '↺ Desistir e recomeçar do zero';
    $m('dicaPrimeiraVez').style.display = jaJogou() ? 'none' : '';
  }
  window.atualizaMenu = atualizaMenu;
  atualizaMenu();

  $m('btnComecar').addEventListener('click', () => { try { localStorage.setItem('sono_jogou', '1'); } catch (e) {} });

  // recomeçar da noite 1 pede confirmação (segundo toque)
  let tZerar = null;
  $m('btnZerar').addEventListener('click', () => {
    const b = $m('btnZerar');
    if (!b.classList.contains('confirmar')) {
      b.classList.add('confirmar');
      b.textContent = 'Tem certeza? Toque de novo';
      clearTimeout(tZerar);
      tZerar = setTimeout(atualizaMenu, 3500);
      return;
    }
    clearTimeout(tZerar);
    noite = 1; sequencia = 0; compras = {}; equipados = []; moedas = 0; noiteMax = 1;
    salvaLoja(); salvaSequencia();
    salvaNoite();
    if (window._maldicoes) _maldicoes.zera();
    atualizaMenu();
    const mm = document.getElementById('menuMoedas'); if (mm) mm.textContent = 0;
    aviso('Tudo zerado: você volta pra noite 1, sem melhorias.');
  });

  // menu a partir da tela de fim
  $m('btnFimMenu').addEventListener('click', () => {
    $m('fim').classList.remove('aberta');
    estado = 'inicio';
    atualizaMenu();
    $m('inicio').classList.add('aberta');
    atualizaSetas();
  });

  // ---------- Tutorial prático ----------
  // O jogador joga de verdade, com o relógio parado e sem poder perder.
  // Cada passo pede uma ação e só avança quando ela é feita.
  const tag = (cls, txt) => `<span class="tag ${cls}">${txt}</span>`;
  const mob = () => modoMobile();
  const vira = lado => mob() ? `deslize o dedo pro lado ou toque na <b>borda ${lado}</b> da tela` : `clique na <b>borda ${lado}</b> da tela (ou ${lado === 'esquerda' ? '<b>A</b>' : '<b>D</b>'})`;
  const toque = () => mob() ? 'Toque' : 'Clique';
  // onde a mãozinha aponta; "baixo" = mão embaixo do objeto apontando pra cima
  const slotAlvo = () => slots.find(s => s.estado === 'carregando') || slots.find(s => s.estado === 'vazio') || slots[1];
  const P = {
    pc: { pos: () => new THREE.Vector3(-1.5, 1.2, 0.2) },
    mixer: { pos: () => new THREE.Vector3(0.45, 1.0, -1.0) },
    receptor: { pos: () => new THREE.Vector3(-0.55, 0.86, -0.79), baixo: true },   // receptor de baixo = Mic 1
    caixa: { pos: () => new THREE.Vector3(1.68, 1.2, -0.22) },
    carregador: { pos: () => new THREE.Vector3(1.6, 1.0, slotAlvo().pos.z), baixo: true },
  };
  const tarefaDe = p => tarefas.find(t => t.pessoa === PESSOAS[p]);
  const pedidoFeito = p => { const t = tarefaDe(p); return !!(t && t.feita); };
  const pedidoChegou = p => { const t = tarefaDe(p); return !!(t && t.npc.chegou && t.visto); };
  const pede = (p, extra) => criaTarefa({ p, prazo: 0, ...extra });   // prazo 0 = sem limite de tempo

  const PASSOS = [
    { manual: true, texto: () => `Bem-vindo à cabine de som! 🎧 Aqui você aprende jogando. O relógio está parado e você não perde.<br>Lá em cima fica a <b>Paciência da igreja</b>: no jogo de verdade, cada erro ou demora gasta um pouco. Se zerar, você perde.` },
    { lado: 0, entra: () => pede('diaconisa', { tipo: 'abertura', telao: 'avisos', chave: 'AVISOS', curto: 'AVISOS', texto: 'AVISOS', ok: () => telaoAtual === 'avisos' && !projetorFalhando }),
      texto: () => `Vem vindo alguém fazer um pedido. Espere ela chegar na cabine...`, feito: () => pedidoChegou('diaconisa') },
    { manual: true, texto: () => `Ela pediu <b>AVISOS</b>. O balão está <b style="color:#4ade80">verde</b>: verde quer dizer que está na aba ${tag('abertura', 'Aberturas')} do computador.<br>As cores: ${tag('louvor', 'Música')} vermelho · ${tag('video', 'Vídeo')} azul · ${tag('abertura', 'Abertura')} verde · ${tag('microfone', 'Mic')} laranja (mesa de som).` },
    { lado: 1, texto: () => `O computador fica à esquerda. Pra virar, ${vira('esquerda')}.`, curto: () => 'Vire pra esquerda.', feito: () => passos === 1 },
    { lado: 1, alvo: 'pc', texto: () => `${toque()} no <b>computador</b> pra abrir.`, feito: () => telaAberta === 'pc' },
    { destaque: () => abaPC === 'aberturas' ? '#pc .lista button.pedido' : '#pc [data-aba=aberturas]',
      texto: () => abaPC === 'aberturas' ? `Agora toque em <b>Avisos</b> (está destacado com 📣).` : `Abra a aba <b style="color:#4ade80">Aberturas</b> (verde).`,
      curto: () => abaPC === 'aberturas' ? 'Toque em <b>Avisos</b> 📣' : 'Abra a aba <b style="color:#4ade80">Aberturas</b>.',
      feito: () => pedidoFeito('diaconisa') },
    { lado: 0, destaque: () => telaAberta === 'pc' ? '#pc [data-fechar]' : null,
      texto: () => `Mandou bem! Os avisos foram pro telão. 🎉<br>Agora ${telaAberta === 'pc' ? 'feche o computador (✕) e ' : ''}volte pra frente: ${vira('direita')}.`,
      curto: () => 'Feche o computador (✕).', feito: () => passos === 0 && !telaAberta },
    { lado: 0, entra: () => pede('anciao', { tipo: 'microfone', chave: 'MIC 1', curto: 'MIC 1', texto: 'MIC 1', ok: () => canalAtivo('mic1') && mics[0].bateria > 0 }),
      texto: () => `Outro pedido chegando. Espere ele chegar...`, feito: () => pedidoChegou('anciao') },
    { lado: 0, alvo: 'mixer', texto: () => `Ele pediu o <b>MIC 1</b>. Laranja ${tag('microfone', 'Mic')} é na <b>mesa de som</b>. ${toque()} na mesa de som pra abrir.`, feito: () => telaAberta === 'mixer' },
    { destaque: () => '#mixer [data-mute=mic1]', texto: () => `Os microfones sem fio começam <b>MUTADOS</b>. Toque no botão do <b>Mic 1</b> pra deixar <b>LIGADO</b>.`,
      curto: () => 'Ligue o <b>Mic 1</b>.', feito: () => pedidoFeito('anciao') },
    { entra: () => { niveis.pulpito = 96; mutados.pulpito = false; microfonia = { canal: 'pulpito', tempo: 0 }; microfoniaSom(true); atualizaMixerUI(); },
      destaque: () => '#mixer .canal[data-c=pulpito] input',
      texto: () => `Ouviu esse apito? É <b>microfonia</b>! O volume do <b>Púlpito</b> passou de 70. Arraste o volume do Púlpito pra <b>baixo de 70</b>. (O certo é deixar entre 30 e 70.)`,
      curto: () => 'Microfonia! Abaixe o <b>Púlpito</b> pra menos de 70.', feito: () => !microfonia },
    { lado: -1, entra: () => { mics[0].bateria = Math.min(mics[0].bateria, 14); },
      destaque: () => telaAberta === 'mixer' ? '#mixer .canal[data-c=mic1] .bat' : null,
      texto: () => `Resolvido! Mas olha a bateria do <b>Mic 1</b>: só uma barrinha vermelha. Ela gasta quando o microfone está ligado. Feche a mesa de som e vire pra <b>direita</b>, onde ficam as pilhas.`,
      curto: () => 'A pilha do Mic 1 está acabando! Feche a mesa (✕).', feito: () => passos === -1 && !telaAberta },
    { lado: -1, alvo: 'caixa', texto: () => `${toque()} na <b>caixa de pilhas</b> (amarela) pra pegar uma.`, feito: () => !!mao },
    { lado: -1, alvo: 'carregador', texto: () => `Essa pilha está fraca. ${toque()} num espaço do <b>carregador</b> pra colocar ela pra carregar.`,
      feito: () => slots.some(s => s.estado === 'carregando') },
    { lado: -1, alvo: 'carregador', entra: () => slots.forEach(s => { if (s.estado === 'carregando') s.carga = Math.max(s.carga, 75); }),
      texto: () => `Espere chegar em <b>100%</b> e ${mob() ? 'toque' : 'clique'} nela pra tirar. ⚠️ No jogo de verdade, se deixar muito tempo depois de 100%, <b>ela explode</b>!`,
      feito: () => !!mao && mao.carga >= 99 },
    { lado: 0, alvo: 'receptor', texto: () => passos === 0 ? `${toque()} no <b>receptor do Mic 1</b> (a caixinha preta <b>de baixo</b>, à esquerda da mesa) pra trocar a pilha.` : `Pilha carregada! Volte pra frente: ${vira('esquerda')}.`,
      curto: () => 'Troque a pilha no receptor.', feito: () => mics[0].bateria >= 90, sai: () => { mao = null; } },
    { lado: 0, entra: () => pede('louvor', { tipo: 'louvor', hinoAlvo: 'h1', chave: 'Grandioso És Tu', curto: 'Grandioso És Tu', texto: 'Grandioso És Tu', ok: hinoOk('h1') }),
      texto: () => `Microfone com pilha nova! 🔋 Agora vem o louvor...`, feito: () => pedidoChegou('louvor') },
    { lado: 1, alvo: 'pc',
      destaque: () => telaAberta !== 'pc' ? null : abaPC === 'musicas' ? '#pc .lista button.pedido' : '#pc [data-aba=musicas]',
      texto: () => telaAberta === 'pc' ? (abaPC === 'musicas' ? 'Toque no hino destacado com 📣.' : 'Abra a aba <b style="color:#f87171">Músicas</b> (vermelha).')
        : `Balão <b style="color:#f87171">vermelho</b> = aba ${tag('louvor', 'Músicas')}. Vá no computador e toque o hino <b>Grandioso És Tu</b>.`,
      curto: () => abaPC === 'musicas' ? 'Toque no hino destacado 📣' : 'Abra a aba <b style="color:#f87171">Músicas</b>.',
      feito: () => pedidoFeito('louvor') },
    { final: true, entra: () => fechaTelas(),
      texto: () => `<b>Muito bem, você aprendeu o básico!</b> 🙌<br>No jogo de verdade ainda aparecem outros imprevistos:
        <b>interferência</b> (chiado: na mesa, mute e ligue de novo o microfone), <b>projetor sem sinal</b> (reinicie no computador),
        música tocando sozinha (pare no computador) e alguém estranho no fundo da igreja 👁️ (toque nele antes que chegue perto).<br>
        Na <b>pregação</b>, deixe o canal do Computador baixo. Bom culto! 🎶` },
  ];

  let idx = -1, ativo = false;
  const card = $m('tutCard'), aponta = $m('tutAponta');
  function limpaDestaques() {
    document.querySelectorAll('.tutBrilho').forEach(e => e.classList.remove('tutBrilho'));
    btnEsq.classList.remove('tutAlvo'); btnDir.classList.remove('tutAlvo');
    aponta.style.display = 'none';
  }
  function irPara(i) {
    const ant = PASSOS[idx];
    if (ant && ant.sai) ant.sai();
    idx = i;
    const p = PASSOS[idx];
    if (p.entra) p.entra();
    card.classList.toggle('manual', !!p.manual);
    card.classList.toggle('final', !!p.final);
    $m('tutCardPasso').textContent = p.final ? 'TUTORIAL CONCLUÍDO' : `TUTORIAL · ${idx + 1} / ${PASSOS.length - 1}`;
    if (idx > 0) okSom();
    desenha();
  }
  let ultimoTexto = '';
  function desenha() {
    const p = PASSOS[idx];
    const html = (telaAberta && p.curto ? p.curto() : p.texto());
    if (html !== ultimoTexto) { $m('tutCardTexto').innerHTML = ultimoTexto = html; }
  }
  function iniciaTutorial() {
    entraTelaCheia();
    iniciaAudio();
    limpaContagem();
    $m('inicio').classList.remove('aberta');
    resetarEstadoPartida();
    modoTutorial = true;
    proxMicrofonia = proxInterferencia = proxProjetorFalha = proxDisparoAcidental = proxExtra = proxNpcRaro = Infinity;
    estado = 'jogando';
    ativo = true;
    document.body.classList.add('tutorial');
    $m('aviso').className = '';
    atualizaSetas();
    idx = -1; ultimoTexto = '';
    irPara(0);
  }
  function saiTutorial() {
    if (!ativo) return;
    ativo = false; modoTutorial = false;
    document.body.classList.remove('tutorial', 'janelaAberta');
    limpaDestaques();
  }
  window.saiTutorial = saiTutorial;
  function voltaMenu() {
    saiTutorial();
    fechaTelas();
    resetarEstadoPartida();
    estado = 'inicio';
    atualizaMenu();
    $m('inicio').classList.add('aberta');
    atualizaSetas();
  }
  // começar uma partida de verdade (ou reiniciar pelo pause) encerra o tutorial
  const contagemOriginal = iniciaContagemRegressiva;
  iniciaContagemRegressiva = r => { saiTutorial(); contagemOriginal(r); };

  $m('btnTutorial').addEventListener('click', iniciaTutorial);
  $m('tutPular').addEventListener('click', voltaMenu);
  $m('tutMenu').addEventListener('click', voltaMenu);
  $m('tutOk').addEventListener('click', () => { if (ativo && PASSOS[idx].manual) irPara(idx + 1); });
  $m('tutJogar').addEventListener('click', () => {
    saiTutorial();
    fechaTelas();
    try { localStorage.setItem('sono_jogou', '1'); } catch (e) {}
    iniciaContagemRegressiva(false);
  });
  addEventListener('keydown', e => { if (ativo && e.key === 'Enter' && PASSOS[idx].manual) irPara(idx + 1); });

  atualizacoes.push(() => {
    if (!ativo) return;
    if (estado === 'inicio') { saiTutorial(); return; }
    const p = PASSOS[idx];
    if (!p.manual && !p.final && p.feito && p.feito()) { irPara(idx + 1); return; }
    document.body.classList.toggle('janelaAberta', !!telaAberta);
    desenha();
    // destaques: seta pra onde virar, botão na janela e mãozinha apontando o objeto
    // (só muda o que precisa, pra não reiniciar a animação de piscar a cada quadro)
    const precisaVirar = p.lado !== undefined && !telaAberta && passos !== p.lado;
    btnEsq.classList.toggle('tutAlvo', precisaVirar && p.lado > passos);
    btnDir.classList.toggle('tutAlvo', precisaVirar && p.lado < passos);
    const sel = p.destaque && p.destaque();
    const novos = sel ? [...document.querySelectorAll(sel)] : [];
    document.querySelectorAll('.tutBrilho').forEach(e => { if (!novos.includes(e)) e.classList.remove('tutBrilho'); });
    novos.forEach(e => e.classList.add('tutBrilho'));
    let mostraMao = false;
    if (p.alvo && !telaAberta && passos === p.lado && Math.abs(alvo - atual) < 0.05) {
      const a = P[p.alvo], t = naTela(a.pos());
      if (t.frente) {
        aponta.textContent = a.baixo ? '👆' : '👇';
        aponta.classList.toggle('baixo', !!a.baixo);
        aponta.style.left = t.x + 'px'; aponta.style.top = t.y + 'px'; mostraMao = true;
      }
    }
    aponta.style.display = mostraMao ? 'block' : 'none';
  });
})();
