// ================= ÚLTIMOS 10 MINUTOS =================
// Aparece o aviso grande, o jogo PARA e fica tudo preto e branco. Quando o texto sai, volta ao normal
// e só então a dificuldade aumenta (o relógio fica vermelho até o fim).
(() => {
  const tx = document.createElement('div'); tx.id = 'ult10Txt'; tx.innerHTML = '<b>ÚLTIMOS 10 MINUTOS!</b><small>vai esquentar…</small>';
  document.body.appendChild(tx);
  let avisou = false, parado = 0, t0 = 0;
  const DUR = 2600;
  function solta() {   // descongela o jogo
    if (!parado) return;
    clearTimeout(parado); parado = 0; document.body.classList.remove('ult10Para');
    if (window.escalaTempo === 0) window.escalaTempo = 1;
    // o tempo parado não conta como demora pra atender
    const pausa = performance.now() - t0;
    try { tarefas.forEach(t => { if (t.criadaEm) t.criadaEm += pausa; }); } catch (e) {}
  }
  function apaga() {
    solta();
    document.body.classList.remove('ult10');
    tx.className = ''; window._ult10On = false;
  }
  function mostra() {
    avisou = true; t0 = performance.now();
    tx.className = 'entra'; document.body.classList.add('ult10Para');   // nada junto: só o aviso
    window.escalaTempo = 0;   // tudo para
    try { explosaoSom(); bip(98, 0.7, 0.22, 'sawtooth'); setTimeout(() => bip(73, 0.9, 0.22, 'sawtooth'), 380); } catch (e) {}
    parado = setTimeout(() => {
      solta();
      tx.className = 'sai';
      window._ult10On = true;   // agora sim: começa a esquentar
      document.body.classList.add('ult10');
      setTimeout(() => { if (tx.className === 'sai') tx.className = ''; }, 600);
    }, DUR);
  }
  atualizacoes.push(() => {
    if (!avisou && !modoTutorial && minuto >= DURACAO - 10 && minuto < DURACAO) mostra();
  });
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => { zera(); avisou = false; apaga(); };
  const acaba = fim;
  fim = venceu => { solta(); tx.className = ''; acaba(venceu); };
  window._ult10 = { mostra, apaga };
})();
