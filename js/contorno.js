// ================= Contorno branco nos objetos que dá pra usar =================
// (mesa de som, computador e teclado, estojo da caneta, receptores, carregador e a caixa de pilhas)
// Técnica "casca invertida": uma cópia um tiquinho maior, só com as faces de trás, em branco.
(() => {
  const ESPESSURA = 0.009;
  const matContorno = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide, transparent: true, opacity: 0.85, depthWrite: false });
  const cascas = [];
  const volume = m => { m.geometry.computeBoundingBox(); const s = new THREE.Vector3(); m.geometry.boundingBox.getSize(s); return { s, v: s.x * s.y * s.z }; };
  function casca(m) {
    if (!m.isMesh || !m.geometry || m.geometry.type === 'PlaneGeometry' || m.userData.ehCasca) return;
    const { s } = volume(m);
    const c = new THREE.Mesh(m.geometry, matContorno);
    c.userData.ehCasca = true;
    c.scale.set(1 + 2 * ESPESSURA / Math.max(s.x, 0.01), 1 + 2 * ESPESSURA / Math.max(s.y, 0.01), 1 + 2 * ESPESSURA / Math.max(s.z, 0.01));
    c.renderOrder = -1;
    c.raycast = () => {};   // não atrapalha os cliques
    m.add(c); cascas.push(c);
  }
  // num grupo, só as peças grandes (senão os botõezinhos e barrinhas ficam todos contornados)
  function contorna(obj) {
    if (!obj) return;
    if (obj.isMesh) return casca(obj);
    const pecas = [];
    obj.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type !== 'PlaneGeometry' && o.visible !== false) pecas.push([o, volume(o).v]); });
    const maior = Math.max(0, ...pecas.map(p => p[1]));
    pecas.filter(p => p[1] >= maior * 0.15).forEach(p => casca(p[0]));
  }
  const QUAIS = ['pc', 'estojo', 'mixer', 'receptor', 'frequencia', 'caixa'];
  clicaveis.slice().forEach(o => {
    const a = o.userData.acao;
    if (!QUAIS.includes(a)) return;
    // a área de clique da caixa é invisível: contorna as paredes da caixa
    if (a === 'caixa' && o.parent) { o.parent.children.filter(c => c !== o && c.isMesh && !(c.material && c.material.opacity === 0)).forEach(casca); return; }
    contorna(o);
  });
  if (typeof corpoCarregador !== 'undefined') casca(corpoCarregador);

  // liga/desliga (fica salvo) e um brilho bem de leve pulsando
  let ligado = true;
  try { ligado = localStorage.getItem('sono_contorno') !== '0'; } catch (e) {}
  const aplica = () => cascas.forEach(c => c.visible = ligado);
  aplica();
  window.contornoObjetos = v => { if (v != null) { ligado = !!v; try { localStorage.setItem('sono_contorno', ligado ? '1' : '0'); } catch (e) {} aplica(); } return ligado; };
  let t = 0;
  atualizacoes.push(dt => { t += dt; matContorno.opacity = 0.6 + Math.sin(t * 2.4) * 0.22; });
  window._contorno = { n: () => cascas.length };
})();
