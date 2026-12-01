(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const body = document.body;
  const NEKATH = new Date('2027-09-09T10:42:00+05:30');
  const WHATSAPP = '94774567890';
  let lang = 'en';
  const L = (en, si) => (lang === 'si' ? si : en);

  const EVENTS = [
    { id: 'pirith', icon: '📿', en: 'Pirith chanting', si: 'පිරිත් දේශනාව', dEn: 'Wed 8 Sept', dSi: 'සැප්. 8 බදාදා', tEn: '7:00 PM', tSi: 'ප.ව. 7.00', leaf: 3, start: '20270908T133000Z', end: '20270908T163000Z', loc: 'Wijesinghe family home, 42 Dharmapala Mawatha, Matara' },
    { id: 'dana', icon: '🪷', en: 'Sanghika Dana', si: 'සාංඝික දානය', dEn: 'Thu 9 Sept', dSi: 'සැප්. 9', tEn: '6:30 AM', tSi: 'පෙ.ව. 6.30', leaf: 3, start: '20270909T010000Z', end: '20270909T023000Z', loc: 'Wijesinghe family home, Matara' },
    { id: 'arrival', icon: '🥁', en: "Groom's arrival", si: 'මනාලයාගේ පැමිණීම', dEn: 'Thu 9 Sept', dSi: 'සැප්. 9', tEn: '9:30 AM', tSi: 'පෙ.ව. 9.30', leaf: 4, start: '20270909T040000Z', end: '20270909T050000Z', loc: 'Jetwing Lighthouse, Galle' },
    { id: 'poruwa', icon: '💍', en: 'Poruwa ceremony', si: 'පෝරුව චාරිත්‍රය', dEn: 'Nekath', dSi: 'සුබ නැකත', tEn: '10:42 AM', tSi: 'පෙ.ව. 10.42', leaf: 5, start: '20270909T051200Z', end: '20270909T063000Z', loc: 'Jetwing Lighthouse, Galle' },
    { id: 'lunch', icon: '🍛', en: 'Wedding lunch', si: 'දිවා භෝජනය', dEn: 'Thu 9 Sept', dSi: 'සැප්. 9', tEn: '12:30 PM', tSi: 'ප.ව. 12.30', leaf: 6, start: '20270909T070000Z', end: '20270909T083000Z', loc: 'Jetwing Lighthouse, Galle' },
    { id: 'baila', icon: '🎺', en: 'Cake & baila', si: 'කේක් සහ බයිලා', dEn: 'Thu 9 Sept', dSi: 'සැප්. 9', tEn: '2:00 PM', tSi: 'ප.ව. 2.00', leaf: 7, start: '20270909T083000Z', end: '20270909T103000Z', loc: 'Jetwing Lighthouse, Galle' },
    { id: 'goaway', icon: '🚗', en: 'Going away', si: 'ගමන් යාම', dEn: 'Nekath', dSi: 'සුබ නැකත', tEn: '4:17 PM', tSi: 'ප.ව. 4.17', leaf: 8, start: '20270909T104700Z', end: '20270909T111500Z', loc: 'Jetwing Lighthouse, Galle' },
    { id: 'home', icon: '🥂', en: 'Homecoming', si: 'දෙවන ගමන', dEn: 'Sun 12 Sept', dSi: 'සැප්. 12 ඉරිදා', tEn: '7:00 PM', tSi: 'ප.ව. 7.00', leaf: 9, start: '20270912T133000Z', end: '20270912T183000Z', loc: 'Shangri-La Colombo' },
  ];

  /* ================= Language ================= */
  const applyLang = () => {
    body.classList.toggle('si', lang === 'si'); document.documentElement.lang = lang;
    $$('.t').forEach((el) => { const v = el.dataset[lang]; if (v != null) el.innerHTML = v; });
    buildCord(); renderDial(); renderRitual(); buildMenu(); buildChecks(); buildSweets(); updateNo();
    if (typeof leaves !== 'undefined') $('#footTitle').textContent = leaves[cur].dataset['title' + (lang === 'si' ? 'Si' : 'En')];
  };
  const toggleLang = () => { lang = lang === 'en' ? 'si' : 'en'; applyLang(); };
  $('#langBtn').addEventListener('click', toggleLang);
  $('#opLang').addEventListener('click', (e) => { e.stopPropagation(); toggleLang(); });

  /* ================= Audio ================= */
  let ac = null, master = null, musicOn = false, mTimer = null, step = 0, bailaOn = false, bTimer = null, bStep = 0;
  const audio = () => {
    if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ac = new AC(); master = ac.createGain(); master.gain.value = 0.9; const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume(); return ac;
  };
  const tone = (f, t, d, v, type = 'sine', opts = {}) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (opts.slide) o.frequency.exponentialRampToValueAtTime(opts.slide, t + d);
    if (opts.vib) { const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 5.2; lg.gain.value = f * 0.012; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + d + 0.1); }
    let node = o; if (opts.lp) { const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = opts.lp; o.connect(f2); node = f2; }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (opts.att || 0.01)); g.gain.exponentialRampToValueAtTime(0.0005, t + d);
    node.connect(g); g.connect(opts.dest || master); o.start(t); o.stop(t + d + 0.1);
  };
  const noise = (t, d, v, hp = 4000) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = hp; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); };
  const drum = (t, low = true, v = 0.5) => tone(low ? 95 : 190, t, low ? 0.35 : 0.16, v, 'sine', { slide: low ? 50 : 120, att: 0.002 });
  // ambient: flute (horanewa-like) over a drone, Bhairavi-ish pentatonic in D
  const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const flute = [74, 76, 77, 79, 81, 79, 77, 76, 74, null, 72, 74, 76, 74, 72, 69, null, 74, 77, 79, 81, 84, 81, 79];
  const ambient = () => {
    if (!musicOn || bailaOn) return; const t = ac.currentTime + 0.05;
    if (step % 8 === 0) { tone(N(50), t, 6, 0.05, 'sawtooth', { lp: 500, att: 1 }); tone(N(57), t, 6, 0.035, 'sawtooth', { lp: 600, att: 1 }); }
    const n = flute[step % flute.length]; if (n) tone(N(n), t, 0.9, 0.09, 'sine', { vib: 1, att: 0.08 });
    if (step % 4 === 0) drum(t, true, 0.22); if (step % 4 === 3) drum(t, false, 0.12);
    step++; mTimer = setTimeout(ambient, 600);
  };
  // baila 6/8 kaffirinna groove in G
  const chords = [[55, 59, 62], [55, 59, 62], [50, 54, 57], [50, 54, 57], [48, 52, 55], [50, 54, 57], [55, 59, 62], [55, 59, 62]];
  const bLead = [79, 78, 76, 74, 76, 78, 79, null, 81, 79, 78, 76, 74, null, 76, 78];
  const baila = () => {
    if (!bailaOn) return; const t = ac.currentTime + 0.05, e = 0.145; const bar = Math.floor(bStep / 6) % 8, pos = bStep % 6; const c = chords[bar];
    if (pos === 0 || pos === 3) { drum(t, true, 0.45); tone(N(c[0] - 12), t, 0.3, 0.2, 'triangle', { lp: 700 }); }
    if (pos === 2 || pos === 5) drum(t, false, 0.22);
    noise(t, 0.05, pos % 3 === 0 ? 0.12 : 0.06, 6000);
    if (pos !== 0) c.forEach((m, i) => tone(N(m + 12), t + i * 0.008, 0.18, 0.04, 'sawtooth', { lp: 2200 }));
    if (pos % 3 === 0) { const ln = bLead[(bar * 2 + pos / 3) % bLead.length]; if (ln) tone(N(ln), t, 0.4, 0.07, 'square', { lp: 2600, vib: 1 }); }
    bStep++; bTimer = setTimeout(baila, e * 1000);
  };
  const setMusic = (on) => { if (!audio()) return; musicOn = on; $('#musicBtn').dataset.on = on ? '1' : '0'; clearTimeout(mTimer); if (on && !bailaOn) ambient(); if (!on) setBaila(false); };
  const setBaila = (on) => { if (!audio()) return; bailaOn = on; clearTimeout(bTimer); $('#stage').classList.toggle('on', on);
    $('#bailaBtn span').innerHTML = on ? L('■ Stop the baila', '■ බයිලා නවත්වන්න') : L('▶ Start the baila', '▶ බයිලා අරඹන්න');
    if (on) { musicOn = true; $('#musicBtn').dataset.on = '1'; clearTimeout(mTimer); baila(); } else if (musicOn) ambient(); };
  $('#musicBtn').addEventListener('click', () => setMusic(!musicOn));
  $('#bailaBtn').addEventListener('click', () => setBaila(!bailaOn));
  const bell = () => { if (!audio()) return; const t = ac.currentTime; [1, 2.76, 5.4].forEach((h, i) => tone(660 * h, t, 2.2 - i * 0.5, 0.12 / (i + 1), 'sine', { dest: ac.destination })); };
  const thud = () => { if (!audio()) return; const t = ac.currentTime; tone(120, t, 0.3, 0.6, 'sine', { slide: 40, att: 0.002, dest: ac.destination }); noise(t, 0.12, 0.3, 1200); };

  /* ================= Opening ================= */
  const op = $('#opening'), vid = $('#opVideo'); let stage = 'closed';
  if (vid.dataset.src) { vid.src = vid.dataset.src; vid.load(); vid.addEventListener('loadeddata', () => vid.classList.add('ready'), { once: true }); vid.addEventListener('error', () => op.classList.add('no-video'), { once: true }); }
  else op.classList.add('no-video');
  const finish = () => { if (stage === 'open') return; stage = 'open'; op.dataset.stage = 'gone'; body.classList.add('opened'); petals(40); syncBook(); };
  const open = () => {
    if (stage !== 'closed') return; stage = 'opening'; op.dataset.stage = 'opening'; setMusic(true); bell();
    if (vid.src && vid.readyState >= 2 && !op.classList.contains('no-video')) {
      vid.currentTime = 0; vid.play().catch(() => setTimeout(finish, 1400));
      vid.ontimeupdate = () => { if (vid.duration && vid.currentTime >= vid.duration - 0.7) finish(); }; vid.onended = finish;
    } else setTimeout(finish, 1500);
  };
  $('#knotBtn').addEventListener('click', (e) => { e.stopPropagation(); open(); });
  $('.op-frame').addEventListener('click', open);
  $('#replayBtn').addEventListener('click', () => { vid.pause(); try { vid.currentTime = 0; } catch (_) {} body.classList.remove('opened'); stage = 'closed'; op.dataset.stage = 'closed'; goTo(0); });

  /* ================= Book ================= */
  const leaves = $$('.leaf'); let cur = 0, busy = 0;
  function syncBook() {
    leaves.forEach((l, i) => {
      l.classList.remove('turned', 'current', 'next1', 'next2', 'hidden', 'below');
      l.style.zIndex = String(100 - i);
      if (i < cur) l.classList.add('turned'); else if (i === cur) l.classList.add('current'); else { l.classList.add('below'); l.classList.add(i === cur + 1 ? 'next1' : i === cur + 2 ? 'next2' : 'hidden'); }
    });
    $('#prevBtn').disabled = cur === 0; $('#nextBtn').disabled = cur === leaves.length - 1;
    $$('.bead').forEach((b, i) => b.classList.toggle('on', i === cur)); updateNo();
    $('#footTitle').textContent = leaves[cur].dataset['title' + (lang === 'si' ? 'Si' : 'En')];
    onLeaf(cur);
  }
  const updateNo = () => { $('#leafNo').textContent = `${L('Leaf', 'පත')} ${cur + 1} / ${leaves.length}`; };
  function goTo(i) { i = Math.max(0, Math.min(leaves.length - 1, i)); if (i === cur) return; cur = i; leaves[cur].querySelector('.leaf-body').scrollTop = 0; syncBook(); if (audio()) noise(ac.currentTime, 0.25, 0.08, 2500); }
  const next = () => goTo(cur + 1), prev = () => goTo(cur - 1);
  $('#nextBtn').addEventListener('click', next); $('#prevBtn').addEventListener('click', prev);
  function buildCord() {
    const cord = $('#cord'); cord.innerHTML = '';
    leaves.forEach((l, i) => { const b = document.createElement('button'); b.className = 'bead' + (i === cur ? ' on' : ''); b.setAttribute('aria-label', l.dataset['title' + (lang === 'si' ? 'Si' : 'En')]);
      b.innerHTML = `<span class="tip">${l.dataset['title' + (lang === 'si' ? 'Si' : 'En')]}</span>`; b.addEventListener('click', () => goTo(i)); cord.appendChild(b); });
  }
  const atEdge = (el, dir) => dir > 0 ? el.scrollTop + el.clientHeight >= el.scrollHeight - 2 : el.scrollTop <= 1;
  addEventListener('wheel', (e) => {
    if (!body.classList.contains('opened')) return;
    const lb = leaves[cur].querySelector('.leaf-body'); const dir = Math.sign(e.deltaY); if (!dir) return;
    if (e.target.closest('.leaf-body') && !atEdge(lb, dir)) return;
    e.preventDefault(); const now = Date.now(); if (now < busy) return; busy = now + 900; dir > 0 ? next() : prev();
  }, { passive: false });
  let ty0 = null, edgeAtStart = { up: false, down: false };
  $('#book').addEventListener('touchstart', (e) => { if (e.target.closest('[data-nodrag],.dial,.thread-game svg,.sweet,#rAct,input,textarea,select')) { ty0 = null; return; } const lb = leaves[cur].querySelector('.leaf-body'); ty0 = e.touches[0].clientY; edgeAtStart = { down: atEdge(lb, 1), up: atEdge(lb, -1) }; }, { passive: true });
  $('#book').addEventListener('touchend', (e) => { if (ty0 == null) return; const dy = e.changedTouches[0].clientY - ty0; if (dy < -60 && edgeAtStart.down) next(); else if (dy > 60 && edgeAtStart.up) prev(); ty0 = null; });
  addEventListener('keydown', (e) => { if (e.target.matches('input,textarea,select')) return; if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(e.key)) { e.preventDefault(); next(); } if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); prev(); } });
  function onLeaf(i) {
    if (i === 4) marchIn();
  }

  /* ================= Nekath dial ================= */
  const ring = $('#dialRing'); let sel = 3, rot = -3 * 45;
  function renderDial() {
    ring.innerHTML = '';
    const size = $('#dial').clientWidth || 300, R = size * 0.38;
    EVENTS.forEach((ev, i) => {
      const a = i * 45; const m = document.createElement('button'); m.className = 'mark' + (i === sel ? ' on' : '');
      m.style.transform = `rotate(${a}deg) translateY(${-R}px) rotate(${-a - rot}deg)`; m.innerHTML = `${ev.icon}<small>${ev.tEn === ev.tSi ? ev.tEn : L(ev.tEn, ev.tSi)}</small>`;
      m.setAttribute('aria-label', L(ev.en, ev.si)); m.addEventListener('click', (e) => { e.stopPropagation(); if (sel === i && !dragMoved) goTo(ev.leaf); else selectEv(i); });
      ring.appendChild(m);
    });
    ring.style.transform = `rotate(${rot}deg)`;
    const ev = EVENTS[sel]; $('#dcDay').textContent = L(ev.dEn, ev.dSi); $('#dcTime').textContent = L(ev.tEn, ev.tSi).replace(/ (AM|PM)/, ''); $('#dcName').textContent = L(ev.en, ev.si);
  }
  function selectEv(i) { sel = (i + 8) % 8; const target = -sel * 45; let d = ((target - rot) % 360 + 540) % 360 - 180; rot += d; renderDial(); if (audio()) tone(1200, ac.currentTime, 0.12, 0.08, 'sine', { dest: ac.destination }); }
  let dragA = null, startRot = 0, dragMoved = false;
  const angAt = (e) => { const r = $('#dial').getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
  let capId = null;
  $('#dial').addEventListener('pointerdown', (e) => { dragA = angAt(e); startRot = rot; dragMoved = false; capId = e.pointerId; });
  $('#dial').addEventListener('pointermove', (e) => { if (dragA == null) return; let d = angAt(e) - dragA; if (Math.abs(d) > 4 && !dragMoved) { dragMoved = true; ring.classList.add('dragging'); try { $('#dial').setPointerCapture(capId); } catch (_) {} } if (!dragMoved) return; rot = startRot + d; ring.style.transform = `rotate(${rot}deg)`; $$('.mark', ring).forEach((m, i) => { const a = i * 45; m.style.transform = m.style.transform.replace(/rotate\([^)]*\)$/, `rotate(${-a - rot}deg)`); }); });
  const endDrag = () => { if (dragA == null) return; dragA = null; ring.classList.remove('dragging'); if (dragMoved) { const idx = Math.round(-rot / 45); selectEv(((idx % 8) + 8) % 8); setTimeout(() => (dragMoved = false), 50); } };
  $('#dial').addEventListener('pointerup', endDrag); $('#dial').addEventListener('pointercancel', endDrag);
  $('#dial').addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); selectEv(sel - 1); } if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); selectEv(sel + 1); } if (e.key === 'Enter') goTo(EVENTS[sel].leaf); });
  addEventListener('resize', renderDial);
  const cd = $$('#count b');
  const tick = () => { const d = Math.max(0, NEKATH - Date.now()) / 1000; [Math.floor(d / 86400), Math.floor(d % 86400 / 3600), Math.floor(d % 3600 / 60), Math.floor(d % 60)].forEach((v, i) => (cd[i].textContent = i ? String(v).padStart(2, '0') : v)); };
  tick(); setInterval(tick, 1000);
  $('#icsBtn').addEventListener('click', () => {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HiruniDulan//Invite//EN'];
    EVENTS.forEach((ev) => lines.push('BEGIN:VEVENT', `UID:${ev.id}-hiruni-dulan-2027@invite`, 'DTSTAMP:20261118T000000Z', `DTSTART:${ev.start}`, `DTEND:${ev.end}`, `SUMMARY:${ev.en} — Hiruni & Dulan`, `LOCATION:${ev.loc.replace(/,/g, '\\,')}`, 'END:VEVENT'));
    lines.push('END:VCALENDAR'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' })); a.download = 'Hiruni-Dulan-Wedding.ics'; a.click();
  });

  /* ================= Pirith thread ================= */
  (() => {
    const svg = $('#threadGame svg'), arc = $('#threadArc'), knot = $('#threadKnot'); let p = 0, dragging = false, last = null, done = false;
    const set = () => { arc.style.setProperty('--p', p); const a = (p / 100) * 2 * Math.PI - Math.PI / 2; knot.setAttribute('cx', 100 + 62 * Math.cos(a)); knot.setAttribute('cy', 100 + 62 * Math.sin(a));
      if (p >= 99.5 && !done) { done = true; $('#threadGame').classList.add('done'); $('#tgLabel').innerHTML = `<b>${L('Tied! May the Triple Gem protect you.', 'බැඳුණා! තෙරුවන් සරණයි.')}</b>`; bell(); const r = svg.getBoundingClientRect(); petals(26, r.left + r.width / 2, r.top + r.height / 2); } };
    const ang = (e) => { const r = svg.getBoundingClientRect(); let a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) + Math.PI / 2; if (a < 0) a += 2 * Math.PI; return a / (2 * Math.PI) * 100; };
    svg.addEventListener('pointerdown', (e) => { if (done) return; dragging = true; last = ang(e); svg.setPointerCapture(e.pointerId); });
    svg.addEventListener('pointermove', (e) => { if (!dragging) return; const a = ang(e); let d = a - last; if (d < -50) d += 100; if (d > 50) d -= 100; last = a; if (d > 0 && d < 20) { p = Math.min(100, p + d); set(); } });
    svg.addEventListener('pointerup', () => (dragging = false));
    svg.addEventListener('click', () => { if (done || p > 2) return; const t0 = performance.now(); const anim = (t) => { p = Math.min(100, (t - t0) / 1500 * 100); set(); if (p < 100) requestAnimationFrame(anim); }; requestAnimationFrame(anim); });
    set();
    window.__thread = () => done;
  })();

  /* ================= Procession ================= */
  let procLoaded = false;
  fetch('assets/procession.json').then((r) => r.json()).then((figs) => {
    const host = $('#procession');
    figs.forEach((f, i) => { const im = new Image(); im.src = f.file; im.alt = ''; im.style.left = f.x * 100 + '%'; im.style.width = f.w * 100 + '%'; im.style.setProperty('--dl', (figs.length - 1 - i) * 0.25 + 's');
      im.addEventListener('click', () => { im.classList.add('hit'); setTimeout(() => im.classList.remove('hit'), 160); if (audio()) { const t = ac.currentTime; drum(t, true, 0.7); drum(t + 0.14, false, 0.4); drum(t + 0.28, true, 0.5); } });
      host.appendChild(im); });
    procLoaded = true;
  });
  function marchIn() { const host = $('#procession'); $$('img', host).forEach((im) => { im.style.animation = 'none'; void im.offsetWidth; im.style.animation = ''; }); if (audio() && musicOn && !bailaOn) { const t = ac.currentTime; for (let k = 0; k < 8; k++) drum(t + k * 0.27, k % 2 === 0, 0.35); } }

  /* ================= Poruwa ritual ================= */
  const RIT = [
    { en: 'Offering seven betel leaves', si: 'බුලත් කොළ හත පිදීම', dEn: 'The couple step onto the Poruwa right foot first and offer seven betel leaves to the gods, one for each generation.', dSi: 'යුවළ දකුණු පය තබා පෝරුවට නැග, පරම්පරා හතට සංකේතයක් ලෙස බුලත් කොළ හතක් පුද කරති.', aEn: 'Offer the leaves', aSi: 'බුලත් පුද කරන්න' },
    { en: 'Pouring of water', si: 'පැන් වැඩීම', dEn: "The bride's maternal uncle pours water over their joined little fingers from a brass kendiya — a promise as endless as flowing water.", dSi: 'මනාලියගේ මාමා පිත්තල කෙණ්ඩියෙන් යුවළගේ එක්වූ සුළඟිලි මතට පැන් වඩයි — ගලා යන ජලය මෙන් නොනවතින පොරොන්දුවක්.', aEn: 'Press & hold to pour', aSi: 'පැන් වැඩීමට තද කර අල්ලන්න', hold: true },
    { en: 'Tying the gold thread', si: 'රන් නූලෙන් සුළඟිලි බැඳීම', dEn: 'Their little fingers are tied together with a gold thread — two lives, one knot.', dSi: 'ඔවුන්ගේ සුළඟිලි රන් නූලකින් එකට බැඳේ — ජීවිත දෙකක්, එක් ගැටයක්.', aEn: 'Tie the thread', aSi: 'නූල බඳින්න' },
    { en: 'White cloth for the mother', si: 'මවට සුදු රෙද්ද', dEn: "Dulan presents a white cloth to Hiruni's mother, thanking her for raising his bride.", dSi: 'දියණිය හදා වඩා ගැනීම වෙනුවෙන් දුලාන් හිරුණිගේ මවට සුදු රෙද්දක් පිරිනමයි.', aEn: 'Present the cloth', aSi: 'රෙද්ද පිරිනමන්න' },
    { en: 'Feeding kiribath', si: 'කිරිබත් කැවීම', dEn: 'They feed each other the first bite of milk rice — may there always be plenty.', dSi: 'ඔවුනොවුන්ට කිරිබත් කැවීම — නිතර සශ්‍රීකත්වය පිරේවා.', aEn: 'Share the kiribath', aSi: 'කිරිබත් කවන්න' },
    { en: 'Breaking the coconut', si: 'පොල් ගෙඩිය බිඳීම', dEn: 'As they step down, a coconut is smashed to break away every obstacle ahead. Jayawewa!', dSi: 'පෝරුවෙන් බසින විට, ඉදිරි සියලු බාධා බිඳ දැමීමට පොල් ගෙඩියක් බිඳිති. ජයවේවා!', aEn: 'Smash the coconut!', aSi: 'පොල් ගෙඩිය බිඳින්න!' },
  ];
  let rIdx = 0; const rDone = new Set();
  function renderRitual() {
    $('#rDots').innerHTML = RIT.map((_, i) => `<i class="${i === rIdx ? 'on' : ''} ${rDone.has(i) ? 'done' : ''}">${i + 1}</i>`).join('');
    $$('.r-step').forEach((s, i) => s.classList.toggle('on', i === rIdx));
    const r = RIT[rIdx]; $('#rTitle').textContent = L(r.en, r.si); $('#rDesc').textContent = L(r.dEn, r.dSi);
    $('#rAct').textContent = rDone.has(rIdx) ? (rIdx < RIT.length - 1 ? L('Next ritual →', 'ඊළඟ චාරිත්‍රය →') : L('Jayawewa! ✿', 'ජයවේවා! ✿')) : L(r.aEn, r.aSi);
    $('#rPrev').disabled = rIdx === 0; $('#rNext').disabled = rIdx === RIT.length - 1;
  }
  const doRit = (i) => {
    if (rDone.has(i)) return; rDone.add(i); const st = $$('.r-step')[i];
    if (i === 5) { st.classList.add('shake'); setTimeout(() => { st.classList.add('act'); thud(); const r = st.getBoundingClientRect(); petals(30, r.left + r.width / 2, r.top + r.height / 2, true); }, 360); }
    else { st.classList.add('act'); bell(); }
    if (rDone.size === RIT.length) setTimeout(() => petals(60), 900);
    renderRitual();
  };
  $('#rPrev').addEventListener('click', () => { rIdx = Math.max(0, rIdx - 1); renderRitual(); });
  $('#rNext').addEventListener('click', () => { rIdx = Math.min(RIT.length - 1, rIdx + 1); renderRitual(); });
  // action button (with press-and-hold for pouring)
  (() => {
    const btn = $('#rAct'); let holdT = 0, startT = 0, raf = 0, pouring = false;
    const water = $('#water'), wx = water.getContext('2d'); let drops = [];
    const pourLoop = () => {
      const w = water.width = water.clientWidth, h = water.height = water.clientHeight; wx.clearRect(0, 0, w, h);
      if (pouring) { const cr = water.getBoundingClientRect(), sr = $('#spout').getBoundingClientRect(); const sx = sr.left - cr.left, sy = sr.top - cr.top;
        for (let k = 0; k < 5; k++) drops.push({ x: sx + Math.random() * 3, y: sy + Math.random() * 3, vx: 0.5 + Math.random() * 0.5, vy: 0.6 + Math.random(), r: 1.5 + Math.random() * 2 }); }
      drops = drops.filter((d) => d.y < h); drops.forEach((d) => { d.vy += 0.35; d.x += d.vx; d.y += d.vy; wx.fillStyle = 'rgba(120,180,230,.85)'; wx.beginPath(); wx.arc(d.x, d.y, d.r, 0, 6.28); wx.fill(); });
      if (pouring || drops.length) raf = requestAnimationFrame(pourLoop); else wx.clearRect(0, 0, w, h);
    };
    const startHold = () => { const st = $$('.r-step')[1]; st.classList.add('act'); cancelAnimationFrame(raf); startT = setTimeout(() => { pouring = true; pourLoop(); }, 450); holdT = setTimeout(() => { holdT = 0; pouring = false; doRit(1); }, 1900); if (audio()) noise(ac.currentTime, 1.6, 0.05, 900); };
    const endHold = () => { if (!holdT || rDone.has(1)) return; clearTimeout(holdT); clearTimeout(startT); holdT = 0; pouring = false; $$('.r-step')[1].classList.remove('act'); };
    btn.addEventListener('pointerdown', (e) => { if (rIdx === 1 && !rDone.has(1)) { e.preventDefault(); startHold(); } });
    btn.addEventListener('pointerup', endHold); btn.addEventListener('pointerleave', endHold); btn.addEventListener('pointercancel', endHold);
    btn.addEventListener('click', () => {
      if (rDone.has(rIdx)) { if (rIdx < RIT.length - 1) { rIdx++; renderRitual(); } else petals(50); return; }
      if (rIdx === 1) return; doRit(rIdx);
    });
    btn.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && rIdx === 1 && !rDone.has(1)) { e.preventDefault(); doRit(1); } });
  })();

  /* ================= Kevili tray -> menu ================= */
  const SWEETS = [
    { k: 'kavum', en: 'Kavum', si: 'කැවුම්', ic: '🥥', cEn: 'Welcome', cSi: 'පිළිගැනීම', mEn: 'King coconut (thambili), faluda, ginger beer', mSi: 'තැඹිලි, ෆලූඩා, ජින්ජර් බියර්' },
    { k: 'kokis', en: 'Kokis', si: 'කොකිස්', ic: '🍚', cEn: 'Rice', cSi: 'බත්', mEn: 'Kaha bath (yellow rice) with cashew & raisins, steamed red rice', mSi: 'කජු සහ මිදි සමඟ කහ බත්, රතු කැකුළු බත්' },
    { k: 'aluwa', en: 'Aluwa', si: 'අලුවා', ic: '🍗', cEn: 'Curries', cSi: 'ව්‍යංජන', mEn: 'Chicken curry, fish ambul thiyal, devilled cuttlefish', mSi: 'කුකුළු මස් කරිය, මාළු ඇඹුල් තියල්, ඩෙවල් දැල්ලෝ' },
    { k: 'mung-kavum', en: 'Mung kavum', si: 'මුං කැවුම්', ic: '🥬', cEn: 'Vegetables', cSi: 'එළවළු', mEn: 'Parippu, gotukola mallung, wambatu moju, cashew curry', mSi: 'පරිප්පු, ගොටුකොළ මැල්ලුම්, වම්බටු මෝජු, කජු කරිය' },
    { k: 'kiribath', en: 'Kiribath', si: 'කිරිබත්', ic: '🌶️', cEn: 'Sides', cSi: 'අතුරු', mEn: 'Papadam, seeni sambol, pol sambol, lime pickle', mSi: 'පපඩම්, සීනි සම්බෝල, පොල් සම්බෝල, ලුණු දෙහි' },
    { k: 'kalu-dodol', en: 'Kalu dodol', si: 'කලු දොදොල්', ic: '🍮', cEn: 'Dessert', cSi: 'අතුරුපස', mEn: 'Watalappan, buffalo curd &amp; kithul treacle, tropical fruit', mSi: 'වටලප්පන්, මී කිරි සහ කිතුල් පැණි, පලතුරු' },
  ];
  const placed = new Set();
  function buildMenu() { $('#menu').innerHTML = SWEETS.map((s, i) => `<li class="${placed.has(i) ? 'open' : ''}"><span class="ic">${s.ic}</span><div><b>${L(s.cEn, s.cSi)}</b><span class="lock">${L(s.mEn, s.mSi)}</span></div></li>`).join(''); }
  function buildSweets() {
    $('#sweets').innerHTML = SWEETS.map((s, i) => `<div class="sweet ${placed.has(i) ? 'used' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="${L(s.en, s.si)}"><img src="assets/sweet-${s.k}.webp" alt="" /><span>${L(s.en, s.si)}</span></div>`).join('');
    $$('.sweet').forEach(bindSweet);
  }
  const place = (i) => { if (placed.has(i)) return; placed.add(i); const im = new Image(); im.src = `assets/sweet-${SWEETS[i].k}.webp`; im.alt = ''; $('#slots').appendChild(im);
    $$('.sweet')[i].classList.add('used'); buildMenu(); if (audio()) tone(880 + placed.size * 110, ac.currentTime, 0.4, 0.12, 'sine', { dest: ac.destination });
    if (placed.size === SWEETS.length) { const r = $('#tray').getBoundingClientRect(); petals(40, r.left + r.width / 2, r.top + r.height / 2); } };
  function bindSweet(el) {
    const i = +el.dataset.i; let ghost = null, sx = 0, sy = 0, moved = false;
    el.addEventListener('pointerdown', (e) => { if (placed.has(i)) return; sx = e.clientX; sy = e.clientY; moved = false; el.setPointerCapture(e.pointerId);
      ghost = new Image(); ghost.src = el.querySelector('img').src; ghost.className = 'ghost-drag'; ghost.style.left = sx + 'px'; ghost.style.top = sy + 'px'; document.body.appendChild(ghost); });
    el.addEventListener('pointermove', (e) => { if (!ghost) return; if (Math.hypot(e.clientX - sx, e.clientY - sy) > 6) moved = true; ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
      const r = $('#tray').getBoundingClientRect(); $('#tray').classList.toggle('over', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom); });
    const up = (e) => { if (!ghost) return; ghost.remove(); ghost = null; const r = $('#tray').getBoundingClientRect(); $('#tray').classList.remove('over');
      if (!moved || (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom)) place(i); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { if (ghost) { ghost.remove(); ghost = null; } });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); place(i); } });
  }

  /* ================= Cake box ================= */
  $('#cakeBtn').addEventListener('click', () => { const cb = $('#cakeBox'); if (!cb.hidden) return; cb.hidden = false; $('#cakeHint').style.display = 'none'; bell(); });
  $('#boxBtn').addEventListener('click', () => { const b = $('#boxBtn'); if (b.classList.contains('open')) return; b.classList.add('open'); const r = b.getBoundingClientRect(); petals(24, r.left + r.width / 2, r.top + r.height / 2, true); if (audio()) noise(ac.currentTime, 0.3, 0.12, 3000); });

  /* ================= Going-away car ================= */
  $('#car').addEventListener('click', () => {
    const c = $('#car'); if (c.classList.contains('go')) return;
    if (audio()) { const t = ac.currentTime; tone(392, t, 0.25, 0.25, 'square', { lp: 1500, dest: ac.destination }); tone(330, t + 0.3, 0.35, 0.25, 'square', { lp: 1500, dest: ac.destination }); noise(t + 0.6, 0.8, 0.12, 2500); }
    c.classList.add('go'); const r = c.getBoundingClientRect(); petals(36, r.left + r.width / 2, r.top);
    setTimeout(() => { c.classList.remove('go'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; }, 3200);
  });

  /* ================= Table finder ================= */
  const TABLES = { 'kasun perera': 'Sigiriya', 'nadeesha fernando': 'Ella', 'amaya silva': 'Mirissa', 'tharaka jayasinghe': 'Yala', 'sanduni de silva': 'Kandy', 'shehani gunaratne': 'Galle Fort' };
  $('#finder').addEventListener('submit', (e) => {
    e.preventDefault(); const q = $('#finderIn').value.trim().toLowerCase(); const out = $('#finderOut');
    if (!q) { out.textContent = ''; return; }
    const hit = Object.keys(TABLES).find((k) => k === q || k.split(' ')[0] === q || k.includes(q));
    out.textContent = hit ? L(`✿ Table “${TABLES[hit]}” — see you there!`, `✿ “${TABLES[hit]}” මේසය — එහිදී හමුවෙමු!`) : L('Not on the list yet — our coordinator Shehani will seat you.', 'තවම ලැයිස්තුවේ නැත — සම්බන්ධීකාරක ෂෙහානි ඔබට ආසනයක් ලබා දෙනු ඇත.');
  });
  $('#copyBtn').addEventListener('click', async () => { try { await navigator.clipboard.writeText('102955667788'); } catch (_) {} const s = $('#copyBtn span'), o = s.innerHTML; s.innerHTML = L('Copied ✓', 'පිටපත් විය ✓'); setTimeout(() => (s.innerHTML = o), 1500); });

  /* ================= RSVP ================= */
  const chosen = new Set(['poruwa', 'lunch', 'baila']); const cnt = { ad: 1, ch: 0 };
  function buildChecks() {
    $('#evChecks').innerHTML = EVENTS.map((ev) => `<label class="ev"><input type="checkbox" value="${ev.id}" ${chosen.has(ev.id) ? 'checked' : ''}/><span>${ev.icon} ${L(ev.en, ev.si)}<small>${L(ev.dEn, ev.dSi)} · ${L(ev.tEn, ev.tSi)}</small></span></label>`).join('');
    $$('#evChecks input').forEach((c) => c.addEventListener('change', () => (c.checked ? chosen.add(c.value) : chosen.delete(c.value))));
  }
  $$('.step button').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.k; cnt[k] = Math.max(k === 'ad' ? 1 : 0, Math.min(10, cnt[k] + +b.dataset.d)); $('#' + k).textContent = cnt[k]; }));
  $('#rsvp').addEventListener('submit', (e) => {
    e.preventDefault(); const f = e.currentTarget, msg = $('#msg'), name = f.name.value.trim();
    if (!name) { f.name.classList.remove('err'); void f.name.offsetWidth; f.name.classList.add('err'); msg.className = 'msg err'; msg.textContent = L('Please add your name.', 'කරුණාකර ඔබගේ නම ඇතුළත් කරන්න.'); return; }
    if (!chosen.size) { msg.className = 'msg err'; msg.textContent = L('Choose at least one event.', 'අවම වශයෙන් එක් උත්සවයක් තෝරන්න.'); return; }
    f.name.classList.remove('err');
    const evs = EVENTS.filter((ev) => chosen.has(ev.id)).map((ev) => ev.en).join(', ');
    const text = `RSVP — Hiruni & Dulan (09.09.2027)\nName: ${name}\nAttending: ${evs}\nAdults: ${cnt.ad}, Children: ${cnt.ch}\nMeal: ${f.meal.value}\nColombo bus: ${f.bus.value}${f.song.value.trim() ? `\nBaila request: ${f.song.value.trim()}` : ''}${f.wish.value.trim() ? `\nBlessing: ${f.wish.value.trim()}` : ''}`;
    window.__lastRsvp = text; msg.className = 'msg'; msg.textContent = L(`Bohoma sthuthi, ${name}! Your betel leaf is on its way ✿`, `බොහොම ස්තූතියි, ${name}! ඔබගේ බුලත් කොළය එවනු ලැබේ ✿`);
    const r = f.querySelector('.send').getBoundingClientRect(); petals(70, r.left + r.width / 2, r.top, true); bell();
    if (!window.__noWhatsApp) setTimeout(() => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'), 1200);
  });

  /* ================= FX: jasmine & nil manel petals ================= */
  const fx = $('#fx'), g = fx.getContext('2d'), DPR = Math.min(2, devicePixelRatio || 1);
  const size = () => { fx.width = innerWidth * DPR; fx.height = innerHeight * DPR; }; size(); addEventListener('resize', size);
  let P = [], running = false;
  const COLS = ['#ffffff', '#fffaf0', '#6f73c9', '#8e92e0', '#f3c6c9', '#d9a640'];
  function petals(n = 40, x, y, burst) {
    for (let i = 0; i < n; i++) { const b = burst || x != null; const a = Math.random() * 6.28, s = 2 + Math.random() * 5;
      P.push({ x: b ? x : Math.random() * innerWidth, y: b ? y : -20 - Math.random() * innerHeight * 0.5, vx: b ? Math.cos(a) * s : (Math.random() - 0.5) * 0.8, vy: b ? Math.sin(a) * s - 3 : 1 + Math.random(),
        r: 5 + Math.random() * 6, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.12, ph: Math.random() * 6, c: COLS[i % COLS.length], life: 1 }); }
    if (!running) { running = true; requestAnimationFrame(loop); }
  }
  function loop() {
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
    P = P.filter((p) => p.life > 0 && p.y < innerHeight + 30);
    for (const p of P) { p.vy = Math.min(p.vy + 0.07, 2.4); p.vx *= 0.985; p.ph += 0.05; p.x += p.vx + Math.sin(p.ph) * 0.7; p.y += p.vy; p.a += p.va; p.life -= 0.0025;
      g.save(); g.globalAlpha = Math.min(1, p.life * 2); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, 0.55 + Math.abs(Math.sin(p.ph)) * 0.45);
      g.fillStyle = p.c; g.strokeStyle = 'rgba(154,101,22,.35)'; g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(0, -p.r); g.quadraticCurveTo(p.r * 0.75, 0, 0, p.r); g.quadraticCurveTo(-p.r * 0.75, 0, 0, -p.r); g.fill(); g.stroke(); g.restore(); }
    if (P.length) requestAnimationFrame(loop); else { running = false; g.clearRect(0, 0, innerWidth, innerHeight); }
  }

  window.__goTo = goTo; window.__state = () => ({ cur, sel, rDone: [...rDone], placed: [...placed], baila: bailaOn });
  applyLang(); syncBook();
})();
