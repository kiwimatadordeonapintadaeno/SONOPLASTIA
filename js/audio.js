// ================= Sons (gerados na hora, sem arquivos) =================
let ctxAudio = null, master = null;
function iniciaAudio() {
  if (ctxAudio) { ctxAudio.resume(); return; }
  try {
    ctxAudio = new (window.AudioContext || window.webkitAudioContext)();
    master = ctxAudio.createGain(); master.gain.value = 0.6;
    master.connect(ctxAudio.destination);
  } catch (e) { ctxAudio = null; }
}

function bip(freq = 880, dur = 0.08, vol = 0.25, tipo = 'square') {
  if (!ctxAudio || ctxAudio.state === 'suspended') return;
  const t = ctxAudio.currentTime;
  const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
  o.type = tipo; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}

function nota(freq, dur, vol) {
  if (!ctxAudio || ctxAudio.state === 'suspended') return;
  const t = ctxAudio.currentTime;
  const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
  o.type = 'triangle'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.05);
}

function ruido(dur, vol, freqFiltro) {
  if (!ctxAudio || ctxAudio.state === 'suspended') return;
  const t = ctxAudio.currentTime;
  const buf = ctxAudio.createBuffer(1, ctxAudio.sampleRate * dur, ctxAudio.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ctxAudio.createBufferSource(); src.buffer = buf;
  const f = ctxAudio.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freqFiltro;
  const g = ctxAudio.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t);
}

const psiuSom = () => { ruido(0.22, 0.35, 5000); setTimeout(() => ruido(0.12, 0.25, 5000), 260); };
const explosaoSom = () => { ruido(1.2, 1.0, 700); bip(55, 0.8, 0.5, 'sawtooth'); };
const okSom = () => { bip(660, 0.08, 0.12, 'sine'); setTimeout(() => bip(990, 0.12, 0.12, 'sine'), 90); };
const erroSom = () => { bip(180, 0.25, 0.2, 'sawtooth'); };

// microfonia: apito agudo contínuo
let micOsc = null, micGain = null;
function microfoniaSom(ligar) {
  if (!ctxAudio) return;
  const t = ctxAudio.currentTime;
  // desligar SEMPRE funciona (antes, sair da fase pausado deixava o apito ligado e ele voltava na fase seguinte)
  if (!ligar) { if (micOsc) { const o = micOsc, g = micGain; micOsc = null; micGain = null; try { g.gain.cancelScheduledValues(t); g.gain.value = 0; g.disconnect(); } catch (e) {} try { o.stop(); } catch (e) {} } return; }
  if (ctxAudio.state === 'suspended') return;
  if (ligar && !micOsc) {
    micOsc = ctxAudio.createOscillator(); micOsc.type = 'sine';
    micOsc.frequency.value = 2400 + Math.random() * 900;
    micGain = ctxAudio.createGain(); micGain.gain.value = 0;
    micGain.gain.linearRampToValueAtTime(0.12, t + 0.8);
    micOsc.connect(micGain); micGain.connect(master); micOsc.start();
  }
}

// interferência elétrica / chiado de cabo em microfone (sem batida repetitiva tipo PÁ PÁ PÁ)
let intSrc = null, intGain = null;
function interferenciaSom(ligar) {
  if (ligar && !intSrc && ctxAudio && ctxAudio.state !== 'suspended') {
    const t = ctxAudio.currentTime;
    const buf = ctxAudio.createBuffer(1, ctxAudio.sampleRate * 2, ctxAudio.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    intSrc = ctxAudio.createBufferSource();
    intSrc.buffer = buf;
    intSrc.loop = true;
    const f = ctxAudio.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1400;
    f.Q.value = 0.7;
    intGain = ctxAudio.createGain();
    intGain.gain.setValueAtTime(0.0001, t);
    intGain.gain.linearRampToValueAtTime(0.07, t + 0.25);
    intSrc.connect(f); f.connect(intGain); intGain.connect(master);
    intSrc.start(t);
  } else if (!ligar && intSrc) {
    try {
      const t = ctxAudio ? ctxAudio.currentTime : 0;
      if (intGain && ctxAudio) {
        intGain.gain.cancelScheduledValues(t);
        intGain.gain.setValueAtTime(Math.max(0.0001, intGain.gain.value), t);
        intGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      }
      intSrc.stop(t + 0.09);
      if (ctxAudio && ctxAudio.state === 'suspended' && intGain) intGain.disconnect();   // pausado: corta na hora
    } catch (e) {}
    intSrc = null;
    intGain = null;
  }
}

// playback dos hinos e fundos musicais
let tocando = null, _tocTimer = null, _passo = 0;
const historicoMusicas = []; // { id, titulo, hora, acidental }

function registraHistorico(h, acidental = false) {
  const hora = typeof horaTxt === 'function' && typeof minuto === 'number' ? horaTxt(minuto) : '20:00';
  if (historicoMusicas.length && historicoMusicas[0].id === h.id && !acidental) return;
  historicoMusicas.unshift({ id: h.id, titulo: h.titulo, hora, acidental });
  if (historicoMusicas.length > 8) historicoMusicas.pop();
}

function tocaPlayback(id, opts = {}) {
  paraPlayback(true);
  const h = HINOS.find(x => x.id === id);
  if (!h) return;
  tocando = id;
  _passo = 0;
  if (!opts.silencioso) registraHistorico(h, !!opts.acidental);
  const prog = [[0,5,7,0,9,5,7,0],[0,9,5,7,0,4,5,7],[0,7,9,4,5,0,5,7]][HINOS.indexOf(h) % 3];
  const arpejo = [0, 4, 7, 12, 7, 4, 7, 4];
  const intervalo = 60000 / h.bpm / 2;
  _tocTimer = setInterval(() => {
    const mutado = typeof mutados !== 'undefined' && mutados.pc;
    const nivel = mutado ? 0 : (niveis.pc / 100);
    const vol = 0.13 * nivel;
    if (vol > 0.003) {
      const acorde = prog[Math.floor(_passo / 8) % prog.length];
      nota(h.base * Math.pow(2, (acorde + arpejo[_passo % 8]) / 12), intervalo / 1000 * 1.6, vol);
      if (_passo % 8 === 0) nota(h.base / 2 * Math.pow(2, acorde / 12), intervalo / 1000 * 7, vol * 0.9);
    }
    _passo++;
  }, intervalo);
  aoMudarPC();
}

function paraPlayback(semAtualizar) {
  clearInterval(_tocTimer); _tocTimer = null;
  if (tocando) {
    tocando = null;
    if (!semAtualizar) aoMudarPC();
  }
}
