// audio-synth.js — every sound is synthesised with WebAudio: the plop of
// the bobber, reel clicks, splashes, a warning chirp before a surge and
// the coin chime when the market pays. No audio files, no network.

export function createAudioSynth() {
  let ctx = null;
  let muted = false;
  let lastReelClick = 0;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freqFrom, freqTo, seconds, type, gainValue, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
    gain.gain.setValueAtTime(gainValue, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  function noiseBurst(seconds, filterFreq, gainValue, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const buffer = ac.createBuffer(1, Math.max(1, ac.sampleRate * seconds), ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(gainValue, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    castWhoosh() { noiseBurst(0.28, 1400, 0.10); },
    plop() { tone(420, 120, 0.16, 'sine', 0.22); noiseBurst(0.12, 700, 0.08); },
    nibble() { tone(660, 520, 0.08, 'sine', 0.08); },
    biteAlarm() { tone(880, 1320, 0.14, 'square', 0.10); tone(880, 1320, 0.14, 'square', 0.10, 0.16); },
    hookSet() { tone(300, 720, 0.12, 'triangle', 0.20); noiseBurst(0.2, 900, 0.14); },
    surgeWarning() { tone(1180, 1180, 0.09, 'square', 0.09); tone(1180, 1180, 0.09, 'square', 0.09, 0.13); },
    splash(big = false) { noiseBurst(big ? 0.5 : 0.28, big ? 500 : 800, big ? 0.30 : 0.16); },
    reelClick(nowMs) {
      if (nowMs - lastReelClick < 70) return;
      lastReelClick = nowMs;
      tone(1900, 1500, 0.03, 'square', 0.035);
    },
    lineSnap() { tone(1400, 180, 0.3, 'sawtooth', 0.16); noiseBurst(0.2, 2000, 0.12); },
    coinChime() { tone(1318, 1318, 0.12, 'sine', 0.16); tone(1760, 1760, 0.2, 'sine', 0.16, 0.1); },
    caughtFanfare() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.16, i * 0.11));
    },
    orderDone() { [784, 988, 1318].forEach((f, i) => tone(f, f, 0.18, 'sine', 0.14, i * 0.09)); },
  };
}
