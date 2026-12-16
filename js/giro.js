// ================= Giro (só 3 lados) + loop principal =================
// passos: +1 = computador (esquerda), 0 = bancos, -1 = parede (direita)
let passos = 0, alvo = 0, atual = 0, shakeForca = 0;
const btnEsq = document.getElementById('esq'), btnDir = document.getElementById('dir');
function atualizaSetas() {
  const bloqueado = estado !== 'jogando' || telaAberta;
  btnEsq.classList.toggle('off', bloqueado || passos >= 1);
  btnDir.classList.toggle('off', bloqueado || passos <= -1);
}
function girar(lado) {
  if (estado !== 'jogando' || telaAberta) return;
  const novo = passos + lado;
  if (novo > 1 || novo < -1) return;
  passos = novo;
  alvo = passos * Math.PI / 2;
  bip(540, 0.03, 0.05, 'triangle');
  atualizaSetas();
}
function shakeCamera(forca = 0.18) {
  if (estado === 'pausado') return;
  shakeForca = Math.max(shakeForca, forca);
}
btnEsq.addEventListener('click', () => girar(1));
btnDir.addEventListener('click', () => girar(-1));
addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a') girar(1);
  if (e.key === 'ArrowRight' || e.key === 'd') girar(-1);
});
atualizaSetas();

addEventListener('resize', ajustaCamera);

const relogio = new THREE.Clock();
function loop() {
  const rawDt = relogio.getDelta();
  if (estado === 'pausado') {
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
    return;
  }

  const dt = Math.min(rawDt, 0.05) * (window.escalaTempo != null ? window.escalaTempo : 1);   // câmera lenta no fim da noite
  atual += (alvo - atual) * (1 - Math.exp(-dt * 12));
  if (Math.abs(alvo - atual) < 0.0005) atual = alvo;

  let dx = 0, dy = 0;
  if (shakeForca > 0.001) {
    dx = (Math.random() - 0.5) * shakeForca * 0.16;
    dy = (Math.random() - 0.5) * shakeForca * 0.12;
    shakeForca *= Math.exp(-dt * 11);
  } else {
    shakeForca = 0;
  }

  camera.position.set((window.camX || 0) + dx, (window.camY || 1.35) + dy, window.camZ || 0);
  camera.rotation.y = atual;
  camera.updateMatrixWorld();
  // congelado (ex.: copiando o pendrive): nada anda, nem o relógio
  // o próximo quadro é pedido ANTES de tudo: um erro em qualquer parte nunca para o jogo
  requestAnimationFrame(loop);
  if (estado === 'jogando' && !(window.jogoCongelado && window.jogoCongelado())) atualizacoes.forEach(f => {
    if (modoAta && !f.naAta) return;
    try { f(dt); } catch (e) { if (!f._avisou) { f._avisou = true; console.error('erro num quadro:', e); } }
  });
  else if (estado === 'contagem') (window.visualInicial || []).forEach(f => { try { f(); } catch (e) {} });   // na contagem: nada da noite passada aparece
  try { if (window._renderEspecial) window._renderEspecial(); else renderer.render(scene, camera); } catch (e) { console.error(e); window._renderEspecial = null; }
}
loop();
