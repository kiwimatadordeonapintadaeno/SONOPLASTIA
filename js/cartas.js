// ================= Cartinhas de personagens (Hall da Fama) =================
// todo personagem começa como silhueta preta; quando você interage com ele pela primeira vez, a cartinha libera
(function () {
  const $c = id => document.getElementById(id);
  const LS = 'sono_cartas';
  let tem = {};
  try { tem = JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { tem = {}; }
  const grava = () => { try { localStorage.setItem(LS, JSON.stringify(tem)); } catch (e) {} };

  const F = () => (typeof FOTOS_HOMEM !== 'undefined' ? FOTOS_HOMEM : {});
  const CARTAS = [
    { id: 'josi', nome: 'Josi', cor: '#ec4899', foto: () => F().sara, desc: 'Diaconisa. Pede os avisos logo no começo e dá os anúncios do culto.' },
    { id: 'eli', nome: 'Ancião Eliezer', cor: '#0ea5e9', foto: () => F().eli, desc: 'Só quer uma coisa: o microfone funcionando.' },
    { id: 'ant', nome: 'Ancião Antônio', cor: '#f59e0b', foto: () => F().ant, desc: 'Comanda o louvor. Quer o hino certo, na hora certa.' },
    { id: 'fil', nome: 'Ancião Filipe', cor: '#64748b', foto: () => F().fil, desc: 'Pede os vídeos do culto. E fica de olho em tudo...' },
    { id: 'val', nome: 'Ancião Valdir', cor: '#16a34a', foto: () => F().val, desc: 'Reveza os vídeos com o Ancião Filipe.' },
    { id: 'sim', nome: 'Irmã Simone', cor: '#a855f7', foto: () => F().sim, desc: 'Cuida da Adoração Infantil. Não esquece da abertura dela!' },
    { id: 'neu', nome: 'Pastor Neuber', cor: '#1d4ed8', foto: () => F().neu, desc: 'Chega com um pendrive pra passar no telão.' },
    { id: 'bia', nome: 'Bia', cor: '#b45309', foto: () => F().bia, desc: 'A secretária. Traz a ata pra você acompanhar a leitura.' },
    { id: 'kid', nome: 'Anthony', cor: '#22c55e', foto: () => F().kidf, desc: 'Criança. Nem tudo que ele pede é pra fazer!' },
    { id: 'maromba', nome: 'Alessandro', cor: '#dc2626', foto: () => (typeof FOTO_MAROMBA !== 'undefined' ? FOTO_MAROMBA : ''), desc: 'Forte demais. Precisa de alguém contando a série dele.' },
    { id: 'manoel', nome: 'Seu Manoel', cor: '#a16207', camadas: () => (typeof FOTO_RECL !== 'undefined' ? [FOTO_RECL.corpo, FOTO_RECL.bracoE, FOTO_RECL.bracoD, FOTO_RECL.maxilar] : []), prop: () => (typeof FOTO_RECL !== 'undefined' ? FOTO_RECL.prop : 0.53), desc: 'Tem MUITA coisa pra reclamar. Paciência...' },
    { id: 'cleu', nome: 'Irmã Cleusa', cor: '#2563eb', foto: () => F().cleu, desc: 'Pede os louvores junto com o Ancião Antônio (e às vezes o microfone).' },
    { id: 'anto', nome: 'Irmã Antonina', cor: '#991b1b', foto: () => F().anto, desc: 'Sempre precisa de uma caneta emprestada. Pega no estojo!' },
    { id: 'juju', nome: 'Juju', cor: '#14b8a6', foto: () => F().juju, desc: 'Quer que você anote o número dela. Presta atenção quando ela fala!' },
    { id: 'mauricio', nome: 'Maurício', cor: '#334155', foto: () => F().mau, desc: 'Acha que entende de som. Não deixa ele chegar na cabine!' },
    { id: 'luiz', nome: 'Luis Augusto', cor: '#111827', foto: () => F().pose1, desc: 'O homem da janela. Não deixa ele entrar.' },
  ];
  const carta = id => CARTAS.find(c => c.id === id);
  // quem é quem (pessoa da tarefa → cartinha)
  const DE_PESSOA = { diaconisa: 'josi', anunciadora: 'josi', anciao: 'eli', louvor: 'ant', diacono: 'fil', valdir: 'val', tia: 'sim', pastor: 'neu', pastorPd: 'neu', secretaria: 'bia', juju: 'juju', cantora: 'cleu', antonina: 'anto' };

  function imgHTML(c) {
    if (c.camadas) {
      const l = c.camadas(); if (!l.length) return '';
      return `<span class="ctCamadas" style="aspect-ratio:${c.prop()}">${l.map(u => `<img src="${u}" alt="">`).join('')}</span>`;
    }
    const u = c.foto(); return u ? `<img src="${u}" alt="">` : c.ic ? `<span class="ctIc">${c.ic}</span>` : '';
  }

  // ---------- aviso de cartinha nova ----------
  const toast = document.createElement('div'); toast.id = 'ctToast';
  document.body.appendChild(toast);
  const filaToast = []; let mostrando = false;
  function proxToast() {
    if (mostrando || !filaToast.length) return;
    const c = filaToast.shift(); mostrando = true;
    toast.innerHTML = `<div class="ctMini" style="--c:${c.cor}">${imgHTML(c)}</div><div><small>🃏 NOVA CARTINHA!</small><b>${c.nome}</b></div>`;
    toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on');
    try { [988, 1319].forEach((f, k) => setTimeout(() => bip(f, 0.08, 0.07, 'triangle'), k * 90)); } catch (e) {}
    setTimeout(() => { toast.classList.remove('on'); setTimeout(() => { mostrando = false; proxToast(); }, 400); }, 2600);
  }
  function libera(id) {
    if (!id || tem[id]) return;
    const c = carta(id); if (!c) return;
    tem[id] = Date.now(); grava();   // libera em silêncio (sem aviso na tela)
  }

  // ---------- quem você já encontrou (olha a cada meio segundo) ----------
  let t = 0;
  const chave = p => typeof PESSOAS !== 'undefined' ? Object.keys(PESSOAS).find(k => PESSOAS[k] === p) : null;
  atualizacoes.push(dt => {
    t += dt; if (t < 0.5) return; t = 0;
    if (typeof npcs !== 'undefined') npcs.forEach(n => { if (n.chegou && n.tarefa && n.tarefa.pessoa) libera(DE_PESSOA[chave(n.tarefa.pessoa)]); });
    if (typeof halterAtivo !== 'undefined' && halterAtivo) libera('maromba');
    if (window.reclamando) libera('manoel');
    if (window.homemNaJanela) libera('luiz');
    if (window._crianca && _crianca.ativo && _crianca.ativo()) libera('kid');
    if (window._mauricio && _mauricio.ativo()) libera('mauricio');
  });

  // ---------- tela das cartinhas ----------
  const tela = document.createElement('div');
  tela.className = 'tela capa'; tela.id = 'cartas';
  tela.innerHTML = `<div class="caixa ctCaixa">
    <h1>🃏 Personagens <small id="ctConta"></small></h1>
    <p class="ctSub">Interaja com alguém no culto pra liberar a cartinha dele.</p>
    <div class="ctGrade" id="ctGrade"></div>
    <div class="noitesRodape"><button id="ctVoltar" class="btnSecundario">← Voltar</button></div>
  </div>`;
  document.body.appendChild(tela);
  function desenha() {
    $c('ctConta').textContent = `${CARTAS.filter(c => tem[c.id]).length} / ${CARTAS.length}`;
    $c('ctGrade').innerHTML = CARTAS.map((c, i) => {
      const ok = !!tem[c.id];
      return `<div class="ctCarta${ok ? ' ok' : ''}" style="--c:${c.cor}" data-id="${c.id}">
        <div class="ctNum">#${String(i + 1).padStart(2, '0')}</div>
        <div class="ctFoto">${imgHTML(c)}${ok ? '' : '<i class="ctCad">🔒</i>'}</div>
        <b>${ok ? c.nome : '???'}</b>
        <span>${ok ? c.desc : 'Ainda não apareceu pra você...'}</span>
      </div>`;
    }).join('');
  }
  window.abreCartas = () => {
    if (window._ellenPistaFixa && _ellenPistaFixa()) { _ellenMostraPista(); return; }   // segredo da Ellen
    $c('inicio').classList.remove('aberta');
    tela.classList.add('aberta'); desenha();
    try { bip(660, 0.05, 0.08, 'sine'); } catch (e) {}
  };
  tela.addEventListener('click', e => {
    const k = e.target.closest('.ctCarta.ok');
    if (k) { try { window._ellenGiro && _ellenGiro(k.dataset.id); } catch (er) {} k.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(180deg) scale(1.05)' }, { transform: 'rotateY(360deg)' }], { duration: 600, easing: 'ease-in-out' }); try { bip(880, 0.05, 0.06, 'triangle'); } catch (er) {} return; }
    if (e.target.id !== 'ctVoltar') return;
    tela.classList.remove('aberta'); try { atualizaMenu(); } catch (er) {} $c('inicio').classList.add('aberta');
  });
  // botão no Hall da Fama
  const btn = document.createElement('button');
  btn.className = 'btnMenu'; btn.id = 'btnCartas'; btn.textContent = '🃏 PERSONAGENS';
  const ref = $c('btnConquistas'); if (ref) ref.parentNode.insertBefore(btn, ref.nextSibling); else document.querySelector('#inicio .menuBotoes').appendChild(btn);
  btn.addEventListener('click', () => abreCartas());

  window._cartas = { CARTAS, libera, tem: () => tem, zera: () => { tem = {}; grava(); } };   // pra testes
})();
