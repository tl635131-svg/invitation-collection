/**
 * Optional local background audio controller.
 * Default: no audio file requested or played unless configured in data.json.
 */
export function initAudio({ data, getDict }) {
  const btn = document.getElementById('btn-audio');
  const labelEl = document.getElementById('audio-label');
  const src = (data?.media?.audio?.enabled && data?.media?.audio?.src || '').trim();

  let audioEl = null;
  let playing = false;

  function updateButton() {
    if (!btn) return;
    const controls = getDict()?.controls || {};
    if (!src) {
      btn.setAttribute('aria-pressed', 'false');
      const unavailable = controls.audioUnavailable || controls.audioMuted || 'Sound off';
      btn.title = unavailable;
      btn.setAttribute('aria-label', unavailable);
      if (labelEl) labelEl.textContent = controls.audioMuted || 'Sound off';
      return;
    }

    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    const text = playing
      ? (controls.audioPlaying || 'Sound on')
      : (controls.audioMuted || 'Sound off');
    btn.title = text;
    btn.setAttribute('aria-label', text);
    if (labelEl) labelEl.textContent = text;
  }

  function ensureAudio() {
    if (!src || audioEl) return audioEl;
    audioEl = new Audio(src);
    audioEl.loop = true;
    audioEl.preload = 'none';
    audioEl.addEventListener('error', () => {
      playing = false;
      updateButton();
    });
    return audioEl;
  }

  let fadeId;
  async function start() {
    const player = ensureAudio();
    if (!player || playing) return;
    player.volume = 0;
    try {
      await player.play();
      playing = true;
      updateButton();
      const begin = performance.now();
      function fade(now) {
        if (!playing) return;
        const fraction = Math.min(1, (now - begin) / 2000);
        player.volume = fraction * .85;
        if (fraction < 1) fadeId = requestAnimationFrame(fade);
      }
      fadeId = requestAnimationFrame(fade);
    } catch {
      playing = false;
      updateButton();
    }
  }

  btn?.addEventListener('click', async () => {
    if (!src) {
      updateButton();
      return;
    }
    const player = ensureAudio();
    if (!player) return;

    if (playing) {
      cancelAnimationFrame(fadeId);
      player.pause();
      playing = false;
    } else {
      await start();
    }
    updateButton();
  });

  updateButton();

  return {
    start,
    refreshLanguage: updateButton
  };
}
