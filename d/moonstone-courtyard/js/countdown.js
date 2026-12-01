import { formatMessage } from './i18n.js';

/**
 * Start a 1-second countdown timer toward an ISO-8601 timestamp with offset.
 */
export function createCountdown({ targetISO, onTick }) {
  const targetMs = Date.parse(targetISO);
  let timerId = null;

  function compute() {
    const nowMs = Date.now();
    const diff = Math.max(0, targetMs - nowMs);
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
      arrived: diff <= 0,
      days: String(days).padStart(3, '0'),
      hours: String(hours).padStart(2, '0'),
      minutes: String(minutes).padStart(2, '0'),
      seconds: String(seconds).padStart(2, '0')
    };
  }

  function update() {
    onTick(compute());
  }

  update();
  timerId = window.setInterval(update, 1000);

  return {
    refresh: update,
    destroy() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }
  };
}

/**
 * Render countdown cells safely via textContent.
 */
export function renderCountdownState(state, dict) {
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-minutes');
  const secsEl = document.getElementById('cd-seconds');
  const arrivedEl = document.getElementById('countdown-arrived');

  if (daysEl) daysEl.textContent = state.days;
  if (hoursEl) hoursEl.textContent = state.hours;
  if (minsEl) minsEl.textContent = state.minutes;
  if (secsEl) secsEl.textContent = state.seconds;

  if (arrivedEl) {
    arrivedEl.hidden = !state.arrived;
    if (state.arrived && dict) {
      arrivedEl.textContent = formatMessage(dict.chapters?.countdown?.arrived || '');
    }
  }
}
