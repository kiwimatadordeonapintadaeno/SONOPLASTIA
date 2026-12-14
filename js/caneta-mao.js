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
  // a pessoa estende o braço direito pra frente e pega a caneta com a mão (antes a caneta entrava no peito)
  const bracos = [];
  function estendeBraco(npc) {
    const g = npc.grupo, base = g.userData.mola || g, p = npc.pessoa || {};
    if (p.foto) {   // pessoa de foto: nada de braço 3D, a caneta vai direto pra mão da foto
      const [mx, my] = p.maoFoto || [0.18, 0.5];
      const mao = new THREE.Group(); mao.position.set(mx, (p.altFoto || 1.7) * my, 0.06); base.add(mao);
      npc.recebe = true;   // estende a mão (foto da mão estendida) pra pegar a caneta
      const b = { npc, mao, t: 0, fase: 'fotoEspera', foto: true };
      bracos.push(b);
      g.updateMatrixWorld(true);
      const alvo = new THREE.Vector3(); mao.getWorldPosition(alvo);
      return { b, alvo };
    }
    // no boneco de caixinhas, esconde o braço direito parado (o novo, com ombro, entra no lugar)
    if (!p.foto) g.children.forEach(m => { if (m.isMesh && Math.abs(m.position.x - 0.27) < 0.01 && (Math.abs(m.position.y - 1.1) < 0.01 || Math.abs(m.position.y - 0.78) < 0.01)) m.visible = false; });
    const ombro = new THREE.Group(); ombro.position.set(p.foto ? 0.2 : 0.27, p.foto ? (p.altFoto || 1.7) * 0.72 : 1.37, p.foto ? 0.08 : 0);
    box(0.1, 0.55, 0.12, mat(p.camisa || 0x477b9b), 0, -0.275, 0, ombro);
    const mao = new THREE.Group(); mao.position.set(0, -0.59, 0); ombro.add(mao);
    box(0.08, 0.1, 0.1, mat(p.pele || 0xc68a5e), 0, 0, 0, mao);
    base.add(ombro);
    const b = { npc, ombro, mao, t: 0, fase: 'sobe' };
    bracos.push(b);
    // onde a mão vai estar com o braço esticado (pra caneta voar até lá)
    ombro.rotation.x = -1.35; ombro.updateMatrixWorld(true);
    const alvo = new THREE.Vector3(); mao.getWorldPosition(alvo);
    ombro.rotation.x = 0; ombro.updateMatrixWorld(true);
    return { b, alvo };
  }
  function pegouCaneta(b) {
    const c = modeloCaneta(0.9); c.position.set(0, -0.03, 0.04); c.rotation.set(0, 0, 1.4); b.mao.add(c);
    b.fase = 'segura'; b.t = 0;
  }
  // clique na pessoa
  const clica = clicaNPC;
  clicaNPC = function (npc) {
    const t = npc.tarefa;
    if (t && t.tipo === 'caneta' && !t.feita && npc === pedidoCanetaNPC) {
      if (!canetaNaMao) { aviso('Pegue a caneta no estojo da mesa do computador!'); return; }
      if (pausaOracaoAtiva) { aviso('Ele está orando agora. Entregue a caneta depois do amém.'); return; }
      if (npc.saindo) return;
      canetaNaMao = false;
      const { b, alvo } = estendeBraco(npc);
      voa(posMao(), alvo, false, () => { pegouCaneta(b); canetaMesa.visible = true; entregaCaneta(); atualizaSetas(); });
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
    // braço: sobe até ficar esticado pra frente; depois de pegar, abaixa segurando a caneta
    for (let i = bracos.length - 1; i >= 0; i--) {
      const b = bracos[i]; b.t += dt;
      if (!b.npc.grupo.parent) { bracos.splice(i, 1); continue; }
      if (b.foto) {   // segura a caneta um instante e ela some
        if (b.fase === 'segura' && b.t > 0.35) { b.mao.parent && b.mao.parent.remove(b.mao); b.npc.recebe = false; bracos.splice(i, 1); }
        continue;
      }
      if (b.fase === 'sobe') b.ombro.rotation.x = -1.35 * Math.min(1, b.t / 0.3);
      else if (b.fase === 'segura') { const k = Math.min(1, Math.max(0, b.t - 0.35) / 0.4); b.ombro.rotation.x = -1.35 + k * 1.05; }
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
  resetarEstadoPartida = function () { const r = zera.apply(this, arguments); canetaNaMao = false; canetaMesa.visible = true; voando.forEach(v => scene.remove(v.p)); voando.length = 0; bracos.length = 0; mao3d.visible = false; return r; };
  (window.limpezas = window.limpezas || []).push(() => { canetaNaMao = false; canetaMesa.visible = true; });
})();
