// ================= Menu do Modo Infinito, abertura da noite e fim de noite em "cinema" =================
// • O botão MODO INFINITO abre um menuzinho (recorde, sequência, desvantagens) com o botão de JOGAR.
// • No infinito, antes de cada noite: fade pro preto, "MODO INFINITO · NOITE N · DESVANTAGENS:" com a lista.
// • Fim da noite: perdeu = "VOCÊ PERDEU" grande e vermelho; venceu = câmera lenta, congela e "VOCÊ VENCEU".
//   Depois o título sobe e as informações vão aparecendo uma por uma, com os números subindo.
(() => {
  const $ = id => document.getElementById(id);
  const ehInfinito = () => modoJogo === 'infinito' && !modoTutorial && !window.modoCoop;
  const DESV = () => (window._maldicoes ? _maldicoes.MALDICOES : []);
  const lerRecorde = () => { try { return +localStorage.getItem('sono_recInf') || 0; } catch (e) { return 0; } };

  // =================== MENU DO INFINITO ===================
  const menu = document.createElement('div');
  menu.className = 'tela capa'; menu.id = 'infMenu';
  menu.innerHTML = `<div class="caixa infCaixa">
    <h1>♾️ Modo Infinito</h1>
    <p class="infSub">Perdeu uma noite, perde tudo. A cada vitória vem mais uma desvantagem.</p>
    <div class="infCards">
      <div><span>🌙 Noite</span><b id="infNoite">1</b></div>
      <div><span>🏆 Recorde</span><b id="infRec">0</b><small>pontos</small></div>
      <div><span>🔥 Sequência</span><b id="infSeq">0</b></div>
      <div><span>👑 Melhor sequência</span><b id="infRecSeq">0</b></div>
      <div><span>💰 Ofertas</span><b id="infMoedas">0</b></div>
    </div>
    <div class="infDesv" id="infDesv"></div>
    <button id="infJogar" class="btnMenu principal">▶ JOGAR<small id="infJogarSub">noite 1</small></button>
    <div class="noitesRodape">
      <button id="infLoja" class="btnSecundario">🛒 Loja</button>
      <button id="infVoltar" class="btnSecundario">← Menu</button>
    </div>
    <div class="infZerar"></div>
  </div>`;
  document.body.appendChild(menu);
  // o "recomeçar do zero" e o aviso da sequência passam pra cá (continuam funcionando igual)
  const bZerar = $('btnZerar'); if (bZerar) menu.querySelector('.infZerar').appendChild(bZerar);
  const aSeq = $('avisoSeq'); if (aSeq) menu.querySelector('.infSub').after(aSeq);
  const prog = document.querySelector('#inicio .progresso'); if (prog) prog.style.display = 'none';

  const nomeDesv = id => { const m = DESV().find(x => x.id === id); return m ? m : { ico: '❔', nome: id, desc: '' }; };
  function desenhaMenu() {
    carregaModo('infinito');
    if (typeof atualizaMenu === 'function') atualizaMenu();   // atualiza o aviso da sequência e o botão de zerar
    $('infNoite').textContent = noite;
    $('infRec').textContent = lerRecorde();
    $('infSeq').textContent = sequencia;
    $('infRecSeq').textContent = recordeSequencia;
    $('infMoedas').textContent = moedas;
    $('infJogarSub').textContent = `noite ${noite}`;
    const l = window._maldicoes ? _maldicoes.lista() : [];
    $('infDesv').innerHTML = l.length
      ? `<b>DESVANTAGENS (${l.length}):</b>` + l.map(id => { const m = nomeDesv(id); return `<div>— ${m.ico} <b>${m.nome}</b> <span>${m.desc}</span></div>`; }).join('')
      : `<b>DESVANTAGENS:</b><div class="infNada">— você começa com uma desvantagem sorteada</div>`;
  }
  window.abreInfinito = () => {
    ['inicio', 'fim', 'loja'].forEach(id => { const e = $(id); if (e) e.classList.remove('aberta'); });
    estado = 'inicio';
    desenhaMenu();
    menu.classList.add('aberta');
    try { bip(660, 0.05, 0.08, 'sine'); } catch (e) {}
  };
  // o botão do menu inicial agora abre esse menu (pega o clique antes de todo mundo)
  document.addEventListener('click', e => {
    if (!e.target.closest || !e.target.closest('#btnComecar')) return;
    e.stopPropagation(); e.preventDefault();
    abreInfinito();
  }, true);
  menu.addEventListener('click', e => {
    const id = e.target.closest('button') && e.target.closest('button').id;
    if (id === 'infJogar') {
      carregaModo('infinito');
      try { localStorage.setItem('sono_jogou', '1'); } catch (er) {}
      menu.classList.remove('aberta');
      if (typeof entraTelaCheia === 'function') entraTelaCheia();
      iniciaContagemRegressiva(false);
    } else if (id === 'infLoja') { abreLoja('infMenu'); }
    else if (id === 'infVoltar') {
      menu.classList.remove('aberta');
      if (typeof atualizaMenu === 'function') atualizaMenu();
      $('inicio').classList.add('aberta');
    } else if (id === 'btnZerar') setTimeout(desenhaMenu, 0);
  });
  // voltando da loja pro menu do infinito, redesenha
  new MutationObserver(() => { if (menu.classList.contains('aberta')) desenhaMenu(); }).observe(menu, { attributes: true, attributeFilter: ['class'] });
  // perdeu no infinito / saiu: "Menu inicial" do fim volta pro menu do infinito
  $('fim').addEventListener('click', e => {
    if (e.target.id !== 'btnFimMenu' || modoJogo !== 'infinito' || window.modoCoop) return;
    e.stopImmediatePropagation();
    $('fim').classList.remove('aberta');
    abreInfinito();
  }, true);

  // =================== ABERTURA DA NOITE (só no infinito) ===================
  const intro = document.createElement('div'); intro.id = 'introNoite'; document.body.appendChild(intro);
  let introFim = null;
  function introNoite(segue) {
    const inf = modoJogo === 'infinito';
    let html;
    if (inf) {
      // nunca começa vazio: a primeira noite já vem com uma desvantagem
      let l = _maldicoes.lista(), nova = window._desvNova || null;
      window._desvNova = null;
      if (!l.length) { const m = sorteia(DESV().filter(m => _maldicoes.podeVir(m, noite))); l = [m.id]; _maldicoes.salva(l); nova = m.id; }
      html = `${noite === 1 ? '<div class="inModo">MODO INFINITO</div>' : ''}
        <div class="inNoite">NOITE ${noite}</div>
        <div class="inDesv"><b class="inPausa">DESVANTAGENS:</b>${l.map(id => { const m = nomeDesv(id); return `<div class="${id === nova ? 'nova' : ''}">— ${m.ico} <b>${m.nome}</b> <span>${m.desc}</span>${id === nova ? ' <em>NOVA</em>' : ''}</div>`; }).join('')}</div>`;
    } else {
      const info = (window.NOITES_INFO || [])[noite - 1] || ['', ''];
      html = `<div class="inModo normal">MODO NORMAL</div>
        <div class="inNoite">NOITE ${noite}</div>
        <div class="inTitulo inPausa">${info[0]}</div><div class="inSub">${info[1]}</div>`;
    }
    intro.innerHTML = `<div class="inCaixa">${html}<small class="inPular">toque pra pular</small></div>`;
    intro.className = 'on';
    // o nome da noite, 1,5 s de pausa, depois a lista (uma linha de cada vez) e mais um tempo pra ler
    const linhas = [...intro.querySelectorAll('.inModo,.inNoite,.inTitulo,.inSub,.inDesv>b,.inDesv>div')];
    const timers = [];
    let t = 450;
    linhas.forEach((el, k) => {
      if (k > 0) t += el.classList.contains('inNoite') ? 650 : el.classList.contains('inPausa') ? 1500 : 500;
      timers.push(setTimeout(() => {
        el.classList.add('vis');
        try { bip(el.classList.contains('inNoite') ? 330 : el.classList.contains('nova') ? 180 : 520, el.classList.contains('inNoite') ? 0.25 : 0.07, 0.1, el.classList.contains('nova') ? 'sawtooth' : 'triangle'); } catch (e) {}
      }, t));
    });
    const total = t + 2200;
    let acabou = false;
    introFim = () => {
      if (acabou) return; acabou = true; timers.forEach(clearTimeout); intro.removeEventListener('pointerdown', introFim);
      intro.classList.add('sai');
      segue();
      setTimeout(() => { intro.className = ''; }, 650);
    };
    timers.push(setTimeout(introFim, total));
    intro.addEventListener('pointerdown', introFim);
  }
  const contOrig = iniciaContagemRegressiva;
  iniciaContagemRegressiva = function () {
    const args = arguments, self = this;
    if (modoTutorial || window.modoCoop || !window._maldicoes || window._semIntro) return contOrig.apply(self, args);
    estado = 'intro';
    if (typeof fechaTelas === 'function') fechaTelas();
    introNoite(() => contOrig.apply(self, args));
  };
  window._intro = { pula: () => introFim && introFim() };   // pra testes

  // =================== FIM DA NOITE EM CINEMA ===================
  const loop = { esc: 1 };
  const fimBase = fim;
  let emCine = false;
  function camLenta(depois) {
    const t0 = performance.now(), DUR = 1500;
    document.body.classList.add('camLenta');
    const passo = agora => {
      const k = Math.min(1, (agora - t0) / DUR);
      window.escalaTempo = Math.max(0.04, 1 - k * k * 1.05);
      if (k < 1) requestAnimationFrame(passo);
      else { window.escalaTempo = 0; setTimeout(depois, 350); }   // congela
    };
    requestAnimationFrame(passo);
  }
  fim = function (venceu) {
    if (emCine) return;
    if (modoTutorial) return fimBase.apply(this, arguments);
    emCine = true;
    document.querySelectorAll('#fim .caixa > .fmLoja').forEach(b => b.remove());   // botão da loja da noite anterior
    const self = this, jogada = noite;
    const termina = () => {
      window.escalaTempo = 1;
      try { fimBase.call(self, venceu); } finally { emCine = false; document.body.classList.remove('camLenta'); }
      if (estado === 'fim') montaCine(venceu, jogada);
    };
    termina();   // vitória direto, sem a câmera lenta preto e branco
  };
  const espera = ms => new Promise(r => setTimeout(r, ms));
  let cineId = 0;
  // tela de fim: cada toque adianta só o passo atual (a espera ou o número subindo), não pula tudo
  let toques = 0, acorda = [];
  const toca = () => { toques++; const a = acorda; acorda = []; a.forEach(f => f()); };
  let pula = false;   // derrota: botão de pular tudo
  const esperaT = ms => pula ? Promise.resolve() : new Promise(ok => { const t = setTimeout(ok, ms); acorda.push(() => { clearTimeout(t); ok(); }); });
  // número subindo (pega o primeiro número do texto e conta até ele)
  function sobeNumero(el, de) {
    const txt = el.textContent, m = txt.match(/-?\d+(?:[.,]\d+)?/);
    if (!m) return;
    const alvo = parseFloat(m[0].replace(',', '.')), casas = (m[0].split(/[.,]/)[1] || '').length;
    const ini = de != null ? de : 0;
    if (!isFinite(alvo) || alvo === ini) return;
    const antes = txt.slice(0, m.index), depois = txt.slice(m.index + m[0].length);
    const dur = Math.min(1100, 350 + Math.abs(alvo - ini) * 6), t0 = performance.now();
    const passo = agora => {
      const k = Math.min(1, (agora - t0) / dur), v = ini + (alvo - ini) * (1 - Math.pow(1 - k, 3));
      el.textContent = antes + (casas ? v.toFixed(casas).replace('.', m[0].includes(',') ? ',' : '.') : Math.round(v)) + depois;
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    try { bip(880, 0.03, 0.05, 'square'); } catch (e) {}
  }
  async function montaCine(venceu, jogada) {
    const id = ++cineId, tela = $('fim'), caixa = tela.querySelector('.caixa');
    tela.querySelectorAll('.cineTit').forEach(e => e.remove());
    tela.classList.remove('sobe', 'cineVenceu', 'cinePerdeu', 'tudo');
    tela.classList.add('cine', venceu ? 'cineVenceu' : 'cinePerdeu');
    const tit = document.createElement('div'); tit.className = 'cineTit';
    tit.innerHTML = `<h2>${venceu ? 'VOCÊ VENCEU!' : 'VOCÊ PERDEU'}</h2><small>NOITE ${jogada}</small>`;
    tela.prepend(tit);
    // o botão da loja vai pro final (é a última coisa que aparece)
    const bLoja = $('fmLoja'); if (bLoja) caixa.insertBefore(bLoja, $('btnDeNovo'));
    // ordem: pontos, ofertas, nota, métricas, desvantagem nova
    const rel = $('fimRelatorio');
    ['.fimMaldicao', '.metricasGrid', '.notaGeral:not(.ptsBloco)', '.fimMoedas', '.ptsBloco', '.fimProg', '.fmZerou'].forEach(sel => { const e = rel.querySelector(':scope > ' + sel); if (e) rel.prepend(e); });
    const pts = rel.querySelector('.ptsBloco'); if (pts) montaPontos(pts);
    // o que vai aparecendo, em ordem
    const itens = [$('fimTexto'), $('fimRelatorio')];
    [...$('fimRelatorio').children].forEach(c => {
      if (c.classList.contains('metricasGrid')) itens.push(...c.children); else itens.push(c);
    });
    const soToque = typeof modoJogo !== 'undefined' && modoJogo === 'normal' && !window.modoCoop && typeof window._vaiProMapa === 'function';
    tela.querySelectorAll('.fimToqueMapa').forEach(e => e.remove());   // (o botão do mapa da noite anterior)
    if (!soToque) { if (bLoja) itens.push(bLoja); itens.push($('btnDeNovo'), $('btnFimMenu')); }
    itens.forEach(e => e && e.classList.remove('cineVis'));
    caixa.scrollTop = 0;
    if (venceu) { try { okSom(); [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => bip(f, 0.16, 0.12, 'triangle'), 120 + k * 110)); } catch (e) {} }
    else { try { erroSom(); bip(110, 0.6, 0.18, 'sawtooth'); } catch (e) {} if (typeof shakeCamera === 'function') shakeCamera(0.5); }
    requestAnimationFrame(() => tit.classList.add('on'));
    acorda = []; pula = false;
    tela.querySelectorAll('.fimPula').forEach(e => e.remove());
    window._pulaFim = false;
    {   // ganhando ou perdendo: dá pra pular tudo
      const bp = document.createElement('button'); bp.className = 'fimPula'; bp.innerHTML = '⏭ Pular tudo';
      bp.addEventListener('click', () => { if (id !== cineId) return; try { bip(700, 0.05, 0.07, 'triangle'); } catch (e) {} pula = true; window._pulaFim = true; toca(); bp.remove(); });
      tela.appendChild(bp);
    }
    if (tela._toque) tela.removeEventListener('pointerdown', tela._toque);
    tela._toque = e => { if (id !== cineId || (e.target.closest && e.target.closest('button, a, input'))) return; toca(); };
    tela.addEventListener('pointerdown', tela._toque);
    await esperaT(1700); if (id !== cineId) return;
    tela.classList.add('sobe');
    await esperaT(650);
    for (const el of itens) {
      if (id !== cineId) return;
      if (!el || getComputedStyle(el).display === 'none') continue;
      el.classList.add('cineVis');
      if (pula) {   // pulou: mostra tudo de uma vez (as animações terminam sozinhas)
        if (el.classList.contains('ptsBloco')) animaPontos(el, () => id !== cineId);
        else if (el._anima) el._anima(esperaT);
        continue;
      }
      // números subindo: métricas, pontos, ofertas
      if (el.classList.contains('metrica')) { const b = el.querySelector('b'); if (b) sobeNumero(b); }
      else if (el.classList.contains('ptsBloco')) { await animaPontos(el, () => id !== cineId); }
      else if (el.classList.contains('fimMoedas')) {
        if (el._anima) await el._anima(esperaT);
        else {
          const g = el.querySelector('.fmGanho'), c = el.querySelector('#fmConta');
          const ganho = g ? parseInt((g.textContent.match(/\+(\d+)/) || [])[1] || '0', 10) : 0;
          if (c) { c.textContent = moedas; sobeNumero(c, moedas - ganho); }
        }
      }
      else if (el._anima) await el._anima(esperaT);
      if (!el.matches('button')) try { bip(620, 0.04, 0.06, 'triangle'); } catch (e) {}
      if (!document.body.classList.contains('mobile')) { const r = el.getBoundingClientRect(), rc = caixa.getBoundingClientRect();   // rola a caixa pra mostrar o que apareceu (no celular não: a pessoa rola sozinha)
        const d = Math.min(r.bottom - rc.bottom + 8, r.top - rc.top - 8);   // nunca deixa o topo do item sumir
        if (d > 0) caixa.scrollTo({ top: caixa.scrollTop + d, behavior: 'smooth' }); }
      await esperaT(el.classList.contains('metrica') ? 260 : 420);
    }
    tela.querySelectorAll('.fimPula').forEach(e => e.remove());
    if (pula && id === cineId) caixa.scrollTo({ top: caixa.scrollHeight, behavior: 'smooth' });
    // Modo Normal: mostrou tudo, aparece o botão de ir pro mapa
    if (soToque && id === cineId) {
      const bt = document.createElement('button'); bt.className = 'fimToqueMapa fimBtnMapa cineVis'; bt.innerHTML = '🗺️ Ir para o mapa';
      bt.addEventListener('click', () => { if (estado !== 'fim' || bt.disabled) return; bt.disabled = true; window._vaiProMapa(); });
      if (!venceu && typeof window._tentaDeNovo === 'function') {
        // perdeu: dá pra jogar a mesma noite de novo direto (as ofertas ganhas já entraram)
        const linha = document.createElement('div'); linha.className = 'fimToqueMapa fimBtnsPerdeu cineVis';
        const de = document.createElement('button'); de.className = 'fimBtnDeNovo'; de.innerHTML = '↺ Tentar de novo';
        de.addEventListener('click', () => { if (estado !== 'fim' || de.disabled) return; de.disabled = bt.disabled = true; window._tentaDeNovo(); });
        linha.append(de, bt); caixa.appendChild(linha);
      } else caixa.appendChild(bt);
      try { bip(880, 0.06, 0.07, 'triangle'); } catch (e) {}
    }
  }
  window._fimToca = () => toca();
  // ---------- pontos: o recorde já aparece, a pontuação começa do zero e vai subindo ----------
  const fmt = n => Math.round(n).toLocaleString('pt-BR');
  // infinito: a barra começa na soma das noites anteriores e vai até o recorde (bandeira)
  // normal: só o número subindo, sem barra e sem recorde
  function montaPontos(el) {
    const p = window.ultimasPartes || { itens: [], base: 0, mult: 1, total: 0 };
    const inf = !!window.ptsInfinito, antes = inf ? Math.round(window.ptsAcumAntes || 0) : 0;
    const rec = inf ? Math.round(window.recordeAntes || 0) : 0, total = antes + Math.round(window.ultimosPontos || 0);
    const linhas = (p.itens || []).filter(l => l[1] > 0).map(l => ({ txt: l[0], val: l[1] }));
    if (p.mult > 1 && p.base > 0) linhas.push({ txt: `🔥 Multiplicador <small>(maior combo ×${p.maxCombo})</small>`, val: p.total - p.base, mult: p.mult });
    el.className = 'ptsBloco' + (inf ? '' : ' semBarra');
    el.innerHTML = `<div class="ptsTopo"><div class="ptsAtual"><small>${inf ? 'PONTOS (SOMA DAS NOITES)' : 'PONTOS'}</small><b>${fmt(antes)}</b></div>${inf ? `<div class="ptsRec"><small>🏁 RECORDE</small><b>${rec ? fmt(rec) : '—'}</b></div>` : ''}</div>
      ${inf ? `<div class="ptsBarra"><i></i><span class="ptsBand">🏁</span><em class="ptsFrente"></em></div>` : ''}
      ${inf && antes ? `<div class="ptsAntes">🌙 Noites anteriores: <b>${fmt(antes)}</b></div>` : ''}
      <div class="ptsLinhas"></div><div class="ptsFim"></div>`;
    el._dados = { linhas, rec, total, antes, inf };
    desenhaPontos(el, antes);
    el._final = () => { el._pula = true; desenhaPontos(el, total, true); };
  }
  const linhaHTML = l => `<span>${l.txt}</span><b${l.mult ? ' class="mult"' : ''}>${l.mult ? `×${String(l.mult).replace('.', ',')}` : '+' + fmt(l.val)}</b>`;
  // desenha a barra: até o recorde a bandeira fica no fim; passou, ela fica pra trás e mostra o quanto foi além
  function desenhaPontos(el, v, fim) {
    const { rec, total, linhas, inf } = el._dados;
    el.querySelector('.ptsAtual b').textContent = fmt(v);
    const barra = el.querySelector('.ptsBarra');
    let passou = false;
    if (barra) {
      const enche = barra.querySelector('i'), band = barra.querySelector('.ptsBand'), frente = barra.querySelector('.ptsFrente');
      passou = rec > 0 ? v > rec : v > 0;
      // escala fixa: até o recorde, a bandeira fica na ponta direita e a barra cresce até ela;
      // passou do recorde, a escala vai (uma vez) pro total final: a bandeira fica pra trás e a barra segue crescendo
      const { antes } = el._dados;
      // recorde à frente: até ele, a bandeira fica na ponta e a barra cresce até ela; passou, a escala vai pro total final.
      // recorde já é desta corrida (noites anteriores >= recorde): a escala já é o total, a barra cresce da bandeira pra frente
      const max = (rec > antes && v <= rec) ? rec : Math.max(total, rec, 1);
      enche.style.width = Math.min(100, v / max * 100) + '%';
      band.style.left = (rec > 0 ? Math.min(100, rec / max * 100) : 100) + '%';
      barra.classList.toggle('passou', passou);
      barra.classList.toggle('fogo', passou && (rec === 0 ? v >= 1500 : v >= rec * 1.4));
      frente.textContent = passou && rec > 0 ? `+${fmt(v - rec)}` : '';
      frente.style.left = Math.min(100, v / max * 100) + '%';
      barra.style.setProperty('--x', `calc(${Math.min(100, v / max * 100)}% - 10px)`);
    }
    if (fim) {
      el.querySelector('.ptsLinhas').innerHTML = linhas.map(l => `<div class="vis${l.mult ? ' linhaMult' : ''}">${linhaHTML(l)}</div>`).join('') || '<div class="vis"><span>Nenhum ponto nesta noite</span><b>0</b></div>';
      const f = el.querySelector('.ptsFim');
      if (!inf) { f.innerHTML = `Total da noite: <b>${fmt(total)}</b> pontos`; f.className = 'ptsFim vis'; return; }
      f.innerHTML = passou
        ? (rec > 0 ? `🏆 NOVO RECORDE! <b>${fmt(v - rec)}</b> pontos na frente` : '🏆 Primeiro recorde!')
        : `Faltaram <b>${fmt(rec - v)}</b> pontos pro recorde`;
      f.className = 'ptsFim vis' + (passou ? ' novo' : '');
    }
  }
  async function animaPontos(el, parou) {
    if (!el._dados) return;
    const { linhas, rec, total, antes, inf } = el._dados;
    let atual = antes;
    if (!linhas.length) { desenhaPontos(el, total, true); return; }
    for (const l of linhas) {
      if (parou() || el._pula) return;
      const d = document.createElement('div'); if (l.mult) d.className = 'linhaMult'; d.innerHTML = linhaHTML(l);
      el.querySelector('.ptsLinhas').appendChild(d);
      requestAnimationFrame(() => d.classList.add('vis'));
      try { l.mult ? [523, 784, 1047].forEach((f, k) => setTimeout(() => bip(f, 0.08, 0.1, 'square'), k * 70)) : bip(660, 0.05, 0.08, 'triangle'); } catch (e) {}
      await esperaT(l.mult ? 650 : 350);
      const de = atual, ate = atual + l.val, tq = toques;
      await new Promise(ok => {
        const t0 = performance.now();
        const passo = agora => {
          if (parou() || el._pula) return ok();
          if (toques !== tq) { desenhaPontos(el, ate); return ok(); }   // tocou: esse tópico termina na hora
          const longe = inf && rec > 0 && de + (ate - de) * 0.5 > rec * 1.4;   // muito na frente: sobe super rápido
          const dur = longe ? 500 : l.mult ? 1700 : Math.min(1200, 450 + l.val * 0.5);
          const k = Math.min(1, (agora - t0) / dur), v = de + (ate - de) * (1 - Math.pow(1 - k, 2));
          desenhaPontos(el, v);
          if (Math.random() < 0.3) try { bip(700 + Math.min(900, v / Math.max(rec || total, 1) * 500), 0.02, 0.04, 'square'); } catch (e) {}
          if (k < 1) requestAnimationFrame(passo); else ok();
        };
        requestAnimationFrame(passo);
      });
      atual = ate;
      await esperaT(300);
    }
    if (parou() || el._pula) return;
    desenhaPontos(el, total, true);
    if (inf && total > rec) try { [784, 988, 1319, 1568].forEach((f, k) => setTimeout(() => bip(f, 0.12, 0.1, 'triangle'), k * 90)); } catch (e) {}
    await esperaT(400);
  }
  window._cine = { abreInfinito, menu, intro };
})();

// pulou o fim da noite: os números aparecem de uma vez SEM o monte de bipes que ficavam tocando depois
(function () {
  const bipOrig = bip;
  const calado = () => window._pulaFim && typeof estado !== 'undefined' && estado === 'fim';
  bip = function () { if (calado()) return; return bipOrig.apply(this, arguments); };
  const ruidoOrig = ruido;
  ruido = function () { if (calado()) return; return ruidoOrig.apply(this, arguments); };
})();
