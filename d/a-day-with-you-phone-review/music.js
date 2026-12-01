// Original synthesized instrumental: a slow pentatonic music-box melody over warm chords.
// No recording, external audio, or third-party composition is used.
(() => {
  'use strict';
  const button = document.getElementById('music');
  let context = null;
  let bus = null;
  let timer = 0;
  let enabled = false;
  let starting = false;
  let nextCycle = 0;
  const voices = new Set();
  const melody = [0, 4, 7, 12, 7, 4, 2, 7, 9, 7, 4, 2, 0, 4, 9, 12];
  const root = 261.625565;
  const beat = 1.12;
  const cycleLength = 16 * beat;
  function paint() {
    button.setAttribute('aria-pressed', String(enabled));
    button.innerHTML = `<span aria-hidden="true">♫</span> Music ${enabled ? 'on' : 'off'}`;
  }
  function tone(frequency, time, duration, amplitude, kind = 'sine') {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = kind;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(amplitude, time + .045);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    oscillator.connect(gain);
    gain.connect(bus);
    oscillator.start(time);
    oscillator.stop(time + duration + .05);
    voices.add(oscillator);
    oscillator.onended = () => { voices.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
  }
  function scheduleCycle(at) {
    melody.forEach((semitone, index) => {
      const frequency = root * 2 ** (semitone / 12);
      const time = at + index * beat;
      tone(frequency, time, 2.6, .065);
      tone(frequency * 2, time + .012, 1.4, .015);
    });
    [[0, 4, 7], [-3, 0, 4], [-5, 0, 4], [-5, 2, 7]].forEach((chord, index) => {
      chord.forEach((note) => tone(root / 2 * 2 ** (note / 12), at + index * 4 * beat, 4.7, .022));
    });
  }
  function tick() {
    if (!enabled || !context) return;
    if (nextCycle < context.currentTime + 1) { scheduleCycle(nextCycle); nextCycle += cycleLength; }
  }
  async function start() {
    if (enabled || starting) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { button.textContent = 'Music unavailable'; button.disabled = true; return; }
    starting = true;
    try {
      if (!context) { context = new Audio(); bus = context.createGain(); bus.gain.value = .7; bus.connect(context.destination); }
      await context.resume();
      if (document.hidden || !starting) return;
      enabled = true;
      nextCycle = context.currentTime + .08;
      tick();
      timer = window.setInterval(tick, 400);
      paint();
    } catch (error) {
      enabled = false;
      button.textContent = 'Music unavailable';
      button.setAttribute('aria-pressed', 'false');
    } finally { starting = false; }
  }
  function stop() {
    starting = false;
    enabled = false;
    clearInterval(timer);
    timer = 0;
    voices.forEach((voice) => { try { voice.stop(); } catch (_) {} });
    voices.clear();
    if (context?.state === 'running') context.suspend().catch(() => {});
    paint();
  }
  // Original short contact sounds share the user-enabled music context and mute bus.
  function poolContact(strength, kind) {
    if (!enabled || context?.state !== 'running' || document.hidden) return false;
    const duration = kind === 'rail' ? .085 : .045;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (context.sampleRate * .012));
    const source = context.createBufferSource(); source.buffer = buffer;
    const filter = context.createBiquadFilter(); filter.type = 'bandpass';
    filter.frequency.value = kind === 'rail' ? 620 : kind === 'cue' ? 2300 : 1500; filter.Q.value = .75;
    const gain = context.createGain(); gain.gain.value = .11 * Math.min(1, Math.max(.1, strength));
    source.connect(filter); filter.connect(gain); gain.connect(bus); voices.add(source);
    source.onended = () => { voices.delete(source); source.disconnect(); filter.disconnect(); gain.disconnect(); };
    source.start(); return true;
  }
  button.addEventListener('click', () => enabled || starting ? stop() : start());
  window.DearRevelMusic = Object.freeze({ stop, poolContact, get isPlaying() { return enabled; }, get activeVoices() { return voices.size; }, get state() { return context?.state || 'not-created'; } });
  paint();
})();
