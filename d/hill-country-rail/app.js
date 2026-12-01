(() => {
  'use strict';

  const state = {
    data: null,
    lang: 'en',
    lastSubmission: null,
    validationErrors: null,
    countdownTimer: null,
    openingTimer: null,
    rafPending: false
  };

  const els = {
    html: document.documentElement,
    body: document.body,
    langBtn: document.getElementById('lang-btn'),
    cover: document.getElementById('cover'),
    coverImg: document.getElementById('cover-img'),
    openingVideo: document.getElementById('opening-video'),
    openBtn: document.getElementById('open-btn'),
    skipBtn: document.getElementById('skip-btn'),
    journey: document.getElementById('journey'),
    railFill: document.getElementById('rail-fill'),
    railDots: Array.from(document.querySelectorAll('[data-rail-step]')),
    stations: Array.from(document.querySelectorAll('[data-station]')),
    tickets: Array.from(document.querySelectorAll('.ticket')),
    icsBtn: document.getElementById('ics-btn'),
    countdown: document.getElementById('countdown'),
    rsvpForm: document.getElementById('rsvp-form'),
    rsvpName: document.getElementById('rsvp-name'),
    rsvpAttendingRadios: Array.from(document.querySelectorAll('input[name="attending"]')),
    rsvpYesFields: document.getElementById('rsvp-yes-fields'),
    rsvpSeats: document.getElementById('rsvp-seats'),
    rsvpEvents: Array.from(document.querySelectorAll('input[name="events"]')),
    rsvpDietary: document.getElementById('rsvp-dietary'),
    rsvpAccess: document.getElementById('rsvp-access'),
    rsvpMessage: document.getElementById('rsvp-message'),
    rsvpErrorSummary: document.getElementById('rsvp-error-summary'),
    rsvpNameError: document.getElementById('rsvp-name-error'),
    rsvpAttendingError: document.getElementById('rsvp-attending-error'),
    rsvpConfirm: document.getElementById('rsvp-confirm'),
    replayBtn: document.getElementById('replay-btn')
  };

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function prefersReducedMotion() {
    return reducedMotionQuery.matches;
  }

  function getByPath(obj, path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function strings() {
    return state.data.strings[state.lang];
  }

  function hideMissingImages() {
    const imgs = document.querySelectorAll('img');
    imgs.forEach((img) => {
      img.addEventListener('error', () => {
        img.hidden = true;
      });
      if (img.complete && img.naturalWidth === 0) {
        img.hidden = true;
      }
    });
  }

  function renderTimetable(listId, items) {
    const list = document.getElementById(listId);
    if (!list || !Array.isArray(items)) return;
    list.innerHTML = '';
    items.forEach((item) => {
      const li = document.createElement('li');
      const timeSpan = document.createElement('span');
      timeSpan.className = 'tt-time';
      timeSpan.textContent = item.time;
      const descSpan = document.createElement('span');
      descSpan.className = 'tt-desc';
      descSpan.textContent = item.label;
      li.append(timeSpan, descSpan);
      list.appendChild(li);
    });
  }

  function renderRsvpSeatsOptions(s) {
    const prevValue = els.rsvpSeats.value || '1';
    const options = Array.from(els.rsvpSeats.options);
    options.forEach((opt) => {
      const n = Number(opt.value);
      opt.textContent = n === 1 ? `${n} ${s.rsvp.seatsUnit}` : `${n} ${s.rsvp.seatsUnitPlural}`;
    });
    els.rsvpSeats.value = prevValue;
  }

  function renderLanguage() {
    if (!state.data) return;
    const s = strings();

    els.html.lang = s.langCode;
    document.title = s.pageTitle;
    els.langBtn.textContent = s.langToggleLabel;
    els.langBtn.setAttribute('aria-label', s.langToggleAria);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = getByPath(s, el.dataset.i18n);
      if (typeof val === 'string') {
        el.textContent = val;
      }
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const val = getByPath(s, el.dataset.i18nAria);
      if (typeof val === 'string') {
        el.setAttribute('aria-label', val);
      }
    });

    document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      const val = getByPath(s, el.dataset.i18nAlt);
      if (typeof val === 'string') {
        el.setAttribute('alt', val);
      }
    });

    renderTimetable('nekath-list', s.stations['1'].items);
    renderTimetable('ceremony-list', s.stations['2'].items);
    renderTimetable('lunch-list', s.stations['3'].items);

    // Preserve typed form values while updating placeholders and option labels
    els.rsvpName.placeholder = s.rsvp.namePlaceholder;
    els.rsvpDietary.placeholder = s.rsvp.dietaryPlaceholder;
    els.rsvpAccess.placeholder = s.rsvp.accessPlaceholder;
    els.rsvpMessage.placeholder = s.rsvp.messagePlaceholder;
    renderRsvpSeatsOptions(s);

    if (state.validationErrors) {
      renderValidationErrors(state.validationErrors);
    }

    if (state.lastSubmission && !els.rsvpConfirm.hidden) {
      renderRsvpConfirmation(state.lastSubmission);
    }
  }

  function toggleLanguage() {
    state.lang = state.lang === 'en' ? 'si' : 'en';
    renderLanguage();
  }

  function finishOpening() {
    if (state.openingTimer) {
      clearTimeout(state.openingTimer);
      state.openingTimer = null;
    }

    if (!els.openingVideo.paused) {
      els.openingVideo.pause();
    }
    els.openingVideo.hidden = true;
    els.journey.removeAttribute('inert');
    els.body.classList.remove('cover-active');

    const fadeMs = prefersReducedMotion() ? 0 : 500;
    if (fadeMs === 0) {
      els.cover.hidden = true;
      els.cover.classList.remove('is-fading');
      window.scrollTo(0, 0);
      scheduleUpdate();
      return;
    }

    els.cover.classList.add('is-fading');
    window.setTimeout(() => {
      els.cover.hidden = true;
      els.cover.classList.remove('is-fading');
      window.scrollTo(0, 0);
      scheduleUpdate();
    }, fadeMs);
  }

  function handleOpenTap() {
    const videoSrc = state.data && state.data.openingVideo ? state.data.openingVideo.trim() : '';
    if (!videoSrc || prefersReducedMotion()) {
      finishOpening();
      return;
    }

    els.openBtn.disabled = true;
    els.openingVideo.src = videoSrc;
    els.openingVideo.hidden = false;
    els.openingVideo.currentTime = 0;

    const onDone = () => {
      els.openingVideo.removeEventListener('ended', onDone);
      els.openingVideo.removeEventListener('error', onDone);
      els.openBtn.disabled = false;
      finishOpening();
    };

    els.openingVideo.addEventListener('ended', onDone);
    els.openingVideo.addEventListener('error', onDone);
    state.openingTimer = window.setTimeout(onDone, 9000);

    const playPromise = els.openingVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(onDone);
    }
  }

  function handleSkip() {
    els.openBtn.disabled = false;
    finishOpening();
  }

  function handleReplay() {
    if (state.openingTimer) {
      clearTimeout(state.openingTimer);
      state.openingTimer = null;
    }
    els.openBtn.disabled = false;
    els.openingVideo.hidden = true;
    els.openingVideo.removeAttribute('src');
    els.cover.classList.remove('is-fading');
    els.cover.hidden = false;
    els.body.classList.add('cover-active');
    els.journey.setAttribute('inert', '');
    window.scrollTo(0, 0);
  }

  function updateCountdown() {
    if (!state.data || !els.countdown) return;
    const targetMs = Date.parse(state.data.event.targetIso);
    const diffMs = Math.max(0, targetMs - Date.now());
    const totalSecs = Math.floor(diffMs / 1000);

    const days = Math.floor(totalSecs / 86400);
    const hours = Math.floor((totalSecs % 86400) / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;

    const pad = (n, len = 2) => String(n).padStart(len, '0');
    const dayEl = els.countdown.querySelector('[data-cd="days"]');
    const hrEl = els.countdown.querySelector('[data-cd="hours"]');
    const minEl = els.countdown.querySelector('[data-cd="mins"]');
    const secEl = els.countdown.querySelector('[data-cd="secs"]');

    if (dayEl) dayEl.textContent = pad(days, 3);
    if (hrEl) hrEl.textContent = pad(hours);
    if (minEl) minEl.textContent = pad(mins);
    if (secEl) secEl.textContent = pad(secs);
  }

  function buildIcsContent() {
    const ics = state.data.event.ics;
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Hill Country Rail//Wedding Invitation//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VTIMEZONE',
      'TZID:Asia/Colombo',
      'BEGIN:STANDARD',
      'DTSTART:19700101T000000',
      'TZOFFSETFROM:+0530',
      'TZOFFSETTO:+0530',
      'TZNAME:+0530',
      'END:STANDARD',
      'END:VTIMEZONE',
      'BEGIN:VEVENT',
      `UID:${ics.uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=Asia/Colombo:${ics.dtstart}`,
      `DTEND;TZID=Asia/Colombo:${ics.dtend}`,
      `SUMMARY:${ics.summary}`,
      `LOCATION:${ics.location}`,
      `DESCRIPTION:${ics.description}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    return lines.join('\r\n') + '\r\n';
  }

  function downloadIcs() {
    if (!state.data) return;
    const content = buildIcsContent();
    window.__lastIcs = content;
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = state.data.event.ics.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function updateStationMotion() {
    const vh = window.innerHeight || 800;
    const reduced = prefersReducedMotion();

    els.stations.forEach((station) => {
      const rect = station.getBoundingClientRect();
      const rawProgress = (vh - rect.top) / (vh + rect.height);
      const progress = reduced ? 0.5 : clamp01(rawProgress);

      const stage = station.querySelector('.painting-stage');
      const painting = station.querySelector('.painting-img');
      const train = station.querySelector('.train');

      if (painting) {
        const isMirrored = painting.classList.contains('painting-img--mirrored');
        if (reduced) {
          painting.style.transform = isMirrored ? 'translate3d(0, 0, 0) scaleX(-1)' : 'translate3d(0, 0, 0)';
        } else {
          const parallaxY = (progress - 0.5) * 28;
          painting.style.transform = isMirrored
            ? `translate3d(0, ${parallaxY.toFixed(2)}px, 0) scaleX(-1) scale(1.08)`
            : `translate3d(0, ${parallaxY.toFixed(2)}px, 0) scale(1.08)`;
        }
      }

      if (train && stage) {
        const stageWidth = stage.clientWidth || 390;
        const trainWidth = train.getBoundingClientRect().width || Math.max(96, stageWidth * 0.28);
        const isRtl = stage.dataset.direction === 'rtl';

        // Map progress 0..1 across full stage width plus train width on both edges
        const x = isRtl
          ? stageWidth - progress * (stageWidth + trainWidth)
          : -trainWidth + progress * (stageWidth + trainWidth);
        const bobY = reduced ? 0 : Math.sin(progress * Math.PI * 10) * 2.5;

        train.style.transform = isRtl
          ? `translate3d(${x.toFixed(2)}px, ${bobY.toFixed(2)}px, 0) scaleX(-1)`
          : `translate3d(${x.toFixed(2)}px, ${bobY.toFixed(2)}px, 0)`;
      }
    });
  }

  function updateProgressTrack() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = clamp01(window.scrollY / maxScroll);
    if (els.railFill) {
      els.railFill.style.transform = `scaleY(${scrollProgress.toFixed(4)})`;
    }

    const steps = Array.from(document.querySelectorAll('[data-step]'));
    const midY = (window.innerHeight || 800) * 0.45;
    let currentStep = 0;

    steps.forEach((stepEl) => {
      const idx = Number(stepEl.dataset.step);
      const rect = stepEl.getBoundingClientRect();
      if (rect.top <= midY) {
        currentStep = idx;
      }
    });

    els.railDots.forEach((dot) => {
      const stepIdx = Number(dot.dataset.railStep);
      dot.classList.toggle('is-passed', stepIdx <= currentStep);
      dot.classList.toggle('is-current', stepIdx === currentStep);
    });
  }

  function punchTicket(ticket) {
    if (!ticket) return;
    ticket.classList.add('is-visible');
    if (prefersReducedMotion()) {
      ticket.classList.add('is-punched');
      return;
    }
    if (!ticket.classList.contains('is-punched')) {
      window.setTimeout(() => {
        ticket.classList.add('is-punched');
      }, 240);
    }
  }

  function checkVisibleTickets() {
    const vh = window.innerHeight || 800;
    els.tickets.forEach((ticket) => {
      if (ticket.classList.contains('is-punched') && ticket.classList.contains('is-visible')) return;
      const rect = ticket.getBoundingClientRect();
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        punchTicket(ticket);
      }
    });
  }

  function updateFrame() {
    state.rafPending = false;
    if (els.body.classList.contains('cover-active')) return;
    updateStationMotion();
    updateProgressTrack();
    checkVisibleTickets();
  }

  function scheduleUpdate() {
    if (state.rafPending) return;
    state.rafPending = true;
    window.requestAnimationFrame(updateFrame);
  }

  function setupTicketObserver() {
    if (prefersReducedMotion()) {
      els.tickets.forEach((t) => {
        t.classList.add('is-visible', 'is-punched');
      });
      return;
    }

    if (!('IntersectionObserver' in window)) {
      els.tickets.forEach(punchTicket);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !els.body.classList.contains('cover-active')) {
            punchTicket(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    els.tickets.forEach((ticket) => observer.observe(ticket));
  }

  function getSelectedAttending() {
    const checked = els.rsvpAttendingRadios.find((r) => r.checked);
    return checked ? checked.value : '';
  }

  function syncYesOnlyFields() {
    const attending = getSelectedAttending();
    const isYes = attending === 'yes';
    els.rsvpYesFields.hidden = !isYes;
  }

  function renderValidationErrors(errors) {
    const s = strings();
    const hasErrors = Boolean(errors && (errors.name || errors.attending));

    els.rsvpName.classList.toggle('is-invalid', Boolean(errors && errors.name));
    els.rsvpNameError.hidden = !(errors && errors.name);
    if (errors && errors.name) {
      els.rsvpNameError.textContent = s.rsvp.errors.nameRequired;
    }

    els.rsvpAttendingError.hidden = !(errors && errors.attending);
    if (errors && errors.attending) {
      els.rsvpAttendingError.textContent = s.rsvp.errors.attendingRequired;
    }

    els.rsvpErrorSummary.hidden = !hasErrors;
    if (hasErrors) {
      els.rsvpErrorSummary.textContent = s.rsvp.errors.summary;
    }
  }

  function renderRsvpConfirmation(submission) {
    const s = strings();
    const c = s.rsvp.confirm;
    const isYes = submission.attending === 'yes';

    const headingTemplate = isYes ? c.headingYes : c.headingNo;
    const headingText = headingTemplate.replace('{name}', submission.name);

    const seatsNum = Number(submission.seats || 1);
    const seatsLabel = seatsNum === 1
      ? `${seatsNum} ${s.rsvp.seatsUnit}`
      : `${seatsNum} ${s.rsvp.seatsUnitPlural}`;
    const statusText = isYes ? c.statusYes.replace('{seats}', seatsLabel) : c.statusNo;

    const eventLabels = submission.events.map((ev) => (
      ev === 'wedding' ? s.rsvp.eventWedding : s.rsvp.eventHomecoming
    ));

    els.rsvpConfirm.innerHTML = '';

    const badge = document.createElement('span');
    badge.className = 'confirm-badge';
    badge.textContent = c.badge;

    const heading = document.createElement('h3');
    heading.className = 'confirm-heading';
    heading.textContent = headingText;

    const demo = document.createElement('p');
    demo.className = 'confirm-demo';
    demo.textContent = c.demoNotice;

    const dl = document.createElement('dl');
    dl.className = 'confirm-dl';

    const addRow = (label, value) => {
      const row = document.createElement('div');
      row.className = 'confirm-row';
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      row.append(dt, dd);
      dl.appendChild(row);
    };

    addRow(c.labelName, submission.name);
    addRow(c.labelStatus, statusText);
    if (isYes) {
      addRow(c.labelEvents, eventLabels.length ? eventLabels.join(' · ') : c.eventsNone);
    }
    if (submission.dietary) addRow(c.labelDietary, submission.dietary);
    if (submission.access) addRow(c.labelAccess, submission.access);
    if (submission.message) addRow(c.labelMessage, submission.message);

    const actions = document.createElement('div');
    actions.className = 'ticket-actions';
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-ticket btn-ticket--secondary';
    editBtn.textContent = s.rsvp.editBtn;
    editBtn.addEventListener('click', () => {
      els.rsvpConfirm.hidden = true;
      els.rsvpForm.hidden = false;
      els.rsvpName.focus();
    });
    actions.appendChild(editBtn);

    els.rsvpConfirm.append(badge, heading, demo, dl, actions);
    els.rsvpConfirm.hidden = false;
  }

  function handleRsvpSubmit(event) {
    event.preventDefault();
    const name = els.rsvpName.value.trim();
    const attending = getSelectedAttending();

    const errors = {
      name: !name,
      attending: !attending
    };

    if (errors.name || errors.attending) {
      state.validationErrors = errors;
      renderValidationErrors(errors);
      if (errors.name) {
        els.rsvpName.focus();
      } else {
        els.rsvpAttendingRadios[0].focus();
      }
      return;
    }

    state.validationErrors = null;
    renderValidationErrors(null);

    const events = attending === 'yes'
      ? els.rsvpEvents.filter((cb) => cb.checked).map((cb) => cb.value)
      : [];

    const submission = {
      name,
      attending,
      seats: attending === 'yes' ? els.rsvpSeats.value : '0',
      events,
      dietary: els.rsvpDietary.value.trim(),
      access: els.rsvpAccess.value.trim(),
      message: els.rsvpMessage.value.trim(),
      lang: state.lang,
      demoOnly: true,
      timestamp: new Date().toISOString()
    };

    state.lastSubmission = submission;
    window.__lastRsvp = submission;
    els.rsvpForm.hidden = true;
    renderRsvpConfirmation(submission);
  }

  function bindEvents() {
    els.langBtn.addEventListener('click', toggleLanguage);
    els.openBtn.addEventListener('click', handleOpenTap);
    els.skipBtn.addEventListener('click', handleSkip);
    els.replayBtn.addEventListener('click', handleReplay);
    els.icsBtn.addEventListener('click', downloadIcs);

    els.rsvpAttendingRadios.forEach((radio) => {
      radio.addEventListener('change', () => {
        syncYesOnlyFields();
        if (state.validationErrors && state.validationErrors.attending) {
          state.validationErrors.attending = false;
          renderValidationErrors(state.validationErrors);
        }
      });
    });

    els.rsvpName.addEventListener('input', () => {
      if (state.validationErrors && state.validationErrors.name && els.rsvpName.value.trim()) {
        state.validationErrors.name = false;
        renderValidationErrors(state.validationErrors);
      }
    });

    els.rsvpForm.addEventListener('submit', handleRsvpSubmit);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    reducedMotionQuery.addEventListener('change', scheduleUpdate);
  }

  async function init() {
    hideMissingImages();
    bindEvents();
    syncYesOnlyFields();

    try {
      const response = await fetch('data.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Failed to load data.json (${response.status})`);
      }
      state.data = await response.json();
      renderLanguage();
      updateCountdown();
      state.countdownTimer = window.setInterval(updateCountdown, 1000);
      setupTicketObserver();
      scheduleUpdate();
    } catch (err) {
      console.error(err);
    }
  }

  init();
})();
