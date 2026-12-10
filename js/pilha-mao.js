// ================= Pilha na mão =================
// Quando você está com uma pilha, ela aparece na sua mão (canto de baixo da tela).
// Ao pegar ou colocar uma pilha, ela voa entre a mão e o lugar (caixa, carregador,
// receptor ou a pessoa), pra ficar claro o que aconteceu.
(() => {
  scene.add(camera);   // pra mão acompanhar a câmera

  function modeloPilha(escala = 1) {
    const g = new THREE.Group();
    const matCorpo = new THREE.MeshPhongMaterial({ color: 0x2f9e44, flatShading: true, shininess: 40 });
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.15, 10), matCorpo));
    const faixa = new THREE.Mesh(new THREE.CylinderGeometry(0.0355, 0.0355, 0.03, 10), mat(0x111111)); faixa.position.y = -0.05; g.add(faixa);
    const polo = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 6), mat(0xd4d4d8)); polo.position.y = 0.085; g.add(polo);
    g.scale.setScalar(escala);
    g.userData.mat = matCorpo;
    return g;
  }

  // ---------- a mão (presa na câmera) ----------
  const mao3d = new THREE.Group();
  const PELE = 0xd9a07a;
  box(0.13, 0.08, 0.1, PELE, 0, 0, 0, mao3d);                      // palma fechada
  for (let i = 0; i < 4; i++) box(0.028, 0.03, 0.05, PELE, -0.045 + i * 0.03, 0.03, 0.055, mao3d); // dedos por cima
  box(0.03, 0.035, 0.06, PELE, -0.075, 0.01, 0.03, mao3d);         // dedão
  box(0.1, 0.2, 0.09, PELE, 0.02, -0.13, -0.02, mao3d);             // pulso
  box(0.12, 0.14, 0.11, 0x334155, 0.025, -0.26, -0.03, mao3d);      // manga
  const pilhaMao = modeloPilha(1); pilhaMao.position.set(0, 0.02, 0.03); pilhaMao.rotation.z = 1.25; mao3d.add(pilhaMao);
  mao3d.rotation.set(0.35, -0.5, 0.25);
  mao3d.visible = false;
  camera.add(mao3d);
  const LOCAL_MAO = new THREE.Vector3(0.3, -0.27, -0.6);
  let entra = 0;                                                     // animação da mão subindo

  // ---------- pilha voando ----------
  const voando = [];
  function voa(de, para, carga, ateMao) {
    const p = modeloPilha(0.9); p.userData.mat.color.setHex(corPilhaSuave(carga));
    scene.add(p);
    voando.push({ p, de: de.clone(), para: para && para.clone(), ateMao, t: 0 });
    bip(ateMao ? 760 : 520, 0.05, 0.08, 'sine');
  }
  const _m = new THREE.Vector3();
  const posMao = () => camera.localToWorld(_m.copy(LOCAL_MAO));

  function posDoObjeto(o) {
    const v = new THREE.Vector3(), a = o.userData.acao, d = o.userData.dados;
    if (a === 'receptor') displaysMic[d].pilha.getWorldPosition(v);
    else if (a === 'slot') slots[d].pilha.getWorldPosition(v);
    else if (a === 'caixa') { o.getWorldPosition(v); v.y += 0.05; }
    else if (a === 'npc') { o.getWorldPosition(v); v.y += 1.05 * (d.escala || 1); }
    else o.getWorldPosition(v);
    return v;
  }

  const usa = usaObjeto;
  usaObjeto = e => {
    const antes = mao;
    const o = estado === 'jogando' && !telaAberta && Math.abs(alvo - atual) <= 0.05 ? alvoEm(e) : null;
    usa(e);
    if (!o || mao === antes) return;
    const lugar = posDoObjeto(o);
    if (antes && mao) {                       // troca: a nova vai, a velha volta
      voa(posMao(), lugar, antes.carga, false);
      setTimeout(() => voa(lugar, null, mao ? mao.carga : 0, true), 230);
    } else if (mao) voa(lugar, null, mao.carga, true);
    else voa(posMao(), lugar, antes.carga, false);
  };

  atualizacoes.push(dt => {
    // mão aparece quando tem pilha (e nenhuma pilha voando até ela)
    const chegando = voando.some(v => v.ateMao);
    const mostra = !!mao && !telaAberta && !chegando;
    entra = mostra ? Math.min(1, entra + dt * 5) : 0;
    mao3d.visible = mostra;
    if (mostra) {
      const balanco = Math.sin(performance.now() / 420) * 0.008;
      mao3d.position.set(LOCAL_MAO.x, LOCAL_MAO.y - (1 - entra) * 0.25 + balanco, LOCAL_MAO.z);
      pilhaMao.userData.mat.color.setHex(corPilhaSuave(mao.carga));
    }
    for (let i = voando.length - 1; i >= 0; i--) {
      const v = voando[i];
      v.t = Math.min(1, v.t + dt / 0.38);
      const destino = v.ateMao ? posMao() : v.para;
      const k = v.t * v.t * (3 - 2 * v.t);
      v.p.position.lerpVectors(v.de, destino, k);
      v.p.position.y += Math.sin(v.t * Math.PI) * 0.18;               // faz um arquinho
      v.p.rotation.set(v.t * 5, v.t * 3, 1.2);
      if (v.t >= 1) {
        scene.remove(v.p); voando.splice(i, 1);
        if (v.ateMao) entra = 0.4;
      }
    }
  });
  // pausado, a mão some (pra não ficar estranha no menu)
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = () => { zera(); voando.forEach(v => scene.remove(v.p)); voando.length = 0; mao3d.visible = false; };
})();
