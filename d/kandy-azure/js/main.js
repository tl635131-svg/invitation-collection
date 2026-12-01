(() => {
  'use strict';

  const state = {
    lang: localStorage.getItem('kandy_azure_lang') || 'en',
    dict: {},
    audioOn: false,
    gateOpened: false
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ============ I18N ============ */
  const getNested = (obj, path) => path.split('.').reduce((a, k) => (a && a[k] !== undefined ? a[k] : null), obj);
  async function loadLang(lang) {
    try {
      const res = await fetch(`i18n/${lang}.json`);
      if (!res.ok) return;
      state.dict = await res.json();
      state.lang = lang;
      document.documentElement.lang = lang;
      localStorage.setItem('kandy_azure_lang', lang);
      $$('[data-i18n]').forEach((el) => {
        const v = getNested(state.dict, el.dataset.i18n);
        if (v !== null) el.textContent = v;
      });
      $$('[data-i18n-ph]').forEach((el) => {
        const v = getNested(state.dict, el.dataset.i18nPh);
        if (v !== null) el.setAttribute('placeholder', v);
      });
      $$('.lang-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.lang === lang));
    } catch (_) {}
  }
  $$('.lang-btn').forEach((b) => b.addEventListener('click', () => loadLang(b.dataset.lang)));

  /* ============ FALLING HYDRANGEA & JASMINE PETALS ============ */
  const petalLayer = $('#petalLayer');
  const petalImgs = ['assets/petal-hydrangea.webp', 'assets/petal-jasmine.webp'];

  function initAmbientPetals() {
    if (!petalLayer) return;
    for (let i = 0; i < 12; i++) {
      const img = document.createElement('img');
      img.className = 'falling-petal';
      img.src = petalImgs[i % 2];
      img.alt = '';
      img.style.left = `${(i * 8.3 + Math.random() * 6).toFixed(1)}%`;
      img.style.setProperty('--sz', `${20 + Math.round(Math.random() * 14)}px`);
      img.style.setProperty('--dur', `${10 + Math.random() * 7}s`);
      img.style.setProperty('--delay', `${-(Math.random() * 14).toFixed(2)}s`);
      img.style.setProperty('--drift', `${(Math.random() > 0.5 ? 1 : -1) * (24 + Math.round(Math.random() * 44))}px`);
      petalLayer.appendChild(img);
    }
  }

  function burstPetals(count = 20) {
    if (!petalLayer) return;
    for (let i = 0; i < count; i++) {
      const img = document.createElement('img');
      img.className = 'falling-petal is-burst';
      img.src = petalImgs[i % 2];
      img.alt = '';
      img.style.left = `${(Math.random() * 96).toFixed(1)}%`;
      img.style.setProperty('--sz', `${22 + Math.round(Math.random() * 16)}px`);
      img.style.setProperty('--dur', `${2.6 + Math.random() * 2.2}s`);
      img.style.setProperty('--drift', `${(Math.random() > 0.5 ? 1 : -1) * (35 + Math.round(Math.random() * 70))}px`);
      img.style.setProperty('--rot', `${260 + Math.round(Math.random() * 320)}deg`);
      petalLayer.appendChild(img);
      setTimeout(() => img.remove(), 5200);
    }
  }
  $('#btnPetalShower')?.addEventListener('click', () => burstPetals(24));

  /* ============ AMBIENT SHIMMER DUST ============ */
  function initDust() {
    const c = $('#dustCanvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    let w = 0, h = 0;
    const motes = Array.from({ length: 26 }, () => ({
      x: Math.random(), y: Math.random(), r: 0.9 + Math.random() * 1.8,
      vy: 0.00018 + Math.random() * 0.00024, vx: (Math.random() - 0.5) * 0.00012,
      a: 0.2 + Math.random() * 0.45, ph: Math.random() * Math.PI * 2
    }));
    const resize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    function frame(t) {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        for (const m of motes) {
          m.y -= m.vy; m.x += m.vx + Math.sin(t * 0.0008 + m.ph) * 0.00007;
          if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
          if (m.x < 0) m.x = 1; if (m.x > 1) m.x = 0;
          const alpha = m.a * (0.65 + 0.35 * Math.sin(t * 0.0018 + m.ph));
          ctx.fillStyle = `rgba(185, 212, 236, ${alpha.toFixed(3)})`;
          ctx.beginPath(); ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2); ctx.fill();
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ============ AUDIO ============ */
  const bgAudio = $('#bgAudio');
  const audioBtn = $('#btnAudioToggle');
  function setAudio(on) {
    state.audioOn = on;
    audioBtn?.setAttribute('aria-pressed', String(on));
    if (!bgAudio) return;
    if (on) {
      bgAudio.volume = 0.4;
      bgAudio.play().catch(() => { state.audioOn = false; audioBtn?.setAttribute('aria-pressed', 'false'); });
    } else { bgAudio.pause(); }
  }
  audioBtn?.addEventListener('click', () => setAudio(!state.audioOn));

  /* ============ OPENING ENVELOPE GATE (SNAPPY ~3.8s) ============ */
  const gateStage = $('#gateStage');
  const openingVideo = $('#openingVideo');
  const floatingUi = $('#floatingUi');

  function finishGate() {
    if (state.gateOpened) return;
    state.gateOpened = true;
    openingVideo?.pause();
    gateStage?.classList.add('is-done');
    document.body.classList.remove('is-locked');
    floatingUi?.classList.add('is-visible');
    burstPetals(16);
  }
  function openGate() {
    if (!gateStage || gateStage.classList.contains('is-opening')) return;
    gateStage.classList.add('is-opening');
    setAudio(true);
    if (openingVideo) {
      openingVideo.currentTime = 0;
      const p = openingVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => setTimeout(finishGate, 600));
      openingVideo.onended = () => finishGate();
      setTimeout(() => { if (!state.gateOpened) finishGate(); }, 4600);
    } else { setTimeout(finishGate, 500); }
  }
  $('#btnOpenGate')?.addEventListener('click', openGate);
  $('#btnSkipGate')?.addEventListener('click', finishGate);
  $('#btnReplayGate')?.addEventListener('click', () => {
    state.gateOpened = false;
    gateStage?.classList.remove('is-done', 'is-opening');
    document.body.classList.add('is-locked');
    floatingUi?.classList.remove('is-visible');
    window.scrollTo({ top: 0, behavior: 'instant' });
  });

  /* ============ BRIDAL VEHICLE PARADE ============ */
  const carRunner = $('#carRunner');
  $('#btnParade')?.addEventListener('click', () => {
    if (!carRunner) return;
    carRunner.classList.remove('is-gliding');
    void carRunner.offsetWidth;
    carRunner.classList.add('is-gliding');
    burstPetals(18);
  });

  /* ============ HOTEL BAR CHAMPAGNE BUBBLES & CLINK ============ */
  const bubbleLayer = $('#bubbleLayer');
  let audioCtx = null;
  function playClink() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      [1980, 2640].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.04);
        gain.gain.setValueAtTime(0.18, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55 + i * 0.04);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now + i * 0.04); osc.stop(now + 0.6 + i * 0.04);
      });
    } catch (_) {}
  }
  function spawnBubbles(count = 16) {
    if (!bubbleLayer) return;
    for (let i = 0; i < count; i++) {
      const b = document.createElement('span');
      b.className = 'champagne-bubble';
      b.style.left = `${22 + Math.random() * 56}%`;
      b.style.setProperty('--bsz', `${4 + Math.round(Math.random() * 7)}px`);
      b.style.setProperty('--bdur', `${1.6 + Math.random() * 1.4}s`);
      b.style.setProperty('--bx', `${(Math.random() > 0.5 ? 1 : -1) * Math.round(Math.random() * 24)}px`);
      bubbleLayer.appendChild(b);
      setTimeout(() => b.remove(), 3200);
    }
  }
  $('#btnToast')?.addEventListener('click', () => {
    playClink();
    spawnBubbles(24);
    burstPetals(14);
    const msg = $('#toastMsg');
    if (msg) msg.hidden = false;
  });

  /* ============ BALLROOM CANDLELIGHT ILLUMINATION ============ */
  const secDecor = $('#secDecor');
  $('#btnIlluminate')?.addEventListener('click', () => {
    secDecor?.classList.toggle('is-lit');
    if (secDecor?.classList.contains('is-lit')) burstPetals(16);
  });

  /* ============ COUNTDOWN & ICS ============ */
  function initCountdown() {
    const target = new Date('2027-10-22T09:42:00+05:30').getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      $('#cdDays').textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
      $('#cdHours').textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
      $('#cdMins').textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      $('#cdSecs').textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    };
    tick(); setInterval(tick, 1000);
  }
  $('#btnCalendar')?.addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KandyAzureWedding//EN',
      'BEGIN:VEVENT', 'DTSTART:20271022T030000Z', 'DTEND:20271022T180000Z',
      'SUMMARY:Wedding of Dilum & Amalima (Kandy)',
      'LOCATION:The Grand Kandyan Crest Hotel, Kandy, Sri Lanka',
      'DESCRIPTION:Bridal Vehicle Parade 8:30 AM, Kandyan Poruwa 9:42 AM, Azure Terrace Hotel Bar 6:30 PM, Royal Sapphire Ballroom 7:45 PM.',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'dilum-amalima-kandy-wedding.ics'; a.click();
    URL.revokeObjectURL(a.href);
  });

  /* ============ SCROLL REVEAL & PARALLAX ============ */
  function initScroll() {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); obs.unobserve(en.target); } });
    }, { threshold: 0.14 });
    $$('.reveal').forEach((el) => obs.observe(el));
    const pItems = $$('.parallax-art');
    const onScroll = () => {
      const vh = window.innerHeight || 800;
      pItems.forEach((el) => {
        const r = el.getBoundingClientRect();
        const prog = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = `translate3d(0, ${(prog * -Number(el.dataset.parallax || 14)).toFixed(1)}px, 0)`;
      });
    };
    window.addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  }

  /* ============ RSVP ============ */
  $('#rsvpForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try { localStorage.setItem('kandy_azure_rsvp', JSON.stringify(Object.fromEntries(fd.entries()))); } catch (_) {}
    e.target.hidden = true;
    $('#rsvpThanks').hidden = false;
    burstPetals(28);
  });

  loadLang(state.lang);
  initAmbientPetals();
  initDust();
  initCountdown();
  initScroll();
})();
