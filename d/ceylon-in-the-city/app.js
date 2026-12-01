(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const body = document.body;
  const NEKATH = new Date('2027-05-15T10:24:00-04:00');
  let lang = 'en';
  const L = (en, si) => (lang === 'si' ? si : en);

  /* events guests can RSVP to / add to calendar (wedding only) */
  const EVENTS = [
    { id: 'poruwa', en: 'Poruwa ceremony', si: 'පෝරුව චාරිත්‍රය', s: '20270515T140000Z', e: '20270515T153000Z', loc: 'Duggal Greenhouse, 63 Flushing Ave, Brooklyn Navy Yard' },
    { id: 'kottu', en: 'Cocktail hour & kottu', si: 'කොක්ටේල් සහ කොත්තු', s: '20270515T160000Z', e: '20270515T173000Z', loc: 'Duggal Greenhouse, Brooklyn Navy Yard' },
    { id: 'reception', en: 'Reception & drone show', si: 'රාත්‍රී සාදය සහ ඩ්‍රෝන', s: '20270515T220000Z', e: '20270516T040000Z', loc: 'Duggal Greenhouse, Brooklyn Navy Yard' },
    { id: 'brunch', en: 'Sunday brunch (hotel guests only)', si: 'ඉරිදා උදෑසන භෝජනය (හෝටල් අමුත්තන්ට පමණි)', s: '20270516T150000Z', e: '20270516T170000Z', loc: '1 Hotel Brooklyn Bridge, 60 Furman St, Brooklyn' },
  ];
  /* wedding-day run of show */
  const DAY = [
    { t: '8:00 AM', en: 'Saree draping (optional)', si: 'සාරි ඇඳීම (අවශ්‍ය නම්)', pEn: 'Bridal suite · request in your RSVP', pSi: 'මනාලියගේ කාමරය · පිළිතුරේදී ඉල්ලන්න' },
    { t: '9:15 AM', en: 'Shuttle to the venue', si: 'ස්ථානයට ෂටල් රථය', pEn: 'From 1 Hotel Brooklyn Bridge', pSi: '1 හෝටල් බෲක්ලින් බ්‍රිජ් සිට' },
    { t: '10:00 AM', en: 'Please be seated', si: 'කරුණාකර ආසන ගන්න', pEn: 'Duggal Greenhouse', pSi: 'ඩුගල් ග්‍රීන්හවුස්' },
    { t: '10:24 AM', en: 'Poruwa ceremony', si: 'පෝරුව චාරිත්‍රය', pEn: 'At the nekath', pSi: 'නැකත් වේලාවට', go: 'poruwa', key: 1 },
    { t: '12:00 PM', en: 'Cocktail hour & kottu', si: 'කොක්ටේල් පැය සහ කොත්තු', pEn: 'Greenhouse terrace', pSi: 'ග්‍රීන්හවුස් ටෙරස්', go: 'kottu' },
    { t: '1:30 PM', en: 'Break — rest at the hotel', si: 'විවේකය — හෝටලයේ විවේක ගන්න', pEn: 'Couple portraits in DUMBO', pSi: 'යුවළගේ ඡායාරූප DUMBO හි' },
    { t: '5:30 PM', en: 'Shuttle back to the venue', si: 'නැවත ස්ථානයට ෂටල් රථය', pEn: 'From 1 Hotel Brooklyn Bridge', pSi: '1 හෝටල් බෲක්ලින් බ්‍රිජ් සිට' },
    { t: '6:00 PM', en: 'Reception & dinner', si: 'රාත්‍රී සාදය සහ ආහාරය', pEn: 'Grand entrance at 6:30', pSi: 'විශාල පිවිසුම 6.30 ට', go: 'reception', key: 1 },
    { t: '10:00 PM', en: 'Drone show', si: 'ඩ්‍රෝන සංදර්ශනය', pEn: 'Over the East River', pSi: 'ඊස්ට් ගඟ ඉහළින්', go: 'drones' },
    { t: '11:30 PM', en: 'Sparkler send-off', si: 'ගිනිකූරු සමුගැනීම', pEn: 'Wave the couple off', pSi: 'යුවළට සුබ පතා සමුදෙන්න' },
  ];
  /* Poruwa guide for guests new to the ceremony */
  const STEPS = [
    ['🪷', 'Stepping up', 'පෝරුවට නැගීම', 'At the nekath, Senuri’s uncle leads the couple onto the Poruwa — right foot first.', 'නැකත් වේලාවට සෙනුරිගේ මාමා යුවළ පෝරුවට කැඳවයි — දකුණු පාදය මුලින්.'],
    ['🍃', 'Betel for the elders', 'වැඩිහිටියන්ට බුලත්', 'The couple offer sheaves of betel leaves to their parents and elders and ask for their blessing.', 'යුවළ දෙමාපියන්ට සහ වැඩිහිටියන්ට බුලත් හුරුලු පිරිනමා ආශීර්වාද ඉල්ලයි.'],
    ['🧵', 'Tying the fingers', 'ඇඟිලි බැඳීම', 'Their little fingers are tied with a gold pirith thread and blessed water is poured over them.', 'කුඩා ඇඟිලි රන් පිරිත් නූලකින් බැඳ ඒ මත පැන් වත් කරයි.'],
    ['💍', 'Gifts & gratitude', 'තෑගි සහ කෘතඥතාව', 'Ashen places a necklace on Senuri and gives her mother a white cloth to thank her for raising her daughter.', 'ආෂෙන් සෙනුරිට මාලයක් පළඳවා, දියණිය හැදූ මවට ස්තූති කරමින් සුදු රෙද්දක් පිරිනමයි.'],
    ['🥥', 'Jayamangala & “Jayawewa!”', 'ජයමංගල ගාථා සහ “ජයවේවා!”', 'Girls in white sing the Jayamangala Gatha, a coconut is broken, and the couple step down together as husband and wife.', 'සුදු ඇඳි දැරියන් ජයමංගල ගාථා ගායනා කරයි, පොල් ගෙඩියක් බිඳ, යුවළ සැමියා සහ බිරිඳ ලෙස පෝරුවෙන් බසී.'],
  ];

  /* ================= language ================= */
  const applyLang = () => {
    body.classList.toggle('si', lang === 'si'); document.documentElement.lang = lang;
    $$('.t').forEach((el) => { const v = el.dataset[lang]; if (v != null) el.innerHTML = v; });
    buildTimeline(); buildSteps(); buildIndex(); buildVote(); buildEvs(); renderKottuMenu(); setChapter(); updateDroneBtn(); renderRsvpMsg();
  };
  const toggleLang = (e) => { e && e.stopPropagation(); lang = lang === 'en' ? 'si' : 'en'; applyLang(); };
  $('#langBtn').addEventListener('click', toggleLang); $('#opLang').addEventListener('click', toggleLang);

  /* ================= audio: Afro-house x Ceylon groove ================= */
  let ac = null, master = null, musicOn = false, tm = null, st = 0;
  const audio = () => { if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); master = ac.createGain(); master.gain.value = 0.7; const c = ac.createDynamicsCompressor(); master.connect(c); c.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; };
  const osc = (f, t, d, v, type = 'sine', o = {}) => { const x = ac.createOscillator(), g = ac.createGain(); x.type = type; x.frequency.setValueAtTime(f, t); if (o.to) x.frequency.exponentialRampToValueAtTime(o.to, t + d);
    let n = x; if (o.lp) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; fl.Q.value = o.q || 1; x.connect(fl); n = fl; }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0004, t + d); n.connect(g); g.connect(o.dest || master); x.start(t); x.stop(t + d + 0.05); };
  const hiss = (t, d, v, hp = 7000, dest) => { const b = ac.createBuffer(1, Math.max(1, ac.sampleRate * d), ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = hp; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(f); f.connect(g); g.connect(dest || master); s.start(t); };
  const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const chordsM = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]];
  const hook = [76, null, 74, 72, null, 69, 72, null, 74, null, 76, 79, null, 76, 74, null];
  const S16 = 60 / 122 / 4;
  const groove = () => {
    if (!musicOn) return; const t = ac.currentTime + 0.04, p = st % 16, bar = Math.floor(st / 16) % 4;
    if (p % 4 === 0) osc(55, t, 0.32, 0.55, 'sine', { to: 38, a: 0.002 });
    if (p % 4 === 2) hiss(t, 0.06, 0.07, 8000);
    if (p === 4 || p === 12) { hiss(t, 0.14, 0.09, 1800); osc(190, t, 0.1, 0.12, 'triangle', { to: 120 }); }
    if (p === 3 || p === 7 || p === 10 || p === 14) osc(330 + (p % 3) * 40, t, 0.07, 0.07, 'sine', { to: 220 });
    if (p === 0 || p === 6 || p === 10) chordsM[bar].forEach((m) => osc(N(m), t, 0.5, 0.025, 'sawtooth', { lp: 1300, a: 0.02 }));
    if (p % 4 === 0) osc(N(chordsM[bar][0] - 12), t, 0.28, 0.13, 'triangle', { lp: 400 });
    const h = hook[p]; if (h && bar % 2 === 1) osc(N(h), t, 0.32, 0.05, 'square', { lp: 2400, a: 0.01 });
    st++; tm = setTimeout(groove, S16 * 1000);
  };
  const setMusic = (on) => { if (!audio()) return; musicOn = on; $('#musicBtn').dataset.on = on ? '1' : '0'; clearTimeout(tm); if (on) groove(); };
  $('#musicBtn').addEventListener('click', (e) => { e.stopPropagation(); setMusic(!musicOn); });
  const chime = (f = 1568) => { if (!audio()) return; const t = ac.currentTime; osc(f, t, 1.2, 0.12, 'sine', { dest: ac.destination }); osc(f * 2, t + 0.05, 0.8, 0.04, 'sine', { dest: ac.destination }); };
  const clank = (k) => { if (!audio()) return; const t = ac.currentTime, d = ac.destination; [2400, 3170, 4130].forEach((f, i) => osc(f * (k ? 1.06 : 1), t, 0.18 - i * 0.04, 0.09, 'square', { lp: 6000, dest: d })); hiss(t, 0.05, 0.25, 3000, d); osc(160, t, 0.12, 0.25, 'sine', { to: 80, dest: d }); };

  /* ================= opening ================= */
  const op = $('#opening'), vid = $('#opVideo'); let stage = 'closed';
  if (vid.dataset.src) { vid.src = vid.dataset.src; vid.load(); vid.addEventListener('loadeddata', () => vid.classList.add('ready'), { once: true }); vid.addEventListener('error', () => op.classList.add('no-video'), { once: true }); } else op.classList.add('no-video');
  const finish = () => { if (stage === 'open') return; stage = 'open'; op.dataset.stage = 'gone'; body.classList.add('opened'); show(0, true); confetti(innerWidth / 2, innerHeight * 0.4, 90); };
  const open = () => { if (stage !== 'closed') return; stage = 'opening'; op.dataset.stage = 'opening'; setMusic(true); chime(1318);
    if (vid.src && vid.readyState >= 2 && !op.classList.contains('no-video')) { vid.currentTime = 0; vid.play().catch(() => setTimeout(finish, 1300)); vid.ontimeupdate = () => { if (vid.duration && vid.currentTime >= vid.duration - (+vid.dataset.cut || 0.6)) finish(); }; vid.onended = finish; }
    else setTimeout(finish, 1400); };
  $('#medal').addEventListener('click', (e) => { e.stopPropagation(); open(); });
  $('.op-frame').addEventListener('click', open);
  $('#replayBtn').addEventListener('click', (e) => { e.stopPropagation(); vid.pause(); try { vid.currentTime = 0; } catch (_) {} body.classList.remove('opened'); stage = 'closed'; op.dataset.stage = 'closed'; drones.stop(); });

  /* ================= story player (guest-controlled, never auto-advances) ================= */
  const slides = $$('.slide');
  $('#bars').innerHTML = slides.map(() => '<i><b></b></i>').join(''); const bars = $$('#bars i');
  let cur = 0;
  function show(i, force) {
    i = Math.max(0, Math.min(slides.length - 1, i)); if (i === cur && !force) return;
    slides[cur].classList.remove('on'); cur = i; slides[cur].classList.add('on');
    bars.forEach((b, k) => b.classList.toggle('done', k <= cur));
    $('#player').classList.toggle('light', slides[cur].classList.contains('ivory'));
    $$('#idxList button').forEach((b, k) => b.classList.toggle('on', k === cur));
    const first = cur === 0, last = cur === slides.length - 1;
    $('#navPrev').disabled = first; $('#arrPrev').disabled = first; $('#navNext').disabled = last; $('#arrNext').disabled = last;
    $('#npos').textContent = `${cur + 1} / ${slides.length}`;
    const sh = slides[cur].querySelector('.sheet'); if (sh) sh.scrollTop = 0;
    setChapter(); onEnter(slides[cur].dataset.id);
  }
  const next = () => show(cur + 1), prev = () => show(cur - 1);
  const goId = (id) => { const k = slides.findIndex((s) => s.dataset.id === id); if (k >= 0) show(k); };
  function setChapter() { const s = slides[cur]; $('#chapter').textContent = '· ' + (s.dataset['name' + (lang === 'si' ? 'Si' : 'En')] || ''); }
  function buildIndex() { $('#idxList').innerHTML = slides.map((s, k) => `<li><button class="${k === cur ? 'on' : ''}" data-k="${k}">${s.dataset['name' + (lang === 'si' ? 'Si' : 'En')]}</button></li>`).join(''); $$('#idxList button').forEach((b) => b.addEventListener('click', () => show(+b.dataset.k))); }
  $$('[data-goto]').forEach((b) => b.addEventListener('click', () => goId(b.dataset.goto)));
  $('#navPrev').addEventListener('click', prev); $('#navNext').addEventListener('click', next);
  $('#arrPrev').addEventListener('click', prev); $('#arrNext').addEventListener('click', next);
  addEventListener('keydown', (e) => { if (stage !== 'open' || e.target.matches('input,textarea,select')) return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); });

  // gestures: horizontal swipe anywhere; tap on a plain photo = prev (left 30%) / next
  const FORM = 'input,select,textarea,label';
  let dX = 0, dY = 0, dT = null;
  $('#slides').addEventListener('pointerdown', (e) => { dX = e.clientX; dY = e.clientY; dT = e.target; });
  $('#slides').addEventListener('pointerup', (e) => {
    if (!dT) return; const t = dT; dT = null; const dx = e.clientX - dX, dy = e.clientY - dY;
    if (t.closest(FORM)) return;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { dx < 0 ? next() : prev(); return; }
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) return;
    const m = t.closest('.media'); if (!m || m.matches('[data-stop],.gallery') || t.closest('button,a')) return;
    const r = m.getBoundingClientRect(); (e.clientX - r.left < r.width * 0.3) ? prev() : next();
  });
  $('#slides').addEventListener('pointercancel', () => { dT = null; });

  // gallery: double-tap = like, single tap = nav
  (() => { const g = $('#gallery'); let tT = 0, lastTap = 0, gx = 0, gy = 0;
    g.addEventListener('pointerdown', (e) => { gx = e.clientX; gy = e.clientY; });
    g.addEventListener('pointerup', (e) => {
      if (Math.abs(e.clientX - gx) > 10 || Math.abs(e.clientY - gy) > 10) return; // swipe handled globally
      const now = Date.now();
      if (now - lastTap < 300) { clearTimeout(tT); lastTap = 0; like(); return; }
      lastTap = now; const x = e.clientX; tT = setTimeout(() => { const r = g.getBoundingClientRect(); (x - r.left < r.width * 0.3) ? prev() : next(); }, 300);
    });
  })();

  // no translucent fade over scrolled text/controls

  /* ================= per-slide behaviours ================= */
  let galT = 0;
  function onEnter(id) {
    clearInterval(galT);
    if (id === 'story') { let k = 0; const imgs = $$('#gallery .ph'), ds = $$('#gDots i'); imgs.forEach((im, j) => im.classList.toggle('on', !j)); ds.forEach((d, j) => d.classList.toggle('on', !j));
      galT = setInterval(() => { imgs[k].classList.remove('on'); ds[k].classList.remove('on'); k = (k + 1) % imgs.length; imgs[k].classList.add('on'); ds[k].classList.add('on'); }, 4000); }
    if (id === 'drones') drones.start(); else drones.stop();
  }
  // likes
  let liked = false;
  function like() { liked = true; $('#likeBtn').classList.add('on'); $('#likeBtn').textContent = '♥'; const h = $('#heartPop'); h.classList.remove('go'); void h.offsetWidth; h.classList.add('go'); chime(1760); }
  $('#likeBtn').addEventListener('click', (e) => { e.stopPropagation(); liked ? ($('#likeBtn').classList.remove('on'), $('#likeBtn').textContent = '♡', liked = false) : like(); });

  // poruwa guide
  let step = 0;
  function buildSteps() {
    $('#steps').innerHTML = STEPS.map((s, i) => `<li><button class="${i === step ? 'on' : ''}" data-i="${i}" aria-label="${L(s[1], s[2])}"><small>${i + 1}</small>${s[0]}</button></li>`).join('');
    let txt = $('#stepTxt'); if (!txt) { txt = document.createElement('p'); txt.id = 'stepTxt'; txt.className = 'step-txt'; $('#steps').after(txt); }
    const s = STEPS[step]; txt.innerHTML = `<b>${step + 1}. ${L(s[1], s[2])}</b>${L(s[3], s[4])}`;
    $$('#steps button').forEach((b) => b.addEventListener('click', () => { step = +b.dataset.i; buildSteps(); chime(1318 + step * 90); }));
  }

  // wedding-day timeline + calendar
  function buildTimeline() {
    $('#timeline').innerHTML = DAY.map((d) => { const inner = `<b>${L(d.en, d.si)}</b><span>${L(d.pEn, d.pSi)}</span>${d.go ? `<em>${L('See details ›', 'විස්තර ›')}</em>` : ''}`;
      return `<li class="${d.key ? 'key' : ''}"><span class="tl-t">${d.t}</span><span class="tl-d"></span>${d.go ? `<button class="tl-b" data-go="${d.go}">${inner}</button>` : `<div class="tl-b">${inner}</div>`}</li>`; }).join('');
    $$('#timeline [data-go]').forEach((b) => b.addEventListener('click', () => goId(b.dataset.go)));
  }
  $('#icsBtn').addEventListener('click', (e) => { e.stopPropagation(); const l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SenuriAshen//Wedding//EN'];
    EVENTS.forEach((ev) => l.push('BEGIN:VEVENT', `UID:${ev.id}-senuri-ashen-2027@invite`, 'DTSTAMP:20261118T000000Z', `DTSTART:${ev.s}`, `DTEND:${ev.e}`, `SUMMARY:${ev.en} — Senuri & Ashen`, `LOCATION:${ev.loc.replace(/,/g, '\\,')}`, 'END:VEVENT'));
    l.push('END:VCALENDAR'); window.__ics = l.join('\r\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([window.__ics], { type: 'text/calendar' })); a.download = 'Senuri-Ashen-Wedding.ics'; a.click(); });

  // countdown to nekath (ceremony times in #clkNY / #clkKD remain fixed at 10:24 AM & 7:54 PM)
  const cd = $$('#count b');
  const tick = () => {
    const d = Math.max(0, NEKATH - new Date()) / 1000;
    [Math.floor(d / 86400), Math.floor(d % 86400 / 3600), Math.floor(d % 3600 / 60), Math.floor(d % 60)].forEach((v, i) => (cd[i].textContent = i ? String(v).padStart(2, '0') : v));
  };
  tick(); setInterval(tick, 1000);

  // kottu (optional chop game + immediate View menu action)
  const KMENU = [
    ['🥘', 'Chicken & cheese kottu', 'චිකන් සහ චීස් කොත්තු'], ['🍜', 'String-hopper biryani cups', 'ඉඳිආප්ප බුරියානි'], ['🥚', 'Egg hoppers with lunu miris', 'බිත්තර ආප්ප සහ ලුණු මිරිස්'],
    ['🥜', 'Devilled cashews &amp; cuttlefish', 'ඩෙවල් කජු සහ දැල්ලෝ'], ['🥥', 'Pol roti tacos with seeni sambol', 'සීනි සම්බෝල සමඟ පොල් රොටි ටැකෝ'], ['🍨', 'Faluda soft-serve', 'ෆලූඩා අයිස්ක්‍රීම්'],
  ];
  let chops = 0, side = 0, menuRevealed = false; const NEED = 24;
  function renderKottuMenu() {
    const count = menuRevealed ? KMENU.length : Math.min(KMENU.length, Math.floor(chops / (NEED / KMENU.length)));
    $('#kMenu').innerHTML = KMENU.slice(0, count).map((m) => `<li><span>${m[0]}</span><b>${L(m[1], m[2])}</b></li>`).join('');
    $('#viewMenuBtn').textContent = menuRevealed ? L('Hide full menu', 'මෙනුව සඟවන්න') : L('View menu', 'මෙනුව බලන්න');
    if (chops >= NEED) $('#kottuMsg').innerHTML = `<b>${L('Kottu master! 🔥 The full station menu is unlocked.', 'කොත්තු ශූරයා! 🔥 සම්පූර්ණ මෙනුව විවෘතයි.')}</b>`;
  }
  $('#viewMenuBtn').addEventListener('click', (e) => { e.stopPropagation(); menuRevealed = !menuRevealed; renderKottuMenu(); });
  const chop = () => { side ^= 1; const bl = side ? $('#bladeL') : $('#bladeR'); bl.classList.add('hit'); setTimeout(() => bl.classList.remove('hit'), 90); clank(side);
    const bu = $('#chopBurst'); for (let k = 0; k < 5; k++) { const i = document.createElement('i'); i.style.setProperty('--dx', (Math.random() - 0.5) * 120 + 'px'); i.style.setProperty('--dy', -Math.random() * 90 + 'px'); bu.appendChild(i); setTimeout(() => i.remove(), 520); }
    if (chops < NEED) { chops++; $('#kMeter').style.width = (chops / NEED) * 100 + '%'; renderKottuMenu(); if (chops === NEED) { const r = $('#kottuPad').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, 80); } } };
  $('#kottuPad').addEventListener('pointerdown', (e) => { e.preventDefault(); chop(); });
  $('#kottuPad').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chop(); } });

  // dance floor
  (() => { const f = $('#floor'); f.innerHTML = Array.from({ length: 18 }, (_, i) => `<button aria-label="Tile ${i + 1}"></button>`).join(''); const tiles = $$('#floor button');
    const COLS = ['#8c94ff', '#ff5ea8', '#ffd166', '#4ee1c1', '#ff8a5b', '#ffffff']; const scale = [60, 62, 64, 67, 69, 72, 74, 76];
    const light = (i, d = 0) => setTimeout(() => { const t = tiles[i]; if (!t) return; t.style.setProperty('--c', COLS[Math.floor(Math.random() * COLS.length)]); t.classList.add('lit'); setTimeout(() => t.classList.remove('lit'), 520); }, d);
    tiles.forEach((t, i) => t.addEventListener('click', () => { light(i); const r = Math.floor(i / 6), c = i % 6; [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([rr, cc]) => { if (rr >= 0 && rr < 3 && cc >= 0 && cc < 6) light(rr * 6 + cc, 120); });
      if (audio()) osc(N(scale[(i * 3) % scale.length]), ac.currentTime, 0.4, 0.12, 'triangle', { dest: ac.destination }); }));
    window.__floorLit = () => tiles.filter((t) => t.classList.contains('lit')).length;
  })();
  // vote (local demo only)
  const SONGS = [['Surangani — baila remix', 'සුරංගනී — බයිලා රිමික්ස්', 'The aunties will join in', 'නැන්දලාත් එකතු වේවි'], ['Uptown Funk', 'අප්ටවුන් ෆන්ක්', 'Bruno Mars, no notes', 'බෲනෝ මාස්'], ['Kandyan drums × house', 'උඩරට බෙර × හවුස්', 'Geta Bera meets the DJ', 'ගැට බෙර සහ DJ']];
  let myVote = +(localStorage.getItem('sa-vote') ?? -1);
  function buildVote() { $('#vote').innerHTML = SONGS.map((s, i) => `<button class="${i === myVote ? 'on' : ''}" data-i="${i}">${L(s[0], s[1])}<small>${i === myVote ? L('✓ Saved locally in this demo', '✓ මෙම ආදර්ශනයේ දේශීයව සුරැකිණි') : L(s[2], s[3])}</small></button>`).join('');
    $$('#vote button').forEach((b) => b.addEventListener('click', () => { myVote = +b.dataset.i; localStorage.setItem('sa-vote', myVote); buildVote(); chime(1975); })); }

  /* ================= drone show ================= */
  const FORMATIONS = [['Lotus', 'නෙළුම'], ['S ♥ A', 'S ♥ A'], ['Heart', 'හදවත'], ['15·05·27', '15·05·27']];
  function updateDroneBtn() {
    const btn = $('#droneBtn');
    if (!btn) return;
    const f = FORMATIONS[drones.idx];
    btn.textContent = L(`Formation: ${f[0]} · Next ✦`, `හැඩය: ${f[1]} · ඊළඟ ✦`);
  }
  const drones = (() => {
    const cv = $('#droneCv'), g = cv.getContext('2d'); let W = 0, H = 0, D = [], shapeIdx = 0, run = false, rafId = 0; const COUNT = 520, DPR = Math.min(2, devicePixelRatio || 1);
    const off = document.createElement('canvas'), og = off.getContext('2d', { willReadFrequently: true });
    const shapes = [
      (c, w, h) => { c.save(); c.translate(w / 2, h * 0.36); for (let k = -3; k <= 3; k++) { c.save(); c.rotate(k * 0.36); c.beginPath(); c.ellipse(0, -h * 0.08, w * 0.06, h * 0.12, 0, 0, 6.28); c.fill(); c.restore(); } c.fillRect(-w * 0.3, h * 0.035, w * 0.6, h * 0.012); c.restore(); },
      (c, w, h) => { c.font = `700 ${w * 0.27}px system-ui, -apple-system, "Segoe UI", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('S♥A', w / 2, h * 0.34); },
      (c, w, h) => { const s = w * 0.022; c.save(); c.translate(w / 2, h * 0.32); c.beginPath(); for (let a = 0; a < 6.3; a += 0.02) { const x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); c.lineTo(x * s, y * s); } c.fill(); c.restore(); },
      (c, w, h) => { c.font = `700 ${w * 0.17}px system-ui, -apple-system, "Segoe UI", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('15·05·27', w / 2, h * 0.34); },
    ];
    const targets = (i) => { off.width = W; off.height = H; og.clearRect(0, 0, W, H); og.fillStyle = '#fff'; shapes[i](og, W, H); const d = og.getImageData(0, 0, W, H).data; const pts = [];
      const step = (i === 1 || i === 3) ? 2 : 3; for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 128) pts.push([x + (Math.random() - 0.5) * 2, y + (Math.random() - 0.5) * 2]);
      for (let k = pts.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [pts[k], pts[j]] = [pts[j], pts[k]]; }
      return Array.from({ length: COUNT }, (_, k) => pts.length ? pts[k % pts.length] : [W / 2, H / 3]); };
    const resize = () => { const r = cv.getBoundingClientRect(); W = Math.max(10, Math.round(r.width)); H = Math.max(10, Math.round(r.height)); cv.width = W * DPR; cv.height = H * DPR; };
    const form = (i) => { const t = targets(i); D.forEach((p, k) => { p.tx = t[k][0]; p.ty = t[k][1]; p.delay = Math.random() * 25; }); };
    const frame = () => { g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      const tt = performance.now() / 1000;
      for (const p of D) { if (p.delay > 0) p.delay--; else { p.x += (p.tx - p.x) * 0.045; p.y += (p.ty - p.y) * 0.045; }
        const tw = 0.75 + 0.25 * Math.sin(tt * 3 + p.ph); g.fillStyle = `hsla(${p.h},100%,78%,${0.9 * tw})`; g.beginPath(); g.arc(p.x, p.y, 1.5, 0, 6.28); g.fill();
        g.fillStyle = `hsla(${p.h},100%,70%,${0.12 * tw})`; g.beginPath(); g.arc(p.x, p.y, 4.5, 0, 6.28); g.fill(); }
      g.globalCompositeOperation = 'source-over'; if (run) rafId = requestAnimationFrame(frame); };
    const cycle = () => {
      shapeIdx = (shapeIdx + 1) % shapes.length;
      form(shapeIdx);
      D.forEach((p) => (p.h = [232, 330, 45, 200][shapeIdx] + (Math.random() - 0.5) * 30));
      chime(1175 + shapeIdx * 130);
      updateDroneBtn();
    };
    let px = 0, py = 0;
    cv.addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; });
    cv.addEventListener('pointerup', (e) => { if (Math.abs(e.clientX - px) > 12 || Math.abs(e.clientY - py) > 12) return; cycle(); });
    cv.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycle(); } });
    return {
      start() { resize(); if (!D.length) D = Array.from({ length: COUNT }, () => ({ x: W / 2 + (Math.random() - 0.5) * W, y: H * 0.8 + Math.random() * 20, tx: 0, ty: 0, ph: Math.random() * 6, h: 232 + (Math.random() - 0.5) * 30, delay: 0 })); form(shapeIdx); if (!run) { run = true; frame(); } },
      stop() { run = false; cancelAnimationFrame(rafId); },
      cycle,
      get idx() { return shapeIdx; },
    };
  })();
  $('#droneBtn').addEventListener('click', (e) => { e.stopPropagation(); drones.cycle(); });
  addEventListener('resize', () => { if (slides[cur].dataset.id === 'drones') drones.start(); });

  /* ================= RSVP (local demo only) ================= */
  const chosen = new Set(['poruwa', 'kottu', 'reception']); let guests = 1, attendance = 'attend', rsvpState = null;
  function renderRsvpMsg() {
    if (!rsvpState) return;
    const msg = $('#msg');
    if (rsvpState.type === 'err') {
      msg.className = 'msg err';
      msg.textContent = rsvpState.key === 'name'
        ? L('Please add your name.', 'කරුණාකර ඔබගේ නම ඇතුළත් කරන්න.')
        : L('Pick at least one event.', 'අවම වශයෙන් එක් උත්සවයක් තෝරන්න.');
      return;
    }
    msg.className = 'msg ok';
    msg.textContent = rsvpState.attendance === 'decline'
      ? L(`Demo preview recorded locally for ${rsvpState.name} (unable to attend) — local preview only, not submitted.`, `${rsvpState.name} සඳහා ආදර්ශ පිළිතුර පෙන්වයි (නොපැමිණේ) — දේශීය පෙරදසුනක් පමණි, ඉදිරිපත් නොකෙරේ.`)
      : L(`Demo preview recorded locally for ${rsvpState.name} (${rsvpState.guests} ${rsvpState.guests === 1 ? 'guest' : 'guests'}) — local preview only, not submitted.`, `${rsvpState.name} (අමුත්තන් ${rsvpState.guests}) සඳහා ආදර්ශ පිළිතුර පෙන්වයි — දේශීය පෙරදසුනක් පමණි, ඉදිරිපත් නොකෙරේ.`);
  }
  function buildEvs() { $('#evs').innerHTML = EVENTS.map((e) => `<label><input type="checkbox" value="${e.id}" ${chosen.has(e.id) ? 'checked' : ''}/><span>${L(e.en, e.si)}</span></label>`).join(''); $$('#evs input').forEach((c) => c.addEventListener('change', () => (c.checked ? chosen.add(c.value) : chosen.delete(c.value)))); }
  const syncAtt = () => { $('#attFields').hidden = attendance === 'decline'; };
  $$('input[name="att"]').forEach((r) => r.addEventListener('change', () => { attendance = r.value; syncAtt(); }));
  $$('.stp button').forEach((b) => b.addEventListener('click', () => { guests = Math.max(1, Math.min(6, guests + +b.dataset.d)); $('#guests').textContent = guests; }));
  $('#rsvp').addEventListener('submit', (e) => {
    e.preventDefault(); const f = e.currentTarget, msg = $('#msg'), name = f.name.value.trim();
    if (!name) { f.name.classList.remove('err'); void f.name.offsetWidth; f.name.classList.add('err'); rsvpState = { type: 'err', key: 'name' }; renderRsvpMsg(); return; }
    if (attendance === 'attend' && !chosen.size) { rsvpState = { type: 'err', key: 'events' }; renderRsvpMsg(); return; }
    f.name.classList.remove('err');
    if (attendance === 'decline') {
      const text = `DEMO PREVIEW (local only) — Senuri & Ashen\nName: ${name}\nStatus: Unable to attend`;
      window.__lastRsvp = text;
      rsvpState = { type: 'ok', attendance: 'decline', name };
      renderRsvpMsg();
      msg.scrollIntoView({ block: 'nearest' });
      chime(1318);
      return;
    }
    const text = `DEMO PREVIEW (local only) — Senuri & Ashen (Brooklyn, 15 May 2027)\nName: ${name}\nJoining: ${EVENTS.filter((x) => chosen.has(x.id)).map((x) => x.en).join(', ')}\nGuests: ${guests}\nDietary: ${f.diet.value}${f.drape.checked ? '\nSaree draping request: yes (demo)' : ''}${f.song.value.trim() ? `\nSong (local demo): ${f.song.value.trim()}` : ''}`;
    window.__lastRsvp = text;
    rsvpState = { type: 'ok', attendance: 'attend', name, guests };
    renderRsvpMsg();
    msg.scrollIntoView({ block: 'nearest' });
    const r = f.querySelector('.send').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top, 140); chime(1568);
  });

  /* ================= confetti ================= */
  const fx = $('#fx'), fg = fx.getContext('2d'), FD = Math.min(2, devicePixelRatio || 1); const fsz = () => { fx.width = innerWidth * FD; fx.height = innerHeight * FD; }; fsz(); addEventListener('resize', fsz);
  let C = [], crun = false;
  function confetti(x, y, n = 100) { const cols = ['#f6f1e7', '#d9c7a3', '#8c94ff', '#ffffff', '#b49a6a']; for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, s = 3 + Math.random() * 7; C.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 4, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, w: 4 + Math.random() * 5, c: cols[k % cols.length], l: 1 }); } if (!crun) { crun = true; requestAnimationFrame(cl); } }
  function cl() { fg.setTransform(FD, 0, 0, FD, 0, 0); fg.clearRect(0, 0, innerWidth, innerHeight); C.forEach((p) => { p.vy += 0.18; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.va; p.l -= 0.007; fg.save(); fg.globalAlpha = Math.max(0, Math.min(1, p.l * 2)); fg.translate(p.x, p.y); fg.rotate(p.a); fg.fillStyle = p.c; fg.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); fg.restore(); }); C = C.filter((p) => p.l > 0 && p.y < innerHeight + 30); if (C.length) requestAnimationFrame(cl); else { crun = false; fg.clearRect(0, 0, innerWidth, innerHeight); } }

  window.__show = (id) => (typeof id === 'number' ? show(id) : goId(id));
  window.__state = () => ({ cur, id: slides[cur].dataset.id, total: slides.length, liked, chops, menuCount: $$('#kMenu li').length, menuRevealed, step, drone: drones.idx, vote: myVote, floor: window.__floorLit(), lang, attendance });
  syncAtt();
  applyLang();
  slides[0].classList.add('on'); show(0, true);
})();
