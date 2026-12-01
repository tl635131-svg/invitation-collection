// Cinnamon Pavilion — Vanilla ES Module Controller
const STORAGE_LANG = 'cp_lang_v1';
const STORAGE_RSVP = 'cp_rsvp_v1';

const state = {
  data: null,
  lang: localStorage.getItem(STORAGE_LANG) || 'en',
  dict: {},
  litWicks: new Set(),
  audioOn: false,
  audioCtx: null,
  audioNodes: null,
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
};

function getNested(obj, path) {
  return path.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);
}

async function loadLang(lang) {
  const safe = ['en', 'si', 'ta'].includes(lang) ? lang : 'en';
  const res = await fetch(`i18n/${safe}.json`);
  state.dict = await res.json();
  state.lang = safe;
  localStorage.setItem(STORAGE_LANG, safe);
  document.documentElement.lang = safe;

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === safe));
  });

  applyTranslations();
  renderSchedule();
  renderStays();
  updateLampStatus();
  updateKeepsakeName();
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const val = getNested(state.dict, el.dataset.i18n);
    if (typeof val === 'string') el.textContent = val;
  });
  const nameInput = document.getElementById('rsvp-name');
  const songInput = document.getElementById('rsvp-song');
  if (nameInput && state.dict.rsvp?.namePlaceholder) nameInput.placeholder = state.dict.rsvp.namePlaceholder;
  if (songInput && state.dict.rsvp?.songPlaceholder) songInput.placeholder = state.dict.rsvp.songPlaceholder;
}

function renderSchedule() {
  if (!state.data || !state.dict.programme) return;
  ['morning', 'evening'].forEach((part) => {
    const list = document.getElementById(`schedule-${part}`);
    if (!list) return;
    list.innerHTML = '';
    state.data.schedule[part].forEach((entry) => {
      const copy = state.dict.programme.items?.[entry.key] || { title: entry.key, desc: '' };
      const li = document.createElement('li');
      li.className = `timeline-item${entry.highlight ? ' is-highlight' : ''}`;
      li.innerHTML = `
        <span class="timeline-time">${entry.time}</span>
        <div>
          <h4 class="timeline-title">${copy.title}</h4>
          <p class="timeline-desc">${copy.desc}</p>
        </div>
      `;
      list.appendChild(li);
    });
  });
}

function renderStays() {
  if (!state.data || !state.dict.travel) return;
  const container = document.getElementById('stays-list');
  if (!container) return;
  container.innerHTML = '';
  state.data.stays.forEach((stay) => {
    const card = document.createElement('article');
    card.className = 'stay-card';
    const note = state.dict.travel[stay.noteKey] || '';
    card.innerHTML = `
      <div class="stay-head">
        <span class="stay-name">${stay.name}</span>
        <span class="stay-dist">${stay.distance}</span>
      </div>
      <p class="stay-note">${note}</p>
    `;
    container.appendChild(card);
  });
}

/* Gentle Offline Ambient Coastal Score (Web Audio API) */
function startAmbientAudio() {
  if (state.audioOn) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!state.audioCtx) state.audioCtx = new Ctx();
    if (state.audioCtx.state === 'suspended') state.audioCtx.resume();

    const master = state.audioCtx.createGain();
    master.gain.setValueAtTime(0.0001, state.audioCtx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.055, state.audioCtx.currentTime + 2.0);
    master.connect(state.audioCtx.destination);

    // Serene pentatonic tanpura/harp drone (D major 9th: D3, A3, E4, F#4)
    const freqs = [146.83, 220.0, 329.63, 369.99];
    const oscs = freqs.map((f, i) => {
      const osc = state.audioCtx.createOscillator();
      const g = state.audioCtx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      g.gain.value = i === 0 ? 0.35 : 0.16;
      osc.connect(g);
      g.connect(master);
      osc.start();
      return osc;
    });
    state.audioNodes = { master, oscs };
    state.audioOn = true;
    document.getElementById('btn-audio')?.setAttribute('aria-pressed', 'true');
  } catch {
    // Ignore autoplay restrictions
  }
}

function stopAmbientAudio() {
  if (!state.audioOn || !state.audioNodes) return;
  const { master, oscs } = state.audioNodes;
  const now = state.audioCtx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
  setTimeout(() => {
    oscs.forEach((o) => { try { o.stop(); } catch {} });
  }, 550);
  state.audioNodes = null;
  state.audioOn = false;
  document.getElementById('btn-audio')?.setAttribute('aria-pressed', 'false');
}

function playChime() {
  if (!state.audioCtx) return;
  try {
    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const g = state.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.25);
    g.gain.setValueAtTime(0.04, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    osc.connect(g);
    g.connect(state.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.75);
  } catch {}
}

/* Opening Gate Controller */
function setupGate() {
  const gate = document.getElementById('opening-gate');
  const stage = document.getElementById('gate-stage');
  const video = document.getElementById('opening-video');
  const cssDoors = document.getElementById('css-doors');
  const openBtn = document.getElementById('btn-open-gate');
  const skipBtn = document.getElementById('btn-skip-gate');
  const replayBtn = document.getElementById('btn-replay');

  const finishGate = () => {
    gate.classList.add('is-hidden');
    document.getElementById('chapter-hero')?.scrollIntoView({ behavior: 'instant' });
  };

  const runCssFallback = () => {
    cssDoors.classList.add('is-active');
    requestAnimationFrame(() => cssDoors.classList.add('is-open'));
    setTimeout(finishGate, 1050);
  };

  const startOpening = async () => {
    if (stage.classList.contains('is-opening')) return;
    stage.classList.add('is-opening');
    startAmbientAudio();

    if (state.reducedMotion) {
      finishGate();
      return;
    }

    try {
      video.currentTime = 0;
      video.classList.add('is-playing');
      const onEnded = () => {
        video.removeEventListener('ended', onEnded);
        finishGate();
      };
      video.addEventListener('ended', onEnded);
      await video.play();
    } catch {
      video.classList.remove('is-playing');
      runCssFallback();
    }
  };

  openBtn?.addEventListener('click', startOpening);
  skipBtn?.addEventListener('click', finishGate);
  replayBtn?.addEventListener('click', () => {
    gate.classList.remove('is-hidden');
    stage.classList.remove('is-opening');
    cssDoors.classList.remove('is-active', 'is-open');
    video.classList.remove('is-playing');
    video.pause();
    video.currentTime = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
}

/* Countdown */
function setupCountdown() {
  const target = new Date(state.data.event.dateIso).getTime();
  const tick = () => {
    const diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff / 3600000) % 24);
    const m = Math.floor((diff / 60000) % 60);
    const s = Math.floor((diff / 1000) % 60);
    document.getElementById('cd-days').textContent = String(d).padStart(2, '0');
    document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
    document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
    document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
  };
  tick();
  setInterval(tick, 1000);
}

/* Interactive Brass Oil Lamp */
function updateLampStatus() {
  const status = document.getElementById('pahana-status');
  if (!status || !state.dict.blessing) return;
  status.textContent = state.litWicks.size >= 5
    ? state.dict.blessing.lampLitAll
    : state.dict.blessing.lampHint;
}

function setupPahana() {
  const lightWick = (idx) => {
    const g = document.querySelector(`.wick-group[data-wick="${idx}"]`);
    if (!g) return;
    g.classList.add('is-lit');
    state.litWicks.add(idx);
    playChime();
    updateLampStatus();
  };

  document.querySelectorAll('.wick-group').forEach((g) => {
    const idx = Number(g.dataset.wick);
    g.addEventListener('click', () => lightWick(idx));
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        lightWick(idx);
      }
    });
  });

  document.getElementById('btn-light-all')?.addEventListener('click', () => {
    [0, 1, 2, 3, 4].forEach((idx, i) => {
      setTimeout(() => lightWick(idx), i * 140);
    });
  });
}

/* Programme Tabs */
function setupTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      document.getElementById('panel-morning').hidden = target !== 'morning';
      document.getElementById('panel-evening').hidden = target !== 'evening';
    });
  });
}

/* Calendar (.ics) Download */
function setupIcs() {
  document.getElementById('btn-ics')?.addEventListener('click', () => {
    const ev = state.data.event;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Cinnamon Pavilion//Wedding Invitation//EN',
      'BEGIN:VEVENT',
      'DTSTART:20271218T034800Z',
      'DTEND:20271218T180000Z',
      `SUMMARY:${state.data.couple.short} — Wedding at ${ev.venueName}`,
      `LOCATION:${ev.venueName}, ${ev.venueAddress}`,
      'DESCRIPTION:Modern Sri Lankan Poruwa Ceremony (Nekath 9:18 AM) and Sunset Pavilion Reception in Bentota.',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tharushi-kavindu-bentota-wedding.ics';
    a.click();
    URL.revokeObjectURL(url);
    const note = document.getElementById('ics-status');
    if (note) note.textContent = state.dict.hero?.calendarSaved || 'Calendar file downloaded';
  });
}

/* RSVP & Keepsake Pass */
function updateKeepsakeName() {
  const saved = JSON.parse(localStorage.getItem(STORAGE_RSVP) || 'null');
  const el = document.getElementById('keepsake-guest');
  if (!el) return;
  el.textContent = saved?.name?.trim() || state.dict.keepsake?.guestDefault || 'Honoured Guest';
}

function setupRsvp() {
  const form = document.getElementById('rsvp-form');
  const confirmed = document.getElementById('rsvp-confirmed');
  const editBtn = document.getElementById('btn-edit-rsvp');

  const restore = () => {
    const saved = JSON.parse(localStorage.getItem(STORAGE_RSVP) || 'null');
    if (!saved) return;
    document.getElementById('rsvp-name').value = saved.name || '';
    document.getElementById('rsvp-guests').value = saved.guests || '2';
    document.getElementById('rsvp-diet').value = saved.diet || 'standard';
    document.getElementById('rsvp-shuttle').checked = Boolean(saved.shuttle);
    document.getElementById('rsvp-song').value = saved.song || '';
    const rad = form.querySelector(`input[name="attending"][value="${saved.attending}"]`);
    if (rad) rad.checked = true;
    form.hidden = true;
    confirmed.hidden = false;
  };

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get('name') || '').trim(),
      attending: String(fd.get('attending') || 'yes'),
      guests: String(fd.get('guests') || '2'),
      diet: String(fd.get('diet') || 'standard'),
      shuttle: Boolean(fd.get('shuttle')),
      song: String(fd.get('song') || '').trim(),
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_RSVP, JSON.stringify(payload));
    form.hidden = true;
    confirmed.hidden = false;
    updateKeepsakeName();
  });

  editBtn?.addEventListener('click', () => {
    confirmed.hidden = true;
    form.hidden = false;
  });

  restore();
}

/* Ambient Petals & Scroll Reveals */
function setupPetals() {
  const layer = document.getElementById('petal-layer');
  if (!layer || state.reducedMotion) return;
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('span');
    p.className = 'petal';
    p.style.left = `${(i * 8.5 + 3) % 96}%`;
    p.style.animationDuration = `${11 + (i % 5) * 2.4}s`;
    p.style.animationDelay = `${(i * 1.1) % 9}s`;
    layer.appendChild(p);
  }
  document.addEventListener('visibilitychange', () => {
    layer.classList.toggle('is-paused', document.hidden);
  });
}

function setupReveals() {
  const items = document.querySelectorAll('.reveal');
  if (state.reducedMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });
  items.forEach((el) => io.observe(el));
}

async function init() {
  const res = await fetch('data.json');
  state.data = await res.json();

  document.getElementById('venue-name').textContent = state.data.event.venueName;
  document.getElementById('venue-address').textContent = state.data.event.venueAddress;
  document.getElementById('btn-maps').href = state.data.event.mapsUrl;
  document.getElementById('btn-call').href = `tel:${state.data.event.conciergePhone.replace(/\s+/g, '')}`;
  document.getElementById('keepsake-monogram').textContent = state.data.couple.monogram;

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => loadLang(btn.dataset.lang));
  });

  document.getElementById('btn-audio')?.addEventListener('click', () => {
    if (state.audioOn) stopAmbientAudio();
    else startAmbientAudio();
  });

  await loadLang(state.lang);
  setupGate();
  setupCountdown();
  setupPahana();
  setupTabs();
  setupIcs();
  setupRsvp();
  setupPetals();
  setupReveals();
}

init();
