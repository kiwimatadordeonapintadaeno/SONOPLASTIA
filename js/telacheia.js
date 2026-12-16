// ================= Pergunta da tela cheia =================
// jogando fora da tela cheia: o jogo PARA e pergunta se quer ficar em tela cheia (Sim / Não)
// "Não" vale até a próxima noite
(function () {
  const el = document.documentElement;
  const temAPI = !!(el.requestFullscreen || el.webkitRequestFullscreen);
  const cheia = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const caixa = document.createElement('div'); caixa.id = 'tcPergunta';
  caixa.innerHTML = `<div class="tcBox"><div class="tcIco">⛶</div><b>Jogar em tela cheia?</b><span>O jogo fica pausado até você escolher.</span>
    <div class="tcBotoes"><button id="tcSim">✔ Sim</button><button id="tcNao">Não</button></div></div>`;
  document.body.appendChild(caixa);
  let aberta = false, recusou = false, ultimo = 0;
  // congela o jogo junto com o que já congelava (pendrive)
  const congAntes = window.jogoCongelado;
  window.jogoCongelado = () => aberta || !!(congAntes && congAntes());
  function abre() {
    if (/SonoplastiaApp/.test(navigator.userAgent)) return;   // no app já é tela cheia
    aberta = true; ultimo = performance.now(); caixa.className = 'on';
    try { bip(520, 0.06, 0.07, 'sine'); } catch (e) {}
  }
  function fecha() {
    aberta = false; caixa.className = '';
    const parado = performance.now() - ultimo;   // o tempo parado não conta como demora pra atender
    try { tarefas.forEach(t => { if (t.criadaEm) t.criadaEm += parado; }); } catch (e) {}
  }
  document.getElementById('tcSim').addEventListener('click', () => {
    try {
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      const p = req.call(el, { navigationUI: 'hide' });
      if (p && p.then) p.then(() => { if (typeof travaHorizontal === 'function' && document.body.classList.contains('mobile')) travaHorizontal(); }, () => {});
    } catch (e) {}
    fecha();
  });
  document.getElementById('tcNao').addEventListener('click', () => { recusou = true; fecha(); });
  setInterval(() => {
    if (aberta) { if (cheia() || estado !== 'jogando') fecha(); return; }
    if (!temAPI || recusou || cheia() || estado !== 'jogando') return;
    if (window._semIntro && !window._comTelaCheia) return;   // testes
    if (telaAberta === 'telaPendrive') return;
    abre();
  }, 400);
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = function () { const r = zera.apply(this, arguments); recusou = false; if (aberta) fecha(); return r; };
  window._telaCheia = { abre, fecha, aberta: () => aberta };
})();
