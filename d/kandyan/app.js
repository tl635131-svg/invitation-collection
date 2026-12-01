(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const body = document.body;
  const env = $('#envelope');
  const video = $('#envVideo');
  const screen = $('#screen');
  const WEDDING = new Date('2027-03-20T09:18:00+05:30');
  const WHATSAPP = '94771234567';

  /* ---------------- Language ---------------- */
  let lang = 'en';
  const applyLang = () => {
    body.classList.toggle('lang-si', lang === 'si');
    body.classList.toggle('lang-en', lang === 'en');
    document.documentElement.lang = lang;
    $$('.t').forEach((el) => { const v = el.dataset[lang]; if (v != null) el.innerHTML = v; });
    $$('[data-ph-en]').forEach((el) => { el.placeholder = el.dataset['ph' + (lang === 'si' ? 'Si' : 'En')]; });
    requestAnimationFrame(syncSticky);
  };
  $('#langBtn').addEventListener('click', () => { lang = lang === 'en' ? 'si' : 'en'; applyLang(); });

  /* ---------------- Music (Web Audio harp/flute) ---------------- */
  let actx = null, master = null, musicOn = false, musicTimer = null;
  const ensureAudio = () => {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      actx = new AC(); master = actx.createGain(); master.gain.value = 0.0; master.connect(actx.destination);
      const verb = actx.createConvolver(); const len = actx.sampleRate * 2.6; const ir = actx.createBuffer(2, len, actx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      verb.buffer = ir; const wet = actx.createGain(); wet.gain.value = 0.35; master.connect(verb); verb.connect(wet); wet.connect(actx.destination);
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  };
  const pluck = (freq, t, dur = 2.4, vol = 0.18, type = 'triangle', dest) => {
    const o = actx.createOscillator(), g = actx.createGain(), f = actx.createBiquadFilter();
    o.type = type; o.frequency.value = freq; f.type = 'lowpass'; f.frequency.value = 2400;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(f); f.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.05);
  };
  // pentatonic raga-like phrase (D major pentatonic)
  const scale = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880];
  const phrase = [0, 2, 4, 5, 4, 3, 2, 4, 5, 7, 6, 5, 4, 2, 3, 1, 0, 2, 3, 4, 3, 2, 1, 0];
  let step = 0;
  const schedule = () => {
    if (!musicOn || !actx) return;
    const t = actx.currentTime + 0.05;
    for (let i = 0; i < 4; i++) {
      const n = phrase[(step + i) % phrase.length];
      pluck(scale[n], t + i * 0.46, 2.6, 0.13);
      if ((step + i) % 4 === 0) pluck(scale[n] / 2, t + i * 0.46, 3.2, 0.09, 'sine');
      if ((step + i) % 8 === 2) pluck(scale[(n + 2) % scale.length] * 2, t + i * 0.46 + 0.23, 1.6, 0.035, 'sine');
    }
    step += 4; musicTimer = setTimeout(schedule, 0.46 * 4 * 1000);
  };
  const setMusic = (on) => {
    if (!ensureAudio()) return;
    musicOn = on; $('#musicBtn').dataset.on = on ? '1' : '0';
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.linearRampToValueAtTime(on ? 0.9 : 0, actx.currentTime + 0.8);
    clearTimeout(musicTimer); if (on) schedule();
  };
  $('#musicBtn').addEventListener('click', () => setMusic(!musicOn));
  const chime = (i) => { if (!ensureAudio()) return; const t = actx.currentTime; pluck(scale[4 + i] || 880, t, 2.2, 0.22, 'sine', actx.destination); pluck((scale[4 + i] || 880) * 2, t, 1.4, 0.06, 'sine', actx.destination); };

  /* ---------------- Envelope -> curtains ---------------- */
  let stage = 'closed';
  // Set data-src on #envVideo (e.g. assets/envelope-opening.mp4 from Google Flow) to use a real opening video.
  const VIDEO_SRC = video.dataset.src || '';
  if (VIDEO_SRC) { video.src = VIDEO_SRC; video.load(); video.addEventListener('loadeddata', () => video.classList.add('ready'), { once: true });
    video.addEventListener('error', () => env.classList.add('no-video'), { once: true }); }
  else env.classList.add('no-video');

  const finishOpen = () => {
    if (stage === 'open') return;
    stage = 'open';
    // 1) closed silk curtains fade in over the dissolving envelope, 2) envelope removed beneath, 3) curtains part
    body.classList.add('curtains-in');
    setTimeout(() => {
      env.dataset.stage = 'open'; env.classList.add('instant');
      body.classList.add('curtains-open', 'opened');
      setTimeout(() => { petals(28); revealVisible(); }, 900);
      setTimeout(() => { if (stage === 'open') body.classList.add('curtains-rest'); }, 2300);
    }, 650);
  };
  const open = () => {
    if (stage !== 'closed') return;
    stage = 'opening'; env.dataset.stage = 'opening';
    setMusic(true);
    if (video.src && video.readyState >= 2) {
      video.currentTime = 0;
      video.play().catch(() => setTimeout(finishOpen, 1300));
      video.ontimeupdate = () => { if (video.duration && video.currentTime >= video.duration - 1.6) finishOpen(); };
      video.onended = finishOpen;
    } else setTimeout(finishOpen, 1350);
  };
  $('#sealBtn').addEventListener('click', open);
  env.addEventListener('click', (e) => { if (e.target === env || e.target.closest('.env-frame')) open(); });
  $('#replayBtn').addEventListener('click', () => {
    body.classList.remove('curtains-open', 'curtains-in', 'opened', 'curtains-rest');
    video.pause(); try { video.currentTime = 0; } catch (_) {}
    env.classList.remove('instant'); stage = 'closed'; env.dataset.stage = 'closed'; screen.scrollTo({ top: 0, behavior: 'instant' });
  });

  /* ---------------- Sticky deck offsets ---------------- */
  const cards = $$('.inv-card');
  function syncSticky() {
    const vh = screen.clientHeight || window.innerHeight;
    document.documentElement.style.setProperty('--vh', vh + 'px');
    cards.forEach((c) => { const h = c.offsetHeight; c.style.top = Math.min(0, vh - h) + 'px'; });
  }
  const ro = new ResizeObserver(syncSticky); ro.observe(screen); cards.forEach((c) => ro.observe(c));
  window.addEventListener('resize', syncSticky);

  /* ---------------- Reveal on scroll ---------------- */
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting && body.classList.contains('opened')) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { root: screen, threshold: 0.15 });
  const revealEls = $$('.reveal-up,.reveal-scale,.reveal-left,#attire');
  revealEls.forEach((el, i) => { el.style.transitionDelay = (i % 5) * 90 + 'ms'; io.observe(el); });
  function revealVisible() { revealEls.forEach((el) => { io.unobserve(el); io.observe(el); }); }

  /* ---------------- Countdown ---------------- */
  const cd = $$('#countdown b');
  const tick = () => {
    let d = Math.max(0, WEDDING - Date.now()) / 1000;
    const v = [Math.floor(d / 86400), Math.floor(d % 86400 / 3600), Math.floor(d % 3600 / 60), Math.floor(d % 60)];
    v.forEach((n, i) => { cd[i].textContent = i ? String(n).padStart(2, '0') : n; });
  };
  tick(); setInterval(tick, 1000);

  /* ---------------- ICS ---------------- */
  $('#icsBtn').addEventListener('click', () => {
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KaviSandu//Invitation//EN', 'BEGIN:VEVENT',
      'UID:kavisandu-2027@invite', 'DTSTAMP:20261118T000000Z', 'DTSTART:20270320T030000Z', 'DTEND:20270320T110000Z',
      'SUMMARY:Wedding of Kavindu & Sanduni', 'LOCATION:Earl\'s Regency\\, Tennekumbura\\, Kandy',
      'DESCRIPTION:Poruwa Ceremony at the auspicious Nekath 09:18 AM. Going away 03:30 PM.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'Kavindu-Sanduni-Wedding.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  /* ---------------- Copy bank ---------------- */
  $('#copyBtn').addEventListener('click', async () => {
    const txt = $('#acct').textContent.replace(/\s/g, '');
    try { await navigator.clipboard.writeText(txt); } catch (_) {}
    const s = $('#copyBtn span'); const old = s.innerHTML; s.innerHTML = lang === 'si' ? 'පිටපත් විය ✓' : 'Copied ✓'; setTimeout(() => (s.innerHTML = old), 1600);
  });

  /* ---------------- Scratch-off ---------------- */
  (() => {
    const wrap = $('#scratch'), cv = $('#scratchCanvas'), ctx = cv.getContext('2d', { willReadFrequently: true });
    const W = 580, H = 256; cv.width = W; cv.height = H;
    const paint = () => {
      ctx.globalCompositeOperation = 'source-over';
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#e8ca74'); g.addColorStop(0.35, '#c89b3c'); g.addColorStop(0.65, '#f4dc92'); g.addColorStop(1, '#a97b22');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,250,230,.22)'; ctx.lineWidth = 2;
      for (let i = -H; i < W + H; i += 14) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - H * 0.5, H); ctx.stroke(); }
      ctx.fillStyle = 'rgba(72,46,12,.72)'; ctx.textAlign = 'center';
      ctx.font = '600 26px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(lang === 'si' ? 'සුබ නැකත සූරා බලන්න' : 'SCRATCH TO REVEAL THE NEKATH', W / 2, H / 2 + 2);
      ctx.font = '500 20px "Cormorant Garamond", Georgia, serif'; ctx.fillText('✦  ✦  ✦', W / 2, H / 2 + 38);
    };
    document.fonts && document.fonts.ready.then(paint); paint();
    $('#langBtn').addEventListener('click', () => { if (!wrap.classList.contains('revealed')) paint(); });
    let down = false, done = false, last = null;
    const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const scratch = (p) => {
      ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = '#000'; ctx.lineCap = 'round'; ctx.lineWidth = 56;
      ctx.beginPath(); ctx.moveTo(...(last || p)); ctx.lineTo(...p); ctx.stroke(); last = p;
    };
    const check = () => {
      const px = ctx.getImageData(0, 0, W, H).data; let c = 0, n = 0;
      for (let i = 3; i < px.length; i += 64) { n++; if (px[i] === 0) c++; }
      if (!done && c / n >= 0.55) { done = true; wrap.classList.add('revealed'); const r = wrap.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, 70); chime(2); }
    };
    cv.addEventListener('pointerdown', (e) => { down = true; last = null; cv.setPointerCapture(e.pointerId); scratch(at(e)); });
    cv.addEventListener('pointermove', (e) => { if (down) scratch(at(e)); });
    const up = () => { if (down) { down = false; check(); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    window.__scratchCheck = check;
  })();

  /* ---------------- Tap-to-light Pahana ---------------- */
  (async () => {
    const lamp = $('#lamp'), host = $('#flames');
    let flames = [];
    try { flames = await (await fetch('assets/flames.json')).json(); } catch (_) {}
    if (!flames.length) { lamp.classList.add('all-lit'); return; }
    let lit = 0;
    flames.forEach((f, i) => {
      const img = new Image(); img.src = f.file; img.alt = ''; img.className = 'flame';
      img.style.setProperty('--ox', f.cx * 100 + '%'); img.style.setProperty('--oy', f.by * 100 + '%'); img.style.setProperty('--d', (1.0 + i * 0.23) + 's');
      host.appendChild(img);
      const w = document.createElement('span'); w.className = 'wick'; w.setAttribute('aria-hidden', 'true');
      w.style.left = f.cx * 100 + '%'; w.style.top = f.cy * 100 + '%';
      lamp.appendChild(w); f.w = w; f.img = img; f.i = i;
    });
    const light = (f) => {
      f.w.classList.add('done'); f.img.classList.add('lit'); lit++; chime(f.i);
      lamp.style.setProperty('--lit', lit);
      const r = f.w.getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2);
      if (lit === flames.length) { lamp.classList.add('all-lit'); setTimeout(() => petals(40), 400); }
    };
    // tap anywhere on the lamp: lights the nearest unlit wick (generous touch target)
    lamp.setAttribute('role', 'button'); lamp.setAttribute('aria-label', 'Light the oil lamp'); lamp.tabIndex = 0;
    const onTap = (x, y) => {
      const r = lamp.getBoundingClientRect(); const left = flames.filter((f) => !f.w.classList.contains('done')); if (!left.length) return;
      const fx = (x - r.left) / r.width, fy = (y - r.top) / r.height;
      left.sort((a, b) => Math.hypot(a.cx - fx, (a.cy - fy) * 2.5) - Math.hypot(b.cx - fx, (b.cy - fy) * 2.5)); light(left[0]);
    };
    lamp.addEventListener('click', (e) => { e.stopPropagation(); onTap(e.clientX, e.clientY); });
    lamp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const f = flames.find((f) => !f.w.classList.contains('done')); if (f) light(f); } });
  })();

  /* ---------------- FX canvas: petals, confetti, sparks ---------------- */
  const fx = $('#fx'), fctx = fx.getContext('2d');
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const sizeCanvas = (c) => { c.width = innerWidth * DPR; c.height = innerHeight * DPR; };
  sizeCanvas(fx);
  let parts = [], running = false;
  const PETAL_COLS = ['#fffdf6', '#fbf3e4', '#f7d7d9', '#f2c3c8', '#fff8ea'];
  const GOLD_COLS = ['#c89b3c', '#dfba5f', '#f4dc92', '#966b1e', '#6d1d2a', '#f2c3c8'];
  function petals(n = 36) {
    for (let i = 0; i < n; i++) parts.push({ k: 'petal', x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.6, vx: (Math.random() - 0.5) * 0.6, vy: 0.7 + Math.random() * 1.1,
      r: 7 + Math.random() * 7, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.05, ph: Math.random() * 6.28, c: PETAL_COLS[i % PETAL_COLS.length], life: 1 });
    run();
  }
  function confetti(x, y, n = 120) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 3 + Math.random() * 7;
      parts.push({ k: 'conf', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 4, r: 3 + Math.random() * 4, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.3, c: GOLD_COLS[i % GOLD_COLS.length], life: 1 }); }
    run();
  }
  function sparks(x, y) { for (let i = 0; i < 18; i++) { const a = Math.random() * 6.28, s = 1 + Math.random() * 3;
    parts.push({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, r: 1.5 + Math.random() * 2, c: '#ffd77a', life: 1 }); } run(); }
  function run() { if (!running) { running = true; requestAnimationFrame(loop); } }
  function loop() {
    fctx.setTransform(DPR, 0, 0, DPR, 0, 0); fctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.life > 0 && p.y < innerHeight + 40);
    for (const p of parts) {
      if (p.k === 'petal') { p.ph += 0.03; p.x += p.vx + Math.sin(p.ph) * 0.8; p.y += p.vy; p.a += p.va;
        fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.a); fctx.scale(1, 0.55 + Math.abs(Math.sin(p.ph)) * 0.45);
        fctx.fillStyle = p.c; fctx.strokeStyle = 'rgba(200,155,60,.45)'; fctx.lineWidth = 0.6;
        fctx.beginPath(); fctx.moveTo(0, -p.r); fctx.bezierCurveTo(p.r * 0.9, -p.r * 0.5, p.r * 0.7, p.r * 0.7, 0, p.r); fctx.bezierCurveTo(-p.r * 0.7, p.r * 0.7, -p.r * 0.9, -p.r * 0.5, 0, -p.r);
        fctx.fill(); fctx.stroke(); fctx.restore();
      } else if (p.k === 'conf') { p.vy += 0.16; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.va; p.life -= 0.006;
        fctx.save(); fctx.globalAlpha = Math.min(1, p.life * 2); fctx.translate(p.x, p.y); fctx.rotate(p.a); fctx.fillStyle = p.c; fctx.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9); fctx.restore();
      } else { p.vy += 0.05; p.x += p.vx; p.y += p.vy; p.life -= 0.025;
        fctx.globalAlpha = Math.max(0, p.life); fctx.fillStyle = p.c; fctx.beginPath(); fctx.arc(p.x, p.y, p.r, 0, 6.28); fctx.fill(); fctx.globalAlpha = 1; }
    }
    if (parts.length) requestAnimationFrame(loop); else { running = false; fctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  $('#petalBtn').addEventListener('click', () => petals(42));
  let lastTap = 0; $('#c1').addEventListener('click', (e) => { if (e.target.closest('.wick')) return; const n = Date.now(); if (n - lastTap < 320) petals(30); lastTap = n; });

  /* ---------------- Golden stardust ---------------- */
  (() => {
    const c = $('#dust'), x = c.getContext('2d'); sizeCanvas(c);
    const motes = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.6, s: 0.0002 + Math.random() * 0.0005, p: Math.random() * 6.28 }));
    const draw = () => {
      x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight);
      for (const m of motes) { m.y -= m.s; m.p += 0.02; if (m.y < -0.02) m.y = 1.02;
        x.globalAlpha = 0.35 + Math.sin(m.p) * 0.3; x.fillStyle = '#c89b3c'; x.beginPath(); x.arc(m.x * innerWidth + Math.sin(m.p) * 6, m.y * innerHeight, m.r, 0, 6.28); x.fill(); }
      requestAnimationFrame(draw);
    };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) draw();
    addEventListener('resize', () => { sizeCanvas(c); sizeCanvas(fx); });
  })();

  /* ---------------- RSVP ---------------- */
  const counts = { adults: 1, kids: 0 };
  $$('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.step; counts[k] = Math.max(k === 'adults' ? 1 : 0, Math.min(8, counts[k] + Number(b.dataset.d))); $('#' + k).textContent = counts[k];
  }));
  $('#rsvp').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.currentTarget, name = f.name.value.trim(), msg = $('#formMsg');
    if (!name) { f.name.classList.add('err'); msg.className = 'form-msg err'; msg.textContent = lang === 'si' ? 'කරුණාකර ඔබගේ නම ඇතුළත් කරන්න.' : 'Kindly enter your name.'; return; }
    f.name.classList.remove('err');
    const yes = f.attend.value === 'yes';
    const text = `RSVP — Kavindu & Sanduni (20.03.2027)\nName: ${name}\n${yes ? 'Joyfully accepts' : 'Regretfully declines'}${yes ? `\nAdults: ${counts.adults}, Children: ${counts.kids}` : ''}${f.wish.value.trim() ? `\nBlessing: ${f.wish.value.trim()}` : ''}`;
    msg.className = 'form-msg';
    msg.textContent = yes ? (lang === 'si' ? 'ස්තූතියි! ඔබව දැකීමට අපි බලාපොරොත්තු වෙමු.' : 'Thank you! We can’t wait to celebrate with you.') : (lang === 'si' ? 'ඔබගේ ආශීර්වාදයට ස්තූතියි.' : 'Thank you for your kind blessings.');
    const r = f.querySelector('[type=submit]').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top, 160); chime(3);
    window.__lastRsvp = text;
    if (!window.__noWhatsApp) setTimeout(() => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'), 900);
  });

  applyLang(); syncSticky();
})();
