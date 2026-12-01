(() => {
  'use strict';

  const SCENES = ['date', 'programme', 'travel', 'rsvp'];

  const state = {
    data: null,
    locale: 'en',
    inIntro: true,
    scene: 'date',
    programmeTab: 'ceremony',
    calendarDownloaded: false,
    rsvp: {
      attendance: 'accept',
      guestName: '',
      dietary: '',
      submitted: false,
      validationError: false
    }
  };

  const els = {};

  function cacheElements() {
    els.introScene = document.getElementById('intro-scene');
    els.mainShell = document.getElementById('main-shell');
    els.stage = document.getElementById('stage');
    els.openBtn = document.getElementById('open-btn');
    els.skipBtn = document.getElementById('skip-btn');
    els.replayBtn = document.getElementById('replay-btn');
    els.introLangToggle = document.getElementById('intro-lang-toggle');
    els.mainLangToggle = document.getElementById('main-lang-toggle');
    els.videoToggleBtn = document.getElementById('video-toggle-btn');
    els.videoCloseBtn = document.getElementById('video-close-btn');
    els.videoSlot = document.getElementById('video-slot');
    els.openingVideo = document.getElementById('opening-video');

    els.introImage = document.getElementById('intro-image');
    els.coupleImage = document.getElementById('couple-image');
    els.poruwaImage = document.getElementById('poruwa-image');
    els.dinnerImage = document.getElementById('dinner-image');

    els.icsBtn = document.getElementById('ics-btn');
    els.icsStatus = document.getElementById('ics-status');

    els.tabCeremony = document.getElementById('tab-ceremony');
    els.tabReception = document.getElementById('tab-reception');
    els.panelCeremony = document.getElementById('panel-ceremony');
    els.panelReception = document.getElementById('panel-reception');
    els.programmeTablist = document.getElementById('programme-tablist');

    els.ceremonySchedule = document.getElementById('ceremony-schedule');
    els.ceremonyTips = document.getElementById('ceremony-tips');
    els.receptionSchedule = document.getElementById('reception-schedule');
    els.receptionTips = document.getElementById('reception-tips');
    els.travelNotes = document.getElementById('travel-notes');
    els.officialVenueLink = document.getElementById('official-venue-link');
    els.mapsSearchLink = document.getElementById('maps-search-link');

    els.prevBtn = document.getElementById('prev-btn');
    els.nextBtn = document.getElementById('next-btn');
    els.navButtons = Array.from(document.querySelectorAll('[data-nav]'));
    els.sceneElements = Array.from(document.querySelectorAll('.scene[data-scene]'));

    els.rsvpForm = document.getElementById('rsvp-form');
    els.rsvpName = document.getElementById('rsvp-name');
    els.rsvpDietary = document.getElementById('rsvp-dietary');
    els.rsvpError = document.getElementById('rsvp-error');
    els.rsvpStatus = document.getElementById('rsvp-status');
    els.statusGuestVal = document.getElementById('status-guest-val');
    els.statusResponseVal = document.getElementById('status-response-val');
    els.statusDietaryVal = document.getElementById('status-dietary-val');
    els.rsvpEditBtn = document.getElementById('rsvp-edit-btn');
    els.rsvpClearBtn = document.getElementById('rsvp-clear-btn');
  }

  function resolvePath(obj, dotPath) {
    return dotPath.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : ''), obj);
  }

  function getLocaleData() {
    return state.data.locales[state.locale] || state.data.locales.en;
  }

  function applyTranslations() {
    const t = getLocaleData();
    document.documentElement.lang = t.htmlLang;
    document.title = t.pageTitle;

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const value = resolvePath(t, node.dataset.i18n);
      if (typeof value === 'string') {
        node.textContent = value;
      }
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
      const value = resolvePath(t, node.dataset.i18nAria);
      if (typeof value === 'string') {
        node.setAttribute('aria-label', value);
      }
    });

    [els.introLangToggle, els.mainLangToggle].forEach((btn) => {
      btn.textContent = t.nav.langToggle;
      btn.setAttribute('aria-label', t.nav.langToggleAria);
      btn.setAttribute('aria-pressed', String(state.locale === 'si'));
    });

    els.programmeTablist.setAttribute('aria-label', t.programme.tablistAria);
    els.introImage.alt = t.intro.imageAlt;
    els.coupleImage.alt = t.date.imageAlt;
    els.poruwaImage.alt = t.programme.tabs.ceremony.imageAlt;
    els.dinnerImage.alt = t.programme.tabs.reception.imageAlt;

    els.rsvpName.placeholder = t.rsvp.namePlaceholder;
    els.rsvpDietary.placeholder = t.rsvp.dietaryPlaceholder;

    if (state.calendarDownloaded) {
      els.icsStatus.textContent = t.date.calendarSaved;
    }

    renderSchedule(els.ceremonySchedule, t.programme.tabs.ceremony.schedule);
    renderTips(els.ceremonyTips, t.programme.tabs.ceremony.tips);
    renderSchedule(els.receptionSchedule, t.programme.tabs.reception.schedule);
    renderTips(els.receptionTips, t.programme.tabs.reception.tips);
    renderTravelNotes(t.travel.notes);
    renderRsvpState();
  }

  function renderSchedule(container, items) {
    container.replaceChildren();
    items.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'schedule-item';

      const timeEl = document.createElement('span');
      timeEl.className = 'schedule-time';
      timeEl.textContent = item.time;

      const textWrap = document.createElement('div');
      const titleEl = document.createElement('p');
      titleEl.className = 'schedule-title';
      titleEl.textContent = item.title;

      const detailEl = document.createElement('p');
      detailEl.className = 'schedule-detail';
      detailEl.textContent = item.detail;

      textWrap.append(titleEl, detailEl);
      li.append(timeEl, textWrap);
      container.appendChild(li);
    });
  }

  function renderTips(container, tips) {
    container.replaceChildren();
    tips.forEach((tip) => {
      const wrap = document.createElement('div');
      wrap.className = 'tip-card';

      const dt = document.createElement('dt');
      dt.textContent = tip.label;

      const dd = document.createElement('dd');
      dd.textContent = tip.text;

      wrap.append(dt, dd);
      container.appendChild(wrap);
    });
  }

  function renderTravelNotes(notes) {
    els.travelNotes.replaceChildren();
    notes.forEach((note) => {
      const card = document.createElement('article');
      card.className = 'travel-note-card';

      const h3 = document.createElement('h3');
      h3.textContent = note.title;

      const p = document.createElement('p');
      p.textContent = note.text;

      card.append(h3, p);
      els.travelNotes.appendChild(card);
    });
  }

  function triggerWeaveAnimation(container) {
    container.classList.remove('is-visible');
    void container.offsetWidth;
    container.classList.add('is-visible');
  }

  function setIntroMode(showIntro) {
    state.inIntro = showIntro;
    els.introScene.hidden = !showIntro;
    els.mainShell.hidden = showIntro;

    if (showIntro) {
      triggerWeaveAnimation(els.introScene);
      els.openBtn.focus();
    } else {
      stopOpeningVideo();
      setScene(state.scene, { focusStage: true });
    }
  }

  function setScene(sceneName, options = {}) {
    if (!SCENES.includes(sceneName)) return;
    state.scene = sceneName;

    els.sceneElements.forEach((section) => {
      const active = section.dataset.scene === sceneName;
      section.hidden = !active;
      if (active) {
        triggerWeaveAnimation(section);
      }
    });

    els.navButtons.forEach((btn) => {
      const active = btn.dataset.nav === sceneName;
      if (active) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    const idx = SCENES.indexOf(sceneName);
    els.prevBtn.disabled = idx <= 0;
    els.nextBtn.disabled = idx >= SCENES.length - 1;

    if (els.stage) {
      els.stage.scrollTop = 0;
      if (options.focusStage) {
        els.stage.focus();
      }
    }
  }

  function setProgrammeTab(tabName, options = {}) {
    if (tabName !== 'ceremony' && tabName !== 'reception') return;
    state.programmeTab = tabName;

    const isCeremony = tabName === 'ceremony';
    els.tabCeremony.setAttribute('aria-selected', String(isCeremony));
    els.tabCeremony.tabIndex = isCeremony ? 0 : -1;
    els.panelCeremony.hidden = !isCeremony;

    els.tabReception.setAttribute('aria-selected', String(!isCeremony));
    els.tabReception.tabIndex = isCeremony ? -1 : 0;
    els.panelReception.hidden = isCeremony;

    if (options.focusTab) {
      (isCeremony ? els.tabCeremony : els.tabReception).focus();
    }
  }

  function buildIcsContent() {
    const ev = state.data.event;
    const tEn = state.data.locales.en;
    const summary = `${tEn.couple} — Wedding`;
    const description = [
      'Two Threads Wedding Celebration at Jetwing Lake Dambulla (Asia/Colombo).',
      '3:30 PM Arrive | 3:50 PM Seated | 4:08 PM Poruwa nekath | 5:00 PM Family photos | 6:30 PM Dinner | 7:30 PM Dancing.',
      `Official venue info: ${ev.venueUrl}`
    ].join('\\n');

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Two Threads//Wedding Invitation Demo//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VTIMEZONE',
      'TZID:Asia/Colombo',
      'X-LIC-LOCATION:Asia/Colombo',
      'BEGIN:STANDARD',
      'TZOFFSETFROM:+0530',
      'TZOFFSETTO:+0530',
      'TZNAME:+0530',
      'DTSTART:19700101T000000',
      'END:STANDARD',
      'END:VTIMEZONE',
      'BEGIN:VEVENT',
      'UID:two-threads-20271120@local.demo',
      'DTSTAMP:20270101T000000Z',
      `DTSTART;TZID=${ev.timezone}:${ev.startLocal}`,
      `DTEND;TZID=${ev.timezone}:${ev.endLocal}`,
      `SUMMARY:${summary}`,
      `LOCATION:${ev.venueName}\\, ${ev.venueAddress}`,
      `DESCRIPTION:${description}`,
      `URL:${ev.venueUrl}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    return lines.join('\r\n');
  }

  function downloadIcs() {
    const content = buildIcsContent();
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'anuki-janith-wedding-2027-11-20.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    state.calendarDownloaded = true;
    els.icsStatus.textContent = getLocaleData().date.calendarSaved;
  }

  function syncRsvpInputsFromState() {
    const radios = els.rsvpForm.querySelectorAll('input[name="attendance"]');
    radios.forEach((radio) => {
      radio.checked = radio.value === state.rsvp.attendance;
    });
    els.rsvpName.value = state.rsvp.guestName;
    els.rsvpDietary.value = state.rsvp.dietary;
  }

  function renderRsvpState() {
    const t = getLocaleData();
    syncRsvpInputsFromState();

    if (state.rsvp.validationError) {
      els.rsvpError.textContent = t.rsvp.errorNoName;
      els.rsvpError.hidden = false;
    } else {
      els.rsvpError.textContent = '';
      els.rsvpError.hidden = true;
    }

    if (state.rsvp.submitted) {
      els.rsvpForm.hidden = true;
      els.rsvpStatus.hidden = false;
      els.statusGuestVal.textContent = state.rsvp.guestName;
      els.statusResponseVal.textContent =
        state.rsvp.attendance === 'accept' ? t.rsvp.statusAcceptText : t.rsvp.statusDeclineText;
      els.statusDietaryVal.textContent = state.rsvp.dietary.trim() || t.rsvp.statusEmptyDietary;
    } else {
      els.rsvpForm.hidden = false;
      els.rsvpStatus.hidden = true;
    }
  }

  let filmCleanup = null;
  function configureOpeningVideo() {
    const video = els.openingVideo;
    video.hidden = true;
    video.controls = false;
    video.muted = true;
    els.introImage.parentElement.append(video);
  }

  function stopOpeningVideo() {
    if (!filmCleanup) return;
    filmCleanup();
    filmCleanup = null;
  }

  function openWithFilm() {
    const src = (state.data.openingVideo || '').trim();
    if (filmCleanup) return;
    if (!src || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIntroMode(false);
      return;
    }
    const video = els.openingVideo;
    const enter = () => setIntroMode(false);
    const showFrame = () => { video.hidden = false; };
    const timeout = window.setTimeout(enter, 5700);
    filmCleanup = () => {
      clearTimeout(timeout);
      video.removeEventListener('playing', showFrame);
      video.removeEventListener('ended', enter);
      video.removeEventListener('error', enter);
      video.hidden = true;
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
    video.addEventListener('playing', showFrame, { once: true });
    video.addEventListener('ended', enter, { once: true });
    video.addEventListener('error', enter, { once: true });
    video.src = src;
    video.play().catch(() => { if (filmCleanup) enter(); });
  }

  function bindEvents() {
    els.openBtn.addEventListener('click', openWithFilm);
    els.skipBtn.addEventListener('click', () => setIntroMode(false));
    els.replayBtn.addEventListener('click', () => setIntroMode(true));

    const toggleLocale = () => {
      state.locale = state.locale === 'en' ? 'si' : 'en';
      applyTranslations();
    };
    els.introLangToggle.addEventListener('click', toggleLocale);
    els.mainLangToggle.addEventListener('click', toggleLocale);

    els.videoToggleBtn.addEventListener('click', () => {
      const videoSrc = (state.data.openingVideo || '').trim();
      if (!videoSrc) return;
      els.openingVideo.src = videoSrc;
      els.videoSlot.hidden = false;
      els.openingVideo.play().catch(() => {});
    });

    els.videoCloseBtn.addEventListener('click', stopOpeningVideo);

    els.navButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        setScene(btn.dataset.nav, { focusStage: true });
      });
    });

    els.prevBtn.addEventListener('click', () => {
      const idx = SCENES.indexOf(state.scene);
      if (idx > 0) setScene(SCENES[idx - 1], { focusStage: true });
    });

    els.nextBtn.addEventListener('click', () => {
      const idx = SCENES.indexOf(state.scene);
      if (idx < SCENES.length - 1) setScene(SCENES[idx + 1], { focusStage: true });
    });

    els.icsBtn.addEventListener('click', downloadIcs);

    [els.tabCeremony, els.tabReception].forEach((tab) => {
      tab.addEventListener('click', () => setProgrammeTab(tab.dataset.tab));
      tab.addEventListener('keydown', (event) => {
        const current = tab.dataset.tab;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown' || event.key === 'End') {
          event.preventDefault();
          const next = current === 'ceremony' || event.key === 'End' ? 'reception' : 'ceremony';
          setProgrammeTab(next, { focusTab: true });
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp' || event.key === 'Home') {
          event.preventDefault();
          const prev = current === 'reception' || event.key === 'Home' ? 'ceremony' : 'reception';
          setProgrammeTab(prev, { focusTab: true });
        }
      });
    });

    els.rsvpForm.addEventListener('change', (event) => {
      if (event.target.name === 'attendance') {
        state.rsvp.attendance = event.target.value;
      }
    });

    els.rsvpName.addEventListener('input', () => {
      state.rsvp.guestName = els.rsvpName.value;
      if (state.rsvp.validationError && state.rsvp.guestName.trim()) {
        state.rsvp.validationError = false;
        renderRsvpState();
      }
    });

    els.rsvpDietary.addEventListener('input', () => {
      state.rsvp.dietary = els.rsvpDietary.value;
    });

    els.rsvpForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const trimmed = els.rsvpName.value.trim();
      state.rsvp.guestName = trimmed;
      state.rsvp.dietary = els.rsvpDietary.value.trim();

      if (!trimmed) {
        state.rsvp.validationError = true;
        renderRsvpState();
        els.rsvpName.focus();
        return;
      }

      state.rsvp.validationError = false;
      state.rsvp.submitted = true;
      renderRsvpState();
    });

    els.rsvpEditBtn.addEventListener('click', () => {
      state.rsvp.submitted = false;
      renderRsvpState();
      els.rsvpName.focus();
    });

    els.rsvpClearBtn.addEventListener('click', () => {
      state.rsvp = {
        attendance: 'accept',
        guestName: '',
        dietary: '',
        submitted: false,
        validationError: false
      };
      renderRsvpState();
      els.rsvpName.focus();
    });
  }

  async function init() {
    cacheElements();
    const response = await fetch('data.json');
    if (!response.ok) {
      throw new Error(`Failed to load data.json (${response.status})`);
    }
    state.data = await response.json();

    els.introImage.src = state.data.assets.loom;
    els.coupleImage.src = state.data.assets.couple;
    els.poruwaImage.src = state.data.assets.poruwa;
    els.dinnerImage.src = state.data.assets.dinner;
    els.officialVenueLink.href = state.data.event.venueUrl;
    els.mapsSearchLink.href = state.data.event.mapsUrl;

    configureOpeningVideo();
    bindEvents();
    applyTranslations();
    setProgrammeTab('ceremony');
    setIntroMode(true);
  }

  document.addEventListener('DOMContentLoaded', () => {
    init().catch((err) => {
      console.error('Initialization failed:', err);
    });
  });
})();
