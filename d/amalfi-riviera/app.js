(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const body = document.body;
  const WEDDING = new Date('2027-06-12T16:30:00+02:00');
  const WHATSAPP = '393331234567';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= Language ================= */
  let lang = 'en';
  const applyLang = () => {
    body.classList.toggle('it', lang === 'it'); document.documentElement.lang = lang;
    $$('.t').forEach((el) => { const v = el.dataset[lang]; if (v != null) el.innerHTML = v; });
    if (boardPlayed) $$('.board .flaps').forEach((f) => setFlapText(f, (lang === 'it' && f.dataset.itText) || f.dataset.text, true));
  };
  $('#langBtn').addEventListener('click', () => { lang = lang === 'en' ? 'it' : 'en'; applyLang(); });

  /* ================= Music: mandolin tremolo waltz (Web Audio) ================= */
  let ac = null, out = null, musicOn = false, timer = null, bar = 0;
  const audio = () => {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ac = new AC(); out = ac.createGain(); out.gain.value = 0;
      const comp = ac.createDynamicsCompressor(); out.connect(comp); comp.connect(ac.destination);
      const dl = ac.createDelay(); dl.delayTime.value = 0.23; const fb = ac.createGain(); fb.gain.value = 0.22; const wet = ac.createGain(); wet.gain.value = 0.25;
      out.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(comp);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  const pluck = (f, t, d = 0.5, v = 0.12, type = 'sawtooth', cut = 2600, dest = out) => {
    const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
    o.type = type; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.setValueAtTime(cut, t); lp.frequency.exponentialRampToValueAtTime(500, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, t + d);
    o.connect(lp); lp.connect(g); g.connect(dest); o.start(t); o.stop(t + d + 0.05);
  };
  const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
  // A major waltz: A  D  E  A | F#m D E A
  const chords = [[45, 61, 64, 69], [50, 62, 66, 69], [52, 62, 64, 68], [45, 61, 64, 69], [42, 61, 66, 69], [50, 62, 66, 69], [52, 62, 64, 68], [45, 61, 64, 69]];
  const melody = [[76, 78, 76], [74, 73, 74], [71, 73, 74], [73, null, 69], [73, 74, 76], [78, 76, 74], [76, 74, 71], [69, null, null]];
  const BEAT = 0.42;
  const playBar = () => {
    if (!musicOn) return;
    const t0 = ac.currentTime + 0.06, c = chords[bar % 8], m = melody[bar % 8];
    pluck(N(c[0]), t0, 0.9, 0.16, 'triangle', 900);
    for (let b = 1; b < 3; b++) c.slice(1).forEach((n, i) => pluck(N(n), t0 + b * BEAT + i * 0.012, 0.35, 0.05, 'triangle', 1800));
    m.forEach((n, b) => { if (n == null) return; const reps = b === 0 ? 7 : 5; for (let r = 0; r < reps; r++) pluck(N(n), t0 + b * BEAT + r * 0.058, 0.16, r === 0 ? 0.075 : 0.05, 'sawtooth', 3200); });
    bar++; timer = setTimeout(playBar, BEAT * 3 * 1000);
  };
  const setMusic = (on) => {
    if (!audio()) return; musicOn = on;
    $('#musicBtn').dataset.on = on ? '1' : '0'; $('#gramophone').classList.toggle('playing', on);
    out.gain.cancelScheduledValues(ac.currentTime); out.gain.linearRampToValueAtTime(on ? 0.85 : 0, ac.currentTime + 0.6);
    clearTimeout(timer); if (on) playBar();
  };
  const ding = (f = 1318, v = 0.18) => { if (!audio()) return; const t = ac.currentTime; pluck(f, t, 1.2, v, 'sine', 4000, ac.destination); pluck(f * 1.5, t + 0.08, 0.9, v * 0.5, 'sine', 4000, ac.destination); };
  const thud = () => { if (!audio()) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.25); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.35); };
  $('#musicBtn').addEventListener('click', () => setMusic(!musicOn));
  $('#gramophone').addEventListener('click', () => { setMusic(!musicOn); $('#gramHint').classList.add('done'); });

  /* ================= Parcel opening -> iris wipe ================= */
  const parcel = $('#parcel'), video = $('#parcelVideo');
  let stage = 'closed';
  const src = video.dataset.src;
  if (src) {
    video.src = src; video.load();
    video.addEventListener('loadeddata', () => video.classList.add('ready'), { once: true });
    video.addEventListener('error', () => parcel.classList.add('no-video'), { once: true });
  } else parcel.classList.add('no-video');
  const reveal = () => {
    if (stage === 'open') return; stage = 'open';
    body.classList.add('revealing');
    setTimeout(() => { parcel.dataset.stage = 'gone'; }, 120);
    setTimeout(() => { body.classList.add('revealed'); body.classList.remove('revealing'); onActive(true); blossoms(innerWidth / 2, innerHeight / 2, 46); }, 1550);
  };
  const open = () => {
    if (stage !== 'closed') return; stage = 'opening'; parcel.dataset.stage = 'opening';
    setMusic(true);
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().catch(() => {});
    if (video.src && video.readyState >= 2 && !parcel.classList.contains('no-video')) {
      video.currentTime = 0;
      video.play().catch(() => setTimeout(reveal, 1400));
      video.ontimeupdate = () => { if (video.duration && video.currentTime >= video.duration - 0.9) reveal(); };
      video.onended = reveal;
    } else setTimeout(reveal, 1500);
  };
  $('#bowBtn').addEventListener('click', (e) => { e.stopPropagation(); open(); });
  $('.parcel-frame').addEventListener('click', open);
  $('#replayBtn').addEventListener('click', () => {
    video.pause(); try { video.currentTime = 0; } catch (_) {}
    body.classList.remove('revealed', 'revealing'); stage = 'closed'; parcel.dataset.stage = 'closed';
    go(0, 'instant');
  });

  /* ================= Split-flap ================= */
  const CH = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:·♥';
  const mkFlap = () => { const f = document.createElement('span'); f.className = 'flap'; f.innerHTML = '<span class="u"><i></i></span><span class="l"><i></i></span><span class="fu"><i></i></span><span class="fl"><i></i></span>'; f._v = ' '; return f; };
  const setFlap = (f, v) => {
    if (f._v === v) return; const old = f._v; f._v = v;
    const [u, l, fu, fl] = f.children; u.firstChild.textContent = v; l.firstChild.textContent = old; fu.firstChild.textContent = old; fl.firstChild.textContent = v;
    f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
    clearTimeout(f._t); f._t = setTimeout(() => { l.firstChild.textContent = v; f.classList.remove('go'); fu.firstChild.textContent = v; }, 250);
  };
  function setFlapText(host, text, instant) {
    while (host.children.length < text.length) host.appendChild(mkFlap());
    while (host.children.length > text.length) host.lastChild.remove();
    Array.from(host.children).forEach((f, i) => {
      const target = text[i];
      if (instant || reduce) { setFlap(f, target); return; }
      let n = 4 + Math.floor(Math.random() * 6) + i;
      clearInterval(f._s);
      f._s = setInterval(() => { if (--n <= 0) { clearInterval(f._s); setFlap(f, target); } else setFlap(f, CH[Math.floor(Math.random() * CH.length)]); }, 110);
    });
  }
  $$('.flaps').forEach((h) => setFlapText(h, h.dataset.text.replace(/./g, ' '), true));
  let boardPlayed = false;
  const playBoard = () => { if (boardPlayed) return; boardPlayed = true; $$('.board .flaps').forEach((f, i) => setTimeout(() => setFlapText(f, (lang === 'it' && f.dataset.itText) || f.dataset.text), i * 260)); };
  const cdHosts = $$('.flaps.cd');
  const tick = () => {
    const d = Math.max(0, WEDDING - Date.now()) / 1000;
    const v = [String(Math.floor(d / 86400)).padStart(3, '0'), String(Math.floor(d % 86400 / 3600)).padStart(2, '0'), String(Math.floor(d % 3600 / 60)).padStart(2, '0'), String(Math.floor(d % 60)).padStart(2, '0')];
    cdHosts.forEach((h, i) => { while (h.children.length < v[i].length) h.appendChild(mkFlap()); Array.from(h.children).forEach((f, j) => setFlap(f, v[i][j])); });
  };
  tick(); setInterval(tick, 1000);

  /* ================= ICS ================= */
  $('#icsBtn').addEventListener('click', () => {
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//IsabellaLuca//Invite//EN', 'BEGIN:VEVENT', 'UID:isabella-luca-2027@invite', 'DTSTAMP:20261118T000000Z',
      'DTSTART:20270612T143000Z', 'DTEND:20270612T223000Z', 'SUMMARY:Isabella & Luca — Wedding', 'LOCATION:Villa Cimbrone\\, Via Santa Chiara 26\\, Ravello', 'DESCRIPTION:Ceremony 16:30 on the Terrace of Infinity. Shuttle from Amalfi harbour 15:30.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'Isabella-Luca-Ravello.ics'; a.click();
  });

  /* ================= Track / postcards ================= */
  const track = $('#track'), cards = $$('.pc'), dotsHost = $('#dots');
  cards.forEach((c, i) => { const d = document.createElement('button'); d.className = 'dot'; d.style.setProperty('--r', (i % 2 ? 4 : -4) + 'deg'); d.setAttribute('aria-label', 'Postcard ' + (i + 1) + ': ' + c.dataset.name); d.addEventListener('click', () => go(i)); dotsHost.appendChild(d); });
  const dots = $$('.dot');
  let active = 0;
  function go(i, behavior = 'smooth') {
    i = Math.max(0, Math.min(cards.length - 1, i)); const c = cards[i];
    track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior });
  }
  $('#prevBtn').addEventListener('click', () => go(active - 1));
  $('#nextBtn').addEventListener('click', () => go(active + 1));
  addEventListener('keydown', (e) => { if (e.target.matches('input,select,textarea')) return; if (e.key === 'ArrowRight') go(active + 1); if (e.key === 'ArrowLeft') go(active - 1); });
  let wheelLock = 0;
  track.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const face = e.target.closest('.face');
    if (face && face.scrollHeight > face.clientHeight + 2) {
      const atTop = face.scrollTop <= 0, atBot = face.scrollTop + face.clientHeight >= face.scrollHeight - 2;
      if ((e.deltaY > 0 && !atBot) || (e.deltaY < 0 && !atTop)) return;
    }
    e.preventDefault();
    const now = Date.now(); if (now < wheelLock || Math.abs(e.deltaY) < 4) return;
    wheelLock = now + 650; go(active + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });

  const layout = () => {
    const mid = track.scrollLeft + track.clientWidth / 2; let best = 0, bd = 1e9;
    cards.forEach((c, i) => {
      const cc = c.offsetLeft + c.offsetWidth / 2, d = (cc - mid) / c.offsetWidth;
      if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
      const ad = Math.min(1.4, Math.abs(d));
      c.style.transform = `rotateY(${(-d * 14).toFixed(2)}deg) rotateZ(${(d * 2.2).toFixed(2)}deg) scale(${(1 - ad * 0.08).toFixed(3)})`;
    });
    if (best !== active) { active = best; onActive(); }
  };
  let raf = 0; track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); }, { passive: true });
  addEventListener('resize', () => { go(active, 'instant'); layout(); });
  function onActive(force) {
    if (!body.classList.contains('revealed') && !force) return;
    cards.forEach((c, i) => c.classList.toggle('active', i === active)); dots.forEach((d, i) => d.classList.toggle('on', i === active));
    $('#prevBtn').disabled = active === 0; $('#nextBtn').disabled = active === cards.length - 1;
    const id = cards[active].id;
    if (id === 'p2') playBoard();
    if (id === 'p4' && !cards[active]._travel) { cards[active]._travel = 1; const a = $('#travelAnim'); a && a.beginElement && a.beginElement(); }
  }
  $$('.turn').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const pc = b.closest('.pc'); pc.classList.toggle('flipped'); pc.classList.add('seen-turn'); ding(988, 0.08); }));
  layout();

  /* ================= Diorama parallax ================= */
  const layers = $$('#diorama [data-depth]'); let tx = 0, ty = 0;
  const applyPar = () => layers.forEach((l) => { const d = +l.dataset.depth; l.style.transform = `translate3d(${(-tx * d).toFixed(1)}px,${(-ty * d * 0.6).toFixed(1)}px,0)`; });
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; applyPar(); });
  addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 25)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); applyPar(); });

  /* ================= FX: lemons, blossoms, confetti ================= */
  const fx = $('#fx'), g = fx.getContext('2d'); const DPR = Math.min(2, devicePixelRatio || 1);
  const size = () => { fx.width = innerWidth * DPR; fx.height = innerHeight * DPR; }; size(); addEventListener('resize', size);
  const lemonImg = new Image(); lemonImg.src = 'assets/lemon.webp';
  let P = [], running = false;
  const run = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
  function dropLemons(rect, n = 6) {
    for (let i = 0; i < n; i++) P.push({ k: 'lemon', x: rect.left + rect.width * (0.08 + Math.random() * 0.8), y: rect.top + rect.height * (0.35 + Math.random() * 0.3), vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random() * 2,
      a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.2, s: 34 + Math.random() * 16, life: 1, bounces: 0, delay: i * 5 });
    run();
  }
  function blossoms(x, y, n = 40) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 2 + Math.random() * 6;
      P.push({ k: 'bl', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.2, s: 5 + Math.random() * 5, ph: Math.random() * 6, life: 1, c: ['#ffffff', '#fff6d8', '#f2c230', '#1f4e9c', '#c4572e', '#2a86b8'][i % 6] }); }
    run();
  }
  function loop() {
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
    const floor = innerHeight - 6;
    P = P.filter((p) => p.life > 0);
    for (const p of P) {
      if (p.delay > 0) { p.delay--; continue; }
      if (p.k === 'lemon') {
        p.vy += 0.42; p.x += p.vx; p.y += p.vy; p.a += p.va;
        if (p.y > floor - p.s / 2) { p.y = floor - p.s / 2; p.vy *= -0.45; p.vx *= 0.8; p.va = p.vx * 0.06; p.bounces++; if (p.bounces > 3) p.life -= 0.02; }
        if (p.bounces > 5) p.life -= 0.03;
        g.save(); g.globalAlpha = Math.max(0, Math.min(1, p.life)); g.translate(p.x, p.y); g.rotate(p.a); if (lemonImg.complete) g.drawImage(lemonImg, -p.s / 2, -p.s * 0.7, p.s, p.s * 1.39); g.restore();
      } else {
        p.vy += 0.09; p.vx *= 0.99; p.ph += 0.08; p.x += p.vx + Math.sin(p.ph) * 0.6; p.y += p.vy; p.a += p.va; p.life -= 0.006;
        g.save(); g.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6)); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, 0.6 + Math.abs(Math.sin(p.ph)) * 0.4); g.fillStyle = p.c;
        if (p.c === '#ffffff' || p.c === '#fff6d8') { for (let k = 0; k < 5; k++) { g.rotate(1.2566); g.beginPath(); g.ellipse(0, -p.s * 0.55, p.s * 0.32, p.s * 0.55, 0, 0, 6.28); g.fill(); } g.fillStyle = '#f2c230'; g.beginPath(); g.arc(0, 0, p.s * 0.2, 0, 6.28); g.fill(); }
        else g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        g.restore();
        if (p.y > innerHeight + 30) p.life = 0;
      }
    }
    if (P.length) requestAnimationFrame(loop); else { running = false; g.clearRect(0, 0, innerWidth, innerHeight); }
  }
  let picked = 0;
  $('#branch').addEventListener('click', (e) => {
    e.stopPropagation(); const b = e.currentTarget; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
    dropLemons(b.getBoundingClientRect(), 4 + Math.floor(Math.random() * 3)); ding(1046, 0.06); thud();
    if (++picked >= 1) $('#lemonHint').classList.add('done');
  });

  /* ================= Polaroid develop (press & hold, or shake) ================= */
  (() => {
    const pol = $('#polaroid'); let p = 0, holding = false, last = 0;
    const set = () => { pol.style.setProperty('--p', p.toFixed(3)); if (p >= 1 && !pol.classList.contains('developed')) { pol.classList.add('developed'); $('#devHint').classList.add('done'); const r = pol.getBoundingClientRect(); blossoms(r.left + r.width / 2, r.top + r.height * 0.4, 36); ding(1318); } };
    const step = (t) => { if (!holding) return; const dt = last ? (t - last) / 1000 : 0; last = t; p = Math.min(1, p + dt / 2.4); set(); if (p < 1) requestAnimationFrame(step); };
    const start = (e) => { e.preventDefault(); if (p >= 1) return; holding = true; last = 0; pol.classList.add('holding'); requestAnimationFrame(step); };
    const stop = () => { holding = false; pol.classList.remove('holding'); };
    pol.addEventListener('pointerdown', start); addEventListener('pointerup', stop); pol.addEventListener('pointerleave', stop); pol.addEventListener('pointercancel', stop);
    pol.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p = Math.min(1, p + 0.25); set(); } });
    let lastShake = 0; addEventListener('devicemotion', (e) => { const a = e.accelerationIncludingGravity; if (!a || cards[active].id !== 'p3') return; const m = Math.abs(a.x) + Math.abs(a.y); if (m > 28 && Date.now() - lastShake > 120) { lastShake = Date.now(); p = Math.min(1, p + 0.08); set(); } });
    set();
  })();

  /* ================= Boarding pass RSVP: tear stub, then press-hold wax seal ================= */
  (() => {
    const pass = $('#pass'), stub = $('#stub'), msg = $('#formMsg'), stampBtn = $('#stampBtn'); let seats = 1;
    $$('.stepper button').forEach((b) => b.addEventListener('click', () => { seats = Math.max(1, Math.min(6, seats + +b.dataset.d)); $('#seats').textContent = seats; }));
    const valid = () => { const n = pass.name; if (!n.value.trim()) { n.classList.remove('err'); void n.offsetWidth; n.classList.add('err'); msg.className = 'form-msg err'; msg.textContent = lang === 'it' ? 'Scrivete il vostro nome prima di strappare.' : 'Please add your name before tearing the stub.'; n.focus({ preventScroll: true }); return false; } n.classList.remove('err'); msg.textContent = ''; return true; };
    const tear = (ty = 40) => { if (!valid()) { stub.style.transform = ''; return; } stub.style.setProperty('--ty', ty + 'px'); stub.classList.add('torn'); ding(784, 0.1); setTimeout(() => pass.classList.add('step-seal'), 650); };
    let sy = 0, dragging = false;
    stub.addEventListener('pointerdown', (e) => { dragging = true; sy = e.clientY; stub.classList.add('dragging'); stub.setPointerCapture(e.pointerId); });
    stub.addEventListener('pointermove', (e) => { if (!dragging) return; const dy = Math.max(0, e.clientY - sy); stub.style.transform = `translateY(${dy}px) rotate(${dy * 0.05}deg)`; });
    stub.addEventListener('pointerup', (e) => { if (!dragging) return; dragging = false; stub.classList.remove('dragging'); const dy = e.clientY - sy; if (dy > 45) tear(dy); else if (dy < 6) { stub.style.transform = ''; tear(10); } else stub.style.transform = ''; });
    stub.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tear(10); } });
    pass.addEventListener('submit', (e) => { e.preventDefault(); if (!pass.classList.contains('step-seal')) tear(10); });
    let h = 0, holding = false, last = 0;
    const step = (t) => { if (!holding) return; const dt = last ? (t - last) / 1000 : 0; last = t; h = Math.min(1, h + dt / 1.1); stampBtn.style.setProperty('--h', h); if (h >= 1) return sealIt(); requestAnimationFrame(step); };
    const start = (e) => { e.preventDefault(); holding = true; last = 0; stampBtn.classList.add('holding'); requestAnimationFrame(step); };
    const stop = () => { if (!holding) return; holding = false; stampBtn.classList.remove('holding'); if (h < 1) { h = 0; stampBtn.style.setProperty('--h', 0); } };
    stampBtn.addEventListener('pointerdown', start); stampBtn.addEventListener('pointerup', stop); stampBtn.addEventListener('pointerleave', stop); stampBtn.addEventListener('pointercancel', stop);
    stampBtn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); h = 1; sealIt(); } });
    function sealIt() {
      holding = false; pass.classList.add('sealed'); setTimeout(thud, 380);
      const yes = pass.attend.value === 'yes', name = pass.name.value.trim();
      msg.className = 'form-msg'; msg.textContent = yes ? (lang === 'it' ? `Grazie ${name}! Ci vediamo a Ravello ♥` : `Grazie, ${name}! See you in Ravello ♥`) : (lang === 'it' ? 'Ci mancherete — grazie per averci risposto.' : 'We will miss you — thank you for letting us know.');
      const r = pass.getBoundingClientRect(); setTimeout(() => blossoms(r.left + r.width * 0.75, r.top + 90, 90), 420);
      const text = `RSVP — Isabella & Luca (12.06.2027)\nName: ${name}\n${yes ? `Boarding ✈ Seats: ${seats}\nMenu: ${pass.meal.value}` : 'Sadly grounded'}${pass.song.value.trim() ? `\nSong: ${pass.song.value.trim()}` : ''}`;
      window.__lastRsvp = text;
      if (!window.__noWhatsApp) setTimeout(() => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'), 1400);
    }
  })();

  $('#copyBtn').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#iban').textContent.replace(/\s/g, '')); } catch (_) {} const s = $('#copyBtn span'); const o = s.innerHTML; s.innerHTML = lang === 'it' ? 'Copiato ✓' : 'Copied ✓'; setTimeout(() => (s.innerHTML = o), 1500); });

  window.__go = go; window.__fx = { dropLemons, blossoms };
  applyLang();
})();
