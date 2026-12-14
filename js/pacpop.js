// ================= +X% / −X% de paciência aparecendo em cima de quem causou =================
// perde(qtd, msg, onde) e ganha(qtd, onde): "onde" pode ser uma pessoa (npc), um lugar das setas
// ('mixer', 'monitor', 'receptor', 'janela'...), um elemento da tela ou nada (aí sai do lado da barra).
// O que vai caindo aos pouquinhos (cabo solto, microfonia...) vai juntando e sai de 1 em 1%.
(() => {
  const juntos = new Map();   // chave -> { soma, onde, t }
  const chaveDe = onde => onde == null ? 'barra' : onde;
  const V = new THREE.Vector3();
  function ponto(onde) {
    const barra = () => { const r = document.querySelector('#pac .trilho').getBoundingClientRect(); return { x: r.right + 26, y: r.top + r.height / 2, barra: true }; };
    try {
      if (!onde) return barra();
      if (onde instanceof Element) {
        const r = onde.getBoundingClientRect();
        if (!r.width || getComputedStyle(onde).display === 'none' || getComputedStyle(onde).visibility === 'hidden') return barra();
        return { x: r.left + r.width / 2, y: r.top - 6 };
      }
      let pos = null;
      if (onde.grupo) { onde.grupo.getWorldPosition(V); V.y += 1.75 * (onde.escala || 1); pos = V; }
      else if (typeof onde === 'string' && window._setaInfo) {
        const L = _setaInfo.LUGAR[onde]; if (!L) return barra();
        // o lugar está em outro lado da cabine: sai em cima da seta da beirada
        if (L.lado !== passos) { const b = _setaInfo.borda[L.lado > passos ? 1 : -1]; return b && b.classList.contains('visivel') ? ponto(b) : barra(); }
        pos = V.copy(L.pos);
      }
      if (!pos || telaAberta) return barra();
      const s = naTela(pos);
      if (!s.frente || s.x < 20 || s.x > innerWidth - 20 || s.y < 20 || s.y > innerHeight - 20) return barra();
      return s;
    } catch (e) { return barra(); }
  }
  function mostra(valor, onde) {
    const v = Math.round(valor); if (!v) return;
    const p = ponto(onde), el = document.createElement('div');
    el.className = 'pacPop ' + (v > 0 ? 'bom' : 'ruim') + (p.barra ? ' naBarra' : '');
    el.textContent = (v > 0 ? '+' : '−') + Math.abs(v) + '%';
    el.style.left = (p.x + (Math.random() - 0.5) * (p.barra ? 6 : 26)) + 'px'; el.style.top = p.y + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }
  function soma(delta, onde) {
    if (!delta || estado !== 'jogando' && estado !== 'ult10') return;
    if (Math.abs(delta) >= 0.9) { mostra(delta, onde); return; }   // de uma vez: aparece na hora
    const k = chaveDe(onde), j = juntos.get(k) || { soma: 0, onde, t: 0 };
    j.soma += delta; j.t = performance.now(); j.onde = onde; juntos.set(k, j);
  }
  setInterval(() => {
    const agora = performance.now();
    for (const [k, j] of juntos) {
      if (Math.abs(j.soma) >= 1) { const n = Math.trunc(j.soma); mostra(n, j.onde); j.soma -= n; }
      else if (agora - j.t > 900) { if (Math.abs(j.soma) >= 0.5) mostra(j.soma, j.onde); juntos.delete(k); }
    }
  }, 120);

  const perdeAntes = perde, ganhaAntes = ganha;
  perde = function (qtd, msg, onde) {
    const a = paciencia; const r = perdeAntes.call(this, qtd, msg);
    soma(paciencia - a, onde); return r;
  };
  ganha = function (qtd, onde) {
    const a = paciencia; const r = ganhaAntes.call(this, qtd);
    soma(paciencia - a, onde); return r;
  };
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = (...a) => { juntos.clear(); document.querySelectorAll('.pacPop').forEach(e => e.remove()); return zera(...a); };
  window._pacPop = { mostra, ponto };
})();
// segurar o dedo em cima de algo no celular não abre o menu de "salvar imagem/copiar"
addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea')) e.preventDefault(); });
