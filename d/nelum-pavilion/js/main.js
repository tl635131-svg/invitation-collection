(() => {
  'use strict';

  const state = {
    lang: localStorage.getItem('nelum_lang') || 'en',
    dict: {},
    litWicks: new Set(),
    audioOn: false,
    gateOpened: false,
    scratchRevealed: false
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ============ I18N ============ */
  function getNested(obj, path) {
    return path.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : null), obj);
  }
  async function loadLang(lang) {
    try {
      const res = await fetch(`i18n/${lang}.json`);
      if (!res.ok) return;
      state.dict = await res.json();
      state.lang = lang;
      document.documentElement.lang = lang;
      localStorage.setItem('nelum_lang', lang);
      $$('[data-i18n]').forEach((el) => {
        const val = getNested(state.dict, el.dataset.i18n);
        if (val !== null) el.textContent = val;
      });
      $$('[data-i18n-ph]').forEach((el) => {
        const val = getNested(state.dict, el.dataset.i18nPh);
        if (val !== null) el.setAttribute('placeholder', val);
      });
      $$('.lang-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.lang === lang));
      updatePahanaText();
    } catch (_) {}
  }

  $$('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => loadLang(btn.dataset.lang));
  });

  /* ============ AMBIENT CODEX PETALS & MAL WASSA SHOWER ============ */
  const petalLayer = $('#petalLayer');
  const petalImgs = ['assets/petal-jasmine.webp', 'assets/petal-lotus.webp'];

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
      img.style.setProperty('--dur', `${2.8 + Math.random() * 2.4}s`);
      img.style.setProperty('--drift', `${(Math.random() > 0.5 ? 1 : -1) * (35 + Math.round(Math.random() * 70))}px`);
      img.style.setProperty('--rot', `${260 + Math.round(Math.random() * 320)}deg`);
      petalLayer.appendChild(img);
      setTimeout(() => img.remove(), 5500);
    }
  }
  $('#btnPetalShower')?.addEventListener('click', () => burstPetals(24));

  /* ============ AMBIENT GOLD DUST MOTES ============ */
  function initDust() {
    const c = $('#dustCanvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    let w = 0, h = 0;
    const motes = Array.from({ length: 28 }, () => ({
      x: Math.random(), y: Math.random(),
      r: 0.9 + Math.random() * 1.9,
      vy: 0.00018 + Math.random() * 0.00028,
      vx: (Math.random() - 0.5) * 0.00014,
      a: 0.2 + Math.random() * 0.5,
      ph: Math.random() * Math.PI * 2
    }));
    function resize() {
      w = c.width = window.innerWidth;
      h = c.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    function frame(t) {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        for (const m of motes) {
          m.y -= m.vy;
          m.x += m.vx + Math.sin(t * 0.0008 + m.ph) * 0.00008;
          if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
          if (m.x < 0) m.x = 1;
          if (m.x > 1) m.x = 0;
          const alpha = m.a * (0.65 + 0.35 * Math.sin(t * 0.0018 + m.ph));
          ctx.fillStyle = `rgba(232, 197, 123, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
          ctx.fill();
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
      bgAudio.volume = 0.42;
      bgAudio.play().catch(() => {
        state.audioOn = false;
        audioBtn?.setAttribute('aria-pressed', 'false');
      });
    } else {
      bgAudio.pause();
    }
  }
  audioBtn?.addEventListener('click', () => setAudio(!state.audioOn));

  /* ============ OPENING GATE ============ */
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
      if (p && typeof p.catch === 'function') p.catch(() => setTimeout(finishGate, 700));
      openingVideo.onended = () => finishGate();
      setTimeout(() => { if (!state.gateOpened) finishGate(); }, 6500);
      setTimeout(() => gateStage.addEventListener('click', () => finishGate(), { once: true }), 700);
    } else {
      setTimeout(finishGate, 600);
    }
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

  /* ============ CODEX BRASS PAHANA + CODED LIVING FLAMES ============ */
  const wickLayer = $('#wickLayer');
  const secPahana = $('#secPahana');
  const defaultWicks = [
    { x: 24, y: 31 }, { x: 37, y: 33 }, { x: 50, y: 34 }, { x: 63, y: 33 }, { x: 76, y: 31 }
  ];

  function updatePahanaText() {
    const n = state.litWicks.size;
    const countTpl = getNested(state.dict, 'pahana.count') || '{n} of 5 wicks lit';
    const countEl = $('#pahanaCount');
    if (countEl) countEl.textContent = countTpl.replace('{n}', String(n));
    const btn = $('#btnLightAll');
    if (btn) {
      const key = n === 5 ? 'pahana.btnLit' : 'pahana.btnAll';
      const txt = getNested(state.dict, key);
      if (txt) btn.textContent = txt;
    }
    $('#pahanaBlessing')?.classList.toggle('is-shown', n === 5);
    secPahana?.style.setProperty('--lamp-glow', String(n / 5));
  }

  function lightWick(idx, slotEl) {
    if (state.litWicks.has(idx)) return;
    state.litWicks.add(idx);
    slotEl.classList.add('is-lit');
    slotEl.setAttribute('aria-pressed', 'true');
    updatePahanaText();
    if (state.litWicks.size === 5) burstPetals(22);
  }

  async function initPahana() {
    if (!wickLayer) return;
    let coords = defaultWicks;
    try {
      const r = await fetch('assets/pahana-wicks.json');
      if (r.ok) {
        const parsed = await r.json();
        if (Array.isArray(parsed) && parsed.length === 5) coords = parsed;
      }
    } catch (_) {}

    wickLayer.innerHTML = '';
    coords.forEach((pt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wick-slot';
      btn.style.left = `${pt.x}%`;
      btn.style.top = `${pt.y}%`;
      btn.setAttribute('aria-label', `Light wick ${idx + 1}`);
      btn.setAttribute('aria-pressed', 'false');
      const dur = (1.15 + Math.random() * 0.55).toFixed(2);
      const sx = `${(Math.random() > 0.5 ? 1 : -1) * (4 + Math.round(Math.random() * 8))}px`;
      btn.innerHTML = `
        <span class="flame-unit" style="--f-dur:${dur}s;">
          <span class="flame-halo"></span>
          <span class="flame-outer"></span>
          <span class="flame-inner"></span>
          <span class="flame-core"></span>
          <span class="flame-spark" style="--sx:${sx}; --s-delay:${(idx * 0.35).toFixed(2)}s;"></span>
        </span>
        <span class="wick-target"></span>`;
      btn.addEventListener('click', () => lightWick(idx, btn));
      wickLayer.appendChild(btn);
    });

    $('#btnLightAll')?.addEventListener('click', () => {
      $$('.wick-slot', wickLayer).forEach((el, i) => {
        setTimeout(() => lightWick(i, el), i * 160);
      });
    });
  }

  /* ============ GOLD-FOIL SCRATCH NEKATH ============ */
  function initScratch() {
    const canvas = $('#scratchCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#c89b44');
    grad.addColorStop(0.32, '#f1d691');
    grad.addColorStop(0.55, '#b6832d');
    grad.addColorStop(0.78, '#ecd088');
    grad.addColorStop(1, '#9d6d22');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let i = 0; i < 420; i++) {
      ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }
    ctx.fillStyle = 'rgba(42, 26, 12, 0.72)';
    ctx.font = '600 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦  SCRATCH TO REVEAL NEKATH  ✦', W / 2, H / 2 + 8);

    let drawing = false;
    let strokes = 0;

    function scratchAt(e) {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      const py = ((e.clientY - rect.top) / rect.height) * H;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(px, py, 34, 0, Math.PI * 2);
      ctx.fill();
      strokes++;
      if (strokes % 10 === 0 && !state.scratchRevealed) {
        const data = ctx.getImageData(0, 0, W, H).data;
        let cleared = 0;
        for (let i = 3; i < data.length; i += 32) {
          if (data[i] === 0) cleared++;
        }
        if (cleared / (data.length / 32) > 0.42) {
          state.scratchRevealed = true;
          canvas.classList.add('is-cleared');
          burstPetals(18);
        }
      }
    }

    canvas.addEventListener('pointerdown', (e) => { drawing = true; canvas.setPointerCapture(e.pointerId); scratchAt(e); });
    canvas.addEventListener('pointermove', (e) => { if (drawing) scratchAt(e); });
    canvas.addEventListener('pointerup', () => { drawing = false; });
    canvas.addEventListener('pointercancel', () => { drawing = false; });
  }

  /* ============ COUNTDOWN & ICS CALENDAR ============ */
  function initCountdown() {
    const target = new Date('2027-08-14T09:18:00+05:30').getTime();
    function tick() {
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      $('#cdDays').textContent = String(d).padStart(2, '0');
      $('#cdHours').textContent = String(h).padStart(2, '0');
      $('#cdMins').textContent = String(m).padStart(2, '0');
      $('#cdSecs').textContent = String(s).padStart(2, '0');
    }
    tick();
    setInterval(tick, 1000);
  }

  $('#btnCalendar')?.addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NelumWedding//EN',
      'BEGIN:VEVENT',
      'DTSTART:20270814T034800Z', 'DTEND:20270814T180000Z',
      'SUMMARY:Wedding of Senuri & Ashan (Poruwa & Reception)',
      'LOCATION:Galle Face Heritage Pavilion, Colombo, Sri Lanka',
      'DESCRIPTION:Sacred Poruwa Nekath at 9:18 AM followed by Kiribath and Sunset Reception at 6:30 PM.',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'senuri-ashan-wedding.ics';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  /* ============ INTERACTIVE GETA BERA DRUM ============ */
  let audioCtx = null;
  function playDrumTone() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.24);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.34);
    } catch (_) {}
  }

  const beraStage = $('#beraStage');
  function strikeBera() {
    if (!beraStage) return;
    beraStage.classList.remove('is-hit');
    void beraStage.offsetWidth;
    beraStage.classList.add('is-hit');
    playDrumTone();
  }
  beraStage?.addEventListener('click', strikeBera);
  beraStage?.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); strikeBera(); } });

  /* ============ SCROLL REVEAL & SUBTLE PARALLAX ============ */
  function initScrollEffects() {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.14 });
    $$('.reveal').forEach((el) => obs.observe(el));

    const pItems = $$('.parallax-art');
    function onScroll() {
      const vh = window.innerHeight || 800;
      pItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const prog = (rect.top + rect.height / 2 - vh / 2) / vh;
        const amt = Number(el.dataset.parallax || 14);
        el.style.transform = `translate3d(0, ${(prog * -amt).toFixed(1)}px, 0)`;
      });
    }
    window.addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  }

  /* ============ RSVP ============ */
  $('#rsvpForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      name: fd.get('name'),
      attending: fd.get('attending'),
      events: fd.getAll('ev'),
      guests: fd.get('guests'),
      dietary: fd.get('dietary'),
      wish: fd.get('wish'),
      ts: new Date().toISOString()
    };
    try { localStorage.setItem('nelum_rsvp', JSON.stringify(payload)); } catch (_) {}
    e.target.hidden = true;
    $('#rsvpThanks').hidden = false;
    burstPetals(28);
  });

  /* ============ BOOT ============ */
  loadLang(state.lang);
  initAmbientPetals();
  initDust();
  initPahana();
  initScratch();
  initCountdown();
  initScrollEffects();
})();
