// ================= Eventos extras: halter, estojo e pausa da oração =================
let pausaOracaoAtiva = false;
let pausaOracaoRestante = 0;
let proxPausaOracao = 24 + Math.random() * 22;
let proxHalter = 14 + Math.random() * 18;
let proxCaneta = 18 + Math.random() * 24;
let pedidoCanetaNPC = null;

const overlayExtra = document.createElement('div');
overlayExtra.id = 'eventoExtra';
overlayExtra.innerHTML = `
  <div id="pausaOracao"><strong>🙏 MOMENTO DE ORAÇÃO</strong><span id="pausaOracaoTempo">12</span><small>Ninguém vai te chamar agora. Aproveite pra arrumar as coisas!</small></div>
</div>`;
document.body.appendChild(overlayExtra);

function atualizaPausaOracao(dt) {
  if (!pausaOracaoAtiva) return;
  pausaOracaoRestante -= dt;
  document.getElementById('pausaOracaoTempo').textContent = Math.max(0, Math.ceil(pausaOracaoRestante));
  if (pausaOracaoRestante <= 0) {
    pausaOracaoAtiva = false;
    document.getElementById('pausaOracao').classList.remove('visivel');
    proxPausaOracao = minuto + 24 + Math.random() * 28;
    aviso('Amém! A oração terminou e os pedidos voltam.');
  }
}

// Pausa da oração: o jogo continua (você ainda controla tudo), mas as pessoas
// param de pedir coisas, vão pros bancos, se ajoelham e oram.
const DURACAO_ORACAO = 12;
function iniciaPausaOracao() {
  if (pausaOracaoAtiva || estado !== 'jogando') return;
  pausaOracaoAtiva = true;
  const duracao = DURACAO_ORACAO * (1 + 0.25 * nivel('oracao'));   // loja: Culto de Vigília
  pausaOracaoRestante = duracao;
  document.getElementById('pausaOracao').classList.add('visivel');
  document.getElementById('pausaOracaoTempo').textContent = duracao;
  aviso('🙏 Momento de oração! Todos foram orar nos bancos.');
  letreiroOracao();
}
// letreiro gigante no meio da tela que aparece e some
function letreiroOracao() {
  let el = document.getElementById('oracaoGrande');
  if (!el) { el = document.createElement('div'); el.id = 'oracaoGrande'; document.body.appendChild(el); }
  el.innerHTML = '<span>🙏</span><b>PAUSA PARA ORAÇÃO</b>';
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  try { [392, 494, 587].forEach((f, k) => setTimeout(() => bip(f, 0.5, 0.06, 'sine'), k * 160)); } catch (e) {}
  // o jogo congela de verdade enquanto o aviso está na tela (o tempo parado não conta pras tarefas)
  if (!window.modoCoop) { letreiroOracao.congela = performance.now(); el.classList.add('trava'); }
  clearTimeout(letreiroOracao.t); letreiroOracao.t = setTimeout(() => { el.classList.remove('on', 'trava'); soltaOracao(); }, 800);
}
function soltaOracao() {
  if (!letreiroOracao.congela) return;
  const parado = performance.now() - letreiroOracao.congela; letreiroOracao.congela = 0;
  try { tarefas.forEach(t => { if (t.criadaEm) t.criadaEm += parado; }); } catch (e) {}
}
// o desafio do halter (o marombeiro atrás da mesa) fica em halter.js

function pedeCaneta() {
  if (pedidoCanetaNPC || estado !== 'jogando' || !vagaLivre()) return;
  const pessoa = PESSOAS.antonina;
  const tarefa = { tipo: 'caneta', texto: 'Você pode me emprestar uma caneta, por favor?', chave: 'CANETA', feita: false };
  pedidoCanetaNPC = chamaNPC(pessoa, tarefa);
  aviso('✏️ Alguém está pedindo uma caneta. Vá até o estojo na mesa do computador.');
}
function resetaEventosExtras() {
  pausaOracaoAtiva = false; pausaOracaoRestante = 0;
  if (letreiroOracao.congela) { letreiroOracao.congela = 0; clearTimeout(letreiroOracao.t); const og = document.getElementById('oracaoGrande'); if (og) og.classList.remove('on', 'trava'); }
  if (typeof resetaHalter === 'function') resetaHalter();
  pedidoCanetaNPC = null;
  proxPausaOracao = 24 + Math.random() * 22;
  proxHalter = 14 + Math.random() * 18;
  proxCaneta = 18 + Math.random() * 24;
  document.getElementById('pausaOracao').classList.remove('visivel');
}

function entregaCaneta() {
  if (!pedidoCanetaNPC || pedidoCanetaNPC.saindo) return;
  if (pausaOracaoAtiva) { aviso('Ele está orando agora. Entregue a caneta depois do amém.'); return; }
  const npc = pedidoCanetaNPC;
  npc.tarefa.feita = true;
  dispensaNPC(npc, 'Muito obrigado!');
  npc.tSair = 0.55; npc.agradeceAqui = true;   // agradece onde está (mesmo no meio da fila) e já sai
  pedidoCanetaNPC = null;
  ganha(2); okSom(); aviso('✏️ Caneta entregue!', false, true);
}

atualizacoes.push(dt => {
  if (window.modoCoop) {   // online: só o pedido de caneta, e quem sorteia é o anfitrião
    if (!window.souConvidado && estado === 'jogando' && !pedidoCanetaNPC && minuto >= proxCaneta) { pedeCaneta(); proxCaneta = minuto + 24 + Math.random() * 28; }
    // o marombeiro também aparece no online (o anfitrião sorteia; quem faz a série é o da mesa de som)
    if (!window.souConvidado && estado === 'jogando' && !halterAtivo && !window.reclamando && minuto >= proxHalter && liberado('halter') && podeImprevisto('halter')) {
      iniciaDesafioHalter();
      proxHalter = minuto + 18 + Math.random() * 22;
    }
    return;
  }
  if (pausaOracaoAtiva) { atualizaPausaOracao(dt); return; }
  if (estado !== 'jogando') return;
  if (minuto >= proxPausaOracao) { iniciaPausaOracao(); return; }
  if (!halterAtivo && minuto >= proxHalter && liberado('halter') && podeImprevisto('halter')) {
    apresenta('halter', 'O Alessandro apareceu atrás da mesa! Olhe pra frente e acompanhe ele.');
    iniciaDesafioHalter();
    proxHalter = minuto + 18 + Math.random() * 22;
  }
  // ela também perde a paciência: esperando demais na frente, desiste, vai embora brava e a fila anda
  const cn = pedidoCanetaNPC;
  if (cn && cn.chegou && !cn.saindo && !(cn.tSair > 0) && !pausaOracaoAtiva) {
    cn.esperaCaneta = (cn.esperaCaneta || 0) + dt;
    const LIM = 22;
    if (cn.esperaCaneta > LIM - 6 && !cn.avisouCaneta) { cn.avisouCaneta = true; aviso('✏️ A Irmã Antonina tá perdendo a paciência! Leva a caneta!', true); }
    if (cn.esperaCaneta >= LIM) {
      cn.tarefa.feita = true; dispensaNPC(cn, 'Esquece, peço pra outra pessoa! 😒'); cn.agradeceAqui = true;
      pedidoCanetaNPC = null;
      perde(8, '✏️ A Irmã Antonina cansou de esperar a caneta!');
    }
  }
  if (!pedidoCanetaNPC && minuto >= proxCaneta) {
    pedeCaneta();
    proxCaneta = minuto + 24 + Math.random() * 28;
  }
});
