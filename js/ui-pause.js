// modo infinito: largar a noite no meio conta como derrota (senão dava pra fugir de perder)
const perdeTudoAoSair = () => !modoTutorial && modoJogo !== 'normal' && (sequencia > 0 || Object.keys(compras).length > 0 || moedas > 0 || noite > 1);
function desisteDaSequencia() {
  sequencia = 0; compras = {}; equipados = []; moedas = 0; noite = 1; noiteMax = 1;
  salvaLoja(); salvaSequencia();
  salvaNoite();
  const mm = document.getElementById('menuMoedas'); if (mm) mm.textContent = 0;
}
// ================= Sistema de Pause + Configurações =================
const elPause = document.getElementById('pauseMenu');
const btnPauseHud = document.getElementById('btnPauseHud');
let subTelaPause = 'menu'; // 'menu' | 'config'
let volumeGeral = 0.6;
let tremorCamera = true;
let efeitoCliqueMouse = true;
// online, quem anda pela igreja: inverter os eixos da câmera (vale pro mouse e pro dedo)
let inverteX = false, inverteY = false;
try { inverteX = localStorage.getItem('sono_invX') === '1'; inverteY = localStorage.getItem('sono_invY') === '1'; } catch (e) {}
let configOnline = false;   // no online a pausa não para o jogo: só abre as configurações por cima
function abreConfigOnline() {
  if (elPause.classList.contains('aberta')) { fechaConfigOnline(); return; }
  configOnline = true; subTelaPause = 'config';
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
  renderPauseConteudo(); elPause.classList.add('aberta'); bip(440, 0.05, 0.09, 'sine');
}
function fechaConfigOnline() { configOnline = false; configMenu = false; elPause.classList.remove('aberta', 'doMenu'); bip(660, 0.05, 0.09, 'sine'); }
// configurações também no menu principal (abre a mesma tela por cima do menu)
let configMenu = false;
function abreConfigMenu() {
  configOnline = true; configMenu = true; subTelaPause = 'config';
  renderPauseConteudo(); elPause.classList.add('aberta', 'doMenu'); bip(440, 0.05, 0.09, 'sine');
}
{
  const b = document.createElement('button');
  b.id = 'btnConfigMenu'; b.className = 'btnMenu'; b.textContent = '⚙️ CONFIGURAÇÕES';
  b.addEventListener('click', abreConfigMenu);
  const caixa = document.querySelector('#inicio .menuBotoes');
  if (caixa) setTimeout(() => caixa.appendChild(b), 0);   // depois dos outros botões do menu
}

function aplicaVolumeMaster() {
  if (typeof master !== 'undefined' && master) {
    master.gain.value = volumeGeral;
  }
}

elPause.innerHTML = `
  <div class="janela menuPauseBox">
    <div class="barra">
      <b id="tituloPauseBarra">⏸ Jogo Pausado</b>
      <button class="fechar" data-continuar>✕</button>
    </div>
    <div class="menuPauseBody" id="corpoPause"></div>
  </div>`;

// tela cheia (no iPhone o Safari não deixa: aí a opção nem aparece)
const podeTelaCheia = () => !/SonoplastiaApp/.test(navigator.userAgent) && !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
const emTelaCheia = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function alternaTelaCheia() {
  try {
    if (emTelaCheia()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const el = document.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
    const p = req.call(el, { navigationUI: 'hide' });
    if (p && p.then) p.then(() => { if (typeof travaHorizontal === 'function' && document.body.classList.contains('mobile')) travaHorizontal(); }, () => {});
  } catch (e) {}
}
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => { if (subTelaPause === 'config') renderPauseConteudo(); }));

function renderPauseConteudo() {
  const tituloBarra = document.getElementById('tituloPauseBarra');
  const corpo = document.getElementById('corpoPause');
  if (!tituloBarra || !corpo) return;

  if (subTelaPause === 'menu') {
    tituloBarra.textContent = '⏸ Jogo Pausado';
    corpo.innerHTML = `
      <button class="menuBtn primario" data-continuar>▶ Continuar</button>
      <button class="menuBtn" data-reiniciar>🔄 Reiniciar${perdeTudoAoSair() ? ' <small>(conta como derrota)</small>' : ''}</button>
      <button class="menuBtn" data-config>⚙️ Configurações</button>
      <button class="menuBtn perigoBtn" data-sair>${(typeof modoJogo !== 'undefined' && modoJogo === 'normal' && !modoTutorial && !window.modoCoop) ? '🗺️ Voltar pro mapa' : '🚪 Sair'}${perdeTudoAoSair() ? ' <small>(conta como derrota)</small>' : ''}</button>
      ${perdeTudoAoSair() ? '<p class="avisoSairPause">♾️ Modo infinito: sair ou reiniciar no meio da noite conta como derrota: você perde as melhorias e a sequência.</p>' : ''}
    `;
  } else {
    tituloBarra.textContent = '⚙️ Configurações';
    corpo.innerHTML = `
      <div class="cfgLinha">
        <span>🔊 Volume do áudio</span>
        <div style="display:flex;align-items:center;gap:8px">
          <input type="range" id="cfgVolRange" min="0" max="100" value="${Math.round(volumeGeral * 100)}">
          <b id="cfgVolVal" style="min-width:38px;text-align:right">${Math.round(volumeGeral * 100)}%</b>
        </div>
      </div>
      <div class="cfgLinha">
        <span>💥 Efeito de impacto na câmera</span>
        <button class="btnMute ${tremorCamera ? 'ativo' : 'mutado'}" id="cfgTremorBtn">${tremorCamera ? 'LIGADO' : 'DESLIGADO'}</button>
      </div>
      <div class="cfgLinha">
        <span><span class="soPC">🖱️ Efeito ao clicar com o mouse</span><span class="soMobile">👆 Efeito ao tocar na tela</span></span>
        <button class="btnMute ${efeitoCliqueMouse ? 'ativo' : 'mutado'}" id="cfgCliqueBtn">${efeitoCliqueMouse ? 'LIGADO' : 'DESLIGADO'}</button>
      </div>
      <div class="cfgLinha">
        <span>⬜ Contorno nos objetos</span>
        <button class="btnMute ${window.contornoObjetos && contornoObjetos() ? 'ativo' : 'mutado'}" id="cfgContornoBtn">${window.contornoObjetos && contornoObjetos() ? 'LIGADO' : 'DESLIGADO'}</button>
      </div>
      <div class="cfgLinha">
        <span>🚩 Bandeira com seu nick no mapa</span>
        <button class="btnMute ${window.bandeiraMapa && bandeiraMapa() ? 'ativo' : 'mutado'}" id="cfgBandeiraBtn">${window.bandeiraMapa && bandeiraMapa() ? 'LIGADA' : 'DESLIGADA'}</button>
      </div>
      ${podeTelaCheia() ? `<div class="cfgLinha">
        <span>⛶ Tela cheia</span>
        <button class="btnMute ${emTelaCheia() ? 'ativo' : 'mutado'}" id="cfgTelaCheiaBtn">${emTelaCheia() ? 'LIGADA' : 'DESLIGADA'}</button>
      </div>` : ''}
      ${window.ehAndarilho && ehAndarilho() ? `
      <div class="cfgLinha">
        <span>↔️ Inverter eixo X <small>(olhar pros lados)</small></span>
        <button class="btnMute ${inverteX ? 'ativo' : 'neutro'}" id="cfgInvX">${inverteX ? 'INVERTIDO' : 'NORMAL'}</button>
      </div>
      <div class="cfgLinha">
        <span>↕️ Inverter eixo Y <small>(olhar pra cima e pra baixo)</small></span>
        <button class="btnMute ${inverteY ? 'ativo' : 'neutro'}" id="cfgInvY">${inverteY ? 'INVERTIDO' : 'NORMAL'}</button>
      </div>` : ''}
      ${configMenu ? `<div class="cfgLinha">
        <span>☁️ Transferir progresso <small>(pro app ou outro aparelho)</small></span>
        <button class="btnMute ativo" id="cfgTransfBtn">ABRIR</button>
      </div>` : ''}
      <button class="menuBtn" data-voltar-pause style="margin-top:6px">${configMenu ? '← Voltar ao menu' : configOnline ? '▶ Voltar ao jogo' : '← Voltar ao Pause'}</button>
    `;
  }
}

function alternaPause() {
  if (estado === 'jogando') {
    if (telaAberta && telaAberta !== 'pauseMenu') fechaTelas();
    estado = 'pausado'; try { document.getElementById('alerta').innerHTML = ''; } catch (e) {}
    if (ctxAudio && ctxAudio.state === 'running') ctxAudio.suspend();
    subTelaPause = 'menu';
    renderPauseConteudo();
    elPause.classList.add('aberta');
    bip(440, 0.05, 0.09, 'sine');
    atualizaSetas();
  } else if (estado === 'pausado') {
    elPause.classList.remove('aberta');
    estado = 'jogando';
    if (ctxAudio) ctxAudio.resume();
    bip(660, 0.05, 0.09, 'sine');
    atualizaSetas();
  }
}

btnPauseHud.addEventListener('click', () => {
  if (estado === 'jogando' || estado === 'pausado') alternaPause();
});

elPause.addEventListener('click', e => {
  if (configOnline && (e.target === elPause || 'continuar' in (e.target.dataset || {}) || 'voltarPause' in (e.target.dataset || {}))) { fechaConfigOnline(); return; }
  if (e.target === elPause) {
    if (estado === 'pausado') alternaPause();
    return;
  }
  const b = e.target.closest('button');
  if (!b) return;

  if ('continuar' in b.dataset) {
    if (estado === 'pausado') alternaPause();
  } else if ('reiniciar' in b.dataset) {
    if (perdeTudoAoSair()) desisteDaSequencia();
    bip(580, 0.06, 0.1, 'sine');
    elPause.classList.remove('aberta');
    iniciaContagemRegressiva(true);
  } else if ('config' in b.dataset) {
    subTelaPause = 'config';
    bip(620, 0.04, 0.08, 'sine');
    renderPauseConteudo();
  } else if ('voltarPause' in b.dataset) {
    subTelaPause = 'menu';
    bip(520, 0.04, 0.08, 'sine');
    renderPauseConteudo();
  } else if ('sair' in b.dataset) {
    const proMapa = typeof modoJogo !== 'undefined' && modoJogo === 'normal' && !modoTutorial && !window.modoCoop && typeof abreNoites === 'function';
    if (perdeTudoAoSair()) desisteDaSequencia();
    bip(320, 0.08, 0.1, 'sine');
    paraPlayback();
    microfoniaSom(false);
    interferenciaSom(false);
    elPause.classList.remove('aberta');
    try { fechaTelas(); } catch (e) {}
    try { resetarEstadoPartida(); } catch (e) {}   // some tudo da partida: oração, combo, pessoas, avisos
    estado = 'inicio';
    document.getElementById('inicio').classList.add('aberta');
    if (typeof saiTutorial === 'function') saiTutorial();
    if (typeof atualizaMenu === 'function') atualizaMenu();
    if (proMapa) abreNoites();   // Modo Normal: volta pro mapa
    atualizaSetas();
  } else if (b.id === 'cfgInvX' || b.id === 'cfgInvY') {
    if (b.id === 'cfgInvX') inverteX = !inverteX; else inverteY = !inverteY;
    try { localStorage.setItem('sono_invX', inverteX ? '1' : '0'); localStorage.setItem('sono_invY', inverteY ? '1' : '0'); } catch (e) {}
    bip(b.id === 'cfgInvX' ? (inverteX ? 720 : 400) : (inverteY ? 720 : 400), 0.05, 0.09, 'sine');
    renderPauseConteudo();
  } else if (b.id === 'cfgTremorBtn') {
    tremorCamera = !tremorCamera;
    bip(tremorCamera ? 720 : 400, 0.05, 0.09, 'sine');
    renderPauseConteudo();
  } else if (b.id === 'cfgCliqueBtn') {
    efeitoCliqueMouse = !efeitoCliqueMouse;
    bip(efeitoCliqueMouse ? 720 : 400, 0.05, 0.09, 'sine');
    renderPauseConteudo();
  } else if (b.id === 'cfgTelaCheiaBtn') {
    alternaTelaCheia();
    bip(emTelaCheia() ? 400 : 720, 0.05, 0.09, 'sine');
  } else if (b.id === 'cfgBandeiraBtn' && window.bandeiraMapa) {
    const v = bandeiraMapa(!bandeiraMapa());
    bip(v ? 720 : 400, 0.05, 0.09, 'sine');
    renderPauseConteudo();
  } else if (b.id === 'cfgContornoBtn' && window.contornoObjetos) {
    const v = contornoObjetos(!contornoObjetos());
    bip(v ? 720 : 400, 0.05, 0.09, 'sine');
    renderPauseConteudo();
  }
});

elPause.addEventListener('input', e => {
  if (e.target && e.target.id === 'cfgVolRange') {
    volumeGeral = (+e.target.value) / 100;
    aplicaVolumeMaster();
    const vEl = document.getElementById('cfgVolVal');
    if (vEl) vEl.textContent = `${Math.round(volumeGeral * 100)}%`;
  }
});
