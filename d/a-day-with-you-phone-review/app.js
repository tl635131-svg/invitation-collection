(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const cover = document.querySelector('.cover');
  const day = $('day');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let openingState = 'closed';
  let openingGeneration = 0;
  let openTimer = 0;
  let scrollFrame = 0;
  let response = null;
  const reveals = [...document.querySelectorAll('.reveal')];
  const scenes = [...document.querySelectorAll('.art-scene')];
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }) : null;
  if (!reduced.matches && observer) document.documentElement.classList.add('js-motion');
  reveals.forEach((el) => observer ? observer.observe(el) : el.classList.add('is-visible'));

  function revealDay() {
    day.hidden = false;
    $('begin').innerHTML = 'Discover our day <span aria-hidden="true">↓</span>';
    $('openingHint').textContent = 'Four little moments. One lovely Sunday.';
    $('skip').hidden = true;
    $('close').hidden = false;
    scheduleScroll();
  }
  function setOpeningState(state) {
    openingState = state;
    cover.dataset.openingState = state;
  }
  function finishOpening(goToDay = false) {
    clearTimeout(openTimer);
    openingGeneration++;
    setOpeningState('ready');
    $('envelope').hidden = true;
    $('invitationCard').setAttribute('aria-hidden', 'false');
    $('begin').removeAttribute('aria-disabled');
    revealDay();
    if (goToDay) navigateTo('dayIntro');
  }
  function openInvitation(immediate = false, goToDay = false) {
    if (openingState !== 'closed') {
      if (immediate) finishOpening(goToDay);
      else if (openingState === 'ready' && goToDay) navigateTo('dayIntro');
      return;
    }
    clearTimeout(openTimer);
    const generation = ++openingGeneration;
    const sealHadFocus = document.activeElement === $('seal');
    // A landscape visitor may have scrolled to the seal; keep the emerging card in view.
    window.scrollTo({ top: 0, behavior: 'instant' });
    $('envelope').hidden = false;
    cover.classList.add('is-open');
    setOpeningState('opening');
    document.querySelector('.cover-heading').setAttribute('aria-hidden', 'true');
    $('seal').setAttribute('aria-expanded', 'true');
    $('seal').tabIndex = -1;
    // Keep focus on a visible control after the wax seal leaves the page.
    if (sealHadFocus) $('begin').focus({ preventScroll: true });
    if (immediate || reduced.matches) finishOpening(goToDay);
    else {
      $('openingHint').textContent = 'A daydream, just for you…';
      $('close').hidden = false;
      $('begin').setAttribute('aria-disabled', 'true');
      $('begin').textContent = 'Opening your letter…';
      const after = (delay, action) => {
        openTimer = window.setTimeout(() => {
          if (generation === openingGeneration) action();
        }, delay);
      };
      // The card is physically translated beyond the pocket before any envelope exit.
      after(1400, () => {
        setOpeningState('extracting');
        after(1450, () => {
          setOpeningState('card-out');
          after(800, () => {
            setOpeningState('clearing');
            after(950, () => finishOpening(goToDay));
          });
        });
      });
    }
  }
  function closeInvitation(moveFocus = false) {
    clearTimeout(openTimer);
    openingGeneration++;
    setOpeningState('closed');
    cover.classList.remove('is-open');
    $('envelope').hidden = false;
    $('invitationCard').setAttribute('aria-hidden', 'true');
    document.querySelector('.cover-heading').removeAttribute('aria-hidden');
    $('begin').removeAttribute('aria-disabled');
    $('seal').setAttribute('aria-expanded', 'false');
    $('seal').tabIndex = 0;
    day.hidden = true;
    $('begin').innerHTML = 'Tap the seal to open <span aria-hidden="true">↗</span>';
    $('openingHint').textContent = 'A little letter. A whole day of us.';
    $('skip').hidden = false;
    $('close').hidden = true;
    if (moveFocus) $('seal').focus({ preventScroll: true });
  }
  function navigateTo(id) {
    const el = $(id);
    if (!el) return;
    el.classList.add('is-visible');
    el.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
    const heading = el.querySelector('h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    scheduleScroll();
  }
  function resetResponse() {
    response = null;
    $('response').textContent = 'Demo RSVP · Nothing will be sent or saved.';
    $('resetRsvp').hidden = true;
    $('yes').setAttribute('aria-pressed', 'false');
    $('another').setAttribute('aria-pressed', 'false');
  }
  function replay() {
    window.DearRevelMusic?.stop();
    resetResponse();
    reveals.forEach((el) => el.classList.remove('is-visible'));
    scenes.forEach((el) => el.style.removeProperty('--shift'));
    $('routeInk').style.strokeDashoffset = '1';
    closeInvitation(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  }
  function chooseResponse(choice) {
    response = choice;
    $('response').textContent = choice === 'yes'
      ? 'Lovely! This sample shows “I’d love to”. No response was sent or saved.'
      : 'Another day it is. This sample choice stays here only; nothing was sent or saved.';
    $('yes').setAttribute('aria-pressed', String(choice === 'yes'));
    $('another').setAttribute('aria-pressed', String(choice === 'another'));
    $('resetRsvp').hidden = false;
  }
  function updateScroll() {
    scrollFrame = 0;
    if (day.hidden) return;
    const journey = $('journey').getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (innerHeight * .58 - journey.top) / journey.height));
    // The measured route and chapter transition are coordinated in motion.js.
    scenes.forEach((scene) => {
      const rect = scene.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > innerHeight + 100) return;
      const shift = reduced.matches ? 0 : Math.max(-12, Math.min(12, (innerHeight / 2 - rect.top - rect.height / 2) * .028));
      scene.style.setProperty('--shift', `${shift.toFixed(1)}px`);
    });
    // Freeze decorative loops outside visible scenes, and when the page is hidden.
    document.querySelectorAll('.stop').forEach((stop) => {
      const r = stop.getBoundingClientRect();
      const paused = document.hidden || r.bottom < 0 || r.top > innerHeight;
      stop.querySelectorAll('.wing, .butterfly, .steam path, .petals i, .glow').forEach((el) => {
        el.style.animationPlayState = paused ? 'paused' : 'running';
      });
    });
  }
  function scheduleScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }
  $('seal').addEventListener('click', () => openInvitation());
  $('begin').addEventListener('click', () => {
    if (openingState === 'closed') openInvitation();
    else if (openingState === 'ready') navigateTo('dayIntro');
  });
  $('skip').addEventListener('click', () => openInvitation(true, true));
  $('close').addEventListener('click', () => closeInvitation(true));
  $('replay').addEventListener('click', replay);
  $('yes').addEventListener('click', () => chooseResponse('yes'));
  $('another').addEventListener('click', () => chooseResponse('another'));
  $('resetRsvp').addEventListener('click', () => { resetResponse(); $('yes').focus(); });
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleScroll, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.DearRevelMusic?.stop();
    scheduleScroll();
  });
  window.addEventListener('pagehide', () => { clearTimeout(openTimer); window.DearRevelMusic?.stop(); });
  reduced.addEventListener('change', () => {
    document.documentElement.classList.toggle('js-motion', !reduced.matches && !!observer);
    if (reduced.matches) reveals.forEach((el) => el.classList.add('is-visible'));
    if (reduced.matches && openingState !== 'closed' && openingState !== 'ready') finishOpening();
    scheduleScroll();
  });
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href').slice(1);
      if (!$(id)) return;
      event.preventDefault();
      if (id !== 'main' && day.hidden) openInvitation(true);
      navigateTo(id);
      history.replaceState(null, '', '#' + id);
    });
  });
  // Works in an opaque-origin sandbox. Only UI commands arrive from the embedding parent.
  function announceReady() {
    if (window.parent !== window) window.parent.postMessage({ type: 'DEAR_REVEL_EXPERIENCE_READY', experience: 'a-day-with-you', version: 1 }, '*');
    window.dispatchEvent(new CustomEvent('DEAR_REVEL_EXPERIENCE_READY'));
  }
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent) return;
    const type = typeof event.data === 'string' ? event.data : event.data?.type;
    if (type === 'DRE_REQUEST_READY') announceReady();
    if (type === 'DRE_PREVIEW_START') openInvitation(true);
  });
  // Readiness follows eager cover image decode, with a bounded fallback.
  Promise.race([
    Promise.all([...document.querySelectorAll('.cover img')].map((img) => img.decode().catch(() => {}))),
    new Promise((resolve) => setTimeout(resolve, 2500))
  ]).then(announceReady);
  setOpeningState('closed');
  resetResponse();
  if (location.hash && $(location.hash.slice(1)) && location.hash !== '#main') {
    openInvitation(true);
    requestAnimationFrame(() => navigateTo(location.hash.slice(1)));
  }
})();
