// Small acoustic gestures, made entirely from oscillators and filtered noise.
export function createAudio() {
  let context;
  let muted = false;
  let master;
  function unlock() {
    if (!context) {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) return;
      context = new AudioEngine();
      master = context.createGain();
      master.gain.value = 0.17;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }
  function tone(frequency, duration, wave = 'sine', volume = 0.3, offset = 0) {
    if (!context || muted) return;
    const start = context.currentTime + offset;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }
  function whisper() {
    if (!context || muted) return;
    const length = Math.floor(context.sampleRate * 0.2);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const values = buffer.getChannelData(0);
    let prior = 0;
    for (let i = 0; i < length; i++) {
      prior = (prior + (Math.random() * 2 - 1) * 0.09) / 1.09;
      values[i] = prior * Math.sin(i / length * Math.PI) * 0.3;
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(master);
    source.start();
  }
  function play(kind = 'page') {
    unlock();
    kind = ({ plop:'ink', spark:'bell', puff:'page', whisper:'page' })[kind] || kind;
    if (kind === 'tick') tone(720, 0.045, 'triangle', 0.035);
    else if (kind === 'ink') {
      tone(155, 0.2, 'sine', 0.5);
      tone(310, 0.12, 'sine', 0.18, 0.08);
    } else if (kind === 'bell') {
      [523.25, 1046.5, 1569.75].forEach((f, i) => tone(f, 1.2 - i * 0.2, 'sine', 0.2 / (i + 1)));
    } else if (kind === 'music') {
      [659, 784, 988, 880, 784, 659].forEach((f, i) => tone(f, 0.7, 'sine', 0.16, i * 0.2));
    } else if (kind === 'end') {
      [261.63, 329.63, 392, 523.25].forEach((f, i) => tone(f, 2.5, 'triangle', 0.13, i * 0.13));
    } else whisper();
  }
  return { unlock, play, toggle() {
    muted = !muted;
    if (master) master.gain.setValueAtTime(muted ? 0 : 0.17, context.currentTime);
    return muted;
  }, get muted() { return muted; } };
}
