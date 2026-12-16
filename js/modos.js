// ================= Modo Normal: 20 noites num mapa (bolinhas ligadas, arrasta pra subir) =================
// Cada noite é mais difícil que a outra e a 7 é o caos. As melhorias ficam salvas e,
// se perder, é só tentar a mesma noite de novo (o progresso do Modo Infinito fica separado).
(() => {
  const $n = id => document.getElementById(id);
  // [título, o que tem de novo, personagens apresentados]
  const NOITES = [
    ['Primeira noite', 'Um irmão de cada vez pedindo músicas, avisos e microfone.', ['josi', 'ant', 'eli']],
    ['Microfonia', 'O som começa a apitar. Abaixe o volume rapidinho!', []],
    ['Tela azul', 'O computador trava: segure o botão pra religar. E chegam vídeos do Ancião Filipe e a Adoração Infantil da Irmã Simone.', ['fil', 'sim']],
    ['O pendrive', 'O Pastor Neuber chega com um pendrive pra passar no telão.', ['neu']],
    ['Tem alguém na janela', 'O Luis Augusto aparece na janela. Feche antes que ele entre!', ['luiz']],
    ['Cabos', 'Um cabo se solta debaixo da mesa. Ligue as cores certas.', []],
    ['Interferência', 'Chiado nos microfones. O Ancião Valdir também pede vídeos. E a Juju quer que você anote o número dela!', ['val', 'juju']],
    ['O halter', 'O Alessandro sobe atrás da mesa e quer que você conte as repetições.', ['maromba']],
    ['Seu Manoel', 'Ele vem reclamar da vida e você tem que ouvir.', ['manoel']],
    ['Projetor', 'O projetor perde o sinal. Reinicie o HDMI. E o Maurício vem "ajudar" mexendo em tudo!', ['mauricio']],
    ['Música sozinha', 'O computador dispara música sem ninguém pedir.', []],
    ['A ata', 'A Bia pede a leitura da ata no computador.', ['bia']],
    ['Propagandas', 'Propagandas pulam na tela do computador. Feche todas!', []],
    ['Fila impaciente', 'Quem espera na fila perde a paciência. E chegam visitas inesperadas.', []],
    ['Anthony', 'Uma criança corre até a mesa e bagunça tudo.', ['kid']],
    ['Frequência', 'O aparelho em cima dos receptores dispara. Arraste a manete até ficar no verde!', []],
    ['Blecaute', 'A luz cai e só dá pra ver o meio da tela.', []],
    ['De olho', 'O Ancião Filipe vem fiscalizar a mesa. Nada de bagunça!', ['fil']],
    ['Pedido duplo', 'A Irmã Cleusa pede duas coisas de uma vez: hino E microfone.', []],
    ['CAOS TOTAL', 'Um encontro de outra época...', ['ellen']],
  ];
  window.NOITES_INFO = NOITES;
  const zerou = () => { try { return localStorage.getItem('sono_n_zerou') === '1'; } catch (e) { return false; } };
  const segNoite = n => 40 + (n - 1) * 5;

  // fotos dos personagens (o Seu Manoel é feito de camadas)
  const FOTO = () => ({
    josi: FOTOS_HOMEM.sara, juju: FOTOS_HOMEM.juju, mauricio: FOTOS_HOMEM.mau, ant: FOTOS_HOMEM.ant, eli: FOTOS_HOMEM.eli, fil: FOTOS_HOMEM.fil, val: FOTOS_HOMEM.val,
    ellen: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2MCAxMDAiPjxnIGZpbGw9IiMwMDAiPjxlbGxpcHNlIGN4PSIzMCIgY3k9IjEwLjUiIHJ4PSI1LjYiIHJ5PSI3Ii8+PGVsbGlwc2UgY3g9IjMwIiBjeT0iOC42IiByeD0iNi4zIiByeT0iNi42Ii8+PHJlY3QgeD0iMjcuNCIgeT0iMTUiIHdpZHRoPSI1LjIiIGhlaWdodD0iNiIvPjxwYXRoIGQ9Ik0zMCAxOS41IEMzNSAxOS41IDQwIDIxIDQyLjUgMjMuNSBDNDUuNSAyNyA0Ni41IDM0IDQ2IDQyIEM0NS42IDQ4IDQ1LjUgNTIgNDUgNTUgTDQyIDU1LjUgQzQxLjggNTAgNDEuNSA0NCA0MC41IDM5IEwzNyA0NCBDMzYgNDUgMzUgNDUuNSAzNCA0NS41IEwyNiA0NS41IEMyNCA0NS41IDIyLjUgNDQgMjEuNSA0MiBDMTkuNSA0NCAxNy41IDQ0LjUgMTYgNDMuNSBDMTQuNSA0MCAxNC41IDMzIDE2IDI3LjUgQzE3IDI0IDIwIDIxIDI0IDIwIEMyNiAxOS42IDI4IDE5LjUgMzAgMTkuNSBaIi8+PHBhdGggZD0iTTE2IDQyIEMxOSA0NiAyNCA0NSAyNyA0MiBMMjggNDQuNSBDMjQgNDggMTggNDggMTUgNDUgWiIvPjxlbGxpcHNlIGN4PSI0My42IiBjeT0iNTciIHJ4PSIyIiByeT0iMi42Ii8+PHBhdGggZD0iTTI0LjUgNDQgTDM1LjUgNDQgQzM4IDQ3IDQyIDU0IDQ1IDYyIEM0OSA3MiA1MiA4MyA1NC41IDk3IEM0NiA5OS41IDE0IDk5LjUgNS41IDk3IEM4IDgzIDExIDcyIDE1IDYyIEMxOCA1NCAyMiA0NyAyNC41IDQ0IFoiLz48L2c+PC9zdmc+',   // só a silhueta, por enquanto
    sim: FOTOS_HOMEM.sim, neu: FOTOS_HOMEM.neu, luiz: FOTOS_HOMEM.pose1, bia: FOTOS_HOMEM.bia, kid: FOTOS_HOMEM.kidf,
    maromba: typeof FOTO_MAROMBA !== 'undefined' ? FOTO_MAROMBA : '',
    manoel: typeof FOTO_RECL !== 'undefined' ? [FOTO_RECL.corpo, FOTO_RECL.bracoE, FOTO_RECL.bracoD, FOTO_RECL.maxilar] : [],
  });
  const boneco = id => {
    const f = FOTO()[id]; if (!f || !f.length) return '';
    return Array.isArray(f) ? `<span class="mpBon larga b-${id}">${f.map(u => `<img src="${u}" alt="">`).join('')}</span>` : `<span class="mpBon b-${id}"><img src="${f}" alt=""></span>`;
  };

  // descrições misteriosas (aparecem ao tocar numa noite trancada; não contam o que vai acontecer)
  const MISTERIO = [
    'O primeiro culto. Tudo parece calmo... por enquanto.',
    'Um apito agudo ecoa pelas caixas de som.',
    'A programação do culto vai ficar mais cheia.',
    'Alguém importante traz algo no bolso.',
    'Tem alguém lá fora. Observando.',
    'Algo se solta onde ninguém está olhando.',
    'Um chiado estranho no ar...',
    'Alguém muito forte vem pedir sua ajuda.',
    'Um irmão com MUITA coisa pra contar.',
    'A tela pode te deixar na mão.',
    'O computador parece ter vontade própria.',
    'Papelada. Muita papelada.',
    'Atenção, irmãos, um comunicado importante...',
    'Nem todo mundo tem paciência pra esperar.',
    'Passos pequenos e rápidos pelo corredor.',
    'Azul. Tudo azul.',
    'E se as luzes se apagarem?',
    'Alguém está de olho em você.',
    'Duas coisas ao mesmo tempo.',
    'Um encontro de outra época...',
  ];
  // progresso (%) da noite em que você perdeu: guarda o melhor de cada noite
  // estrelas: pela paciência da igreja no fim da noite (85%+ = 3, 40%+ = 2, menos = 1); guarda a melhor
  const estrelasDe = pac => pac >= 85 ? 3 : pac >= 40 ? 2 : 1;
  const leEstrelas = () => { try { return JSON.parse(localStorage.getItem('sono_n_estrelas') || '{}') || {}; } catch (e) { return {}; } };
  const estrelasHTML = (n, cls = '') => `<span class="estrelas ${cls}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'cheia' : 'vazia'}">★</i>`).join('')}</span>`;
  // anel da noite: 1 estrela verde, 2 roxo, 3 dourado com um brilho passando de tempos em tempos
  // 4 = noite PERFEITA (terminou com 100% de paciência): anel arco-íris, bolinha furta-cor e brilhinhos
  const brilhinhos = () => [0, 1, 2, 3, 4].map(k => `<i class="mpFaisca" style="--a:${k * 72 + Math.random() * 30}deg;animation-delay:-${(Math.random() * 2).toFixed(2)}s">✦</i>`).join('');
  const anelHTML = (est, pct) => `<svg class="mpAnel${est ? ' verde est' + est : ''}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" class="fundo"/><circle cx="50" cy="50" r="45" class="cheio" style="stroke-dasharray:${(pct * 282.7).toFixed(1)} 400"/>${est >= 3 ? `<circle cx="50" cy="50" r="45" class="brilho" style="animation-delay:-${(Math.random() * 3.5).toFixed(2)}s"/>` : ''}</svg>`;
  const lePct = () => { try { return JSON.parse(localStorage.getItem('sono_n_prog') || '{}') || {}; } catch (e) { return {}; } };
  const gravaPct = o => { try { localStorage.setItem('sono_n_prog', JSON.stringify(o)); } catch (e) {} };
  // quanto da noite (tempo de verdade) já tinha passado
  function fracNoite(n, min) {
    const main = segNoite(n), fin = 30, tot = main + fin, corte = DURACAO - MIN_FINAIS;
    const seg = min < corte ? min / corte * main : main + Math.min(1, (min - corte) / MIN_FINAIS) * fin;
    return { frac: Math.max(0, Math.min(1, seg / tot)), seg, tot };
  }

  const tela = document.createElement('div');
  tela.className = 'tela capa'; tela.id = 'noites';
  tela.innerHTML = `<div class="mpScroll" id="mpScroll"><div class="mapa" id="mapaNoites"></div></div>
    <div class="mpTopo">
      <div class="mpTit"><b>MODO NORMAL</b><small>20 noites · perdeu? tenta de novo</small></div>
      <button id="noitesLoja" class="mpLojaBtn">🛒 Loja<small><i class="moedaIc"></i> <b id="mpMoedas">0</b></small></button>
      <button id="noitesVoltar" class="btnSecundario">← Menu</button>
    </div>
    <div class="mpDica">arraste pra cima ↑</div>`;
  document.body.appendChild(tela);
  const scroll = tela.querySelector('#mpScroll'), mapa = tela.querySelector('#mapaNoites');

  // ---------- cenário: cada 5 noites é uma paisagem diferente ----------
  const BIOMAS = [
    { chao: '#5fd068', chao2: '#3fb950', arv: ['pinheiro', 'redonda', 'redonda', 'flor', 'flor', 'pedra'], folha: ['#22c55e', '#16a34a'], folha2: ['#4ade80', '#15803d'] },
    { chao: '#e8a05a', chao2: '#d4843f', arv: ['redonda', 'redonda', 'pinheiro', 'pedra', 'cogumelo'], folha: ['#f97316', '#c2410c'], folha2: ['#facc15', '#ca8a04'] },
    { chao: '#e7b26a', chao2: '#d49a52', arv: ['cacto', 'cacto', 'palmeira', 'pedra', 'pedra'], folha: ['#16a34a', '#166534'], folha2: ['#22c55e', '#15803d'] },
    { chao: '#9ec5e8', chao2: '#86b1db', arv: ['pinheiroNeve', 'pinheiroNeve', 'pedraNeve', 'boneco'], folha: ['#0f766e', '#115e59'], folha2: ['#14b8a6', '#0f766e'] },
    { chao: '#7c3a5c', chao2: '#5b2747', arv: ['seca', 'seca', 'pedraEsc', 'cruz'], folha: ['#1c1917', '#0c0a09'], folha2: ['#292524', '#1c1917'] },
  ];
  const biomaDe = n => BIOMAS[Math.min(4, Math.floor((n - 1) / 5))];
  // números "aleatórios" que são sempre os mesmos (o cenário não muda toda vez que abre)
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function enfeite(tipo, x, y, s, b, r) {
    const [c1, c2] = r() < 0.5 ? b.folha : b.folha2;
    const sombra = `<ellipse cx="${x}" cy="${y}" rx="${16 * s}" ry="${5 * s}" fill="#0003"/>`;
    const tronco = `<rect x="${x - 3 * s}" y="${y - 14 * s}" width="${6 * s}" height="${14 * s}" fill="#7c4a1e"/><rect x="${x}" y="${y - 14 * s}" width="${3 * s}" height="${14 * s}" fill="#5c3410"/>`;
    const pin = (cor1, cor2, neve) => {
      let g = '';
      for (let k = 0; k < 3; k++) {
        const yy = y - 12 * s - k * 13 * s, w = (17 - k * 4) * s, h = 22 * s;
        g += `<polygon points="${x - w},${yy} ${x},${yy - h} ${x},${yy}" fill="${cor1}"/><polygon points="${x},${yy} ${x},${yy - h} ${x + w},${yy}" fill="${cor2}"/>`;
        if (neve) g += `<polygon points="${x - w * 0.45},${yy - h * 0.55} ${x},${yy - h} ${x + w * 0.45},${yy - h * 0.55} ${x},${yy - h * 0.62}" fill="#fff"/>`;
      }
      return sombra + tronco + g;
    };
    switch (tipo) {
      case 'pinheiro': return pin(c1, c2);
      case 'pinheiroNeve': return pin(c1, c2, true);
      case 'redonda': return sombra + tronco + `<circle cx="${x}" cy="${y - 28 * s}" r="${17 * s}" fill="${c2}"/><path d="M${x} ${y - 45 * s} a${17 * s} ${17 * s} 0 0 0 0 ${34 * s} z" fill="${c1}"/><circle cx="${x - 7 * s}" cy="${y - 35 * s}" r="${5 * s}" fill="#fff3"/>`;
      case 'flor': { const cs = ['#f472b6', '#facc15', '#fff', '#a78bfa', '#fb7185']; let g = ''; for (let k = 0; k < 4; k++) { const fx = x + (r() - 0.5) * 30 * s, fy = y - r() * 10 * s; g += `<line x1="${fx}" y1="${fy}" x2="${fx}" y2="${fy - 8 * s}" stroke="#15803d" stroke-width="${1.6 * s}"/><circle cx="${fx}" cy="${fy - 9 * s}" r="${3.2 * s}" fill="${cs[Math.floor(r() * cs.length)]}"/>`; } return g; }
      case 'pedra': case 'pedraNeve': case 'pedraEsc': {
        const [a, bb] = tipo === 'pedraEsc' ? ['#57534e', '#292524'] : tipo === 'pedraNeve' ? ['#94a3b8', '#64748b'] : ['#cbd5e1', '#94a3b8'];
        return sombra + `<polygon points="${x - 14 * s},${y} ${x - 8 * s},${y - 13 * s} ${x + 2 * s},${y - 16 * s} ${x + 2 * s},${y}" fill="${a}"/><polygon points="${x + 2 * s},${y} ${x + 2 * s},${y - 16 * s} ${x + 12 * s},${y - 9 * s} ${x + 15 * s},${y}" fill="${bb}"/>` + (tipo === 'pedraNeve' ? `<polygon points="${x - 8 * s},${y - 13 * s} ${x + 2 * s},${y - 16 * s} ${x + 12 * s},${y - 9 * s} ${x + 2 * s},${y - 11 * s}" fill="#fff"/>` : '');
      }
      case 'cogumelo': return sombra + `<rect x="${x - 3 * s}" y="${y - 10 * s}" width="${6 * s}" height="${10 * s}" fill="#fef3c7"/><path d="M${x - 11 * s} ${y - 9 * s} q${11 * s} ${-16 * s} ${22 * s} 0 z" fill="#dc2626"/><circle cx="${x - 4 * s}" cy="${y - 13 * s}" r="${2 * s}" fill="#fff"/><circle cx="${x + 4 * s}" cy="${y - 12 * s}" r="${1.6 * s}" fill="#fff"/>`;
      case 'cacto': return sombra + `<rect x="${x - 5 * s}" y="${y - 38 * s}" width="${10 * s}" height="${38 * s}" rx="${5 * s}" fill="${c1}"/><rect x="${x}" y="${y - 38 * s}" width="${5 * s}" height="${38 * s}" rx="${3 * s}" fill="${c2}"/><path d="M${x - 5 * s} ${y - 20 * s} h${-8 * s} v${-10 * s}" stroke="${c1}" stroke-width="${6 * s}" fill="none" stroke-linecap="round"/><path d="M${x + 5 * s} ${y - 26 * s} h${8 * s} v${-9 * s}" stroke="${c2}" stroke-width="${6 * s}" fill="none" stroke-linecap="round"/>`;
      case 'palmeira': return sombra + `<path d="M${x} ${y} q${4 * s} ${-22 * s} ${-2 * s} ${-44 * s}" stroke="#a16207" stroke-width="${5 * s}" fill="none"/>` + [[-1, -0.2], [1, -0.1], [-0.7, 0.5], [0.8, 0.5], [0, -0.8]].map(([dx, dy]) => `<path d="M${x - 2 * s} ${y - 44 * s} q${dx * 14 * s} ${(dy * 14 - 10) * s} ${dx * 26 * s} ${(dy * 20 + 6) * s}" stroke="${dx < 0 ? c1 : c2}" stroke-width="${6 * s}" fill="none" stroke-linecap="round"/>`).join('');
      case 'boneco': return sombra + `<circle cx="${x}" cy="${y - 9 * s}" r="${9 * s}" fill="#fff"/><circle cx="${x}" cy="${y - 24 * s}" r="${6.5 * s}" fill="#fff"/><polygon points="${x},${y - 25 * s} ${x + 9 * s},${y - 23 * s} ${x},${y - 22 * s}" fill="#f97316"/><circle cx="${x - 2 * s}" cy="${y - 27 * s}" r="${1.2 * s}" fill="#111"/>`;
      case 'seca': return sombra + `<path d="M${x} ${y} l0 ${-30 * s} m0 ${10 * s} l${-10 * s} ${-12 * s} m${10 * s} ${4 * s} l${9 * s} ${-14 * s} m${-9 * s} ${-2 * s} l${-5 * s} ${-9 * s}" stroke="#1c1917" stroke-width="${3.5 * s}" fill="none" stroke-linecap="round"/>`;
      case 'cruz': return sombra + `<rect x="${x - 2.5 * s}" y="${y - 26 * s}" width="${5 * s}" height="${26 * s}" fill="#44403c"/><rect x="${x - 9 * s}" y="${y - 20 * s}" width="${18 * s}" height="${5 * s}" fill="#57534e"/>`;
    }
    return '';
  }
  // distância de um ponto até o caminho (pra não pôr árvore em cima da estrada)
  function pertoDoCaminho(px, py, amostras, lim) { for (const [x, y] of amostras) if (Math.abs(x - px) < lim && Math.abs(y - py) < lim) return true; return false; }

  // bandeira de "fulano está aqui" na noite atual (dá pra desligar nas configurações)
  const bandeiraOn = () => { try { return localStorage.getItem('sono_bandeira') !== '0'; } catch (e) { return true; } };
  window.bandeiraMapa = v => { if (v != null) { try { localStorage.setItem('sono_bandeira', v ? '1' : '0'); } catch (e) {} } return bandeiraOn(); };
  const escapa = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // as bandeiras ficam em cima da bolinha, do lado do texto (do outro lado ficam os personagens)
  const ladoDe = n => XS[(n - 1) % 4] > 0.5 ? 'esq' : 'dir';
  function bandeira(x, y, lado) {
    let nick = ''; try { nick = (localStorage.getItem('sono_nick') || '').trim(); } catch (e) {}
    const ini = nick ? escapa([...nick][0].toUpperCase()) : '★';
    return `<div class="mpBandeira ${lado || 'dir'}" style="left:${x}px;top:${y}px"><span class="mbTxt">${nick ? `<b>${escapa(nick)}</b> está aqui` : 'Você está aqui'}</span><i class="mbMastro"></i><i class="mbPano">${ini}</i></div>`;
  }
  // bandeiras dos outros jogadores (quem tem nick no ranking), cada uma na noite em que a pessoa está
  const CORES_BAND = ['#3b82f6', '#22c55e', '#a855f7', '#f59e0b', '#ec4899', '#14b8a6', '#f97316', '#6366f1'];
  const corDe = id => CORES_BAND[[...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % CORES_BAND.length];
  let outros = [];
  function colocaOutros() {
    mapa.querySelectorAll('.mpOutros').forEach(e => e.remove());
    if (!bandeiraOn() || !posicoes.length) return;
    const porNoite = {};
    outros.forEach(o => { (porNoite[o.noite] = porNoite[o.noite] || []).push(o); });
    Object.keys(porNoite).forEach(n => {
      const p = posicoes[n - 1]; if (!p) return;
      const l = porNoite[n], mostra = l.slice(0, 3), resto = l.length - mostra.length;
      const nomes = mostra.map(o => `<b>${escapa(o.nick)}</b>`).join(', ') + (resto > 0 ? ` <small>+${resto}</small>` : '');
      const eu = mapa.querySelector(`.mpBola[data-n="${n}"].atual`) && mapa.querySelector('.mpBandeira');
      mapa.insertAdjacentHTML('beforeend', `<div class="mpOutros ${ladoDe(+n)}${eu ? ' comEu' : ''}" style="left:${p.x}px;top:${p.y}px">
        <span class="moTxt">${nomes} ${l.length > 1 ? 'estão' : 'está'} aqui</span>
        ${mostra.map((o, k) => `<i class="moBand" style="--k:${k};--c:${corDe(o.id)}"><i class="mbMastro"></i><i class="mbPano">${escapa([...o.nick][0].toUpperCase())}</i></i>`).join('')}
      </div>`);
    });
  }
  function buscaOutros() {
    if (!window._jogadoresMapa || !bandeiraOn()) return;
    _jogadoresMapa().then(l => { outros = l || []; if (tela.classList.contains('aberta')) colocaOutros(); }).catch(() => {});
  }
  const SP = 150, PAD_TOPO = 120, PAD_BAIXO = 110, XS = [0.5, 0.72, 0.5, 0.28];
  let posicoes = [], W = 0, H = 0;
  // maxVis: até que noite mostrar liberada (pra animação de desbloqueio começar "antes")
  function desenha(maxVis, feitaAte) {
    if (modoJogo !== 'normal') carregaModo('normal');
    const max = maxVis || Math.min(NOITES_NORMAL, noiteMax), z = zerou() && !maxVis;
    const prog = lePct(), estr = leEstrelas();
    const mm = $n('mpMoedas'); if (mm) mm.textContent = moedas;
    W = mapa.clientWidth || 500; H = PAD_TOPO + PAD_BAIXO + (NOITES.length - 1) * SP;
    const colW = Math.min(600, W), x0 = (W - colW) / 2;
    mapa.style.height = H + 'px';
    posicoes = NOITES.map((_, i) => ({ x: x0 + XS[i % 4] * colW, y: PAD_TOPO + (NOITES.length - 1 - i) * SP }));
    // chão: uma faixa de cor por paisagem, misturando de leve
    const yDe = n => PAD_TOPO + (NOITES.length - n) * SP;
    mapa.style.background = `linear-gradient(to bottom, ${BIOMAS.map((b, k) => k).reverse().map(k => { const b = BIOMAS[k], ini = yDe(k * 5 + 5.5), fim = yDe(k * 5 + 0.5); return `${b.chao} ${Math.max(0, ini + 50)}px, ${b.chao2} ${(ini + fim) / 2}px, ${b.chao} ${Math.min(H, fim - 50)}px`; }).join(', ')})`;
    // o caminho (estrada com borda, parece em relevo)
    const amostras = [];
    let estrada = '', ouro = '', pont = '';
    for (let i = 0; i < NOITES.length - 1; i++) {
      const a = posicoes[i], b = posicoes[i + 1];
      const d = `M${a.x},${a.y} C${a.x},${a.y - SP * 0.55} ${b.x},${b.y + SP * 0.55} ${b.x},${b.y}`;
      for (let k = 0; k <= 10; k++) { const t = k / 10, mt = 1 - t; amostras.push([mt * mt * mt * a.x + 3 * mt * mt * t * a.x + 3 * mt * t * t * b.x + t * t * t * b.x, mt * mt * mt * a.y + 3 * mt * mt * t * (a.y - SP * 0.55) + 3 * mt * t * t * (b.y + SP * 0.55) + t * t * t * b.y]); }
      estrada += `<path d="${d}"/>`;
      if (i + 1 < (feitaAte || max)) ouro += `<path d="${d}" data-seg="${i + 1}"/>`; else pont += `<path d="${d}" data-seg="${i + 1}"/>`;
    }
    // enfeites espalhados (sempre os mesmos)
    const r = rng(77);
    let deco = '';
    const lista = [];
    for (let y = 30; y < H - 10; y += 34) {
      const n = Math.max(1, Math.min(20, Math.round(NOITES.length - (y - PAD_TOPO) / SP))), b = biomaDe(n);
      for (let k = 0; k < Math.max(3, Math.round(W / 170)); k++) {
        const x = r() * W, yy = y + r() * 30;
        if (pertoDoCaminho(x, yy, amostras, 34)) continue;
        if (posicoes.some(p => Math.abs(p.x - x) < 70 && Math.abs(p.y - yy) < 55)) continue;
        lista.push([yy, enfeite(b.arv[Math.floor(r() * b.arv.length)], x, yy, 0.75 + r() * 0.6, b, r)]);
      }
    }
    lista.sort((a, c) => a[0] - c[0]).forEach(e => { deco += e[1]; });
    const lw = Math.min(250, colW * 0.4);
    mapa.innerHTML = `<svg class="mpCenario" width="${W}" height="${H}">${deco}</svg>
      <svg class="mpLinhas" width="${W}" height="${H}"><g class="mpEstrSombra">${estrada}</g><g class="mpEstrBorda">${estrada}</g><g class="mpEstr">${estrada}</g><g class="mpOuro">${ouro}</g><g class="mpPont">${pont}</g></svg>
      <div class="mpNevoa" style="height:${Math.max(0, (posicoes[Math.min(max, NOITES.length - 1)] || posicoes[NOITES.length - 1]).y + (max >= NOITES.length ? -9999 : SP * 0.5))}px"></div>` + NOITES.map(([titulo, desc, quem], i) => {
      const enig = i + 1 === NOITES_NORMAL && window._ellen && _ellen.travado();   // na etapa do enigma a noite 20 vira um '?'
      const n = i + 1, aberta = n <= max, feita = n < (feitaAte || max) || (n === NOITES_NORMAL && z), atual = n === max && !feita;
      const { x, y } = posicoes[i], ladoTxt = XS[i % 4] > 0.5 ? 'esq' : 'dir';
      const txtX = ladoTxt === 'dir' ? x + 48 : x - 48 - lw;
      const bonX = ladoTxt === 'dir' ? x - 40 : x + 40;
      const pct = feita ? 1 : atual && prog[n] ? prog[n] : 0;   // concluída: anel cheio (verde)
      const anel = pct ? anelHTML(feita ? estr[n] || 1 : 0, pct) : '';
      const perf = feita && estr[n] === 4;
      return `<button class="noiteItem mpBola${aberta ? '' : ' trancada'}${feita ? ' feita' : ''}${perf ? ' perfeito' : ''}${atual ? ' atual' : ''}${n === NOITES_NORMAL ? ' caos' : ''}${enig ? ' enigma' : ''}" data-n="${n}" style="left:${x}px;top:${y}px">
          ${enig ? '' : anel}${perf && !enig ? brilhinhos() : ''}<span class="niNum">${enig ? '?' : n}</span>${enig ? '' : !aberta ? '<i class="mpCad">🔒</i>' : feita ? '<i class="mpOk">✓</i>' : ''}
        </button>
        ${feita && !enig ? `<div class="mpEstrelas${perf ? ' perf' : ''}" data-n="${n}" style="left:${x}px;top:${y + 50}px">${estrelasHTML(estr[n] || 0)}</div>` : ''}
        <div class="mpTxt ${ladoTxt}${aberta ? '' : ' tranc'}${atual ? ' atual' : ''}" data-n="${n}" style="left:${txtX}px;top:${y}px;width:${lw}px">
          <b>${enig ? '? ? ?' : `Noite ${n} · ${aberta ? titulo : '???'}`}</b>
          <span>${enig ? 'Algo aqui ficou… diferente. ✦' : aberta ? (n === 1 || n === NOITES_NORMAL ? '' : '🆕 ') + desc : `Toque no cadeado pra ver uma pista 🔍`}</span>
          <small>⏱ ${segNoite(n)}s + final</small>
          ${window.ajudDaNoite ? ajudDaNoite(n, feita) : ''}
        </div>
        ${atual && bandeiraOn() ? bandeira(x, y, ladoTxt) : ''}
        ${quem.length ? `<div class="mpBons ${ladoTxt === 'dir' ? 'esq' : 'dir'}${aberta && !quem.includes('ellen') ? '' : ' sombra'}" style="left:${bonX}px;top:${y}px">${quem.map(boneco).join('')}</div>` : ''}`;
    }).join('') + '<div class="mpPista" id="mpPista"></div>';
    colocaOutros();
  }
  function centra(n, suave) {
    const p = posicoes[(n || Math.min(NOITES_NORMAL, noiteMax)) - 1];
    if (p) scroll.scrollTo({ top: p.y - scroll.clientHeight / 2, behavior: suave ? 'smooth' : 'auto' });
  }
  const centraAtual = () => centra();
  addEventListener('resize', () => { if (tela.classList.contains('aberta') && !animando) { desenha(); } });
  // arrastar com o mouse (no dedo a rolagem já é nativa)
  let arr = null, arrastou = false, animando = false;
  scroll.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; arr = { y: e.clientY, top: scroll.scrollTop }; arrastou = false; });
  addEventListener('pointermove', e => {
    if (!arr) return;
    const d = e.clientY - arr.y;
    if (Math.abs(d) > 6) arrastou = true;
    if (arrastou) { scroll.scrollTop = arr.top - d; scroll.classList.add('arrastando'); }
  });
  addEventListener('pointerup', () => { arr = null; scroll.classList.remove('arrastando'); setTimeout(() => { arrastou = false; }, 0); });

  // ---------- pista de uma noite trancada ----------
  let tPista = 0;
  function mostraPista(n) {
    const p = posicoes[n - 1], el = $n('mpPista'); if (!p || !el) return;
    el.innerHTML = `<b>🔒 Noite ${n}</b><span>${MISTERIO[n - 1]}</span><small>Vença a noite ${n - 1} pra liberar</small>`;
    const w = Math.min(260, W - 20);
    el.style.width = w + 'px';
    el.style.left = Math.max(10, Math.min(W - w - 10, p.x - w / 2)) + 'px';
    el.style.top = (p.y - 48) + 'px';
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    const b = mapa.querySelector(`.mpBola[data-n="${n}"]`);
    if (b) { b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme'); }
    try { bip(220, 0.06, 0.08, 'square'); setTimeout(() => bip(180, 0.08, 0.06, 'square'), 70); } catch (e) {}
    clearTimeout(tPista); tPista = setTimeout(() => el.classList.remove('on'), 4200);
  }

  // ---------- sons: riser (vai crescendo) e a explosão ----------
  function riser(dur) {
    try {
      iniciaAudio(); const c = ctxAudio; if (!c) return; const t = c.currentTime;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + dur); g.connect(master);
      [0, 7, 12].forEach((sem, k) => {
        const o = c.createOscillator(); o.type = k ? 'sawtooth' : 'square';
        o.frequency.setValueAtTime(110 * Math.pow(2, sem / 12), t); o.frequency.exponentialRampToValueAtTime(880 * Math.pow(2, sem / 12), t + dur);
        const gg = c.createGain(); gg.gain.value = 0.12; o.connect(gg); gg.connect(g); o.start(t); o.stop(t + dur + 0.02);
      });
      const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = c.createBufferSource(), f = c.createBiquadFilter(); n.buffer = buf; f.type = 'bandpass'; f.Q.value = 3;
      f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(6000, t + dur);
      const gn = c.createGain(); gn.gain.value = 0.5; n.connect(f); f.connect(gn); gn.connect(g); n.start(t);
    } catch (e) {}
  }
  function estoura() {
    try {
      const c = ctxAudio; if (!c) return; const t = c.currentTime, dur = 0.9;
      const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
      const n = c.createBufferSource(), gn = c.createGain(); n.buffer = buf; gn.gain.value = 0.7; n.connect(gn); gn.connect(master); n.start(t);
      const o = c.createOscillator(), go = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.6);
      go.gain.setValueAtTime(0.6, t); go.gain.exponentialRampToValueAtTime(0.001, t + 0.7); o.connect(go); go.connect(master); o.start(t); o.stop(t + 0.75);
      [784, 1047, 1319, 1568].forEach((f, k) => setTimeout(() => bip(f, 0.14, 0.1, 'triangle'), 250 + k * 90));
    } catch (e) {}
  }
  function particulas(x, y, cores, qtd) {
    for (let k = 0; k < qtd; k++) {
      const p = document.createElement('i'); p.className = 'mpFaisca';
      const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 140;
      p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.background = cores[k % cores.length];
      p.style.setProperty('--dx', Math.cos(a) * v + 'px'); p.style.setProperty('--dy', Math.sin(a) * v + 'px');
      mapa.appendChild(p); setTimeout(() => p.remove(), 1000);
    }
  }
  const espera = ms => new Promise(r => setTimeout(r, ms));
  // ---------- as ofertas ganhas saem da bolinha da noite e voam até a loja, e o número vai subindo ----------
  async function animaOfertas(n) {
    const g = window._ultimoGanho; window._ultimoGanho = null;
    const mm = $n('mpMoedas'), loja = $n('noitesLoja');
    if (!g || !mm || !loja) return;
    mm.textContent = g.antes;
    const bola = mapa.querySelector(`.mpBola[data-n="${n}"]`);
    if (!bola || g.depois === g.antes) { mm.textContent = moedas; return; }
    await espera(250);
    const rb = bola.getBoundingClientRect(), rl = loja.getBoundingClientRect();
    const x0 = rb.left + rb.width / 2, y0 = rb.top + rb.height / 2, x1 = rl.left + rl.width / 2, y1 = rl.top + rl.height / 2;
    const qtd = Math.max(4, Math.min(18, Math.round(Math.abs(g.depois - g.antes) / 6)));
    let chegaram = 0;
    const mostra = v => { mm.textContent = v; };
    await new Promise(ok => {
      for (let k = 0; k < qtd; k++) setTimeout(() => {
        const c = document.createElement('div'); c.className = 'mpOferta'; c.innerHTML = '<i class="moedaIc"></i>';
        c.style.left = x0 + 'px'; c.style.top = y0 + 'px'; document.body.appendChild(c);
        // espalha um pouco ao sair, depois faz uma curva até a loja
        const ox = (Math.random() - 0.5) * 120, oy = -40 - Math.random() * 70, dur = 650 + Math.random() * 200;
        const anim = c.animate([
          { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
          { transform: `translate(calc(-50% + ${ox}px),calc(-50% + ${oy}px)) scale(1.15)`, opacity: 1, offset: 0.3 },
          { transform: `translate(calc(-50% + ${x1 - x0}px),calc(-50% + ${y1 - y0}px)) scale(.6)`, opacity: 1 }
        ], { duration: dur, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' });
        anim.onfinish = () => {
          c.remove(); chegaram++;
          mostra(Math.round(g.antes + (g.depois - g.antes) * chegaram / qtd));
          try { bip(900 + chegaram * 40, 0.03, 0.06, 'square'); } catch (e) {}
          loja.classList.remove('pulsa'); void loja.offsetWidth; loja.classList.add('pulsa');
          if (chegaram === qtd) ok();
        };
      }, k * 70);
    });
    mostra(g.depois);
    try { bip(1320, 0.12, 0.1, 'triangle'); } catch (e) {}
    await espera(350);
  }
  // ---------- venceu uma noite: confere na bolinha, a estrada fica dourada e o cadeado da próxima explode ----------
  async function animaVitoria(n, repetida) {
    animando = true;
    const prox = n + 1, ultima = n >= NOITES_NORMAL || repetida;   // repetiu uma noite já vencida: a próxima já estava aberta
    if (repetida) desenha(); else desenha(ultima ? NOITES_NORMAL : n, n);   // ainda sem o confere e com a próxima trancada
    const bola = mapa.querySelector(`.mpBola[data-n="${n}"]`);
    if (bola) { bola.classList.remove('atual'); bola.classList.add('semOk'); }
    const mm0 = $n('mpMoedas'); if (mm0 && window._ultimoGanho) mm0.textContent = window._ultimoGanho.antes;
    centra(n);
    await espera(450);
    // confere
    if (bola) {
      bola.classList.add('feita', 'confere');
      const ok = document.createElement('i'); ok.className = 'mpOk grande'; ok.textContent = '✓'; bola.appendChild(ok);
      bola.querySelectorAll('.mpAnel').forEach(a => a.remove());
      bola.insertAdjacentHTML('afterbegin', anelHTML(leEstrelas()[n] || 1, 0));
      if (leEstrelas()[n] === 4) { bola.classList.add('perfeito'); bola.insertAdjacentHTML('beforeend', brilhinhos()); }
      const cc = bola.querySelector('.mpAnel .cheio');
      requestAnimationFrame(() => requestAnimationFrame(() => { cc.style.transition = 'stroke-dasharray .6s ease-out'; cc.style.strokeDasharray = '282.7 400'; }));
      particulas(posicoes[n - 1].x, posicoes[n - 1].y, ['#4ade80', '#bbf7d0', '#fff'], 16);
      try { okSom(); bip(988, 0.1, 0.12, 'triangle'); setTimeout(() => bip(1319, 0.16, 0.12, 'triangle'), 110); } catch (e) {}
    }
    await espera(700);
    await animaOfertas(n);
    if (repetida) { const topo = scroll.scrollTop; desenha(); scroll.scrollTop = topo; animando = false; return; }
    if (ultima) { particulas(posicoes[n - 1].x, posicoes[n - 1].y, ['#facc15', '#f472b6', '#60a5fa', '#4ade80'], 60); animando = false; return; }
    // a estrada até a próxima fica dourada
    const seg = mapa.querySelector(`.mpPont path[data-seg="${n}"]`);
    if (seg) {
      const L = seg.getTotalLength(); const g = mapa.querySelector('.mpOuro');
      const novo = seg.cloneNode(); novo.style.strokeDasharray = L; novo.style.strokeDashoffset = L; g.appendChild(novo);
      seg.remove();
      requestAnimationFrame(() => { novo.style.transition = 'stroke-dashoffset .7s ease-in-out'; novo.style.strokeDashoffset = 0; });
    }
    centra(prox, true);
    await espera(900);
    // cadeado: cresce, treme e explode
    const alvo = mapa.querySelector(`.mpBola[data-n="${prox}"]`), p = posicoes[prox - 1];
    const cad = document.createElement('div'); cad.className = 'mpCadeado'; cad.innerHTML = '<span class="arco"></span><span class="corpo"></span>';
    cad.style.left = p.x + 'px'; cad.style.top = p.y + 'px'; mapa.appendChild(cad);
    if (alvo) alvo.classList.add('carregando');
    riser(1.7);
    requestAnimationFrame(() => cad.classList.add('cresce'));
    await espera(1700);
    cad.classList.add('quebra');
    estoura();
    particulas(p.x, p.y, ['#facc15', '#fde047', '#fff', '#f97316'], 34);
    const flash = document.createElement('div'); flash.className = 'mpFlash'; tela.appendChild(flash); setTimeout(() => flash.remove(), 700);
    if (typeof shakeCamera === 'function') try { tela.animate([{ transform: 'translate(4px,-3px)' }, { transform: 'translate(-4px,3px)' }, { transform: 'none' }], 260); } catch (e) {}
    await espera(160);
    const topo = scroll.scrollTop;
    desenha();
    scroll.scrollTop = topo;
    const nova = mapa.querySelector(`.mpBola[data-n="${prox}"]`); if (nova) nova.classList.add('nasce');
    const txt = mapa.querySelector(`.mpTxt[data-n="${prox}"]`); if (txt) txt.classList.add('nasce');
    mapa.appendChild(cad);
    setTimeout(() => cad.remove(), 900);
    animando = false;
  }
  // ---------- perdeu: o anel azul enche até o melhor que você já fez ----------
  async function animaDerrota(n) {
    centra(n);
    const mm0 = $n('mpMoedas'); if (mm0 && window._ultimoGanho) mm0.textContent = window._ultimoGanho.antes;
    const c = mapa.querySelector(`.mpBola[data-n="${n}"] .mpAnel .cheio`);
    if (c) {
      const alvo = c.style.strokeDasharray; c.style.transition = 'none'; c.style.strokeDasharray = '0 400';
      requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transition = 'stroke-dasharray 1.1s ease-out'; c.style.strokeDasharray = alvo; }));
    }
    animando = true;
    await espera(1100);
    try { await animaOfertas(n); } finally { animando = false; }
  }
  // sempre que a tela abre, redesenha
  let anima = null;
  new MutationObserver(() => {
    if (!tela.classList.contains('aberta')) return;
    buscaOutros();
    const a = anima; anima = null;
    if (a && a.venceu) { animaVitoria(a.n, a.nova === false); return; }
    desenha(); centraAtual();
    if (a && a.perdeu) animaDerrota(a.n); else window._ultimoGanho = null;
  }).observe(tela, { attributes: true, attributeFilter: ['class'] });

  window.abreNoites = (comAnimacao) => {
    carregaModo('normal');
    estado = 'inicio';
    anima = comAnimacao || null;
    ['inicio', 'fim', 'loja'].forEach(id => { const e = $n(id); if (e) e.classList.remove('aberta'); });
    tela.classList.add('aberta');
    if (typeof atualizaSetas === 'function') atualizaSetas();
  };
  // ---------- fim de noite no Modo Normal: sem botões; toca pra ver tudo e volta pro mapa ----------
  const ehNormalFim = () => modoJogo === 'normal' && !modoTutorial && !window.modoCoop;
  const fimAntes = fim;
  fim = function (venceu) {
    const jogada = noite, min = minuto, maxAntes = noiteMax;
    const r = fimAntes.apply(this, arguments);
    if (!ehNormalFim()) return r;
    $n('btnDeNovo').style.display = 'none'; $n('btnFimMenu').style.display = 'none';
    const rel = $n('fimRelatorio');
    const prog = lePct();
    if (venceu) {
      delete prog[jogada]; gravaPct(prog);
      // venceu: o anel enche até 100% e vira "NOITE CONCLUÍDA" com o confere, e as estrelas acendem
      const tot = fracNoite(jogada, 0).tot;
      const pac = Math.round(paciencia), est = estrelasDe(pac), perfeita = pac >= 100, todas = leEstrelas();
      todas[jogada] = Math.max(perfeita ? 4 : est, todas[jogada] || 0);
      const melhorE = Math.min(3, todas[jogada]); try { localStorage.setItem('sono_n_estrelas', JSON.stringify(todas)); } catch (e) {}
      const bv = document.createElement('div'); bv.className = 'fimProg venceu';
      bv.innerHTML = `<div class="fpAnel"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="fundo"/><circle cx="50" cy="50" r="44" class="cheio"/></svg><b>0%</b><i class="fpOk">✓</i></div>
        <div class="fpTxt"><b class="fpTit">da noite concluída</b><span>⏱ Sobreviveu os <b>${Math.round(tot)}s</b> inteiros</span>
          ${estrelasHTML(0, 'fpEstrelas')}<small class="fpEstTxt">⛪ Paciência no fim: <b>${pac}%</b> · ${perfeita ? '<b class="fpPerf">🌈 100%! NOITE PERFEITA!</b>' : est === 3 ? 'perfeito!' : est === 2 ? `<b>85%</b> pra 3 estrelas` : `<b>40%</b> pra 2 estrelas`}${melhorE > est ? ` · seu melhor: ${melhorE}★` : ''}</small></div>`;
      bv._anima = async () => {
        const c = bv.querySelector('.cheio'), t = bv.querySelector('.fpAnel b'), t0 = performance.now(), dur = 1300;
        bv.classList.remove('pronto');
        await new Promise(ok => {
          const passo = agora => {
            const k = Math.min(1, (agora - t0) / dur), v = 1 - Math.pow(1 - k, 3);
            c.style.strokeDasharray = `${(v * 276.5).toFixed(1)} 400`; t.textContent = Math.floor(v * 100) + '%';
            if (Math.random() < 0.25) try { bip(400 + v * 700, 0.02, 0.04, 'square'); } catch (e) {}
            if (k < 1) requestAnimationFrame(passo); else ok();
          };
          requestAnimationFrame(passo);
        });
        t.textContent = '';
        bv.querySelector('.fpTit').textContent = '✅ NOITE CONCLUÍDA!';
        bv.classList.add('pronto');
        try { okSom(); bip(988, 0.1, 0.12, 'triangle'); setTimeout(() => bip(1319, 0.16, 0.12, 'triangle'), 110); } catch (e) {}
        // as estrelas acendem uma por uma
        const es = bv.querySelectorAll('.fpEstrelas i');
        es.forEach(e => { e.className = 'vazia'; });
        for (let i = 0; i < est; i++) {
          await new Promise(r => setTimeout(r, 380));
          es[i].className = 'cheia acende';
          try { bip([784, 988, 1319][i], 0.14, 0.11, 'triangle'); } catch (e) {}
        }
        bv.classList.add('est' + est);
        if (perfeita) { bv.classList.add('est4'); try { [1047, 1319, 1568, 2093].forEach((f, k) => setTimeout(() => bip(f, 0.12, 0.09, 'triangle'), 250 + k * 90)); } catch (e) {} }
      };
      rel.insertAdjacentElement('afterbegin', bv);
      if (jogada >= NOITES_NORMAL) rel.insertAdjacentHTML('afterbegin', '<div class="fmZerou">🏆 VOCÊ ZEROU O MODO NORMAL! 🏆<small>Sobreviveu às 20 noites.</small></div>');
      window._fimNormal = { venceu: true, n: jogada, nova: maxAntes <= jogada };
    } else {
      const { frac, seg, tot } = fracNoite(jogada, min);
      const melhor = Math.max(prog[jogada] || 0, frac), recorde = frac > (prog[jogada] || 0) + 0.001;
      prog[jogada] = +melhor.toFixed(3); gravaPct(prog);
      const pc = Math.floor(frac * 100);
      const bloco = document.createElement('div'); bloco.className = 'fimProg';
      bloco.innerHTML = `<div class="fpAnel"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="fundo"/><circle cx="50" cy="50" r="44" class="cheio"/></svg><b>0%</b></div>
        <div class="fpTxt"><b>da noite concluída</b><span>⏱ Sobreviveu <b>${Math.round(seg)}s</b> · faltaram <b>${Math.max(1, Math.round(tot - seg))}s</b></span>
        ${recorde && prog[jogada] ? `<em>🏅 Seu melhor nessa noite!</em>` : `<em class="cinza">Seu melhor: ${Math.floor(melhor * 100)}%</em>`}</div>`;
      bloco._anima = async () => {
        const c = bloco.querySelector('.cheio'), t = bloco.querySelector('.fpAnel b'), t0 = performance.now(), dur = 1300;
        await new Promise(ok => {
          const passo = agora => {
            const k = Math.min(1, (agora - t0) / dur), v = frac * (1 - Math.pow(1 - k, 3));
            c.style.strokeDasharray = `${(v * 276.5).toFixed(1)} 400`; t.textContent = Math.floor(v * 100) + '%';
            if (Math.random() < 0.25) try { bip(400 + v * 700, 0.02, 0.04, 'square'); } catch (e) {}
            if (k < 1) requestAnimationFrame(passo); else ok();
          };
          requestAnimationFrame(passo);
        });
        t.textContent = pc + '%';
      };
      rel.insertAdjacentElement('afterbegin', bloco);
      window._fimNormal = { perdeu: true, n: jogada };
    }
    return r;
  };
  // transição pro mapa (chamada pela tela de fim quando acabou de mostrar tudo)
  window._vaiProMapa = () => {
    const t = document.createElement('div'); t.className = 'mpTransicao'; document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('fecha'));
    try { bip(330, 0.12, 0.08, 'sine'); } catch (e) {}
    setTimeout(() => {
      const a = window._fimNormal; window._fimNormal = null;
      document.getElementById('fim').classList.remove('aberta', 'cine', 'sobe', 'tudo');
      abreNoites(a);
      t.classList.remove('fecha'); t.classList.add('abre');
      setTimeout(() => t.remove(), 650);
    }, 550);
  };
  // perdeu e quer jogar a mesma noite de novo, sem passar pelo mapa
  window._tentaDeNovo = () => {
    const a = window._fimNormal; window._fimNormal = null; window._ultimoGanho = null;
    const n = a && a.n ? a.n : noite;
    const t = document.createElement('div'); t.className = 'mpTransicao'; document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('fecha'));
    try { bip(523, 0.1, 0.08, 'triangle'); } catch (e) {}
    setTimeout(() => {
      document.getElementById('fim').classList.remove('aberta', 'cine', 'sobe', 'tudo');
      jogaNoite(n);
      t.classList.remove('fecha'); t.classList.add('abre');
      setTimeout(() => t.remove(), 650);
    }, 550);
  };
  window._mapa = { estrelasDe, leEstrelas, desenha, animaVitoria, mostraPista, fracNoite, lePct };   // pra testes

  function jogaNoite(n) {
    if (n === NOITES_NORMAL && window._ellen && _ellen.travado()) { carregaModo('normal'); noite = n; tela.classList.remove('aberta'); _ellen.entra(); return; }   // o enigma da Ellen
    carregaModo('normal');
    noite = n; salvaNoite();
    try { localStorage.setItem('sono_jogou', '1'); } catch (e) {}
    if (typeof entraTelaCheia === 'function') entraTelaCheia();
    tela.classList.remove('aberta');
    iniciaContagemRegressiva(false);
  }
  tela.addEventListener('click', e => {
    // a loja abre na hora, mesmo com a animação do mapa ainda rodando
    if (e.target.closest('#noitesLoja')) { carregaModo('normal'); abreLoja('noites'); return; }
    if (animando) return;
    const item = e.target.closest('.noiteItem');   // a descrição é só texto: não clica
    if (item) {
      if (arrastou) return;
      if (item.classList.contains('trancada')) { mostraPista(+item.dataset.n); return; }
      jogaNoite(+item.dataset.n); return;
    }
    if (e.target.closest('#noitesLoja')) { carregaModo('normal'); abreLoja('noites'); return; }
    if (e.target.id === 'noitesVoltar') {
      tela.classList.remove('aberta');
      atualizaMenu();
      $n('inicio').classList.add('aberta');
      return;
    }
    const pista = $n('mpPista'); if (pista) pista.classList.remove('on');
  });

  // botão do Modo Normal no menu
  $n('btnNormal').addEventListener('click', () => { bip(660, 0.05, 0.08, 'sine'); abreNoites(); });
  // o botão do Modo Infinito joga com o progresso do infinito (antes do clique normal do jogo)
  $n('inicio').addEventListener('click', e => { if (e.target.closest('#btnComecar')) carregaModo('infinito'); }, true);
  // o menu inicial mostra (e a loja dele mexe com) o Modo Infinito
  const menuOrig = window.atualizaMenu;
  window.atualizaMenu = () => { carregaModo('infinito'); menuOrig(); const mm = $n('menuMoedas'); if (mm) mm.textContent = moedas; };
  // no Modo Normal, "Menu" no fim da noite volta pra lista de noites
  $n('fim').addEventListener('click', e => {
    if (e.target.id !== 'btnFimMenu' || modoJogo !== 'normal' || window.modoCoop) return;
    e.stopImmediatePropagation();
    abreNoites();
  }, true);
  // "Jogar a primeira noite" no fim do tutorial começa o Modo Normal na noite 1
  $n('tutJogar').addEventListener('click', () => { carregaModo('normal'); noite = 1; salvaNoite(); }, true);
  // e o "Sair" do pause também
  const elP = $n('pauseMenu');
  if (elP) elP.addEventListener('click', e => {
    const b = e.target.closest('[data-sair]');
    if (!b || modoJogo !== 'normal' || modoTutorial) return;
    setTimeout(() => { if (estado === 'inicio') abreNoites(); }, 0);
  });
})();
