// ================= Eventos extras: halter, estojo e pausa da oração =================
let pausaOracaoAtiva = false;
let pausaOracaoRestante = 0;
let proxPausaOracao = 24 + Math.random() * 22;
let proxHalter = 14 + Math.random() * 18;
let proxCaneta = 18 + Math.random() * 24;
let pedidoCanetaNPC = null;
let halterAtivo = false, repeticoesHalter = 0, alvoHalter = 0, arrastandoHalter = false, posMouseHalter = 0;

const overlayExtra = document.createElement('div');
overlayExtra.id = 'eventoExtra';
overlayExtra.innerHTML = `
  <div id="pausaOracao"><strong>🙏 MOMENTO DE ORAÇÃO</strong><span id="pausaOracaoTempo">12</span><small>Ninguém vai te chamar agora. Aproveite pra arrumar as coisas!</small></div>
  <div id="desafioHalter"><strong>💪 HORA DO HALTER!</strong><p>Arraste <span class="soPC">o mouse</span><span class="soMobile">o dedo</span> para cima e para baixo para completar as repetições.</p><div class="halterIcon">🏋️</div><b id="contadorHalter">0 / 0</b><small>Movimentos: cima e baixo</small></div>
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
  pausaOracaoRestante = DURACAO_ORACAO;
  document.getElementById('pausaOracao').classList.add('visivel');
  document.getElementById('pausaOracaoTempo').textContent = DURACAO_ORACAO;
  aviso('🙏 Momento de oração! Todos foram orar nos bancos.');
}
function iniciaDesafioHalter() {
  if (halterAtivo || estado !== 'jogando' || telaAberta || pausaOracaoAtiva) return;
  halterAtivo = true;
  repeticoesHalter = 0;
  alvoHalter = 5 + Math.floor(Math.random() * 3);
  document.getElementById('contadorHalter').textContent = `0 / ${alvoHalter}`;
  document.getElementById('desafioHalter').classList.add('visivel');
  aviso('💪 Um irmão pediu ajuda para levantar o halter!', true);
}
function encerraDesafioHalter() {
  halterAtivo = false; arrastandoHalter = false;
  document.getElementById('desafioHalter').classList.remove('visivel');
  ganha(3); okSom(); aviso('💪 Série concluída! +3% de paciência.', false, true);
}
const desafioHalter = document.getElementById('desafioHalter');
desafioHalter.addEventListener('pointerdown', e => { if (!halterAtivo) return; arrastandoHalter = true; posMouseHalter = e.clientY; desafioHalter.setPointerCapture(e.pointerId); });
desafioHalter.addEventListener('pointermove', e => {
  if (!halterAtivo || !arrastandoHalter) return;
  const delta = e.clientY - posMouseHalter;
  if (Math.abs(delta) >= 28) {
    posMouseHalter = e.clientY;
    repeticoesHalter++;
    document.getElementById('contadorHalter').textContent = `${repeticoesHalter} / ${alvoHalter}`;
    bip(260 + repeticoesHalter * 25, .04, .07, 'triangle');
    if (repeticoesHalter >= alvoHalter) encerraDesafioHalter();
  }
});
desafioHalter.addEventListener('pointerup', () => arrastandoHalter = false);
desafioHalter.addEventListener('pointercancel', () => arrastandoHalter = false);

function pedeCaneta() {
  if (pedidoCanetaNPC || estado !== 'jogando' || !vagaLivre()) return;
  const pessoa = { nome: 'Irmão visitante', camisa: 0x477b9b, pele: 0xb9825c, cabelo: 0x30251d };
  const tarefa = { tipo: 'caneta', texto: 'Você pode me emprestar uma caneta, por favor?', chave: 'CANETA', feita: false };
  pedidoCanetaNPC = chamaNPC(pessoa, tarefa);
  aviso('✏️ Alguém está pedindo uma caneta. Vá até o estojo na mesa do computador.');
}
function resetaEventosExtras() {
  pausaOracaoAtiva = false; pausaOracaoRestante = 0;
  halterAtivo = false; arrastandoHalter = false;
  pedidoCanetaNPC = null;
  proxPausaOracao = 24 + Math.random() * 22;
  proxHalter = 14 + Math.random() * 18;
  proxCaneta = 18 + Math.random() * 24;
  document.getElementById('pausaOracao').classList.remove('visivel');
  document.getElementById('desafioHalter').classList.remove('visivel');
}

function entregaCaneta() {
  if (!pedidoCanetaNPC || pedidoCanetaNPC.saindo) return;
  if (pausaOracaoAtiva) { aviso('Ele está orando agora. Entregue a caneta depois do amém.'); return; }
  const npc = pedidoCanetaNPC;
  npc.tarefa.feita = true;
  dispensaNPC(npc, 'Muito obrigado!');
  pedidoCanetaNPC = null;
  ganha(2); okSom(); aviso('✏️ Caneta entregue!', false, true);
}

atualizacoes.push(dt => {
  if (pausaOracaoAtiva) { atualizaPausaOracao(dt); return; }
  if (estado !== 'jogando') return;
  if (minuto >= proxPausaOracao) { iniciaPausaOracao(); return; }
  if (!halterAtivo && minuto >= proxHalter) {
    iniciaDesafioHalter();
    proxHalter = minuto + 18 + Math.random() * 22;
  }
  if (!pedidoCanetaNPC && minuto >= proxCaneta) {
    pedeCaneta();
    proxCaneta = minuto + 24 + Math.random() * 28;
  }
});
