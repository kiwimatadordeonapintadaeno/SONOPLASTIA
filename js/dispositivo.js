// ================= Dispositivo: detecta celular ou PC e adapta o jogo =================
// No celular: HUD compacto, deslizar o dedo pra girar, toque com tolerância e menos peso gráfico.
// No PC: HUD completo e atalhos de teclado.
// Para testar, dá pra forçar o modo com ?modo=mobile ou ?modo=pc no endereço.
const modoForcado = new URLSearchParams(location.search).get('modo');
// Celular = tem tela de toque e a tela é pequena, ou o navegador se diz celular.
// (Celulares com caneta, como Samsung com S Pen, se dizem "ponteiro fino"; por isso não dá pra confiar só nisso.)
const temToque = navigator.maxTouchPoints > 0 || 'ontouchstart' in window || matchMedia('(any-pointer: coarse)').matches;
const telaPequena = Math.min(screen.width, screen.height) <= 900;
const uaCelular = /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent) ||
  (navigator.userAgentData && navigator.userAgentData.mobile);
const ehToque = modoForcado
  ? modoForcado === 'mobile'
  : (temToque && (telaPequena || uaCelular)) || !!uaCelular;

function modoMobile() { return ehToque; }

function aplicaModoDispositivo() {
  const b = document.body;
  b.classList.toggle('mobile', ehToque);
  b.classList.toggle('pc', !ehToque);
  const retrato = innerHeight > innerWidth;
  b.classList.toggle('retrato', retrato);
  b.classList.toggle('paisagem', !retrato);
  b.classList.toggle('baixa', innerHeight < 500);
  // celular: resolução um pouco menor pra rodar liso e gastar menos bateria
  renderer.setPixelRatio(Math.min(devicePixelRatio, ehToque ? 1.5 : 2));
  if (typeof ajustaCamera === 'function') ajustaCamera();
  // no celular o jogo é só na horizontal: se virar em pé no meio da partida, pausa
  if (ehToque && retrato && typeof estado !== 'undefined' && estado === 'jogando' && typeof alternaPause === 'function') alternaPause();
}
aplicaModoDispositivo();
addEventListener('resize', aplicaModoDispositivo);
addEventListener('orientationchange', () => setTimeout(aplicaModoDispositivo, 150));

// Tela cheia + tela deitada no celular ao começar (esconde a barra do navegador)
// no app de Android o jogo já abre em tela cheia
const ehApp = /SonoplastiaApp/.test(navigator.userAgent);
function entraTelaCheia() {
  if (ehApp) return;
  if (!ehToque || document.fullscreenElement) return;
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (req) { try { const p = req.call(el, { navigationUI: 'hide' }); if (p && p.then) p.then(travaHorizontal, () => {}); } catch (e) {} }
}
// trava a tela deitada (funciona no Android em tela cheia; no iPhone fica o aviso de girar)
function travaHorizontal() {
  try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}

// ---------- Atalhos de teclado (PC) ----------
addEventListener('keydown', e => {
  if (typeof estado === 'undefined' || estado !== 'jogando' || telaAberta) return;
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  // 1, 2, 3 vão direto pra cada lado
  const destino = { '1': 1, '2': 0, '3': -1 }[e.key];
  if (destino !== undefined) {
    for (let i = 0; i < 2 && passos !== destino; i++) girar(destino > passos ? 1 : -1);
    return;
  }
  // Espaço / E abre o que está na sua frente
  if (e.key === ' ' || e.key === 'e' || e.key === 'E') {
    e.preventDefault();
    if (Math.abs(alvo - atual) > 0.05) return;
    if (passos === 0) abreTela('mixer');
    else if (passos === 1) abreTela('pc');
  }
});
