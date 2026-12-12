// ================= Caneta na mão =================
// Alguém pede caneta: clique no estojo, a caneta voa até a sua mão (mão esquerda, embaixo da tela).
// Depois clique na pessoa que pediu: a caneta voa até ela e o pedido termina.
let canetaNaMao = false;
(() => {
  function modeloCaneta(escala = 1) {
    const g = new THREE.Group();
    const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), new THREE.MeshPhongMaterial({ color: 0x2563eb, flatShading: true }));
    g.add(corpo);
    const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 8), mat(0x1e3a8a)); tampa.position.y = 0.08; g.add(tampa);
    const clipe = box(0.006, 0.05, 0.006, 0xd4d4d8, 0.015, 0.075, 0, g); void clipe;
    const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.035, 8), mat(0xe5e7eb)); ponta.position.y = -0.117; ponta.rotation.x = Math.PI; g.add(ponta);
    g.scale.setScalar(escala);
    return g;
  }
  // mão esquerda (a da pilha é a direita)
  const mao3d = new THREE.Group();
  const PELE = 0xd9a07a;
  box(0.13, 0.08, 0.1, PELE, 0, 0, 0, mao3d);
  for (let i = 0; i < 4; i++) box(0.028, 0.03, 0.05, PELE, -0.045 + i * 0.03, 0.03, 0.055, mao3d);
  box(0.03, 0.035, 0.06, PELE, 0.075, 0.01, 0.03, mao3d);
  box(0.1, 0.2, 0.09, PELE, -0.02, -0.13, -0.02, mao3d);
  box(0.12, 0.14, 0.11, 0x334155, -0.025, -0.26, -0.03, mao3d);
  const canMao = modeloCaneta(1.1); canMao.position.set(0, 0.04, 0.03); canMao.rotation.set(0.2, 0, -0.9); mao3d.add(canMao);
  mao3d.rotation.set(0.35, 0.5, -0.25);
  mao3d.visible = false;
  camera.add(mao3d);
  const LOCAL = new THREE.Vector3(-0.3, -0.27, -0.6);
  const _m = new THREE.Vector3();
  const posMao = () => camera.localToWorld(_m.copy(LOCAL));
  let entra = 0;
  const voando = [];
  function voa(de, para, ateMao, depois) {
    const p = modeloCaneta(1); scene.add(p);
    voando.push({ p, de: de.clone(), para: para && para.clone(), ateMao, t: 0, depois });
    bip(ateMao ? 880 : 620, 0.05, 0.08, 'sine');
  }
  const posEstojo = () => { const v = new THREE.Vector3(); estojoCanetas.getWorldPosition(v); v.y += 0.06; return v; };
  const posNPC = npc => { const v = new THREE.Vector3(); npc.grupo.getWorldPosition(v); v.y += 1.05 * (npc.escala || 1); return v; };

  // clique no estojo
  window.pegaCaneta = function () {
    if (!pedidoCanetaNPC || pedidoCanetaNPC.saindo) { aviso('Ninguém pediu caneta agora.'); return; }
    if (canetaNaMao) { aviso('✏️ A caneta já está na sua mão. Clique em quem pediu!'); return; }
    canetaNaMao = true; canetaMesa.visible = false;
    voa(posEstojo(), null, true);
    aviso('✏️ Pegou a caneta! Agora clique em quem pediu pra entregar.', false, true);
    atualizaSetas();
  };
  // clique na pessoa
  const clica = clicaNPC;
  clicaNPC = function (npc) {
    const t = npc.tarefa;
    if (t && t.tipo === 'caneta' && !t.feita && npc === pedidoCanetaNPC) {
      if (!canetaNaMao) { aviso('Pegue a caneta no estojo da mesa do computador!'); return; }
      if (pausaOracaoAtiva) { aviso('Ele está orando agora. Entregue a caneta depois do amém.'); return; }
      if (npc.saindo) return;
      canetaNaMao = false;
      voa(posMao(), posNPC(npc), false, () => { canetaMesa.visible = true; entregaCaneta(); atualizaSetas(); });
      atualizaSetas();
      return;
    }
    return clica.apply(this, arguments);
  };

  atualizacoes.push(dt => {
    // quem pediu foi embora: a caneta volta pro estojo
    if (canetaNaMao && (!pedidoCanetaNPC || pedidoCanetaNPC.saindo)) { canetaNaMao = false; canetaMesa.visible = true; atualizaSetas(); }
    const chegando = voando.some(v => v.ateMao);
    const mostra = canetaNaMao && !telaAberta && !chegando;
    entra = mostra ? Math.min(1, entra + dt * 5) : 0;
    mao3d.visible = mostra;
    if (mostra) {
      const balanco = Math.sin(performance.now() / 460 + 1) * 0.008;
      mao3d.position.set(LOCAL.x, LOCAL.y - (1 - entra) * 0.25 + balanco, LOCAL.z);
    }
    for (let i = voando.length - 1; i >= 0; i--) {
      const v = voando[i];
      v.t = Math.min(1, v.t + dt / 0.4);
      const destino = v.ateMao ? posMao() : v.para;
      const k = v.t * v.t * (3 - 2 * v.t);
      v.p.position.lerpVectors(v.de, destino, k);
      v.p.position.y += Math.sin(v.t * Math.PI) * 0.2;
      v.p.rotation.set(v.t * 6, v.t * 2, 0.8);
      if (v.t >= 1) { scene.remove(v.p); voando.splice(i, 1); if (v.ateMao) entra = 0.4; if (v.depois) v.depois(); }
    }
  });
  const zera = resetarEstadoPartida;
  resetarEstadoPartida = function () { const r = zera.apply(this, arguments); canetaNaMao = false; canetaMesa.visible = true; voando.forEach(v => scene.remove(v.p)); voando.length = 0; mao3d.visible = false; return r; };
  (window.limpezas = window.limpezas || []).push(() => { canetaNaMao = false; canetaMesa.visible = true; });
})();
