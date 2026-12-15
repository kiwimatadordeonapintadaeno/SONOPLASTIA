// ================= Conquistas =================
// Ficam salvas no navegador (valem pros dois modos). Cada uma: logo (quadradinho), título e descrição.
// Os outros arquivos avisam com window.conquista('id'); o resto é conferido aqui mesmo.
(() => {
  const $c = id => document.getElementById(id);
  const LS = 'sono_conquistas';
  let feitas = {};
  try { feitas = JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) {}
  const salva = () => { try { localStorage.setItem(LS, JSON.stringify(feitas)); } catch (e) {} };
  const cont = {};   // contadores (fechar a janela 10 vezes etc.)
  try { Object.assign(cont, JSON.parse(localStorage.getItem(LS + '_cont') || '{}')); } catch (e) {}

  // logo: emoji ou texto (o 67 é só o número), cor do fundo do quadradinho
  const LISTA = [
    { id: 'tutorial', logo: '📖', cor: '#2563eb', nome: 'Aprendiz da Mesa', desc: 'Termine o tutorial.' },
    { id: 'primeira', logo: '🙏', cor: '#16a34a', nome: 'Amém!', desc: 'Vença sua primeira noite.' },
    { id: 'perfeito', logo: '😇', cor: '#0ea5e9', nome: 'Ninguém Reclamou', desc: 'Vença uma noite com 95% de paciência ou mais.' },
    { id: 'porUmFio', logo: '😰', cor: '#dc2626', nome: 'Por Um Fio', desc: 'Vença uma noite com menos de 10% de paciência.' },
    { id: 'zerou', logo: '🏁', cor: '#9333ea', nome: 'Culto Completo', desc: 'Vença a noite 20 do Modo Normal.' },
    { id: 'sobrevivente', logo: '♾️', cor: '#7c3aed', nome: 'Sobrevivente', desc: 'Vença a noite 7 do Modo Infinito.' },
    { id: 'noite10', logo: '🌙', cor: '#4338ca', nome: 'Vigília Sem Fim', desc: 'Chegue na noite 10 do Modo Infinito.' },
    { id: 'seq5', logo: '🔥', cor: '#ea580c', nome: 'Em Chamas', desc: 'Faça uma sequência de 5 vitórias no Infinito.' },
    { id: 'combo10', logo: '⚡', cor: '#ca8a04', nome: 'Combo ×10', desc: 'Resolva 10 coisas seguidas sem errar.' },
    { id: 'halter', logo: '💪', cor: '#b91c1c', nome: 'Monstro!', desc: 'Complete a série do Alessandro.' },
    { id: 'janelaFecha', logo: '🪟', cor: '#475569', nome: 'Fecha Essa Janela!', desc: 'Feche a janela na cara do homem 10 vezes.', meta: 10 },
    { id: 'janelaPegou', logo: '👁️', cor: '#1f2937', nome: 'Ele Entrou...', desc: 'Seja pego pelo homem da janela.' },
    { id: 'stalker', logo: '🥊', cor: '#57534e', nome: 'Sai Pra Lá!', desc: 'Mande o homem pálido voando.' },
    { id: 'manoel', logo: '👂', cor: '#a16207', nome: 'Paciência de Santo', desc: 'Ouça o Seu Manoel reclamar até o fim.' },
    { id: 'antiManoel', logo: '🚫', cor: '#be123c', nome: 'Tchau, Manoel!', desc: 'Mande o Seu Manoel embora com o Anti-Manoel.' },
    { id: 'ata', logo: '📜', cor: '#92400e', nome: 'Secretário', desc: 'Leia a ata inteira sem errar o tempo.' },
    { id: 'pilhaBoom', logo: '💥', cor: '#f97316', nome: 'Pilha Bomba', desc: 'Deixe uma pilha explodir no carregador.' },
    { id: 'nivelMax', logo: '⬆️', cor: '#15803d', nome: 'Melhoria Máxima', desc: 'Deixe uma melhoria da loja no nível máximo.' },
    { id: 'tudoMax', logo: '🏆', cor: '#065f46', nome: 'Cabine dos Sonhos', desc: 'Deixe todas as melhorias no nível máximo.' },
    { id: 'rico', logo: '<i class="moedaIc"></i>', cor: '#d97706', nome: 'Dizimista Fiel', desc: 'Junte 1000 ofertas de uma vez.' },
    { id: 'totemCompra', logo: 'TOTEM', cor: '#78350f', nome: 'Lendário', desc: 'Compre o Totem Lendário.' },
    { id: 'totem', logo: '✨', cor: '#a16207', nome: 'Ressuscitou', desc: 'Seja salvo pelo Totem.' },
    { id: 'online', logo: '🌐', cor: '#0891b2', nome: 'Culto em Equipe', desc: 'Jogue uma partida no modo online.' },
    { id: 'nick', logo: '🏅', cor: '#db2777', nome: 'Famoso', desc: 'Crie seu nick nos Melhores Jogadores.' },
    { id: 'seisSete', logo: '67', cor: '#111827', nome: '6 7', desc: '6 7.' },
  ];
  const porId = Object.fromEntries(LISTA.map(c => [c.id, c]));
  const logoHTML = c => c.logo === 'TOTEM' ? (window.ICO_TOTEM || '🎤').replace(/gTot/g, 'gTotC' + Math.random().toString(36).slice(2, 6))
    : c.logo === '67' ? '<b class="conq67">67</b>' : c.logo;

  // ---------- aviso de conquista (desce do topo) ----------
  const fila = []; let mostrando = false;
  function mostraAviso(c) {
    fila.push(c); if (mostrando) return;
    const prox = () => {
      const c = fila.shift(); if (!c) { mostrando = false; return; }
      mostrando = true;
      const el = document.createElement('div');
      el.className = 'conqAviso' + (document.querySelector('#fim.cine.aberta') ? ' baixo' : '');
      const nFeitas = LISTA.filter(x => feitas[x.id]).length;
      el.innerHTML = `<div class="conqLogo" style="--cor:${c.cor}">${logoHTML(c)}</div><div class="conqTxt"><small>🏅 Conquista desbloqueada!</small><b>${c.nome}</b><span>${c.desc}</span></div>
        <div class="conqLado"><em>${nFeitas}/${LISTA.length}</em><button class="conqVer">Ver lista</button></div>`;
      el.querySelector('.conqVer').addEventListener('click', ev => { ev.stopPropagation(); abrePopup(); sai(0, -1); });
      document.body.appendChild(el);
      try { [784, 988, 1319].forEach((f, i) => setTimeout(() => bip(f, 0.12, 0.08, 'triangle'), i * 90)); } catch (e) {}
      requestAnimationFrame(() => el.classList.add('on'));
      let foi = false;
      const sai = (dx, dy) => {
        if (foi) return; foi = true; clearTimeout(tAuto);
        if (dx || dy) {   // arrastou: voa pro lado que foi jogada
          el.style.transition = 'transform .25s ease-in, opacity .25s';
          el.style.transform = `translate(calc(-50% + ${dx * 6}px), ${(el.classList.contains('baixo') ? -1 : 1) * Math.min(dy, 0) * 6}px)`; el.style.opacity = '0';
        } else el.classList.remove('on');
        setTimeout(() => { el.remove(); prox(); }, dx || dy ? 260 : 400);
      };
      const tAuto = setTimeout(() => sai(0, 0), 4500);
      // arrasta pro lado ou pra cima pra tirar a notificação
      let ini = null;
      el.addEventListener('pointerdown', e => { if (foi || e.target.closest('button')) return; ini = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); el.style.transition = 'none'; clearTimeout(tAuto); e.stopPropagation(); });
      el.addEventListener('pointermove', e => {
        if (!ini || foi) return;
        const dx = e.clientX - ini.x, dy = Math.min(0, e.clientY - ini.y);
        el.style.transform = `translate(calc(-50% + ${dx}px), ${dy}px)`;
        el.style.opacity = String(Math.max(0.2, 1 - Math.hypot(dx, dy) / 200));
      });
      const solta = e => {
        if (!ini || foi) return;
        const dx = e.clientX - ini.x, dy = Math.min(0, e.clientY - ini.y); ini = null;
        if (Math.hypot(dx, dy) > 45) sai(dx, dy);
        else { el.style.transition = ''; el.style.transform = ''; el.style.opacity = ''; setTimeout(() => sai(0, 0), 1500); }
      };
      el.addEventListener('pointerup', solta); el.addEventListener('pointercancel', solta);
    };
    prox();
  }

  window.conquista = id => {
    const c = porId[id]; if (!c || feitas[id]) return;
    if (c.meta) { cont[id] = (cont[id] || 0) + 1; try { localStorage.setItem(LS + '_cont', JSON.stringify(cont)); } catch (e) {} if (cont[id] < c.meta) return; }
    feitas[id] = Date.now(); salva();
    mostraAviso(c);
    if (tela.classList.contains('aberta')) desenha();
  };

  // ---------- coisas conferidas de tempos em tempos ----------
  setInterval(() => {
    try {
      if (estado === 'jogando' && !modoTutorial) {
        if (combo >= 10) conquista('combo10');
        if (window.modoCoop) conquista('online');
      }
      if (moedas >= 1000) conquista('rico');
      if (window._loja) {
        const it = window._loja.ITENS.filter(i => i.max > 1 && !i.usos);
        if (it.some(i => nivel(i.id) >= i.max)) conquista('nivelMax');
        if (it.every(i => nivel(i.id) >= i.max)) conquista('tudoMax');
      }
      if (temItem('totem')) conquista('totemCompra');
      if (localStorage.getItem('sono_nick')) conquista('nick');
      if (modoJogo === 'infinito' && !window.modoCoop) {
        if (sequencia >= 5) conquista('seq5');
        if (noite >= 10) conquista('noite10');
      }
    } catch (e) {}
  }, 700);

  // fim da noite
  const fimAntes = fim;
  fim = function (venceu) {
    const jogada = noite, pac = paciencia, tut = modoTutorial, coop = window.modoCoop, modo = modoJogo;
    const r = fimAntes.apply(this, arguments);
    if (venceu && !tut) {
      conquista('primeira');
      if (pac >= 95) conquista('perfeito');
      if (pac < 10) conquista('porUmFio');
      if (!coop && (modo === 'normal' ? jogada >= NOITES_NORMAL : jogada >= 7)) conquista(modo === 'normal' ? 'zerou' : 'sobrevivente');
    }
    return r;
  };
  const tj = $c('tutJogar'); if (tj) tj.addEventListener('click', () => conquista('tutorial'));

  // ---------- tela ----------
  const tela = document.createElement('div');
  tela.className = 'tela capa'; tela.id = 'conquistas';
  tela.innerHTML = `<div class="caixa conqCaixa">
    <h1>🏅 Conquistas <small id="conqConta"></small></h1>
    <div class="conqLista" id="conqLista"></div>
    <div class="noitesRodape"><button id="conqVoltar" class="btnSecundario">← Menu</button></div>
  </div>`;
  document.body.appendChild(tela);
  function desenha() {
    const n = LISTA.filter(c => feitas[c.id]).length;
    $c('conqConta').textContent = `${n} / ${LISTA.length}`;
    $c('conqLista').innerHTML = LISTA.map(c => {
      const ok = !!feitas[c.id];
      const prog = c.meta && !ok ? ` <em>(${Math.min(cont[c.id] || 0, c.meta)}/${c.meta})</em>` : '';
      return `<div class="conqItem${ok ? ' ok' : ''}">
        <div class="conqLogo" style="--cor:${c.cor}">${logoHTML(c)}${ok ? '' : '<i class="conqCadeado">🔒</i>'}</div>
        <div class="conqTxt"><b>${c.nome}</b><span>${c.desc}${prog}</span></div>
      </div>`;
    }).join('');
  }
  window.abreConquistas = () => {
    $c('inicio').classList.remove('aberta');
    tela.classList.remove('popup'); $c('conqVoltar').textContent = '← Menu';
    tela.classList.add('aberta'); desenha();
  };
  // aberta pelo "Ver lista" do aviso: por cima de tudo (no meio da partida, pausa o jogo) e o voltar só fecha
  function abrePopup() {
    if (estado === 'jogando' && typeof alternaPause === 'function') alternaPause();
    tela.classList.add('popup', 'aberta'); $c('conqVoltar').textContent = '← Voltar';
    desenha();
    try { bip(660, 0.05, 0.08, 'sine'); } catch (e) {}
  }
  tela.addEventListener('click', e => {
    if (e.target.id !== 'conqVoltar' && !(e.target === tela && tela.classList.contains('popup'))) return;
    if (tela.classList.contains('popup')) { tela.classList.remove('aberta', 'popup'); return; }
    tela.classList.remove('aberta'); try { atualizaMenu(); } catch (er) {} $c('inicio').classList.add('aberta');
  });
  const btn = document.createElement('button');
  btn.className = 'btnMenu'; btn.id = 'btnConquistas'; btn.textContent = '🏅 CONQUISTAS';
  const rk = $c('btnRanking') || $c('btnTutorial'); rk.parentNode.insertBefore(btn, rk.nextSibling);
  btn.addEventListener('click', () => { try { bip(660, 0.05, 0.08, 'sine'); } catch (e) {} abreConquistas(); });
  window._conquistas = { LISTA, abrePopup, feitas: () => feitas, zera: () => { feitas = {}; for (const k in cont) delete cont[k]; salva(); try { localStorage.removeItem(LS + '_cont'); } catch (e) {} } };
})();
