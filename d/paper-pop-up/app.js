const TOTAL_SPREADS = 5;
const FOLD_DURATION_MS = 420;
const RISE_SETTLE_MS = 1120;
const VIDEO_SAFETY_TIMEOUT_MS = 9000;

const state = {
  data: null,
  lang: 'en',
  opened: false,
  currentSpread: 1,
  isTransitioning: false,
  rsvpSubmitted: false,
  rsvpErrorKey: null,
  countdownTimer: null,
  idleTimer: null,
  videoTimeout: null
};

const el = {};

function $(id) {
  return document.getElementById(id);
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function cacheDom() {
  el.langBtn = $('lang-btn');
  el.cover = $('cover');
  el.coverImg = $('cover-img');
  el.openingVideo = $('opening-video');
  el.openBtn = $('open-btn');
  el.tapHint = $('tap-hint');
  el.skipBtn = $('skip-btn');

  el.cardShell = $('card-shell');
  el.backBtn = $('back-btn');
  el.backLabel = $('back-label');
  el.nextBtn = $('next-btn');
  el.nextLabel = $('next-label');
  el.dots = Array.from(document.querySelectorAll('.dot'));

  el.spreads = Array.from({ length: TOTAL_SPREADS }, (_, i) => $(`spread-${i + 1}`));

  el.icsBtn = $('ics-btn');
  el.countdown = $('countdown');
  el.cdDays = $('cd-days');
  el.cdHours = $('cd-hours');
  el.cdMins = $('cd-mins');
  el.cdSecs = $('cd-secs');
  el.cdDaysLbl = $('cd-days-lbl');
  el.cdHoursLbl = $('cd-hours-lbl');
  el.cdMinsLbl = $('cd-mins-lbl');
  el.cdSecsLbl = $('cd-secs-lbl');

  el.rsvpForm = $('rsvp-form');
  el.rsvpName = $('rsvp-name');
  el.rsvpYes = $('rsvp-yes');
  el.rsvpNo = $('rsvp-no');
  el.rsvpGuestsWrap = $('rsvp-guests-wrap');
  el.rsvpGuests = $('rsvp-guests');
  el.rsvpDietary = $('rsvp-dietary');
  el.rsvpAccess = $('rsvp-access');
  el.rsvpMessage = $('rsvp-message');
  el.rsvpError = $('rsvp-error');
  el.rsvpSubmit = $('rsvp-submit');
  el.rsvpConfirm = $('rsvp-confirm');
  el.rsvpEditBtn = $('rsvp-edit-btn');
}

function hideBrokenImages() {
  document.querySelectorAll('img').forEach((img) => {
    const handleError = () => {
      const layer = img.closest('.popup-layer');
      if (layer) {
        layer.hidden = true;
      } else {
        img.hidden = true;
      }
    };
    if (img.complete && img.naturalWidth === 0) {
      handleError();
    } else {
      img.addEventListener('error', handleError, { once: true });
    }
  });
}

function renderStrings() {
  const t = state.data.i18n[state.lang];
  document.documentElement.lang = state.lang;

  // Language pill
  el.langBtn.setAttribute('aria-label', t.langToggleLabel);
  el.langBtn.setAttribute('aria-pressed', String(state.lang === 'si'));
  el.langBtn.querySelectorAll('.lang-opt').forEach((span) => {
    span.classList.toggle('is-current', span.dataset.lang === state.lang);
  });

  // Cover
  el.coverImg.alt = t.cover.imageAlt;
  el.tapHint.textContent = t.cover.tapHint;
  el.openBtn.setAttribute('aria-label', t.cover.openAria);
  el.skipBtn.textContent = t.cover.skip;

  // Footer
  el.backLabel.textContent = t.nav.back;
  el.nextLabel.textContent = t.nav.next;
  el.backBtn.setAttribute('aria-label', t.nav.backAria);
  el.nextBtn.setAttribute('aria-label', t.nav.nextAria);
  el.dots.forEach((dot, idx) => {
    const label = t.nav.spreadLabels[idx] || `${idx + 1}`;
    dot.setAttribute('aria-label', `${idx + 1}: ${label}`);
  });

  // Layer alt texts
  state.data.spreads.forEach((sp, idx) => {
    const spreadEl = el.spreads[idx];
    if (!spreadEl) return;
    const imgs = spreadEl.querySelectorAll('.layer-img');
    sp.layers.forEach((layerDef, lIdx) => {
      if (imgs[lIdx] && layerDef.alt[state.lang]) {
        imgs[lIdx].alt = layerDef.alt[state.lang];
      }
    });
  });

  // Spread 1
  $('s1-eyebrow').textContent = t.spread1.eyebrow;
  $('s1-heading').textContent = t.spread1.heading;
  $('s1-hosts').textContent = t.spread1.hosts;
  $('s1-bride').textContent = t.spread1.bride;
  $('s1-amp').textContent = t.spread1.amp;
  $('s1-groom-prefix').textContent = t.spread1.groomPrefix;
  $('s1-groom').textContent = t.spread1.groom;
  $('s1-couple-full').textContent = t.spread1.coupleFull;
  $('s1-date-venue').textContent = t.spread1.dateVenue;
  $('s1-sample-note').textContent = t.spread1.sampleNote;

  // Spread 2
  $('s2-eyebrow').textContent = t.spread2.eyebrow;
  $('s2-heading').textContent = t.spread2.heading;
  $('s2-poruwa-label').textContent = t.spread2.poruwaLabel;
  $('s2-poruwa-time').textContent = t.spread2.poruwaTime;
  $('s2-going-label').textContent = t.spread2.goingAwayLabel;
  $('s2-going-time').textContent = t.spread2.goingAwayTime;
  el.cdDaysLbl.textContent = t.spread2.units.days;
  el.cdHoursLbl.textContent = t.spread2.units.hours;
  el.cdMinsLbl.textContent = t.spread2.units.minutes;
  el.cdSecsLbl.textContent = t.spread2.units.seconds;
  el.icsBtn.textContent = t.spread2.addCalendar;
  updateCountdown();

  // Spread 3
  $('s3-eyebrow').textContent = t.spread3.eyebrow;
  $('s3-heading').textContent = t.spread3.heading;
  const schedList = $('s3-schedule');
  schedList.innerHTML = '';
  t.spread3.schedule.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'schedule-row';
    const timeSpan = document.createElement('span');
    timeSpan.className = 'schedule-time';
    timeSpan.textContent = item.time;
    const titleSpan = document.createElement('span');
    titleSpan.className = 'schedule-title';
    titleSpan.textContent = item.title;
    li.append(timeSpan, titleSpan);
    schedList.appendChild(li);
  });
  $('s3-dress-heading').textContent = t.spread3.dressHeading;
  $('s3-dress-text').textContent = t.spread3.dressText;

  // Spread 4
  $('s4-eyebrow').textContent = t.spread4.eyebrow;
  $('s4-heading').textContent = t.spread4.heading;
  $('s4-address').textContent = t.spread4.address;
  $('s4-maps-link').textContent = t.spread4.mapsBtn;
  $('s4-maps-link').href = state.data.event.links.maps;
  $('s4-hotel-link').textContent = t.spread4.hotelBtn;
  $('s4-hotel-link').href = state.data.event.links.hotel;
  const notesList = $('s4-notes');
  notesList.innerHTML = '';
  t.spread4.notes.forEach((note) => {
    const li = document.createElement('li');
    li.textContent = note;
    notesList.appendChild(li);
  });

  // Spread 5 (preserve form input values when toggling language)
  $('s5-eyebrow').textContent = t.spread5.eyebrow;
  $('s5-heading').textContent = t.spread5.heading;
  $('s5-deadline').textContent = t.spread5.deadline;
  $('lbl-name').textContent = t.spread5.nameLabel;
  el.rsvpName.placeholder = t.spread5.namePlaceholder;
  $('lbl-attending').textContent = t.spread5.attendingLabel;
  $('lbl-attending-yes').textContent = t.spread5.attendingYes;
  $('lbl-attending-no').textContent = t.spread5.attendingNo;
  $('lbl-guests').textContent = t.spread5.guestsLabel;

  const currentGuestVal = el.rsvpGuests.value || '1';
  Array.from(el.rsvpGuests.options).forEach((opt, i) => {
    if (t.spread5.guestOptions[i]) {
      opt.textContent = t.spread5.guestOptions[i];
    }
  });
  el.rsvpGuests.value = currentGuestVal;

  $('lbl-dietary').textContent = t.spread5.dietaryLabel;
  el.rsvpDietary.placeholder = t.spread5.dietaryPlaceholder;
  $('lbl-access').textContent = t.spread5.accessLabel;
  $('lbl-message').textContent = t.spread5.messageLabel;
  el.rsvpMessage.placeholder = t.spread5.messagePlaceholder;
  el.rsvpSubmit.textContent = t.spread5.submitBtn;
  $('s5-gift-line').textContent = t.spread5.giftLine;

  if (state.rsvpErrorKey) {
    el.rsvpError.textContent = t.spread5.validation[state.rsvpErrorKey];
    el.rsvpError.hidden = false;
  }

  if (state.rsvpSubmitted && window.__lastRsvp) {
    renderConfirmation(window.__lastRsvp);
  }
}

function updateCountdown() {
  if (!state.data) return;
  const targetMs = Date.parse(state.data.event.dateIso);
  const nowMs = Date.now();
  const diff = Math.max(0, targetMs - nowMs);
  const t = state.data.i18n[state.lang].spread2;

  if (diff === 0) {
    el.cdDays.textContent = '000';
    el.cdHours.textContent = '00';
    el.cdMins.textContent = '00';
    el.cdSecs.textContent = '00';
    $('s2-countdown-caption').textContent = t.countdownArrived;
    return;
  }

  $('s2-countdown-caption').textContent = t.countdownCaption;
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  el.cdDays.textContent = String(days).padStart(3, '0');
  el.cdHours.textContent = String(hours).padStart(2, '0');
  el.cdMins.textContent = String(mins).padStart(2, '0');
  el.cdSecs.textContent = String(secs).padStart(2, '0');
}

function updateFooterNav() {
  el.backBtn.disabled = state.currentSpread <= 1;
  el.nextBtn.disabled = state.currentSpread >= TOTAL_SPREADS;
  el.backBtn.setAttribute('aria-disabled', String(el.backBtn.disabled));
  el.nextBtn.setAttribute('aria-disabled', String(el.nextBtn.disabled));

  el.dots.forEach((dot) => {
    const target = Number(dot.dataset.target);
    const active = target === state.currentSpread;
    dot.classList.toggle('is-active', active);
    if (active) {
      dot.setAttribute('aria-current', 'step');
    } else {
      dot.removeAttribute('aria-current');
    }
  });
}

function resetSpreadLayers(spreadEl, modeClass) {
  spreadEl.querySelectorAll('.popup-layer').forEach((layer) => {
    layer.classList.remove('is-folded', 'is-standing', 'is-folding', 'is-idle');
    layer.classList.add(modeClass);
  });
}

function riseSpread(spreadEl) {
  clearTimeout(state.idleTimer);
  spreadEl.hidden = false;
  spreadEl.setAttribute('aria-hidden', 'false');

  if (prefersReducedMotion()) {
    resetSpreadLayers(spreadEl, 'is-standing');
    return;
  }

  resetSpreadLayers(spreadEl, 'is-folded');
  // Force layout so folded transform is committed before transitioning to standing
  void spreadEl.offsetHeight;

  requestAnimationFrame(() => {
    spreadEl.querySelectorAll('.popup-layer').forEach((layer) => {
      layer.classList.remove('is-folded');
      layer.classList.add('is-standing');
    });
  });

  state.idleTimer = setTimeout(() => {
    spreadEl.querySelectorAll('.popup-layer.is-standing').forEach((layer) => {
      layer.classList.add('is-idle');
    });
  }, RISE_SETTLE_MS);
}

function goToSpread(targetNumber) {
  if (!state.opened) return;
  const next = Math.max(1, Math.min(TOTAL_SPREADS, targetNumber));
  if (next === state.currentSpread || state.isTransitioning) return;

  const prevEl = el.spreads[state.currentSpread - 1];
  const nextEl = el.spreads[next - 1];
  state.currentSpread = next;
  updateFooterNav();

  if (prefersReducedMotion()) {
    prevEl.hidden = true;
    prevEl.setAttribute('aria-hidden', 'true');
    riseSpread(nextEl);
    return;
  }

  state.isTransitioning = true;
  clearTimeout(state.idleTimer);
  resetSpreadLayers(prevEl, 'is-folding');

  setTimeout(() => {
    prevEl.hidden = true;
    prevEl.setAttribute('aria-hidden', 'true');
    resetSpreadLayers(prevEl, 'is-folded');
    riseSpread(nextEl);
    state.isTransitioning = false;
  }, FOLD_DURATION_MS);
}

function finishOpeningToSpread1() {
  if (state.opened) return;
  state.opened = true;
  clearTimeout(state.videoTimeout);

  if (!el.openingVideo.paused) {
    el.openingVideo.pause();
  }

  el.cover.classList.add('is-opening');
  el.cover.setAttribute('aria-hidden', 'true');

  el.cardShell.hidden = false;
  el.cardShell.setAttribute('aria-hidden', 'false');
  void el.cardShell.offsetHeight;
  el.cardShell.classList.add('is-visible');

  state.currentSpread = 1;
  updateFooterNav();
  riseSpread(el.spreads[0]);

  const hideDelay = prefersReducedMotion() ? 50 : 500;
  setTimeout(() => {
    el.cover.hidden = true;
    el.openingVideo.hidden = true;
  }, hideDelay);
}

function handleOpenClick() {
  if (state.opened) return;
  const videoSrc = (state.data.openingVideo || '').trim();

  if (videoSrc && !prefersReducedMotion()) {
    el.openBtn.hidden = true;
    el.openingVideo.src = videoSrc;
    el.openingVideo.hidden = false;

    const done = () => finishOpeningToSpread1();
    el.openingVideo.addEventListener('ended', done, { once: true });
    el.openingVideo.addEventListener('error', done, { once: true });
    state.videoTimeout = setTimeout(done, VIDEO_SAFETY_TIMEOUT_MS);

    const playPromise = el.openingVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(done);
    }
    return;
  }

  finishOpeningToSpread1();
}

function generateIcsContent() {
  const ics = state.data.event.ics;
  const t = state.data.i18n[state.lang].spread2.ics;
  const now = new Date();
  const dtStamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Paper Pop-Up Wedding//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    `TZID:${ics.tzId}`,
    `X-LIC-LOCATION:${ics.tzId}`,
    'BEGIN:STANDARD',
    `TZOFFSETFROM:${ics.tzOffset}`,
    `TZOFFSETTO:${ics.tzOffset}`,
    'TZNAME:+0530',
    'DTSTART:19700101T000000',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:${ics.uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=${ics.tzId}:${ics.dtStart}`,
    `DTEND;TZID=${ics.tzId}:${ics.dtEnd}`,
    `SUMMARY:${t.summary}`,
    `LOCATION:${t.location}`,
    `DESCRIPTION:${t.description}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

function downloadIcs() {
  const content = generateIcsContent();
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'sachini-dilan-wedding.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function syncGuestsVisibility() {
  const attendingYes = el.rsvpYes.checked;
  el.rsvpGuestsWrap.hidden = !attendingYes;
  el.rsvpGuests.disabled = !attendingYes;
}

function renderConfirmation(payload) {
  const t = state.data.i18n[state.lang].spread5.confirm;
  $('confirm-title').textContent = t.title;
  $('confirm-demo-notice').textContent = t.demoNotice;
  $('confirm-summary').textContent = payload.attending ? t.acceptedSummary : t.declinedSummary;
  el.rsvpEditBtn.textContent = t.editBtn;

  const dl = $('confirm-details');
  dl.innerHTML = '';
  const rows = [
    [t.fields.name, payload.name],
    [t.fields.status, payload.attending ? t.fields.statusYes : t.fields.statusNo]
  ];
  if (payload.attending) {
    const guestText = state.data.i18n[state.lang].spread5.guestOptions[payload.guests - 1] || String(payload.guests);
    rows.push([t.fields.guests, guestText]);
  }
  if (payload.dietary) {
    rows.push([t.fields.dietary, payload.dietary]);
  }
  if (payload.access) {
    rows.push([t.fields.access, t.fields.accessYes]);
  }
  if (payload.message) {
    rows.push([t.fields.message, payload.message]);
  }

  rows.forEach(([label, val]) => {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = val;
    dl.append(dt, dd);
  });

  el.rsvpForm.hidden = true;
  el.rsvpConfirm.hidden = false;
}

function handleRsvpSubmit(event) {
  event.preventDefault();
  const t = state.data.i18n[state.lang].spread5;
  const name = el.rsvpName.value.trim();
  const attendingChoice = el.rsvpYes.checked ? 'yes' : (el.rsvpNo.checked ? 'no' : '');

  if (!name) {
    state.rsvpErrorKey = 'missingName';
    el.rsvpError.textContent = t.validation.missingName;
    el.rsvpError.hidden = false;
    el.rsvpName.focus();
    return;
  }

  if (!attendingChoice) {
    state.rsvpErrorKey = 'missingAttending';
    el.rsvpError.textContent = t.validation.missingAttending;
    el.rsvpError.hidden = false;
    el.rsvpYes.focus();
    return;
  }

  state.rsvpErrorKey = null;
  el.rsvpError.hidden = true;

  const attending = attendingChoice === 'yes';
  const payload = {
    name,
    attending,
    guests: attending ? Number(el.rsvpGuests.value || 1) : 0,
    dietary: el.rsvpDietary.value.trim(),
    access: el.rsvpAccess.checked,
    message: el.rsvpMessage.value.trim(),
    language: state.lang,
    demoOnly: true,
    submittedAt: new Date().toISOString()
  };

  window.__lastRsvp = payload;
  state.rsvpSubmitted = true;
  renderConfirmation(payload);
}

function bindEvents() {
  el.langBtn.addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'si' : 'en';
    renderStrings();
  });

  el.openBtn.addEventListener('click', handleOpenClick);
  el.skipBtn.addEventListener('click', finishOpeningToSpread1);

  el.backBtn.addEventListener('click', () => goToSpread(state.currentSpread - 1));
  el.nextBtn.addEventListener('click', () => goToSpread(state.currentSpread + 1));

  el.dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      goToSpread(Number(dot.dataset.target));
    });
  });

  document.addEventListener('keydown', (event) => {
    if (!state.opened) return;
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToSpread(state.currentSpread + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToSpread(state.currentSpread - 1);
    }
  });

  el.icsBtn.addEventListener('click', downloadIcs);

  el.rsvpYes.addEventListener('change', syncGuestsVisibility);
  el.rsvpNo.addEventListener('change', syncGuestsVisibility);
  el.rsvpForm.addEventListener('submit', handleRsvpSubmit);
  el.rsvpEditBtn.addEventListener('click', () => {
    state.rsvpSubmitted = false;
    el.rsvpConfirm.hidden = true;
    el.rsvpForm.hidden = false;
  });
}

async function init() {
  cacheDom();
  hideBrokenImages();

  const res = await fetch('data.json');
  state.data = await res.json();

  renderStrings();
  syncGuestsVisibility();
  bindEvents();

  state.countdownTimer = setInterval(updateCountdown, 1000);
}

init();
