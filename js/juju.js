// ================= Juju e o número de telefone =================
// A Juju vem até a mesa e pede pra você ANOTAR O NÚMERO dela. Toque nela: abre o celular.
// Ela fala o número uma vez (dá pra pedir pra repetir só mais uma vez) e você digita no teclado.
// É meio difícil: acertou, +20% de paciência; errou (ou demorou demais), -10%.
// Com o celular aberto o jogo congela (igual o pendrive do Pastor Neuber). 3 tentativas.
(function () {
  const T_CEL = 40;                 // segundos pra digitar com o celular aberto
  const MAX_REP = 3;                // tentativas (e quantas vezes ela aceita repetir o número)
  let proxJuju = 25 + Math.random() * 35, forcado = false;
  (window._agenda = window._agenda || {}).juju = t => { proxJuju = t; forcado = true; };
  const jj = { tarefa: null, numero: '', digitado: '', tempo: T_CEL, reps: 0, erros: 0, repetiu: false, falando: 0, mostra: 0, acabou: false };

  // ---------- tela do celular ----------
  const tela = document.createElement('div');
  tela.className = 'tela'; tela.id = 'telaJuju';
  tela.innerHTML = `<div class="jjCena">
    <div class="jjFala"><b>Juju 💁‍♀️</b><span id="jjBalao"></span><button id="jjRepete">🔁 Fala de novo?</button></div>
    <div class="jjCel">
      <div class="jjTopo"><span>📶 Juju</span><i id="jjTempo"></i></div>
      <div class="jjNovo">Novo contato: <b>Juju 💖</b></div>
      <div class="jjVisor" id="jjVisor"></div>
      <div class="jjTeclado">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✔'].map(k => `<button data-k="${k}"${k === '✔' ? ' class="ok"' : k === '⌫' ? ' class="apaga"' : ''}>${k}</button>`).join('')}</div>
      <button id="jjFecha">✖ Guardar o celular</button>
    </div>
  </div>`;
  document.body.appendChild(tela);
  const $j = id => tela.querySelector('#' + id);
  const fmt = s => s.length <= 5 ? s : s.slice(0, 5) + '-' + s.slice(5);

  const pendente = () => jj.tarefa && !jj.tarefa.feita && jj.tarefa.npc && jj.tarefa.npc.chegou && !jj.tarefa.npc.saindo && naVez(jj.tarefa.npc);
  window._jujuNPC = () => jj.tarefa && !jj.tarefa.feita && jj.tarefa.npc;

  function desenha() {
    $j('jjVisor').innerHTML = (fmt(jj.digitado) || '<small>digite o número</small>') + '<i class="cursor"></i>';
    $j('jjTempo').style.setProperty('--p', (Math.max(0, jj.tempo) / T_CEL * 100).toFixed(1) + '%');
    tela.querySelector('.jjNovo').innerHTML = `Novo contato: <b>Juju 💖</b> · tentativas ${MAX_REP - jj.erros}/${MAX_REP}`;
    const resta = MAX_REP - jj.reps;
    $j('jjRepete').disabled = resta <= 0 || jj.falando > 0;
    $j('jjRepete').textContent = resta <= 0 ? '🙅‍♀️ Não vou repetir mais!' : `🔁 Fala de novo? (${resta}/${MAX_REP})`;
  }
  // ela dita o número de pouquinho em pouquinho (um dígito por vez)
  function dita() {
    const id = jj.idFala = (jj.idFala || 0) + 1;
    jj.falando = jj.numero.length + 1; jj.mostra = 0;
    $j('jjBalao').innerHTML = 'Anota aí: <em></em>';
    const em = $j('jjBalao').querySelector('em');
    let i = 0;
    const passo = () => {
      if (id !== jj.idFala) return;
      if (telaAberta !== 'telaJuju' || jj.acabou) { jj.falando = 0; return; }
      if (i < jj.numero.length) {
        i++; em.textContent = fmt(jj.numero.slice(0, i));
        try { bip(700 + Number(jj.numero[i - 1]) * 40, 0.05, 0.05, 'triangle'); } catch (e) {}
        setTimeout(passo, i === 5 ? 650 : 380);   // respira no tracinho
      } else {
        jj.falando = 0;
        setTimeout(() => { if (id === jj.idFala && telaAberta === 'telaJuju' && !jj.acabou && !jj.falando) $j('jjBalao').innerHTML = jj.reps >= MAX_REP ? 'Anotou? Não vou falar de novo! 😤' : 'Anotou? 😊'; desenha(); }, 2600);
      }
      desenha();
    };
    passo();
  }
  function abre() {
    if (!pendente()) return;
    if (telaAberta) fechaTelas();
    telaAberta = 'telaJuju'; tela.classList.add('aberta');
    if (!jj.aberto) { jj.aberto = true; jj.tempo = T_CEL; jj.digitado = ''; dita(); }
    else $j('jjBalao').innerHTML = 'E aí, salvou? 👀';
    desenha(); atualizaSetas();
  }
  window._juju = { jj, abre, pede: () => pede(), pendente, tecla: k => tecla(k) };   // (pra testes)

  function tecla(k) {
    if (telaAberta !== 'telaJuju' || jj.acabou || !jj.tarefa || jj.tarefa.feita) return;   // com o celular aberto, toda tecla conta
    if (k === '⌫') { jj.digitado = jj.digitado.slice(0, -1); try { bip(300, 0.04, 0.05, 'square'); } catch (e) {} }
    else if (k === '✔') { confere(); return; }
    else if (/^\d$/.test(k) && jj.digitado.length < jj.numero.length) {
      jj.digitado += k;
      try { bip(900 + Number(k) * 60, 0.05, 0.06, 'sine'); } catch (e) {}
      // acertou o número todo: confirma sozinho, sem precisar apertar ✔
      if (jj.digitado === jj.numero) { desenha(); setTimeout(() => { if (jj.tarefa && !jj.tarefa.feita && !jj.acabou && jj.digitado === jj.numero) confere(); }, 250); return; }
    }
    desenha();
  }
  tela.querySelector('.jjTeclado').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); tecla(b.dataset.k); b.animate([{ transform: 'scale(.9)', filter: 'brightness(1.6)' }, { transform: 'none', filter: 'none' }], 160); });
  $j('jjRepete').addEventListener('pointerdown', e => { e.preventDefault(); if (jj.reps >= MAX_REP || jj.falando) return; jj.reps++; dita(); desenha(); });
  $j('jjFecha').addEventListener('click', () => fechaTelas());
  // no PC dá pra digitar no teclado
  addEventListener('keydown', e => {
    if (telaAberta !== 'telaJuju') return;
    if (/^\d$/.test(e.key)) tecla(e.key);
    else if (e.key === 'Backspace') tecla('⌫');
    else if (e.key === 'Enter') tecla('✔');
    else return;
    e.preventDefault(); e.stopPropagation();
  }, true);

  function confere() {
    if (jj.digitado.length < jj.numero.length) {
      $j('jjVisor').animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 200);
      try { bip(220, 0.08, 0.06, 'square'); } catch (e) {}
      return;
    }
    if (jj.digitado === jj.numero) return acerta();
    // errou: ela repete o número (até 8 vezes); acabaram as repetições, perdeu
    jj.erros++;
    if (jj.erros >= MAX_REP) return erra('Errou 3 vezes! Esquece! 😒');
    jj.digitado = '';
    $j('jjVisor').animate([{ transform: 'translateX(-6px)', background: '#7f1d1d' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 300);
    try { bip(200, 0.12, 0.08, 'square'); } catch (e) {}
    $j('jjBalao').innerHTML = 'Não é esse! 🙄';
    setTimeout(() => { if (telaAberta === 'telaJuju' && !jj.acabou) dita(); }, 700);
    desenha();
  }
  function termina() {
    jj.acabou = true; jj.aberto = false;
    setTimeout(() => { if (telaAberta === 'telaJuju') fechaTelas(); }, 900);
  }
  function acerta() {
    const t = jj.tarefa; if (!t || t.feita) return;
    t.feita = true; combo++; stats.tarefasConcluidas++;
    $j('jjVisor').classList.add('certo'); $j('jjBalao').innerHTML = 'Isso! Me chama lá! 😍';
    ganha(20, t.npc); okSom();
    disparaPopup('NÚMERO SALVO! 📱 (+20%)');
    dispensaNPC(t.npc, 'Me chama lá! 😍');
    termina(); atualizaSetas();
  }
  function erra(msg) {
    const t = jj.tarefa; if (!t || t.feita) return;
    t.feita = true; combo = 0;
    $j('jjVisor').classList.add('errado'); $j('jjBalao').innerHTML = msg;
    perde(10, 'A Juju ficou sem o seu contato... 😒', t.npc); erroSom();
    dispensaNPC(t.npc, msg);
    termina(); atualizaSetas();
  }

  // com o celular aberto o jogo CONGELA (igual o pendrive); só o relógio do celular anda
  const congAntes = window.jogoCongelado;
  window.jogoCongelado = () => (telaAberta === 'telaJuju' && !!jj.tarefa && !jj.tarefa.feita && !window.modoCoop) || !!(congAntes && congAntes());
  let ult = performance.now();
  setInterval(() => {
    const agora = performance.now(), dt = Math.min(0.5, (agora - ult) / 1000); ult = agora;
    if (telaAberta !== 'telaJuju' || jj.acabou || !jj.tarefa || jj.tarefa.feita || estado !== 'jogando') return;
    jj.tempo -= dt;
    if (jj.tempo <= 0) erra('Demorou demais! 🙄');
    else $j('jjTempo').style.setProperty('--p', (jj.tempo / T_CEL * 100).toFixed(1) + '%');
  }, 100);

  // ---------- pedido ----------
  function pede() {
    if ((jj.tarefa && !jj.tarefa.feita) || fila.some(f => f.tipo === 'telefone')) return false;
    const it = { p: 'juju', tipo: 'telefone', chave: 'ANOTA MEU NÚMERO', curto: 'ANOTA MEU NÚMERO', prazo: 18,
      texto: 'Oiii! Anota meu número aí? 📱', ok: () => false, segura: () => telaAberta === 'telaJuju' };
    if (forcado) fila.unshift(it); else fila.push(it);   // entra na fila como todo mundo
    forcado = false;
    return true;
  }
  // quando ela sai da fila e vira pedido de verdade: sorteia o número
  function pegaTarefa() {
    const t = tarefas.find(x => x.tipo === 'telefone' && !x.feita && x !== jj.tarefa);
    if (!t) return;
    jj.tarefa = t;
    jj.numero = '9' + Array.from({ length: 8 }, () => Math.floor(Math.random() * 10)).join('');
    jj.digitado = ''; jj.reps = 0; jj.erros = 0; jj.aberto = false; jj.acabou = false; jj.falando = 0;
    $j('jjVisor').classList.remove('certo', 'errado');
    apresenta('juju', 'A JUJU quer que você anote o número dela: toque nela, ouça o número e digite no celular. Você tem 3 tentativas (o jogo fica parado enquanto o celular está aberto). Acertou: +20%! Não conseguiu: -10%.');
  }
  atualizacoes.push(dt => {
    if (!jj.tarefa || jj.tarefa.feita) pegaTarefa();
    const t = jj.tarefa;
    if (t && !t.feita) {
      // o tempo do pedido acabou sem você nem abrir o celular: também perde só 10%
      if (!t.feita && t.prazo < 0.6) erra('Nem quis meu número... 😒');
      return;
    }
    if (modoTutorial || window.modoCoop || !liberado('juju') || pausaOracaoAtiva || modoAta) return;
    if (minuto < proxJuju || minuto > DURACAO - 8) return;
    if (pede()) proxJuju = minuto + 50 + Math.random() * 35; else proxJuju = minuto + 3;
  });

  // clique na Juju (na frente da fila): abre o celular
  const clicaOrig = clicaNPC;
  clicaNPC = function (npc) {
    if (jj.tarefa && npc === jj.tarefa.npc && !jj.tarefa.feita) {
      if (!npc.chegou || !naVez(npc)) { aviso('Espere a Juju chegar na frente da fila.'); return; }
      return abre();
    }
    return clicaOrig.apply(this, arguments);
  };

  function limpa() { if (telaAberta === 'telaJuju') fechaTelas(); jj.tarefa = null; jj.aberto = false; jj.acabou = false; }
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = function () { const r = zera.apply(this, arguments); limpa(); proxJuju = 25 + Math.random() * 35; forcado = false; return r; };
  (window.limpezas = window.limpezas || []).push(() => { limpa(); proxJuju = DURACAO + 99; });
})();
