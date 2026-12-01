'use strict';
(() => {
  const film = document.getElementById('hero-film');
  const toggle = document.getElementById('hero-film-toggle');
  const opening = document.querySelector('.hero');
  if (!film || !toggle || !opening) return;

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  let inView = true;
  let userPaused = false;
  let finished = false;
  let loadingPlay = false;
  let failed = false;
  let hasStarted = false;

  opening.classList.add('has-film');
  film.muted = true;
  film.defaultMuted = true;
  film.volume = 0;

  function updateToggle() {
    const playing = !film.paused && !film.ended;
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.setAttribute('aria-busy', String(loadingPlay));
    toggle.textContent = failed ? 'Opening unavailable' : playing ? 'Pause opening' : loadingPlay ? 'Cancel opening' : finished ? 'Replay opening' : 'Play opening film';
  }

  function attachSource() {
    if (!film.getAttribute('src')) {
      film.src = film.dataset.src;
      film.load();
    }
  }

  async function playOpening(explicit) {
    if (failed || loadingPlay || document.hidden || !inView) return;
    if (!explicit && (motionPreference.matches || saveData || userPaused || finished)) return;
    loadingPlay = true;
    updateToggle();
    if (explicit) userPaused = false;
    attachSource();
    film.muted = true;
    if (finished || film.ended) {
      film.currentTime = 0;
      finished = false;
    }
    try {
      await film.play();
      hasStarted = true;
      if (document.hidden || !inView || userPaused) film.pause();
    } catch (_) {
      // A blocked autoplay leaves the original still image and an explicit play button.
    } finally {
      loadingPlay = false;
      updateToggle();
    }
  }

  function pauseOpening() {
    film.pause();
    updateToggle();
  }

  toggle.addEventListener('click', () => {
    if (loadingPlay) {
      userPaused = true;
      pauseOpening();
      return;
    }
    if (!film.paused && !film.ended) {
      userPaused = true;
      pauseOpening();
    } else {
      playOpening(true);
    }
  });

  film.addEventListener('playing', () => {
    opening.classList.add('video-ready');
    updateToggle();
  });
  film.addEventListener('pause', updateToggle);
  film.addEventListener('ended', () => {
    finished = true;
    updateToggle();
    // Hold the final frame; the shot is deliberately not forced into a looping cut.
  });
  film.addEventListener('error', () => {
    failed = true;
    opening.classList.remove('video-ready');
    toggle.disabled = true;
    updateToggle();
  });

  const visibility = new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    if (inView) playOpening(false);
    else pauseOpening();
  }, { threshold: 0.15 });
  visibility.observe(opening);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseOpening();
    else if (hasStarted) playOpening(false);
  });
  window.addEventListener('pagehide', pauseOpening);
  motionPreference.addEventListener('change', () => {
    if (motionPreference.matches) {
      pauseOpening();
      opening.classList.remove('video-ready');
    } else {
      playOpening(false);
    }
  });
  updateToggle();
})();
