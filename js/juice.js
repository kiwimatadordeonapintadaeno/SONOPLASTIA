// ================= GAME JUICE =================
(() => {
  const novo = (id, cls, txt) => { const d = document.createElement('div'); if (id) d.id = id; if (cls) d.className = cls; if (txt) d.textContent = txt; document.body.appendChild(d); return d; };
  const R = (a, b) => a + Math.random() * (b - a), CORES = ['#ffd166','#ff5d8f','#4ade80','#38bdf8','#c084fc','#fff'];
  const flashJ = novo('jflash'), comboEl = novo('jcombo');
  let mx = innerWidth / 2, my = innerHeight / 2, kick = 0, tremor = 0, festa = 0;
  const anima = (el, k, ms, fim, easing = 'cubic-bezier(.15,.8,.3,1)') => {
    const a = el.animate(k, { duration: ms, easing, fill: 'forwards' });
    if (fim) a.onfinish = () => el.remove();
    return a;
  };
  function explode(x, y, n, forca = 200, emoji) {
    for (let i = 0; i < n; i++) {
      const p = novo(null, 'jp', emoji ? emoji[i % emoji.length] : '');
      if (!emoji) p.style.cssText = `background:${CORES[i % 6]};width:${R(6,12)}px;height:${R(6,16)}px`;
      p.style.left = x + 'px'; p.style.top = y + 'px';
      const a = R(0, 6.28), d = R(.3, 1) * forca, dx = Math.cos(a) * d, dy = Math.sin(a) * d;
      anima(p, [
        { transform: 'translate(0,0) scale(1.25)', opacity: 1 },
        { transform: `translate(${dx}px,${dy - 60}px) rotate(${R(-300,300)}deg)`, opacity: 1, offset: .55 },
        { transform: `translate(${dx * 1.2}px,${dy + 160}px) rotate(${R(-600,600)}deg) scale(.4)`, opacity: 0 }
      ], R(650, 1100), true);
    }
  }
  function grito(txt, cor = '#ffd166') {
    const g = novo(null, 'jfadetext', txt);
    g.style.color = cor;
    anima(g, [
      { transform: 'translate(-50%, 14px) scale(0.55)', opacity: 0, offset: 0 },
      { transform: 'translate(-50%, -6px) scale(1.06)', opacity: 1, offset: 0.16 },
      { transform: 'translate(-50%, -18px) scale(1)', opacity: 1, offset: 0.42 },
      { transform: 'translate(-50%, -68px) scale(0.98)', opacity: 0.55, offset: 0.78 },
      { transform: 'translate(-50%, -105px) scale(0.92)', opacity: 0, offset: 1 }
    ], 2500, true, 'cubic-bezier(.22,1,.36,1)');
  }
  const flash = cor => { flashJ.style.background = cor; anima(flashJ, [{ opacity: .45 }, { opacity: 0 }], 350); };
  const moeda = n => [0,4,7,12,16].slice(0, 3 + Math.min(2, n >> 2)).forEach((s, i) => setTimeout(() => {
    if (typeof estado !== 'undefined' && estado !== 'jogando') return;
    nota(523 * 2 ** ((s + Math.min(n, 10)) / 12), .25, .13);
  }, i * 45));

  // Clique do mouse sem confete; efeito visual controlado pela opção das configurações
  addEventListener('pointerdown', e => {
    mx = e.clientX; my = e.clientY;
    const cliqueAtivo = typeof efeitoCliqueMouse === 'undefined' ? true : efeitoCliqueMouse;
    if (!cliqueAtivo) return;
    const b = e.target.closest('button');
    const o = novo(null, 'jonda'); o.style.left = mx + 'px'; o.style.top = my + 'px';
    anima(o, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(1.65)', opacity: 0 }], 360, true);
    if (!b) return;
    bip(R(700, 900), .04, .07, 'triangle'); kick += .45;
    if (b.isConnected) b.animate([{ transform: 'scale(.93)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 200, composite: 'add' });
  }, true);
  addEventListener('input', e => { if (e.target.type === 'range') bip(250 + +e.target.value * 8, .03, .06, 'sine'); }, true);

  let feitas = 0, resolv = 0, falhas = 0, nTar = 0, cb = 0, lado = 0, musica = null, hora = 0;
  atualizacoes.push(dt => {
    const x = innerWidth / 2, y = innerHeight * .45;
    if (stats.tarefasConcluidas > feitas) {
      const ultima = [...tarefas].reverse().find(t => t.feita && !t.juice);
      let rapido = false;
      if (ultima) { ultima.juice = true; rapido = ultima.prazo > ultima.prazoInicial * .65; ultima.npc.festa = 1.6; }
      grito(rapido ? 'RELÂMPAGO!' : ['AMÉM!','GLÓRIA!','ALELUIA!','NA MOSCA!'][feitas % 4], rapido ? '#38bdf8' : '#ffd166');
      explode(x, innerHeight * .7, 8, 220, ['🎵','🙌','✨','🎶']);
      flash('#fff3b0'); kick = 6; festa = 1.4; moeda(combo);
    }
    if (stats.problemasResolvidos > resolv) { grito('RESOLVIDO!', '#4ade80'); explode(x, y, 22, 210, ['⚡','✨']); flash('#86efac'); kick = 5; moeda(combo); }
    if (stats.tarefasExpiradas > falhas) { grito('AI, NÃO…', '#ff5a4a'); explode(x, y, 14, 200, ['💢','😠']); flash('#ff0000'); tremor = 1; }
    feitas = stats.tarefasConcluidas; resolv = stats.problemasResolvidos; falhas = stats.tarefasExpiradas;
    if (tarefas.length > nTar) { explode(x, 70, 5, 80, ['❗','🔔']); kick = 1.5; }
    nTar = tarefas.length;
    if (combo !== cb) {
      comboEl.innerHTML = combo > 1 ? `<b>×${combo}</b>${combo >= 8 ? 'AVIVAMENTO!' : combo >= 5 ? 'EM CHAMAS!' : 'combo'}` : '';
      comboEl.animate([{ transform: 'scale(1.8) rotate(-8deg)' }, { transform: 'scale(.92) rotate(3deg)' }, { transform: 'scale(1) rotate(0deg)' }], { duration: 340 });
      if (cb < 5 && combo >= 5) { grito('🔥 EM CHAMAS 🔥', '#ff8a3d'); [392,494,587,784].forEach((f, i) => setTimeout(() => { if (typeof estado !== 'undefined' && estado === 'jogando') nota(f, .4, .14); }, i * 90)); }
      cb = combo; document.body.classList.toggle('fogo', combo >= 5);
    }
    if (combo >= 5 && Math.random() < dt * 10) explode(R(0, innerWidth), innerHeight, 1, 130, ['🔥','✨']);
    if (passos !== lado) { lado = passos; ruido(.18, .12, 1400); tremor = .15; }
    if (tocando !== musica) { musica = tocando; if (tocando) { explode(x, innerHeight * .8, 12, 240, ['🎵','🎶']); festa = .8; } }
    hora -= dt;
    if (tarefas.some(t => !t.feita && t.prazo < 3.5) && hora <= 0) { bip(1200, .04, .08, 'sine'); hora = .45; document.querySelector('#tarefas').animate([{ transform: 'scale(1.05)' }, { transform: 'scale(1)' }], 250); }

    const base = Math.min(100, Math.max(68, 2 * Math.atan(Math.tan(37.5 * Math.PI / 180) / camera.aspect) * 180 / Math.PI));
    kick *= Math.exp(-dt * 7); tremor *= Math.exp(-dt * 6);
    camera.fov = base - kick; camera.updateProjectionMatrix();
    camera.rotation.z = tremorCamera ? Math.sin(performance.now() / 28) * tremor * .05 : 0;
    npcs.forEach(n => { const k = n.festa > 0 ? (n.festa -= dt, Math.abs(Math.sin(n.festa * 10))) : 0; n.grupo.position.y += k * .25; n.grupo.scale.set(1 + k * .08, 1 - .05 + k * .1, 1 + k * .08); });
    if (festa > 0) { festa -= dt; scene.children.forEach(o => { if (o.isGroup && Math.abs(o.position.x) > 1.5 && o.position.z < -2.5) o.position.y = Math.abs(Math.sin(festa * 11 + o.position.x * 2)) * .28; }); }
  });

  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => { zera(); feitas = resolv = falhas = nTar = cb = 0; comboEl.innerHTML = ''; document.body.classList.remove('fogo'); };
  const acaba = fim;
  fim = venceu => {
    acaba(venceu); document.body.classList.remove('fogo'); comboEl.innerHTML = '';
    const nota_ = document.querySelector('#fimRelatorio .conceito');
    if (nota_) nota_.animate([{ transform: 'scale(3.5) rotate(-15deg)', opacity: 0 }, { transform: 'scale(1) rotate(-4deg)', opacity: 1 }], { duration: 450, delay: 500, fill: 'both' });
    setTimeout(() => { explosaoSom(); }, 900);
  };
})();
