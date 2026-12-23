// ================= Jogo: relógio, dificuldade, tarefas variadas, imprevistos e avaliação =================
const SEG_POR_MIN = 2.5;   // 1 minuto no jogo = 2,5 segundos de verdade
const INICIO = 20 * 60;    // 20:00
const DURACAO = 150;       // até 22:30 (150 min)
// as primeiras noites são mais curtas: o relógio anda mais rápido (noite 1 = metade do que era antes)
// e cada noite fica um pouco mais longa (normal na noite 8, e ainda cresce um tiquinho depois)
// infinito: a noite 1 dura 2/3 da noite 1 normal (~94s) e cada noite seguinte ganha 15 segundos (até 10 min)
// MODO NORMAL (20 noites): a noite 1 dura 40 s + a parte final, e cada noite ganha 5 s
const ehNormal = () => typeof modoJogo !== 'undefined' && modoJogo === 'normal' && !window.modoCoop && !modoTutorial;
const SEG_FINAL_NORMAL = 30;   // os últimos 15 minutos do relógio duram ~30 s de verdade
// dificuldade "equivalente": as 20 noites do normal se esticam na mesma escala de 1 a 7 de antes (bem mais gradual)
const nd = () => ehNormal() ? 1 + (noite - 1) * 6 / (NOITES_NORMAL - 1) : noite;
const fatorNoite = () => {
  if (ehNormal()) {
    if (typeof minuto !== 'undefined' && minuto >= DURACAO - MIN_FINAIS) return SEG_FINAL_NORMAL / (MIN_FINAIS * SEG_POR_MIN * 2.5);
    return (40 + (noite - 1) * 5) / ((DURACAO - MIN_FINAIS) * SEG_POR_MIN);
  }
  if (typeof modoJogo !== 'undefined' && modoJogo === 'infinito' && !window.modoCoop && !modoTutorial)
    return Math.min(600, DURACAO * SEG_POR_MIN * 0.375 * (2 / 3) + (noite - 1) * 15) / (DURACAO * SEG_POR_MIN);
  return Math.min(1.2, 0.375 + (noite - 1) * 0.09);
};
// os problemas vão aparecendo aos poucos com as noites
// uma coisa nova de cada vez: na noite 1 só pedidos, depois entra a microfonia e lá pro fim o homem da janela;
// [noite, minuto do relógio] = a partir de que noite (e, só na noite de estreia, a partir de que minuto)
// Noites graduais: a 1 é bem calma (uma pessoa de cada vez, só no fim uma microfonia),
// cada noite entra uma coisa nova e a noite 7 é o CAOS.
const DESBLOQUEIO = {
  microfonia: [1, 100],
  janela: [2, 20], cabo: [2, 70],
  interferencia: 3, halter: [3, 50], reclamao: [3, 100],
  projetor: 4, disparo: [4, 50], ata: [4, 80],
  anuncios: 5, npcRaro: 5,
  telaAzul: 6, frequencia: [6, 60],
  pendrive: 2,
  juju: [3, 30], mauricio: [5, 40],
  caos: 7,
  impaciente: 4, crianca: 4, duplo: 5, blecaute: 5, anciao: 6, retaFinal: 7,
};
// MODO NORMAL: em que noite (de 20) cada coisa aparece. Uma novidade por noite.
const DESBLOQUEIO_NORMAL = {
  microfonia: 2, telaAzul: 3, pendrive: 4, janela: 5, cabo: 6, interferencia: 7, halter: 8, reclamao: 9, projetor: 10,
  disparo: 11, ata: 12, anuncios: 13, impaciente: 14, npcRaro: 14, crianca: 15, frequencia: 16, blecaute: 17,
  anciao: 18, duplo: 19, caos: 20, retaFinal: 20,
  juju: 7, mauricio: 10,
};
// tabela de ritmo por noite (índice = noite, da 8 em diante fica igual à 7)
const RITMO_NOITE = {
  //          1     2     3     4     5     6     7
  ritmo:   [0, 1,    1.06, 1.15, 1.26, 1.38, 1.52, 1.8],
  maxImp:  [0, 1,    1,    1,    2,    2,    2,    3],   // problemas grandes ao mesmo tempo
  folga:   [0, 18,   14,   11,   9,    7,    5,    2],     // segundos de verdade entre um imprevisto e outro
  cdImp:   [0, 1.6,  1.35, 1.2,  1.1,  1,    0.9,  0.6],   // multiplica o intervalo dos imprevistos
  extra:   [0, 2.2,  1.6,  1.3,  1.15, 1,    0.9,  0.65],  // multiplica o intervalo dos pedidos extras
  gap:     [0, 6,    7,    5,    4,    3,    2,    1],     // segundos entre uma pessoa chegar e a próxima
  porTipo: [0, 1,    1,    1,    1,    2,    2,    3],     // pedidos do mesmo tipo ao mesmo tempo
};
// ÚLTIMOS 15 MINUTOS (22:15 em diante): tudo esquenta
const MIN_FINAIS = 15;
const ULTIMOS10 = { ritmo: v => v * 1.4, maxImp: v => v + 1, folga: v => v * 0.3, cdImp: v => v * 0.5, extra: v => v * 0.4, gap: v => v * 0.35, porTipo: v => v + 1 };
// só começa a esquentar depois que o aviso "ÚLTIMOS 15 MINUTOS!" sai da tela (window._ult10On)
const ultimosDez = () => !modoTutorial && !!window._ult10On && typeof minuto !== 'undefined' && estado === 'jogando' && minuto >= DURACAO - MIN_FINAIS;
// NOITE 20 (a última do normal): tudo bem mais forte desde o começo, e os últimos 15 minutos ainda esquentam por cima
const noiteCaos = () => ehNormal() && noite >= NOITES_NORMAL;
const CAOS20 = { ritmo: v => v * 1.3, maxImp: v => v + 1, folga: v => v * 0.35, cdImp: v => v * 0.5, extra: v => v * 0.45, gap: v => v * 0.5, porTipo: v => v + 1 };
const rn = k => {
  const tab = RITMO_NOITE[k], d = Math.max(1, Math.min(7, nd())), a = Math.floor(d), b = Math.min(7, a + 1), f = d - a;
  let v = tab[a] + (tab[b] - tab[a]) * f;
  if (k === 'maxImp' || k === 'porTipo') v = Math.floor(v + 0.15);
  if (noiteCaos() && CAOS20[k] && !ultimosDez()) v = CAOS20[k](v);   // nos 15 finais da 20 não empilha com os ULTIMOS10   // noite 20: CAOS de verdade desde o começo
  return ultimosDez() && ULTIMOS10[k] ? ULTIMOS10[k](v) : v; };
// noite 1: até o finalzinho é uma pessoa por vez, com uma pausa entre uma e outra
const noite1Calma = () => noite <= (ehNormal() ? 2 : 1) && !modoTutorial && (typeof minuto === 'undefined' || minuto < 110);
// no modo online algumas coisas ficam desligadas (seriam difíceis de sincronizar)
const COOP_DESLIGADO = ['frequencia', 'pendrive', 'ata', 'npcRaro', 'telaAzul', 'caos', 'cabo'];
const liberado = k => {
  if (window.modoCoop && COOP_DESLIGADO.includes(k)) return false;
  if (ehNormal()) return noite >= (DESBLOQUEIO_NORMAL[k] || 1);
  const d = DESBLOQUEIO[k] || 1, n = Array.isArray(d) ? d[0] : d, m = Array.isArray(d) ? d[1] : 0;
  if (noite > n) return true;
  return noite === n && (typeof minuto === 'undefined' || minuto >= m);
};

// ---------- Diretor: os imprevistos vêm um de cada vez, com uma folga entre eles ----------
// (microfonia, interferência, projetor, janela, halter, Seu Manoel, tela azul, cabos, ata...)
const IMPREVISTOS = {};
function registraImprevisto(nome, ativo) { IMPREVISTOS[nome] = ativo; }
let tempoReal = 0, ultimaMudancaImprevisto = -999, imprevistosAntes = '';
const imprevistosAtivos = () => Object.keys(IMPREVISTOS).filter(k => { try { return !!IMPREVISTOS[k](); } catch (e) { return false; } });
const maxImprevistos = () => rn('maxImp');
const folgaImprevisto = () => rn('folga');   // segundos de verdade
// marca a hora em que algum imprevisto começou ou acabou (a folga conta a partir daí)
function confereImprevistos() {
  const a = imprevistosAtivos().sort();
  const antes = imprevistosAntes ? imprevistosAntes.split(',') : [];
  if (a.join() !== imprevistosAntes) {
    if (a.some(k => !antes.includes(k)) || antes.some(k => !a.includes(k))) ultimaMudancaImprevisto = tempoReal;
    imprevistosAntes = a.join();
  }
}
function podeImprevisto(nome) {
  confereImprevistos();
  if (modoTutorial || document.body.classList.contains('surto')) return true;   // no surto (noite do caos) é tudo junto mesmo
  const outros = imprevistosAtivos().filter(k => k !== nome);
  if (outros.length >= maxImprevistos()) return false;
  return tempoReal - ultimaMudancaImprevisto >= folgaImprevisto();
}
// mecânica que aparece pela primeira vez: explica rapidinho (uma vez só)
function apresenta(chave, texto) {
  let visto = false; try { visto = localStorage.getItem('sono_novo_' + chave) === '1'; localStorage.setItem('sono_novo_' + chave, '1'); } catch (e) {}
  if (!visto && !modoTutorial) setTimeout(() => aviso('🆕 ' + texto, false, true), 900);
}
// nas primeiras noites o culto é mais enxuto: alguns itens do programa ficam de fora
const PULA_PROGRAMA = { 1: [44, 68, 70, 106, 116, 126, 135], 2: [68, 70, 126], 3: [70] };
const puladoNaNoite = it => (PULA_PROGRAMA[ehNormal() ? (noite <= 2 ? 1 : noite <= 6 ? 2 : noite <= 9 ? 3 : 0) : noite] || []).includes(it.base != null ? it.base : it.min);

let estado = 'inicio';     // 'inicio' | 'contagem' | 'jogando' | 'pausado' | 'fim'
let minuto = 0, paciencia = 100, combo = 0;
let microfonia = null, proxMicrofonia = 28;
let interferencia = null, proxInterferencia = 42;
let proxProjetorFalha = 55;
let proxDisparoAcidental = 64, disparoAtivo = false;
// leitura da ata: rara, no máximo uma vez por culto (e nem sempre aparece)
let proxAta = Infinity, ataConcluida = false;
registraImprevisto('microfonia', () => microfonia);
registraImprevisto('interferencia', () => interferencia);
registraImprevisto('projetor', () => projetorFalhando);
registraImprevisto('disparo', () => disparoAtivo);
registraImprevisto('ata', () => modoAta);
registraImprevisto('npcRaro', () => typeof stalker !== 'undefined' && stalker);
let modoAta = false;        // leitura da ata em andamento: o culto inteiro para e só a ata roda
// anúncios da Irmã Josi: costumam vir no começo do culto, antes da ata
let proxRecados = Infinity, recadosConcluidos = false;
const sorteiaRecados = () => Infinity;   // minijogo dos anúncios desligado por enquanto
const sorteiaAta = () => Math.random() < .65 ? 62 + Math.random() * 55 : Infinity;
const tarefas = [], fila = [];
let modoTutorial = false;  // tutorial prático: relógio parado, sem eventos sorteados e sem perder
let pressa = 1, noite = 1, motivoQueixa = '', quente = 0, proxExtra = 15, proxNpcRaro = 26;
try { noite = +localStorage.getItem(K('noite')) || 1; } catch (e) {}
const sorteia = a => a[Math.floor(Math.random() * a.length)];
const ritmo = () => rn('ritmo');

const stats = {
  louvoresPedidos: 0,
  louvoresCertos: 0,
  louvoresErrados: 0,
  temposResposta: [],
  errosTotais: 0,
  problemasResolvidos: 0,
  problemasFalhados: 0,
  tarefasConcluidas: 0,
  tarefasExpiradas: 0,
};

const PESSOAS = {
  // a Josi é quem pede os AVISOS (o primeiro pedido do culto)
  diaconisa: { nome: 'Josi', foto: 'sara', fotoCostas: 'sarac', altFoto: 1.66 },
  louvor:    { nome: 'Ancião Antônio (louvor)', foto: 'ant', fotoCostas: 'antc', fotoEspera: 'antb', altFoto: 1.76 },
  anciao:    { nome: 'Ancião Eliezer', foto: 'eli', altFoto: 1.78 },
  pastor:    { nome: 'Pastor Neuber', foto: 'neu', fotoCostas: 'neuc', fotoEspera: 'neux', fotoChega: 'neub', altFoto: 1.82 },
  // o Pastor Neuber agora só aparece com o PENDRIVE; quem prega (sermão + púlpito) é o Pastor Jonas
  pastorPd:  { nome: 'Pastor Neuber', foto: 'neup', fotoCostas: 'neuc', altFoto: 1.82 },   // estendendo o pendrive
  pregador:  { nome: 'Pastor Jonas', camisa: 0x1f2937, gravata: true, pele: 0xc68a5e, cabelo: 0x2a1d14 },
  diacono:   { nome: 'Ancião Filipe', foto: 'fil', fotoCostas: 'filc', altFoto: 1.8 },
  // o Valdir faz o mesmo que o Filipe (vídeos): os dois se revezam
  valdir:    { nome: 'Ancião Valdir', foto: 'val', fotoCostas: 'valc', fotoEspera: 'valb', fotoChega: 'vala', altFoto: 1.78 },
  // ela vem dar os ANÚNCIOS do culto (o culto para e você acompanha no computador)
  anunciadora: { nome: 'Irmã Josi (anúncios)', foto: 'sara', fotoCostas: 'sarac', altFoto: 1.66 },
  // a Irmã Cleusa pede os louvores junto com o Antônio (e o microfone pra cantar)
  cantora:   { nome: 'Irmã Cleusa', foto: 'cleu', fotoCostas: 'cleuc', fotoEspera: 'cleuq', altFoto: 1.6 },
  // a Irmã Antonina pede a caneta
  antonina:  { nome: 'Irmã Antonina', foto: 'anto', fotoCostas: 'antoc', fotoEspera: 'antom', altFoto: 1.58, maoFoto: [-0.1, 0.6] },
  // sempre é ela que pede a Adoração Infantil
  tia:       { nome: 'Irmã Simone (infantil)', foto: 'sim', fotoCostas: 'simc', fotoEspera: 'simb', fotoChega: 'sima', altFoto: 1.6 },
  // baixinha que pede a leitura da ata
  // na foto ela é achatada um pouco pra ficar baixinha
  // noite 6+: a criança que pede PEGADINHA (não é pra obedecer)
  crianca:   { nome: 'Anthony (criança)', camisa: 0x22c55e, baixinha: true, pele: 0xd9a06f, cabelo: 0x3b2414 },
  // pede pra você anotar o número dela no celular
  juju:      { nome: 'Juju', foto: 'juju', altFoto: 1.52 },
  secretaria: { nome: 'Bia (secretária)', foto: 'bia', altFoto: 1.32, largFoto: 1.6 * PROP_HOMEM.bia },
};

function etapaCulto() {
  if (minuto < 50) {
    return { id: 'inicio', nome: 'INÍCIO (FÁCIL)', multPrazo: 1.25, cdImprevisto: [26, 38] };
  }
  if (minuto < 105) {
    return { id: 'meio', nome: 'MEIO (MÉDIO)', multPrazo: 1.0, cdImprevisto: [18, 28] };
  }
  return { id: 'dificil', nome: 'FINAL (DIFÍCIL)', multPrazo: 0.78, cdImprevisto: [12, 20] };
}

const hinoOk = id => () => tocando === id && !mutados.pc && niveis.pc >= 30 && !projetorFalhando;
const fundoSuaveOk = () => !tocando || mutados.pc || niveis.pc <= 25;

function criaProgramaBase() {
  return [
    { min: 0,   p: 'diaconisa', tipo: 'abertura', telao: 'avisos', curto: 'AVISOS', chave: 'AVISOS', prazo: 10,
      texto: 'AVISOS', ok: () => telaoAtual === 'avisos' && !projetorFalhando },
    { min: 10,  p: 'anciao', tipo: 'microfone', curto: 'MIC 1', chave: 'MIC 1', prazo: 9,
      texto: 'MIC 1',
      ok: () => canalAtivo('mic1') && mics[0].bateria > 0 },
    { min: 22,  p: 'louvor', tipo: 'louvor', hinoAlvo: 'h1', curto: 'Grandioso És Tu', chave: 'Grandioso És Tu', prazo: 10,
      texto: 'Grandioso És Tu', ok: hinoOk('h1') },
    { min: 36,  p: 'diacono', tipo: 'video', telao: 'v_anuncios', curto: 'Informativo da Semana', chave: 'Informativo da Semana', prazo: 10,
      texto: 'Informativo da Semana',
      ok: () => telaoAtual === 'v_anuncios' && !projetorFalhando },

    { min: 44,  p: 'tia', tipo: 'abertura', telao: 'infantil', curto: 'ADORAÇÃO INFANTIL', chave: 'ADORAÇÃO INFANTIL', prazo: 10,
      texto: 'ADORAÇÃO INFANTIL', ok: () => telaoAtual === 'infantil' && !projetorFalhando },

    { min: 52,  p: 'louvor', tipo: 'louvor', hinoAlvo: 'h2', curto: 'Castelo Forte', chave: 'Castelo Forte', prazo: 9,
      texto: 'Castelo Forte', ok: hinoOk('h2') },
    { min: 68,  p: 'cantora', tipo: 'microfone', curto: 'MIC 2', chave: 'MIC 2', prazo: 8,
      texto: 'MIC 2',
      ok: () => canalAtivo('mic2') && mics[1].bateria > 0 },
    { min: 70,  p: 'cantora', tipo: 'louvor', hinoAlvo: 'h3', curto: 'Mais Perto Quero Estar', chave: 'Mais Perto Quero Estar', prazo: 8,
      texto: 'Mais Perto Quero Estar', ok: hinoOk('h3') },
    { min: 85,  p: 'pregador', tipo: 'pregacao', telao: 'sermao', curto: 'SERMÃO + PÚLPITO', chave: 'SERMÃO + PÚLPITO', prazo: 8,
      texto: 'SERMÃO + PÚLPITO',
      antes: () => {
        if (!tocando) tocaPlayback('h8', { silencioso: true });
        niveis.pc = 65; mutados.pc = false;
        niveis.pulpito = 15; mutados.pulpito = true;
        atualizaMixerUI();
      },
      ok: () => telaoAtual === 'sermao' && !projetorFalhando && fundoSuaveOk() && canalAtivo('pulpito') },

    { min: 106, p: 'diacono', tipo: 'video', telao: 'v_missoes', curto: 'Carta Missionária', chave: 'Carta Missionária', prazo: 7,
      texto: 'Carta Missionária',
      ok: () => telaoAtual === 'v_missoes' && !projetorFalhando && fundoSuaveOk() },
    { min: 116, p: 'cantora', tipo: 'louvor', hinoAlvo: 'h5', curto: 'Tu És Fiel, Senhor', chave: 'Tu És Fiel, Senhor', prazo: 7,
      texto: 'Tu És Fiel, Senhor', ok: hinoOk('h5') },
    { min: 126, p: 'anciao', tipo: 'microfone', curto: 'MIC 1', chave: 'MIC 1', prazo: 6,
      texto: 'MIC 1',
      ok: () => canalAtivo('mic1') && mics[0].bateria > 0 && fundoSuaveOk() },
    { min: 135, p: 'louvor', tipo: 'louvor', hinoAlvo: 'h4', curto: 'Sou Feliz com Jesus', chave: 'Sou Feliz com Jesus', prazo: 7,
      texto: 'Sou Feliz com Jesus', ok: hinoOk('h4') },
    { min: 143, p: 'pregador', tipo: 'pregacao', telao: 'oracao', curto: 'ORAÇÃO + PÚLPITO', chave: 'ORAÇÃO + PÚLPITO', prazo: 6,
      texto: 'ORAÇÃO + PÚLPITO',
      ok: () => telaoAtual === 'oracao' && !projetorFalhando && canalAtivo('pulpito') },
  ];
}

// cada partida sorteia hinos e horários
function criaPrograma() {
  const hinos = HINOS.filter(h => h.id !== 'h8').sort(() => Math.random() - .5);
  return criaProgramaBase().map(it => {
    it.base = it.min;   // o horário original (é por ele que a noite decide o que pular)
    if (it.min) it.min += Math.floor(Math.random() * 5) - 2;
    if (it.hinoAlvo) {
      const h = hinos.pop();
      Object.assign(it, { hinoAlvo: h.id, ok: hinoOk(h.id), curto: h.titulo, chave: h.titulo, texto: h.titulo, muda: Math.random() < .35 });
    }
    return it;
  });
}
// dois pedidos do mesmo tipo ao mesmo tempo (ex.: dois do computador) amontoa: um espera o outro
const categoriaPedido = t => ({ microfone: 'mesa', caneta: 'caneta' })[t.tipo] || 'pc';
let ultimaChegada = -999, ultimaSaida = -999;
function categoriaCheia(f) {
  if (modoTutorial) return false;
  if (tarefas.filter(t => !t.feita && categoriaPedido(t) === categoriaPedido(f)).length >= rn('porTipo')) return true;
  // noite 1: só vem o próximo depois que o anterior foi embora e deu uma respirada
  if (noite1Calma() && (npcs.some(n => !n.saindo && !(n.tSair > 0) && !n.pulpito) || tempoReal - ultimaSaida < 4)) return true;
  return tempoReal - ultimaChegada < rn('gap');
}
function pedidoExtra() {
  const v = sorteia(VIDEOS), s = sorteia([['leitura','LEITURA BÍBLICA'],['oracao','ORAÇÃO'],['avisos','AVISOS']]);
  if (liberado('duplo') && !window.modoCoop && (window._forcaDuplo || Math.random() < 0.35)) {
    window._forcaDuplo = false;
    // pedido duplo: duas coisas de uma vez (o hino E o microfone)
    const h = sorteia(HINOS.filter(x => x.id !== 'h8' && x.id !== tocando));
    const ch = `${h.titulo} + MIC 2`;
    return { extra: true, p: 'cantora', tipo: 'louvor', hinoAlvo: h.id, chave: ch, curto: ch, texto: ch, prazo: 11,
      ok: () => hinoOk(h.id)() && canalAtivo('mic2') && mics[1].bateria > 0 };
  }
  return { extra: true, ...sorteia([
    { p: 'diaconisa', tipo: 'abertura', telao: s[0], chave: s[1], curto: s[1], texto: s[1], ok: () => telaoAtual === s[0] && !projetorFalhando },
    { p: 'diacono', tipo: 'video', telao: v.id, chave: v.titulo.slice(7), curto: v.titulo.slice(7), texto: v.titulo.slice(7), ok: () => telaoAtual === v.id && !projetorFalhando },
    { p: 'anciao', tipo: 'microfone', chave: 'MIC 1', curto: 'MIC 1', texto: 'MIC 1', ok: () => canalAtivo('mic1') && mics[0].bateria > 0 },
  ]) };
}
let PROGRAMA = criaPrograma();
let idxPrograma = 0;

function resetarEstadoPartida() {
  if (typeof resetaEventosExtras === 'function') resetaEventosExtras();
  paraPlayback(true);
  microfoniaSom(false);
  interferenciaSom(false);

  while (npcs.length) {
    const n = npcs.pop();
    scene.remove(n.grupo);
    n.balao.remove();
    const idxC = clicaveis.indexOf(n.grupo);
    if (idxC >= 0) clicaveis.splice(idxC, 1);
    if (n.vaga && n.vaga.npc === n) n.vaga.npc = null;
  }
  vagas.forEach(v => { v.npc = null; });
  assentosUsados.clear();
  tarefas.length = 0;
  fila.length = 0;
  historicoMusicas.length = 0;

  minuto = 0;
  paciencia = 100;
  combo = 0;
  microfonia = null; proxMicrofonia = 28;
  interferencia = null; proxInterferencia = 42;
  proxProjetorFalha = 55;
  proxDisparoAcidental = 64; disparoAtivo = false; ultimaChegada = -999; ultimaSaida = -999; ultimaMudancaImprevisto = -999; imprevistosAntes = '';
  proxAta = sorteiaAta(); ataConcluida = false;
  proxRecados = sorteiaRecados(); recadosConcluidos = false;
  if (typeof resetaAta === 'function') resetaAta();

  stats.louvoresPedidos = 0;
  stats.louvoresCertos = 0;
  stats.louvoresErrados = 0;
  stats.temposResposta = [];
  stats.errosTotais = 0;
  stats.problemasResolvidos = 0;
  stats.problemasFalhados = 0;
  stats.tarefasConcluidas = 0;
  stats.tarefasExpiradas = 0;

  niveis.pulpito = 60; niveis.mic1 = 60; niveis.mic2 = 60; niveis.pc = 60;
  mutados.pulpito = false; mutados.mic1 = true; mutados.mic2 = true; mutados.pc = false;
  atualizaMixerUI();

  mics[0].bateria = 65; mics[0].pedido = false; mics[0].temPilha = true;
  mics[1].bateria = 90; mics[1].pedido = false; mics[1].temPilha = true;
  mao = null;
  estoqueCaixa.length = 0;
  repoePilhasNaCaixa(4);
  slots.forEach(s => {
    s.estado = 'vazio'; s.carga = 0; s.excesso = 0; s.bipT = 0;
    s.matCorpo.color.setHex(0x2f9e44);
  });

  setFalhaProjetor(false);
  projeta('preta');
  PROGRAMA = criaPrograma();
  motivoQueixa = ''; quente = 0; proxExtra = 15;
  proxNpcRaro = 24 + Math.random() * 18;
  idxPrograma = 0;
  if (typeof limpaStalker === 'function') limpaStalker();

  if (typeof passos !== 'undefined') {
    passos = 0; alvo = 0; atual = 0;
    camera.rotation.y = 0;
  }
  atualizaHUD();
}

// ---------- Contagem regressiva 3, 2, 1... COMEÇOU ----------
let timersContagem = [];
function limpaContagem() {
  timersContagem.forEach(id => clearTimeout(id));
  timersContagem = [];
  document.getElementById('contagem').classList.remove('ativa');
}

function disparaPopup(texto, ruim = false) {
  const el = document.createElement('div');
  el.className = 'floatPop' + (ruim ? ' ruim' : '');
  el.textContent = texto;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 900);
}

function iniciaContagemRegressiva(reiniciando = false) {
  iniciaAudio();
  limpaContagem();
  resetarEstadoPartida();
  (window.visualInicial || []).forEach(f => { try { f(); } catch (e) {} });
  estado = 'contagem';
  atualizaSetas();

  const wrap = document.getElementById('contagem');
  const numEl = document.getElementById('contagemNum');
  wrap.classList.add('ativa');

  const passosSeq = [
    { txt: '3', go: false, freq: 520, dur: 0.11, delay: 0 },
    { txt: '2', go: false, freq: 620, dur: 0.11, delay: 750 },
    { txt: '1', go: false, freq: 760, dur: 0.13, delay: 1500 },
    { txt: 'COMEÇOU!', go: true, freq: 980, dur: 0.22, delay: 2250 },
  ];
  const k = reiniciando ? .35 : 1;

  passosSeq.forEach(p => {
    const id = setTimeout(() => {
      numEl.classList.remove('go');
      numEl.style.animation = 'none';
      void numEl.offsetWidth;
      numEl.textContent = p.txt;
      if (p.go) numEl.classList.add('go');
      numEl.style.animation = 'impactPop .68s cubic-bezier(.15,1.45,.35,1) both';
      bip(p.freq, p.dur, 0.16, p.go ? 'triangle' : 'square');
      if (p.go) {
        setTimeout(() => okSom(), 70);
        if (typeof tremorCamera !== 'undefined' && tremorCamera && typeof shakeCamera === 'function') {
          shakeCamera(0.22);
        }
      }
    }, p.delay * k);
    timersContagem.push(id);
  });

  const fimContagemId = setTimeout(() => {
    wrap.classList.remove('ativa');
    estado = 'jogando';
    atualizaSetas();
    if (reiniciando) aviso('Culto reiniciado! Mãos na mesa!', false, true);
  }, 2950 * k);
  timersContagem.push(fimContagemId);
}

// Filipe e Valdir se revezam nos pedidos de vídeo
let vezDoValdir = Math.random() < 0.5;
const REVEZA = { diacono: ['diacono', 'valdir'] };
const pessoasDe = p => (REVEZA[p] || [p]).map(k => PESSOAS[k]);
function quemPede(p) {
  if (p !== 'diacono' || modoTutorial || window.souConvidado) return PESSOAS[p];
  vezDoValdir = !vezDoValdir;
  return PESSOAS[vezDoValdir ? 'valdir' : 'diacono'];
}
function criaTarefa(it) {
  if (it.antes) it.antes();
  const etapa = etapaCulto();
  const prazoAjustado = it.prazo ? it.prazo * etapa.multPrazo * 0.8 * (1 + 0.08 * nivel('cafe')) : Infinity;   // loja: Suquinho da Recepção
  const t = {
    pessoa: quemPede(it.p),
    texto: it.texto,
    chave: it.chave || null,
    curto: it.curto,
    prazo: prazoAjustado,
    prazoInicial: prazoAjustado,
    ok: it.ok,
    tipo: it.tipo || 'louvor',
    hinoAlvo: it.hinoAlvo || null,
    telao: it.telao || null,
    mic: it.mic,
    segura: it.segura,
    visto: false,
    feita: false,
    entregue: false,
    criadaEm: performance.now(),
  };
  if (t.hinoAlvo) stats.louvoresPedidos++;
  if (t.tipo === 'pilha') t.ok = () => t.entregue;
  t.npc = chamaNPC(t.pessoa, t);
  tarefas.push(t);
  psiuSom();
}

function registraAcaoHino(idHino) {
  const pendLouvor = tarefas.find(t => !t.feita && t.hinoAlvo && t.npc.chegou && naVez(t.npc));
  if (pendLouvor) {
    if (pendLouvor.hinoAlvo === idHino) {
      stats.louvoresCertos++;
    } else {
      stats.louvoresErrados++;
      stats.errosTotais++;
      combo = 0;
      perde(5, 'Hino errado! Confira o pedido.');
    }
  }
}

function resolveFalhaProjetor() {
  if (!projetorFalhando) return;
  setFalhaProjetor(false);
  stats.problemasResolvidos++;
  combo++;
  ganha(4);
  okSom();
  disparaPopup(combo >= 2 ? `SINAL OK! ×${combo}` : 'SINAL HDMI OK!');
  aviso('Projetor reiniciado! Sinal HDMI restabelecido.', false, true);
  const t = tarefas.find(x => !x.feita && x.tipo === 'emergencia_proj');
  if (t) { t.feita = true; }
}

// fez quase tudo do pedido mas falta um detalhe: avisa o quê (senão parece que "não contou")
function dicaPedido(t) {
  if (tempoReal - (t._dicaEm || -99) < 6) return;
  const MIC = { mic1: 'MIC 1', mic2: 'MIC 2', pulpito: 'PÚLPITO' }, ch = t.chave || '';
  const c = /MIC 2/.test(ch) ? 'mic2' : /MIC 1/.test(ch) ? 'mic1' : /PÚLPITO/.test(ch) ? 'pulpito' : null;
  let d = null;
  if (c && !mutados[c] && (niveis[c] < 30 || niveis[c] > 70)) d = `Deixe o ${MIC[c]} entre 30 e 70 na mesa (tá em ${Math.round(niveis[c])})`;
  else if (c && c !== 'pulpito' && !mutados[c] && mics[c === 'mic1' ? 0 : 1].bateria <= 0) d = `O ${MIC[c]} tá sem pilha!`;
  else if (t.hinoAlvo && tocando === t.hinoAlvo && (mutados.pc || niveis.pc < 30)) d = 'O hino tá tocando, mas o canal do Computador tá baixo/mutado: suba pra 30+';
  else if (t.hinoAlvo && tocando === t.hinoAlvo && projetorFalhando) d = 'O hino tá certo, mas o projetor tá sem sinal!';
  else if (c && canalAtivo(c) && t.tipo === 'microfone' && !t.ok() && !fundoSuaveOk()) d = 'Abaixe a música do Computador (≤ 25) pra pessoa falar';
  else if (t.hinoAlvo && c && tocando === t.hinoAlvo && mutados[c]) d = `O hino tá certo! Agora ligue o ${MIC[c]} na mesa`;
  if (d) { t._dicaEm = tempoReal; aviso(`💡 ${t.pessoa.nome}: ${d}`, true); }
}
function perde(qtd, msg) {
  if (ultimosDez()) qtd *= noiteCaos() ? 1.2 : 1.5;   // últimos 15 minutos: a igreja perde a paciência mais rápido
  if (window._anciaoOlhando && window._anciaoOlhando()) qtd *= 2;   // o Ancião de olho: tudo pesa o dobro
  qtd *= 1 - 0.05 * nivel('jo');   // loja: Paciência de Jó (5% por nível)
  paciencia = Math.max(0, paciencia - qtd);
  if (msg) {
    combo = 0;
    stats.errosTotais++;
    disparaPopup(msg, true);
    aviso(msg, true);
    erroSom();
    if (typeof tremorCamera !== 'undefined' && tremorCamera && typeof shakeCamera === 'function') {
      shakeCamera(0.25);
    }
  }
}
// noite 12+: nos últimos 15 minutos a igreja se anima — tudo que dá paciência vale o DOBRO
const bonusFinal = () => !modoTutorial && noite >= 12 && ultimosDez();
function ganha(qtd) { if (bonusFinal()) qtd *= 2; paciencia = Math.min(100, paciencia + qtd); }

const $ = id => document.getElementById(id);
let avisoTimer = null;
function aviso(txt, ruim, bom) {
  const el = $('aviso');
  el.textContent = txt;
  el.className = 'mostra' + (ruim ? ' ruim' : bom ? ' bom' : '');
  clearTimeout(avisoTimer);
  // no celular a tela é pequena: o aviso some mais rápido (texto longo fica um pouco mais)
  const dur = modoMobile() ? Math.min(3200, 1500 + txt.length * 18) : 2800;
  avisoTimer = setTimeout(() => el.className = '', dur);
}
const horaTxt = m => { const t = INICIO + Math.floor(m); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };

// Em qual aba do computador está o que a pessoa pediu (mesma cor da aba)
function categoriaPC(t) {
  if (!t) return null;
  if (t.tipo === 'ata') return 'ata';
  if (t.tipo === 'recados') return 'recados';
  if (t.hinoAlvo) return 'musicas';
  if (t.telao) return t.telao.startsWith('v_') ? 'videos' : 'aberturas';
  return null;
}
const COR_CATEGORIA = { musicas: 'louvor', videos: 'video', aberturas: 'abertura', ata: 'ata', recados: 'recados' };

const TAG_NOMES = {
  abertura: 'Abertura',
  ata: 'Ata',
  recados: 'Anúncios',
  louvor: 'Louvor',
  microfone: 'Mic',
  pregacao: 'Pregação',
  video: 'Vídeo',
  emergencia: 'Urgente',
  pilha: 'Pilha',
  falso: 'Criança',
  telefone: 'Celular',
};

function atualizaHUD() {
  $('hora').textContent = horaTxt(minuto);
  const etapa = etapaCulto();
  const badge = $('faseBadge');
  badge.parentNode.firstChild.textContent = `NOITE ${noite} · `;
  badge.textContent = etapa.nome;
  badge.className = etapa.id;

  const pauseBtn = $('btnPauseHud');
  pauseBtn.classList.toggle('visivel', estado === 'jogando' || estado === 'pausado');

  const b = $('pacBarra');
  b.style.width = paciencia + '%';
  b.style.background = paciencia > 50 ? '#4ad25a' : paciencia > 25 ? '#f0b429' : '#e5483b';

  const noArHud = $('noArHud');
  const noArTxt = $('noArHudTxt');
  const hAtual = HINOS.find(x => x.id === tocando);
  if (hAtual && !mutados.pc && niveis.pc > 5) {
    noArHud.classList.add('tocando');
    noArTxt.textContent = `NO AR: ${hAtual.titulo} (${Math.round(niveis.pc)}%)`;
  } else if (hAtual) {
    noArHud.classList.remove('tocando');
    noArTxt.textContent = `MUTADO/BAIXO: ${hAtual.titulo}`;
  } else {
    noArHud.classList.remove('tocando');
    noArTxt.textContent = 'Silêncio no som';
  }

  const htmlMics = mics.map((m, idx) => {
    const cId = `mic${idx + 1}`;
    const ligado = !mutados[cId];
    return `<span class="micBat ${m.bateria < 20 ? 'fraca' : ligado ? 'ativoMic' : ''}">${iconeMicBateria(m.bateria, 'hud' + idx)}${m.nome} ${ligado ? 'ON' : 'OFF'}</span>`;
  }).join('');
  if ($('micsHud').dataset.h !== htmlMics) $('micsHud').innerHTML = $('micsHud').dataset.h = htmlMics;

  $('mao').textContent = mao ? `🔋 Na mão: pilha ${Math.round(mao.carga)}%` : '';
  $('mao').style.display = mao ? 'block' : 'none';

  const pend = tarefas.filter(t => !t.feita && naVez(t.npc));   // quem está atrás na fila ainda não falou
  const htmlTarefas = pend.length ? '<b>Pedidos ativos</b>' + pend.map(t => {
    const tagCls = t.tipo === 'pregacao' ? t.tipo : COR_CATEGORIA[categoriaPC(t)] || t.tipo;
    const tagLbl = TAG_NOMES[tagCls] || 'Pedido';
    if (!t.visto) {
      return `<div class="novo"><span class="tag ${tagCls}">${tagLbl}</span> ❗ Alguém te chamando na frente</div>`;
    }
    return `<div><span class="tag ${tagCls}">${tagLbl}</span> <span>${t.texto}</span>${t.prazo !== Infinity ? `<small>${Math.max(0, Math.ceil(t.prazo * SEG_POR_MIN))}s</small>` : ''}${t.tipo === 'pregacao' && window.passosHTML ? passosHTML(t) : ''}</div>`;
  }).join('') : '';
  if ($('tarefas').dataset.h !== htmlTarefas) $('tarefas').innerHTML = $('tarefas').dataset.h = htmlTarefas;

  const alertas = [];
  if (microfonia) alertas.push(`📢 MICROFONIA no ${microfonia.canal === 'pulpito' ? 'PÚLPITO' : microfonia.canal.toUpperCase()}! Abaixe esse canal na mesa de som`);
  if (interferencia) alertas.push(`⚡ INTERFERÊNCIA no ${interferencia.canal.toUpperCase()}! MUTE e LIGUE de novo`);
  if (motivoQueixa) alertas.push('🔊 Música alta na pregação/oração!');
  if (projetorFalhando) alertas.push('📺 PROJETOR SEM SINAL! Reinicie no computador');
  if (disparoAtivo) alertas.push('🎵 MÚSICA TOCANDO SOZINHA! Computador → Músicas → ■ Parar');
  if (window.telaAzulAtiva) alertas.push('💻 TELA AZUL! Abra o computador e segure o botão de ligar');
  const janelaAvisa = !!window.homemNaJanela && !(window.janelaSilenciosa && janelaSilenciosa());
  if (janelaAvisa) alertas.push('👁️ TEM ALGUÉM NA JANELA! Vire pra direita e feche a janela');
  mics.forEach(m => { if (m.bateria <= 0) alertas.push(`🔇 ${m.nome} sem pilha! Pegue uma e clique no receptor`); });
  // com a mesa, o computador ou qualquer tela aberta (ou no pause), o aviso some pra não tampar os botões
  $('alerta').innerHTML = telaAberta || estado !== 'jogando' ? '' : alertas.join('<br>');

  const chamaFrente = pend.some(t => !t.visto) || (pend.some(t => t.tipo === 'pilha') && mao) || !!microfonia || !!interferencia;
  const chamaEsquerda = !!projetorFalhando || !!window.telaAzulAtiva;
  const chamaDireita = slots.some(s => s.estado === 'carregando' && s.carga >= 100) || janelaAvisa;
  let esq = false, dirr = false;
  if (chamaFrente && passos !== 0) (passos > 0 ? dirr = true : esq = true);
  if (chamaEsquerda && passos !== 1) esq = true;
  if (chamaDireita && passos !== -1) dirr = true;
  btnEsq.classList.toggle('chamando', esq);
  btnDir.classList.toggle('chamando', dirr);
}

function abreTela(nome) {
  if (estado !== 'jogando') return;
  telaAberta = nome;
  $(nome).classList.add('aberta');
  if (nome === 'mixer') atualizaMixerUI();
  if (nome === 'pc') {
    atualizaPCUI();
  }
  atualizaSetas();
}
function fechaTelas() {
  if (!telaAberta) return;
  if (modoAta && telaAberta === 'pc') return;   // não dá pra sair no meio da ata
  if (modoRecados && telaAberta === 'telaRecados') return;   // nem dos anúncios
  $(telaAberta).classList.remove('aberta');
  telaAberta = null;
  atualizaSetas();
}
addEventListener('keydown', e => {
  if (telaAberta && e.key !== 'Escape') return;
  if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
    if (telaAberta && e.key === 'Escape') {
      fechaTelas();
    } else if (estado === 'jogando' || estado === 'pausado') {
      alternaPause();
    }
  }
});

const ray = new THREE.Raycaster(), ponteiro = new THREE.Vector2();
function alvoNoPonto(x, y) {
  ponteiro.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ponteiro, camera);
  for (const h of ray.intersectObjects(clicaveis, true)) {
    let o = h.object, escondido = false;
    for (let p = o; p; p = p.parent) if (p.visible === false) { escondido = true; break; }   // o que está escondido não pega clique
    if (escondido) continue;
    while (o && !o.userData.acao) o = o.parent;
    if (o) return o;
  }
  return null;
}
// no celular o dedo é impreciso: se não acertar nada, procura em volta do toque
const RAIO_TOQUE = [[0, 0], [18, 0], [-18, 0], [0, 18], [0, -18], [13, 13], [-13, 13], [13, -13], [-13, -13], [30, 0], [-30, 0], [0, 30], [0, -30]];
function alvoEm(e) {
  if (!modoMobile()) return alvoNoPonto(e.clientX, e.clientY);
  for (const [dx, dy] of RAIO_TOQUE) {
    const o = alvoNoPonto(e.clientX + dx, e.clientY + dy);
    if (o) return o;
  }
  return null;
}
function usaObjeto(e) {
  if (estado !== 'jogando' || telaAberta || Math.abs(alvo - atual) > 0.05) return;
  const o = alvoEm(e);
  if (!o) return;
  const a = o.userData.acao, d = o.userData.dados;
  if (a === 'pc') abreTela('pc');
  else if (a === 'mixer') abreTela('mixer');
  else if (a === 'caixa') clicaCaixa(mao ? null : pilhaMaisPerto(e.clientX, e.clientY));   // pega a pilha que você tocou
  else if (a === 'slot') clicaSlot(d);
  else if (a === 'receptor') {
    const m = mics[d], tem = m.temPilha !== false;
    if (!mao && !tem) return aviso(`${m.nome}: o receptor está sem pilha. Traga uma na mão.`);
    if (!mao) {                                  // mão vazia: tira a pilha do receptor
      mao = { carga: m.bateria }; m.bateria = 0; m.temPilha = false; bip(600, 0.05, 0.1, 'sine');
      return aviso(`Tirou a pilha do ${m.nome} (${Math.round(mao.carga)}%). Coloque uma carregada no lugar.`);
    }
    const velha = tem ? { carga: m.bateria } : null;   // com pilha na mão: coloca (e pega a velha, se tinha)
    m.bateria = mao.carga; m.temPilha = true; mao = velha; okSom();
  }
  else if (a === 'npc') clicaNPC(d);
  else if (a === 'estojo') pegaCaneta();
  else if (a === 'frequencia') { if (typeof clicaFrequencia === 'function') clicaFrequencia(); }
  else if (a === 'crianca') { if (typeof clicaCrianca === 'function') clicaCrianca(); }
  else if (a === 'mauricio') { if (typeof clicaMauricio === 'function') clicaMauricio(); }
  else if (a === 'usb') { if (typeof clicaUSB === 'function') clicaUSB(); }
  else if (a === 'janela') { if (typeof clicaJanela === 'function') clicaJanela(); }
  else if (a === 'stalker') { if (typeof golpearStalker === 'function') golpearStalker(e.clientX, e.clientY); }
}
// PC: clique age na hora. Celular: toque age ao soltar; deslizar pro lado gira a câmera.
let toqueInicio = null;
renderer.domElement.addEventListener('pointerdown', e => {
  if (!modoMobile()) { usaObjeto(e); return; }
  toqueInicio = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
});
renderer.domElement.addEventListener('pointerup', e => {
  if (!modoMobile() || !toqueInicio || toqueInicio.id !== e.pointerId) return;
  const ini = toqueInicio; toqueInicio = null;
  const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4 && performance.now() - ini.t < 700) {
    girar(dx > 0 ? 1 : -1);   // arrasta pra direita = olha pra esquerda
  } else if (Math.hypot(dx, dy) < 16) {
    usaObjeto({ clientX: ini.x, clientY: ini.y });
  }
});
renderer.domElement.addEventListener('pointercancel', () => { toqueInicio = null; });
renderer.domElement.addEventListener('pointermove', e => {
  if (modoMobile()) return;
  renderer.domElement.style.cursor = estado === 'jogando' && !telaAberta && alvoEm(e) ? 'pointer' : 'default';
});

$('btnComecar').addEventListener('click', () => {
  if (typeof entraTelaCheia === 'function') entraTelaCheia();
  $('inicio').classList.remove('aberta');
  iniciaContagemRegressiva(false);
});

function geraRelatorioFinal(venceu) {
  const totalLouvores = Math.max(1, stats.louvoresPedidos);
  const precisaoLouvor = Math.min(100, Math.round((stats.louvoresCertos / totalLouvores) * 100));
  const mediaResp = stats.temposResposta.length
    ? (stats.temposResposta.reduce((a, b) => a + b, 0) / stats.temposResposta.length).toFixed(1) + 's'
    : '—';
  const totalProb = stats.problemasResolvidos + stats.problemasFalhados;
  const probTxt = totalProb ? `${stats.problemasResolvidos}/${totalProb}` : 'Nenhum ocorreu';

  let score = Math.round(
    paciencia * 0.45 +
    precisaoLouvor * 0.25 +
    Math.max(0, 30 - stats.errosTotais * 4 - stats.problemasFalhados * 8)
  );
  if (!venceu) score = Math.min(score, 45);
  score = Math.max(0, Math.min(100, score));

  let conceito = 'D';
  let tituloQualidade = 'Precisa treinar mais';
  if (score >= 90) { conceito = 'S'; tituloQualidade = 'Sonoplasta Lendário!'; }
  else if (score >= 78) { conceito = 'A'; tituloQualidade = 'Excelente Sonoplastia!'; }
  else if (score >= 62) { conceito = 'B'; tituloQualidade = 'Bom Trabalho'; }
  else if (score >= 45) { conceito = 'C'; tituloQualidade = 'Culto Sobrevivido no Sufoco'; }

  return `
    <div class="notaGeral">
      <div>
        <div style="font-size:12px;opacity:.75;text-transform:uppercase;letter-spacing:.06em">Qualidade Geral da Sonoplastia</div>
        <div style="font-size:17px;font-weight:700">${tituloQualidade} (${score}/100)</div>
      </div>
      <div class="conceito">${conceito}</div>
    </div>
    <div class="metricasGrid">
      <div class="metrica"><span>🎵 Precisão dos louvores</span><b>${precisaoLouvor}%</b></div>
      <div class="metrica"><span>⚡ Tempo médio de resposta</span><b>${mediaResp}</b></div>
      <div class="metrica"><span>❌ Quantidade de erros</span><b>${stats.errosTotais}</b></div>
      <div class="metrica"><span>🛠️ Problemas resolvidos</span><b>${probTxt}</b></div>
    </div>
  `;
}

function fim(venceu) {
  estado = 'fim';
  const jogada = noite;
  if (venceu) noite++;
  salvaNoite();
  document.querySelector('#btnDeNovo').textContent = venceu ? `Ir para a noite ${noite}` : `Tentar a noite ${jogada} de novo`;
  fechaTelas();
  paraPlayback(); microfoniaSom(false); interferenciaSom(false);
  $('fimTitulo').textContent = venceu ? '22:30 — Culto encerrado!' : 'Você foi tirado da sonoplastia...';
  $('fimTexto').textContent = venceu
    ? `Você conduziu o som do culto até o final com ${Math.round(paciencia)}% de paciência da igreja.`
    : `A paciência da igreja acabou às ${horaTxt(minuto)}. O ancião assumiu a mesa de som.`;
  $('fimRelatorio').innerHTML = geraRelatorioFinal(venceu);
  $('fim').classList.add('aberta');
  atualizaSetas();
}
$('btnDeNovo').addEventListener('click', () => {
  $('fim').classList.remove('aberta');
  iniciaContagemRegressiva(true);
});

function proxCooldownImprevisto() {
  const [minCd, maxCd] = etapaCulto().cdImprevisto;
  return (minCd + Math.random() * (maxCd - minCd)) / fatorNoite() * rn('cdImp');   // mesmo ritmo de problemas em tempo real
}

atualizacoes.push(dt => {
  const dtMin = dt / (SEG_POR_MIN * fatorNoite()) / (ultimosDez() ? 2.5 : 1);   // minutos do relógio (os últimos 15 min andam 2,5x mais devagar)
  const dtPrazo = dt / SEG_POR_MIN;                  // os prazos dos pedidos seguem o tempo de verdade
  if (!modoTutorial) minuto += dtMin;
  tempoReal += dt;
  confereImprevistos();

  while (!modoTutorial && idxPrograma < PROGRAMA.length && PROGRAMA[idxPrograma].min <= minuto) {
    const it = PROGRAMA[idxPrograma++];
    if (!puladoNaNoite(it)) fila.push(it);
  }

  if (!modoTutorial && minuto >= proxExtra && minuto < ((window.retaFinal && retaFinal()) || ultimosDez() ? 146 : 135) && !noite1Calma()) { if (fila.filter(f => f.extra).length < 2) fila.push(pedidoExtra()); proxExtra = minuto + (8 - 4 * minuto / 150 + Math.random() * 3) / ritmo() / pressa / fatorNoite() * rn('extra'); }
  if (!modoTutorial && minuto >= proxRecados) {
    proxRecados = Infinity; recadosConcluidos = false;
    fila.push({ p: 'anunciadora', tipo: 'recados', chave: 'ANÚNCIOS', curto: 'ANÚNCIOS', texto: 'ANÚNCIOS', prazo: 99, ok: () => recadosConcluidos });
  }
  if (!modoTutorial && minuto >= proxAta && liberado('ata') && podeImprevisto('ata')) {
    proxAta = Infinity; ataConcluida = false;
    if (typeof resetaAta === 'function') resetaAta();
    fila.push({ p: 'secretaria', tipo: 'ata', chave: 'LEITURA DA ATA', curto: 'LEITURA DA ATA', texto: 'LEITURA DA ATA', prazo: 12, ok: () => ataConcluida });
  }
  if (!modoTutorial && minuto >= proxNpcRaro && minuto < 142 && liberado('npcRaro') && podeImprevisto('npcRaro')) {
    proxNpcRaro = minuto + 28 + Math.random() * 24;
    if (typeof tentarInvocarNpcRaro === 'function') tentarInvocarNpcRaro();
  }

  // pedido extra que já está cumprido não faz sentido: descarta
  for (let k = fila.length - 1; k >= 0; k--) if (fila[k].extra && fila[k].ok()) fila.splice(k, 1);
  while (!pausaOracaoAtiva && vagaLivre() && !(window._mauricio && _mauricio.ativo())) {   // com o Maurício na cabine ninguém vem
    // não chama ninguém pra pedir algo que já está feito (senão a pessoa chega e já vai embora);
    // o pedido espera na fila até deixar de estar cumprido
    const i = fila.findIndex(f => !tarefas.some(t => !t.feita && pessoasDe(f.p).includes(t.pessoa)) && !npcs.some(n => pessoasDe(f.p).includes(n.pessoa)) && (f.antes || !f.ok()) && !categoriaCheia(f));
    if (i < 0) break;
    const it = fila.splice(i, 1)[0];
    ultimaChegada = tempoReal;
    criaTarefa({ prazo: 9, curto: it.chave, ...it });
    const nova = tarefas[tarefas.length - 1];
    nova.muda = it.muda; nova.falso = it.falso; nova.armadilha = it.armadilha;
    if (it.falso) apresenta('crianca', 'CRIANÇA na fila! O que ela pede é PEGADINHA: NÃO obedeça e espere ela desistir.');
  }

  for (const t of tarefas) {
    if (t.feita) continue;
    const vez = naVez(t.npc);   // na fila, só quem está na frente fala
    if (t.npc.chegou && vez && passos === 0 && !telaAberta && Math.abs(alvo - atual) < 0.05) t.visto = true;
    // criança da pegadinha: se você fizer o que ela pede, perde; se deixar ela desistir, ganha
    if (t.falso) {
      if (t.npc.chegou && vez) {
        if (t.armadilha && t.armadilha()) {
          t.feita = true; combo = 0; stats.errosTotais++;
          perde(10, 'Era PEGADINHA da criança! 😜', t.npc); erroSom();
          dispensaNPC(t.npc, 'HAHAHA! Caiu! 😜');
          continue;
        }
        t.prazo -= dtPrazo * ritmo();
        if (t.prazo <= 0) {
          t.feita = true; combo++; ganha(3, t.npc); okSom();
          disparaPopup('NÃO CAIU NA PEGADINHA! 👍');
          dispensaNPC(t.npc, 'Ahh... não caiu. 😒');
        }
      }
      continue;
    }
    // noite 4+: quem espera na fila também vai perdendo a paciência
    // (só quem está logo atrás do primeiro, e não conta enquanto você está preso em outra coisa)
    const preso = window.reclamando || modoAta || (window._mauricio && _mauricio.ativo()) || pausaOracaoAtiva || (typeof halterAtivo !== 'undefined' && halterAtivo) || (vagas[0].npc && vagas[0].npc.tarefa && vagas[0].npc.tarefa.falso);
    if (t.npc.chegou && t.npc.vaga === vagas[1] && liberado('impaciente') && !modoTutorial && !window.modoCoop && !preso) {
      t.espera = (t.espera || 0) + dt;
      if (t.espera > 25) {
        perde((nd() >= 7 ? 0.25 : 0.15) * dt, null, t.npc);
        if (tempoReal - (window._avisoFila || -99) > 25) { window._avisoFila = tempoReal; aviso('😤 A fila tá ficando impaciente! Atenda logo o da frente.', true); }
      }
    }
    // só conta depois que a pessoa chegou na cabine; quem ainda não é o primeiro da fila também conta se ficar feito um instante
    const okAgora = t.npc.chegou && t.ok();
    t.okFora = okAgora && !vez ? (t.okFora || 0) + dt : 0;
    if (okAgora && (vez || t.okFora > 1.2)) {
      t.feita = true;
      combo++;
      stats.tarefasConcluidas++;
      const tempoSeg = (performance.now() - t.criadaEm) / 1000;
      stats.temposResposta.push(tempoSeg);
      let bonus = Math.min(4, 1 + Math.floor(combo / 3));
      if (bonusFinal() && (t.tipo === 'louvor' || t.tipo === 'video')) bonus = 10;   // louvor e vídeo na reta final: ~20% (com o dobro)
      ganha(bonus, t.npc);
      okSom();
      const mostra = bonusFinal() ? bonus * 2 : bonus;
      disparaPopup(combo >= 2 ? `FEITO! ×${combo} (+${mostra}%)` : `MANDOU BEM! (+${mostra}%)`);
      if (t.tipo === 'pilha') mics[t.mic].pedido = false;
      dispensaNPC(t.npc, t.tipo === 'pilha' ? 'Valeu pela pilha!' : 'Perfeito, obrigado!');
      continue;
    }
    if (t.npc.chegou && vez && t.visto) dicaPedido(t);
    if (t.npc.chegou && vez && !pausaOracaoAtiva && !(t.segura && t.segura()) && !(window._mauricio && _mauricio.ativo())) t.prazo -= dtPrazo * ritmo();   // com o Maurício bagunçando, a fila espera   // na oração o tempo dos pedidos para   // pendrive: o tempo não corre enquanto copia
    if (t.muda && t.visto && t.prazo < t.prazoInicial * .7) {
      const h = sorteia(HINOS.filter(x => x.id !== t.hinoAlvo && x.id !== tocando));
      Object.assign(t, { muda: false, hinoAlvo: h.id, ok: hinoOk(h.id), chave: h.titulo, curto: h.titulo, texto: h.titulo, prazo: t.prazoInicial });
      t.npc.tarefa = t; aviso(`${t.pessoa.nome} mudou o hino!`, true); psiuSom();
    }
    if (t.prazo <= 0) {
      t.feita = true;
      stats.tarefasExpiradas++;
      perde(24, `${t.pessoa.nome} cansou de esperar!`, t.npc);
      dispensaNPC(t.npc, 'Ah... deixa pra lá.');
    }
  }

  const alto = ['pulpito','mic1','mic2'].find(c => !mutados[c] && niveis[c] > 70);
  quente = alto ? quente + dt : 0;
  if (!microfonia && ((minuto >= proxMicrofonia && liberado('microfonia') && podeImprevisto('microfonia')) || quente > 1)) {
    const provocada = quente > 1;   // foi o próprio jogador que subiu o volume demais
    if (!provocada) apresenta('microfonia', 'MICROFONIA! Aquele apito: abra a mesa de som e abaixe (ou dê MUTE) no canal que está apitando.');
    const c = alto || sorteia(['pulpito', 'mic1', 'mic2']);
    niveis[c] = 96;
    mutados[c] = false;
    microfonia = { canal: c, tempo: 0, provocada };
    microfoniaSom(true);
    if (telaAberta === 'mixer') atualizaMixerUI();
  }
  if (microfonia) {
    microfonia.tempo += dt;
    if (niveis[microfonia.canal] <= 70 || mutados[microfonia.canal]) {
      const provocada = microfonia.provocada;
      microfonia = null; microfoniaSom(false);
      if (provocada) {
        // microfonia causada por você mesmo (volume alto de propósito) não conta como problema resolvido nem dá combo
        aviso('Microfonia controlada (foi o volume alto demais).', false, true);
        if (telaAberta === 'mixer') atualizaMixerUI();
      } else {
      stats.problemasResolvidos++;
      combo++;
      ganha(3, 'mixer'); okSom();
      disparaPopup(combo >= 2 ? `SEM APIO! ×${combo}` : 'MICROFONIA CORTADA!');
      aviso('Microfonia controlada!', false, true);
      proxMicrofonia = minuto + proxCooldownImprevisto() * (1 + 0.2 * nivel('supressor'));
      if (telaAberta === 'mixer') atualizaMixerUI();
      }
    } else {
      perde(2.2 * dt * (microfonia.tempo > 6 ? 2 : 1), null, 'mixer');
    }
  }

  if (!interferencia && minuto >= proxInterferencia && liberado('interferencia') && podeImprevisto('interferencia')) {
    apresenta('interferencia', 'INTERFERÊNCIA: dê MUTE no microfone com chiado e ligue de novo.');
    const c = ['mic1', 'mic2'][Math.floor(Math.random() * 2)];
    mutados[c] = false;
    if (niveis[c] < 45) niveis[c] = 60;
    interferencia = { canal: c, tempo: 0 };
    interferenciaSom(true);
    aviso(`⚡ Interferência no ${c.toUpperCase()}! MUTE e LIGUE de novo!`, true);
    if (telaAberta === 'mixer') atualizaMixerUI();
  }
  if (interferencia) {
    interferencia.tempo += dt;
    if (mutados[interferencia.canal]) interferencia.cortou = true;
    if (interferencia.cortou && !mutados[interferencia.canal]) {
      interferencia = null; interferenciaSom(false);
      stats.problemasResolvidos++;
      combo++;
      ganha(3, 'mixer'); okSom();
      disparaPopup(combo >= 2 ? `LIMPO! ×${combo}` : 'INTERFERÊNCIA FORA!');
      aviso('Interferência eliminada!', false, true);
      proxInterferencia = minuto + (proxCooldownImprevisto() + 6) * (1 + 0.2 * nivel('cabos'));
      if (telaAberta === 'mixer') atualizaMixerUI();
    } else {
      if (!interferencia.cortou) perde(2 * dt * (interferencia.tempo > 6 ? 2 : 1), null, 'mixer');
    }
  }

  if (telaAberta === 'mixer') sincronizaMixer();
  if (!projetorFalhando && minuto >= proxProjetorFalha && liberado('projetor') && podeImprevisto('projetor')) {
    apresenta('projetor', 'O PROJETOR pode perder o sinal: reinicie pelo computador.');
    setFalhaProjetor(true);
    aviso('📺 O projetor perdeu o sinal! Reinicie no computador!', true);
    erroSom();
    proxProjetorFalha = minuto + (proxCooldownImprevisto() + 14) * (1 + 0.2 * nivel('projetor'));
  }
  if (projetorFalhando) {
    perde(1.8 * dt, null, 'monitor');
  }

  if (disparoAtivo && tocando !== disparoAtivo) disparoAtivo = false;   // parou (ou trocou de música)
  if (minuto >= proxDisparoAcidental && liberado('disparo') && podeImprevisto('disparo')) {
    const algumLouvorAtivo = tarefas.some(t => !t.feita && t.tipo === 'louvor');
    if (!tocando && !algumLouvorAtivo) {
      const hAleat = HINOS[Math.floor(Math.random() * HINOS.length)];
      mutados.pc = false;
      if (niveis.pc < 45) niveis.pc = 65;
      tocaPlayback(hAleat.id, { acidental: true }); disparoAtivo = hAleat.id;
      aviso(`⚠️ "${hAleat.titulo}" disparou sozinho! Abra o computador → 🎵 Músicas → ■ Parar`, true);
      erroSom();
    }
    proxDisparoAcidental = minuto + proxCooldownImprevisto() + 16;
  }
  // música tocando sem ninguém pedir: a igreja inteira vira pra trás e a paciência cai
  if (disparoAtivo) perde((nd() >= 7 ? 1.6 : 1.3) * dt);

  const emPregacaoOuOracao = (telaoAtual === 'sermao' || telaoAtual === 'oracao') && !projetorFalhando;
  const algumLouvorPedido = tarefas.some(t => !t.feita && t.hinoAlvo);
  if (emPregacaoOuOracao && !algumLouvorPedido && tocando && !mutados.pc && niveis.pc > 30) {
    perde(0.9 * dt, null, 'mixer'); motivoQueixa = 'Abaixa essa música, é hora de ouvir!';
  } else motivoQueixa = '';

  mics.forEach((m, i) => {
    const cId = `mic${i + 1}`;
    if (m.bateria <= 0 && !mutados[cId]) perde(0.8 * dt, null, 'receptor');
  });

  if (telaAberta === 'mixer') atualizaMixerBat();
  atualizaHUD();

  if (modoTutorial) paciencia = Math.max(paciencia, 50);
  else if (paciencia <= 0) fim(false);
  else if (minuto >= DURACAO) { minuto = DURACAO; fim(true); }
});

// quando alguém vai embora, marca a hora (na noite 1 o próximo espera um pouquinho)
{ const disp = dispensaNPC; dispensaNPC = (...a) => { ultimaSaida = tempoReal; return disp(...a); }; }
