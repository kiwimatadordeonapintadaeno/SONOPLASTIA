// ================= Menu inicial em seções =================
// tela de cima: JOGAR · HALL DA FAMA · LOJA · CONFIGURAÇÕES
// JOGAR: modo normal, modo infinito, online, tutorial · HALL DA FAMA: conquistas e melhores jogadores
(function () {
  const caixa = document.querySelector('#inicio .menuBotoes');
  if (!caixa) return;
  const novo = (id, cls, html, sec) => { const b = document.createElement('button'); b.id = id; b.className = 'btnMenu ' + cls; b.innerHTML = html; b.dataset.sec = sec; return b; };
  function monta() {
    const $ = id => document.getElementById(id);
    const jogar = novo('btnJogar', 'principal', '▶ JOGAR<small>normal · infinito · online · tutorial</small>', 'principal');
    const hall = novo('btnHall', '', '🏆 HALL DA FAMA<small>conquistas · personagens · melhores jogadores</small>', 'principal');
    const tJogar = document.createElement('div'); tJogar.className = 'menuTitSec'; tJogar.dataset.sec = 'jogar'; tJogar.textContent = '▶ JOGAR';
    const tHall = document.createElement('div'); tHall.className = 'menuTitSec'; tHall.dataset.sec = 'hall'; tHall.textContent = '🏆 HALL DA FAMA';
    // no app de Android: botão de sair do jogo
    const sairApp = window.App && App.sair ? novo('btnSairApp', 'sairApp', '🚪 SAIR', 'principal') : null;
    if (sairApp) sairApp.addEventListener('click', () => { try { bip(330, 0.06, 0.08, 'sine'); } catch (e) {} setTimeout(() => App.sair(), 120); });
    const volta1 = novo('btnVoltaJogar', 'voltaSec', '← VOLTAR', 'jogar');
    const volta2 = novo('btnVoltaHall', 'voltaSec', '← VOLTAR', 'hall');
    // ordem final de todos os botões
    const ordem = [
      jogar, hall, $('btnLoja'), $('btnConfigMenu'), sairApp,
      tJogar, $('btnNormal'), $('btnComecar'), $('btnOnline'), $('btnTutorial'), volta1,
      tHall, $('btnConquistas'), $('btnCartas'), $('btnRanking'), volta2,
    ];
    const secDe = { btnLoja: 'principal', btnConfigMenu: 'principal', btnNormal: 'jogar', btnComecar: 'jogar', btnOnline: 'jogar', btnTutorial: 'jogar', btnConquistas: 'hall', btnCartas: 'hall', btnRanking: 'hall' };
    ordem.forEach(el => { if (!el) return; if (secDe[el.id]) el.dataset.sec = secDe[el.id]; caixa.appendChild(el); });
    // o que sobrar (botão novo que alguém criou) fica na tela de cima
    [...caixa.children].forEach(el => { if (!el.dataset.sec) el.dataset.sec = 'principal'; });
    const vai = nivel => { caixa.dataset.nivel = nivel; try { bip(nivel === 'principal' ? 520 : 660, 0.04, 0.08, 'sine'); } catch (e) {} };
    caixa.dataset.nivel = 'principal';
    jogar.addEventListener('click', () => vai('jogar'));
    hall.addEventListener('click', () => vai('hall'));
    volta1.addEventListener('click', () => vai('principal'));
    volta2.addEventListener('click', () => vai('principal'));
    addEventListener('keydown', e => {
      if (e.key !== 'Escape' || caixa.dataset.nivel === 'principal') return;
      const ini = document.getElementById('inicio');
      if (!ini || !ini.classList.contains('aberta')) return;
      vai('principal');
    });
    window._menuSecao = vai;
  }
  setTimeout(monta, 0);   // depois que todos os outros arquivos colocaram seus botões
})();
