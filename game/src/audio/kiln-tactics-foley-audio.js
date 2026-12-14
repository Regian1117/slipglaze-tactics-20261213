export function createKilnFoleySynth() {
  let ctx = null;
  let noiseBuffer = null;
  let pitchSeed = 4177;

  const nextMicroPitch = () => {
    pitchSeed = (pitchSeed + 0x6d2b79f5) | 0;
    let x = Math.imul(pitchSeed ^ (pitchSeed >>> 15), pitchSeed | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    const norm = ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    return 0.94 + norm * 0.12;
  };

  const ensureAudio = () => {
    if (typeof window === 'undefined') return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!ctx) ctx = new AudioCtor();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!noiseBuffer && ctx) {
      const length = Math.floor(ctx.sampleRate * 0.5);
      noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const channel = noiseBuffer.getChannelData(0);
      let s = 9187;
      for (let i = 0; i < length; i += 1) {
        s = (s * 1664525 + 1013904223) >>> 0;
        channel[i] = (s / 4294967296) * 2 - 1;
      }
    }
    return ctx;
  };

  return {
    unlock: ensureAudio,
    playStep: () => playTileStepFoley(ensureAudio(), noiseBuffer, nextMicroPitch()),
    playClayCoat: () => playWetSlipSplash(ensureAudio(), noiseBuffer, nextMicroPitch()),
    playKilnJet: () => playKilnJetVitrify(ensureAudio(), noiseBuffer, nextMicroPitch()),
    playShatterBurst: (combo) => playCeramicShatter(ensureAudio(), noiseBuffer, nextMicroPitch(), combo),
    playCeladonChime: () => playCeladonBellChime(ensureAudio(), nextMicroPitch()),
    playMissWhiff: () => playMissRicochet(ensureAudio(), nextMicroPitch()),
    playSurgeHorn: () => playSurgeBrassHorn(ensureAudio()),
    playGateGong: () => playGateSealGong(ensureAudio()),
    playVictoryChord: () => playVictoryFanfare(ensureAudio()),
  };
}

export function playTileStepFoley(ctx, noiseBuffer, pitchScale = 1) {
  if (!ctx || !noiseBuffer) return;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(520 * pitchScale, now);
  filter.Q.setValueAtTime(2.8, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.1);
}

export function playWetSlipSplash(ctx, noiseBuffer, pitchScale = 1) {
  if (!ctx || !noiseBuffer) return;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(980 * pitchScale, now);
  filter.frequency.exponentialRampToValueAtTime(340, now + 0.2);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.24);
}

export function playKilnJetVitrify(ctx, noiseBuffer, pitchScale = 1) {
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(190 * pitchScale, now);
  osc.frequency.exponentialRampToValueAtTime(560 * pitchScale, now + 0.18);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.28);
  if (noiseBuffer) playTileStepFoley(ctx, noiseBuffer, 1.35 * pitchScale);
}

export function playCeramicShatter(ctx, noiseBuffer, pitchScale = 1, isCombo = true) {
  if (!ctx) return;
  const now = ctx.currentTime;
  const freqs = isCombo ? [740, 1110, 1480] : [580, 860];
  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f * pitchScale, now + idx * 0.025);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now + idx * 0.025);
    gain.gain.linearRampToValueAtTime(0.13, now + idx * 0.025 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.025 + 0.19);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + idx * 0.025);
    osc.stop(now + idx * 0.025 + 0.2);
  });
  if (noiseBuffer) playWetSlipSplash(ctx, noiseBuffer, 1.4);
}

export function playCeladonBellChime(ctx, pitchScale = 1) {
  if (!ctx) return;
  const now = ctx.currentTime;
  [659.25, 987.77].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * pitchScale, now + idx * 0.04);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now + idx * 0.04);
    gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.04 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.28);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + idx * 0.04);
    osc.stop(now + idx * 0.04 + 0.3);
  });
}

export function playMissRicochet(ctx, pitchScale = 1) {
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(660 * pitchScale, now);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.15);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.12, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.17);
}

export function playSurgeBrassHorn(ctx) {
  if (!ctx) return;
  const now = ctx.currentTime;
  [110, 164.8].forEach((freq) => {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.linearRampToValueAtTime(freq * 1.04, now + 0.28);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.44);
  });
}

export function playGateSealGong(ctx) {
  if (!ctx) return;
  const now = ctx.currentTime;
  [146.8, 220, 293.6].forEach((freq) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.56);
  });
}

export function playVictoryFanfare(ctx) {
  if (!ctx) return;
  const now = ctx.currentTime;
  [392, 493.88, 587.33, 783.99].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.09);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now + idx * 0.09);
    gain.gain.linearRampToValueAtTime(0.13, now + idx * 0.09 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.36);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + idx * 0.09);
    osc.stop(now + idx * 0.09 + 0.38);
  });
}
