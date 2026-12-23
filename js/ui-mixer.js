// ================= Mesa de som (canais + mutar/ligar microfones) =================
const niveis = { pulpito: 60, mic1: 60, mic2: 60, pc: 60 };
const mutados = { pulpito: false, mic1: true, mic2: true, pc: false }; // mics sem fio começam mutados até alguém pedir
const CANAIS = [
  ['pulpito', 'Púlpito'],
  ['mic1', 'Mic 1'],
  ['mic2', 'Mic 2'],
  ['pc', 'Computador'],
];
const elMixer = document.getElementById('mixer');
elMixer.innerHTML = `
  <div class="janela mesa">
    <div class="barra"><b>🎚️ Mesa de som</b><button class="fechar" data-fechar>✕</button></div>
    <p class="dica">Acima de 70 dá microfonia. Abaixo de 30 o povo não ouve. Na pregação, deixe o PC baixo (≤ 25) ou mutado.</p>
    <div class="canais">
      ${CANAIS.map(([id, nome]) => `
        <div class="canal" data-c="${id}">
          <span class="nome">${nome}</span>
          <span class="valor"></span>
          <input type="range" min="0" max="100" orient="vertical" data-c="${id}">
          <button class="btnMute" data-mute="${id}">ON</button>
          <span class="bat"></span>
        </div>`).join('')}
    </div>
  </div>`;

// a mesa aberta acompanha o que muda sozinho (Maurício, ajudantes, microfonia nova...) sem brigar com o dedo no slider
let mixArrasta = false, mixSig = '';
elMixer.addEventListener('pointerdown', e => { if (e.target.matches('input[type=range]')) mixArrasta = true; });
addEventListener('pointerup', () => { mixArrasta = false; }); addEventListener('pointercancel', () => { mixArrasta = false; });
function sincronizaMixer() {
  const sig = CANAIS.map(([id]) => Math.round(niveis[id]) + (mutados[id] ? 'm' : '')).join() + '|' + (microfonia ? microfonia.canal : '') + '|' + (interferencia ? interferencia.canal : '');
  if (sig === mixSig) return;
  mixSig = sig; atualizaMixerUI(mixArrasta);
}
elMixer.addEventListener('input', e => {
  const c = e.target.dataset.c;
  if (c) {
    niveis[c] = +e.target.value;
    atualizaMixerUI(true);
  }
});
elMixer.addEventListener('click', e => {
  if (e.target === elMixer || e.target.closest('[data-fechar]')) { fechaTelas(); return; }
  const btnMute = e.target.closest('[data-mute]');
  if (btnMute) {
    const c = btnMute.dataset.mute;
    mutados[c] = !mutados[c];
    bip(mutados[c] ? 420 : 780, 0.05, 0.1, 'sine');
    atualizaMixerUI();
  }
});

function canalAtivo(c) {
  return !mutados[c] && niveis[c] >= 30 && niveis[c] <= 70;
}

function atualizaMixerUI(doUsuario) {
  CANAIS.forEach(([id]) => {
    const el = elMixer.querySelector(`.canal[data-c="${id}"]`);
    const input = el.querySelector('input');
    const btn = el.querySelector('.btnMute');
    if (!doUsuario) input.value = niveis[id];
    el.querySelector('.valor').textContent = Math.round(niveis[id]);
    el.classList.toggle('microfonia', !!(typeof microfonia !== 'undefined' && microfonia && microfonia.canal === id));
    el.classList.toggle('interferencia', !!(typeof interferencia !== 'undefined' && interferencia && interferencia.canal === id));
    el.classList.toggle('baixo', niveis[id] < 30 || mutados[id]);
    btn.textContent = mutados[id] ? 'MUTADO' : 'LIGADO';
    btn.classList.toggle('mutado', mutados[id]);
    btn.classList.toggle('ativo', !mutados[id]);
  });
  atualizaMixerBat();
}

function atualizaMixerBat() {
  mics.forEach((m, i) => {
    const el = elMixer.querySelector(`.canal[data-c="mic${i + 1}"] .bat`);
    const html = iconeMicBateria(m.bateria, 'mix' + i) + (m.bateria <= 0 ? '<small>SEM PILHA</small>' : '');
    if (el.dataset.h !== html) el.innerHTML = el.dataset.h = html;
    el.classList.toggle('fraca', m.bateria < 20);
  });
}
atualizaMixerUI();
