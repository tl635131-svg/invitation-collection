import {
  formatMessage,
  getSavedLanguage,
  loadLocale,
  pickLocalized,
  resolveKey,
  saveLanguage
} from './i18n.js';
import { createCountdown, renderCountdownState } from './countdown.js';
import { downloadWeddingIcs } from './ics.js';
import { initRsvp } from './rsvp.js';
import { initKeepsake } from './keepsake.js';
import { initAudio } from './audio.js';

const TOTAL_CHAPTERS = 12;

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function isReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function boot() {
  const dataResp = await fetch('data.json', { cache: 'no-cache' });
  if (!dataResp.ok) {
    throw new Error('Unable to load public/data.json');
  }
  const data = await dataResp.json();
  const invitationId = data.invitationId || 'moonstone-courtyard-2027';

  let currentLang = getSavedLanguage(invitationId);
  let currentDict = await loadLocale(currentLang);
  let activeChapterIndex = 1;
  let arrivalCardOpen = false;
  let rsvpController = null;
  let audioController = null;

  const shell = document.getElementById('app-shell');
  const doorStage = document.getElementById('door-stage');
  const doorClosedImg = document.getElementById('door-closed-img');
  const doorOpenImg = document.getElementById('door-open-img');
  const heroFrame = doorOpenImg?.closest('.hero-frame');
  const openingVideo = document.getElementById('opening-video');
  const openDoorBtn = document.getElementById('btn-open-door');
  const skipDoorBtn = document.getElementById('btn-skip-opening');

  const chapters = Array.from(document.querySelectorAll('.chapter'));
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  const chapterCounter = document.getElementById('chapter-counter');
  const bottomChapterTitle = document.getElementById('bottom-chapter-title');

  const arrivalToggleBtn = document.getElementById('btn-toggle-arrival-card');
  const arrivalPanel = document.getElementById('arrival-card-details');
  const engravedFolio = document.getElementById('engraved-folio');

  // Graceful CSS fallback if door WebP images fail to load
  doorClosedImg?.addEventListener('error', () => {
    doorStage?.classList.add('no-door-img');
    doorClosedImg.hidden = true;
  });
  doorOpenImg?.addEventListener('error', () => {
    heroFrame?.classList.add('no-open-img');
    doorOpenImg.hidden = true;
  });

  function renderProgramme() {
    const list = document.getElementById('programme-list');
    if (!list) return;
    list.replaceChildren();

    for (const item of data.programme || []) {
      const li = document.createElement('li');
      li.className = item.highlight ? 'programme-item is-highlight' : 'programme-item';
      li.id = `programme-${item.id}`;

      const timeEl = document.createElement('span');
      timeEl.className = 'programme-time';
      timeEl.textContent = pickLocalized(item.time, currentLang);

      const textWrap = document.createElement('div');
      const titleEl = document.createElement('h3');
      titleEl.className = 'programme-title';
      titleEl.textContent = pickLocalized(item.title, currentLang);

      const detailEl = document.createElement('p');
      detailEl.className = 'programme-detail';
      detailEl.textContent = pickLocalized(item.detail, currentLang);

      textWrap.append(titleEl, detailEl);
      li.append(timeEl, textWrap);
      list.appendChild(li);
    }
  }

  function updateNavStatus() {
    const controls = currentDict.controls || {};
    const counterTpl = controls.chapterOf || '{current} / {total}';
    if (chapterCounter) {
      chapterCounter.textContent = formatMessage(counterTpl, {
        current: String(activeChapterIndex).padStart(2, '0'),
        total: String(TOTAL_CHAPTERS).padStart(2, '0')
      });
    }
    const activeSection = chapters[activeChapterIndex - 1];
    const chapterKey = activeSection?.dataset.chapterId;
    const chapterObj = chapterKey ? currentDict.chapters?.[chapterKey] : null;
    if (bottomChapterTitle) {
      bottomChapterTitle.textContent = chapterObj?.heading || chapterObj?.eyebrow || '';
    }
    if (prevBtn) prevBtn.disabled = activeChapterIndex <= 1;
    if (nextBtn) nextBtn.disabled = activeChapterIndex >= TOTAL_CHAPTERS;
  }

  function renderArrivalCardState() {
    const arrivalDict = currentDict.chapters?.arrivalCard || {};
    if (engravedFolio) engravedFolio.dataset.expanded = arrivalCardOpen ? 'true' : 'false';
    if (arrivalPanel) arrivalPanel.hidden = !arrivalCardOpen;
    if (arrivalToggleBtn) {
      arrivalToggleBtn.setAttribute('aria-expanded', arrivalCardOpen ? 'true' : 'false');
    }
    setText(
      'arrival-toggle-label',
      arrivalCardOpen
        ? (arrivalDict.closeAction || 'Close Card')
        : (arrivalDict.openAction || 'Open Arrival Card')
    );
  }

  function applyTranslations() {
    document.documentElement.lang = currentLang;
    document.title = resolveKey(currentDict, 'meta.title') || 'Moonstone Courtyard';

    const c = currentDict.controls || {};
    const ch = currentDict.chapters || {};

    // Gate & Nav Controls
    setText('open-door-hint', c.openDoorHint || '');
    openDoorBtn?.setAttribute('aria-label', c.openDoorLabel || 'Open invitation');
    setText('btn-skip-opening', c.skipOpening || 'Skip Door');
    setText('btn-prev', c.back || 'Back');
    setText('btn-next', c.next || 'Next');
    setText('btn-replay-door', c.replayDoor || 'Replay Entrance');
    setText('btn-back-to-top', c.backToTop || 'Top');

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const isActive = btn.dataset.lang === currentLang;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    // Hero (01)
    setText('hero-eyebrow', ch.hero?.eyebrow || '');
    setText('hero-cordially', ch.hero?.cordially || '');
    setText('hero-partner-one', pickLocalized(data.couple.partnerOne, currentLang));
    setText('hero-partner-two', pickLocalized(data.couple.partnerTwo, currentLang));
    setText('hero-date', pickLocalized(data.event.dateDisplay, currentLang));
    setText('hero-venue', pickLocalized(data.venue.name, currentLang));
    setText('hero-scroll-cue', ch.hero?.scrollCue || '');

    // Blessing (02)
    setText('blessing-kicker', ch.blessing?.kicker || '');
    setText('blessing-heading', ch.blessing?.heading || '');
    setText('blessing-body', ch.blessing?.body || '');
    setText('blessing-note', ch.blessing?.note || '');

    // Arrival Card (03)
    setText('arrival-kicker', ch.arrivalCard?.kicker || '');
    setText('arrival-heading', ch.arrivalCard?.heading || '');
    setText('arrival-lead', ch.arrivalCard?.lead || '');
    setText('folio-monogram', data.couple.monogram || 'N & A');
    setText('arrival-arrive-label', ch.arrivalCard?.arriveLabel || '');
    setText('arrival-seated-label', ch.arrivalCard?.seatedLabel || '');
    setText('arrival-nekath-label', ch.arrivalCard?.nekathLabel || '');
    setText('arrival-arrive-time', ch.arrivalCard?.arriveTime || '');
    setText('arrival-seated-time', ch.arrivalCard?.seatedTime || '');
    setText('arrival-nekath-time', ch.arrivalCard?.nekathTime || '');
    setText('btn-arrival-ics', ch.arrivalCard?.addToCalendar || '');
    renderArrivalCardState();

    // Programme (04)
    setText('programme-kicker', ch.programme?.kicker || '');
    setText('programme-heading', ch.programme?.heading || '');
    setText('programme-lead', ch.programme?.lead || '');
    renderProgramme();

    // Countdown (05)
    setText('countdown-kicker', ch.countdown?.kicker || '');
    setText('countdown-heading', ch.countdown?.heading || '');
    setText('countdown-nekath-note', ch.countdown?.nekathNote || '');
    setText('cd-days-label', ch.countdown?.days || '');
    setText('cd-hours-label', ch.countdown?.hours || '');
    setText('cd-minutes-label', ch.countdown?.minutes || '');
    setText('cd-seconds-label', ch.countdown?.seconds || '');
    setText('btn-countdown-ics', ch.countdown?.calendarBtn || '');

    // Courtyard (06)
    setText('courtyard-kicker', ch.courtyard?.kicker || '');
    setText('courtyard-heading', ch.courtyard?.heading || '');
    setText('courtyard-caption', ch.courtyard?.caption || '');

    // Venue (07)
    setText('venue-kicker', ch.venue?.kicker || '');
    setText('venue-heading', ch.venue?.heading || '');
    setText('venue-sample-note', ch.venue?.sampleNote || '');
    setText('venue-name', pickLocalized(data.venue.name, currentLang));
    setText('venue-setting', pickLocalized(data.venue.setting, currentLang));
    setText('venue-address', pickLocalized(data.venue.address, currentLang));
    setText('venue-access-heading', ch.venue?.accessHeading || '');
    setText('venue-access-copy', pickLocalized(data.venue.accessNote, currentLang));
    setText('venue-hotel-note', ch.venue?.hotelNote || '');

    const mapsLink = document.getElementById('link-venue-maps');
    if (mapsLink) {
      mapsLink.href = data.venue.mapsUrl;
      mapsLink.textContent = ch.venue?.mapsCta || 'Open in Google Maps';
    }
    const hotelLink = document.getElementById('link-hotel-official');
    if (hotelLink) {
      hotelLink.href = data.venue.hotelUrl;
      hotelLink.textContent = ch.venue?.hotelCta || 'Official Hotel Website';
    }

    // Attire (08)
    setText('attire-kicker', ch.attire?.kicker || '');
    setText('attire-heading', ch.attire?.heading || '');
    setText('attire-dress-title', ch.attire?.dressTitle || '');
    setText('attire-dress-body', ch.attire?.dressBody || '');
    setText('attire-courtesy-title', ch.attire?.courtesyTitle || '');
    setText('attire-courtesy-body', ch.attire?.courtesyBody || '');

    // Keepsake (09)
    setText('keepsake-kicker', ch.keepsake?.kicker || '');
    setText('keepsake-heading', ch.keepsake?.heading || '');
    setText('keepsake-lead', ch.keepsake?.lead || '');
    setText('keepsake-monogram', data.couple.monogram || 'N & A');
    setText('keepsake-blessing', ch.keepsake?.blessingText || '');
    setText('btn-keepsake-reveal', ch.keepsake?.revealBtn || '');
    setText('btn-keepsake-reset', ch.keepsake?.resetBtn || '');

    // Gifts (10)
    setText('gifts-kicker', ch.gifts?.kicker || '');
    setText('gifts-heading', ch.gifts?.heading || '');
    setText('gifts-body', ch.gifts?.body || '');

    // RSVP (11)
    setText('rsvp-kicker', ch.rsvp?.kicker || '');
    setText('rsvp-heading', ch.rsvp?.heading || '');
    setText('rsvp-lead', ch.rsvp?.lead || '');
    setText('rsvp-attending-label', ch.rsvp?.attendingLabel || '');
    setText('rsvp-attending-yes', ch.rsvp?.attendingYes || '');
    setText('rsvp-attending-no', ch.rsvp?.attendingNo || '');
    setText('rsvp-name-label', ch.rsvp?.nameLabel || '');
    const nameInput = document.getElementById('rsvp-name');
    if (nameInput) nameInput.placeholder = ch.rsvp?.namePlaceholder || '';
    setText('rsvp-party-label', ch.rsvp?.partyLabel || '');
    setText('rsvp-dietary-label', ch.rsvp?.dietaryLabel || '');
    const dietarySelect = document.getElementById('rsvp-dietary');
    if (dietarySelect && ch.rsvp?.dietaryOptions) {
      Array.from(dietarySelect.options).forEach((opt) => {
        const translated = ch.rsvp.dietaryOptions[opt.value];
        if (translated) opt.textContent = translated;
      });
    }
    setText('rsvp-notes-label', ch.rsvp?.notesLabel || '');
    const notesInput = document.getElementById('rsvp-notes');
    if (notesInput) notesInput.placeholder = ch.rsvp?.notesPlaceholder || '';
    setText('rsvp-ramp-label', ch.rsvp?.rampLabel || '');
    setText('btn-rsvp-submit', ch.rsvp?.submitBtn || '');
    setText('btn-rsvp-reset', ch.rsvp?.resetBtn || '');

    // Farewell (12)
    setText('farewell-kicker', ch.farewell?.kicker || '');
    setText('farewell-heading', ch.farewell?.heading || '');
    setText('farewell-body', ch.farewell?.body || '');
    setText('farewell-signature', ch.farewell?.signature || '');
    setText('farewell-demo-footer', ch.farewell?.demoFooter || '');

    updateNavStatus();
    rsvpController?.refreshLanguage();
    audioController?.refreshLanguage();
  }

  async function switchLanguage(lang) {
    currentLang = lang;
    saveLanguage(invitationId, lang);
    currentDict = await loadLocale(lang);
    applyTranslations();
  }

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextLang = btn.dataset.lang;
      if (nextLang && nextLang !== currentLang) {
        switchLanguage(nextLang);
      }
    });
  });

  // Opening Sequence (Conditional video on tap -> CSS doors fallback -> 400ms fade to open-door hero)
  let doorTransitionBusy = false;

  async function finishOpening(instant = false) {
    if (!shell) return;
    if (openingVideo) {
      openingVideo.pause();
      openingVideo.hidden = true;
    }
    shell.dataset.doorState = 'open';
    activeChapterIndex = 1;
    updateNavStatus();
    if (!instant) {
      await wait(400);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    doorTransitionBusy = false;
  }

  async function tryOpeningVideo() {
    const videoCfg = data.media?.openingVideo;
    const forceFallback = new URLSearchParams(window.location.search).get('videoFallback') === '1';
    if (!videoCfg?.enabled || forceFallback || (!videoCfg.mp4 && !videoCfg.webm) || !openingVideo) {
      return false;
    }

    openingVideo.replaceChildren();
    if (videoCfg.webm) {
      const s = document.createElement('source');
      s.src = videoCfg.webm;
      s.type = 'video/webm';
      openingVideo.appendChild(s);
    }
    if (videoCfg.mp4) {
      const s = document.createElement('source');
      s.src = videoCfg.mp4;
      s.type = 'video/mp4';
      openingVideo.appendChild(s);
    }

    openingVideo.hidden = false;
    return new Promise((resolve) => {
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };
      openingVideo.addEventListener('ended', () => done(true), { once: true });
      openingVideo.addEventListener('error', () => done(false), { once: true });
      openingVideo.load();
      openingVideo.play().catch(() => done(false));
      window.setTimeout(() => done(false), 6000);
    });
  }

  async function handleOpenDoor() {
    if (doorTransitionBusy || shell?.dataset.doorState === 'open') return;
    doorTransitionBusy = true;
    audioController?.start();

    if (isReducedMotion()) {
      await finishOpening(true);
      return;
    }

    const playedVideo = await tryOpeningVideo();
    if (playedVideo) {
      await finishOpening(false);
      return;
    }

    // CSS fallback door-parting + 400ms crossfade into open-door hero
    if (openingVideo) openingVideo.hidden = true;
    if (shell) shell.dataset.doorState = 'opening';
    await wait(550);
    await finishOpening(false);
  }

  openDoorBtn?.addEventListener('click', handleOpenDoor);

  skipDoorBtn?.addEventListener('click', () => {
    if (doorTransitionBusy) return;
    doorTransitionBusy = true;
    finishOpening(true);
  });

  document.getElementById('btn-replay-door')?.addEventListener('click', () => {
    if (!shell) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
    shell.dataset.doorState = 'closed';
  });

  document.getElementById('btn-back-to-top')?.addEventListener('click', () => {
    chapters[0]?.scrollIntoView({ behavior: isReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  });

  // Signature Engraved Arrival Card toggle + ICS downloads
  arrivalToggleBtn?.addEventListener('click', () => {
    arrivalCardOpen = !arrivalCardOpen;
    renderArrivalCardState();
  });

  document.getElementById('btn-arrival-ics')?.addEventListener('click', () => {
    downloadWeddingIcs(data, currentLang);
  });
  document.getElementById('btn-countdown-ics')?.addEventListener('click', () => {
    downloadWeddingIcs(data, currentLang);
  });

  // Guest-paced Back / Next chapter navigation (no auto-scroll between chapters)
  function goToChapter(index) {
    const clamped = Math.max(1, Math.min(TOTAL_CHAPTERS, index));
    activeChapterIndex = clamped;
    updateNavStatus();
    const target = chapters[clamped - 1];
    target?.scrollIntoView({
      behavior: isReducedMotion() ? 'auto' : 'smooth',
      block: 'start'
    });
  }

  prevBtn?.addEventListener('click', () => goToChapter(activeChapterIndex - 1));
  nextBtn?.addEventListener('click', () => goToChapter(activeChapterIndex + 1));

  // IntersectionObserver for chapter reveals and active chapter counter
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          const num = Number(entry.target.dataset.chapter);
          if (num && entry.intersectionRatio >= 0.45) {
            activeChapterIndex = num;
            updateNavStatus();
          }
        }
      }
    },
    { threshold: [0.15, 0.45, 0.7] }
  );

  chapters.forEach((chapter) => observer.observe(chapter));
  chapters[0]?.classList.add('is-visible');

  // Initialize subsystems
  rsvpController = initRsvp({ data, getDict: () => currentDict });
  audioController = initAudio({ data, getDict: () => currentDict });
  initKeepsake();

  const countdown = createCountdown({
    targetISO: data.event.nekathISO,
    onTick: (state) => renderCountdownState(state, currentDict)
  });

  applyTranslations();
  countdown.refresh();
}

boot().catch((err) => {
  // Surface fatal load issues cleanly in console without breaking DOM
  console.error(err);
});
