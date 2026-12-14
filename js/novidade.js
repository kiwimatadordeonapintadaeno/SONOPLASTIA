// ================= Novidade da noite (Modo Normal) =================
// a mecânica / personagem novo da noite SEMPRE aparece, e logo nos primeiros segundos
(function () {
  const M = 4;   // minuto do relógio em que a novidade chega (uns poucos segundos de verdade)
  const FORCA = {
    microfonia: () => { proxMicrofonia = M; },
    interferencia: () => { proxInterferencia = M; },
    projetor: () => { proxProjetorFalha = M; },
    disparo: () => { proxDisparoAcidental = M; },
    ata: () => { proxAta = M; },
    npcRaro: () => { proxNpcRaro = M; },
    halter: () => { proxHalter = M; },
    duplo: () => { window._forcaDuplo = true; proxExtra = Math.min(proxExtra, M); },
    pendrive: a => a.pendrive && a.pendrive(M),
    janela: a => a.janela && a.janela(M),
    cabo: a => a.cabo && a.cabo(M),
    frequencia: a => a.frequencia && a.frequencia(M),
    reclamao: a => a.reclamao && a.reclamao(M),
    crianca: a => a.crianca && a.crianca(M),
    telaAzul: a => a.telaAzul && a.telaAzul(M),
    anuncios: a => a.anuncios && a.anuncios(0.8),   // segundos com o computador aberto
    blecaute: a => a.blecaute && a.blecaute(),
    anciao: a => a.anciao && a.anciao(),
    caos: a => a.caos && a.caos(8),
    juju: a => a.juju && a.juju(M + 2),
    mauricio: a => a.mauricio && a.mauricio(M + 6),
  };
  let avisouBonus = false;
  atualizacoes.push(() => {
    if (avisouBonus || typeof bonusFinal !== 'function' || !bonusFinal()) return;
    avisouBonus = true;
    setTimeout(() => { aviso('🙌 Reta final: a igreja tá animada! Toda paciência que você ganhar vale o DOBRO!', false, true); try { disparaPopup('PACIÊNCIA EM DOBRO! 🙌'); } catch (e) {} }, 2500);
  });
  let feito = true;
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = function () { const r = zera.apply(this, arguments); feito = false; avisouBonus = false; return r; };
  const novidades = n => Object.keys(DESBLOQUEIO_NORMAL).filter(k => DESBLOQUEIO_NORMAL[k] === n);
  atualizacoes.push(() => {
    if (feito) return;
    feito = true;
    if (typeof modoJogo === 'undefined' || modoJogo !== 'normal' || modoTutorial || window.modoCoop) return;
    const a = window._agenda || {};
    novidades(noite).forEach(k => { try { FORCA[k] && FORCA[k](a); } catch (e) {} });
  });
  // o aviso gigante da pausa pra oração congela o jogo
  const congAntes = window.jogoCongelado;
  window.jogoCongelado = () => !!letreiroOracao.congela || !!(congAntes && congAntes());
  window._novidade = { novidades, M };
  // segurar o dedo em cima de algo no celular não abre o menu de "salvar imagem/copiar"
  addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea')) e.preventDefault(); });   // pra testes
})();
