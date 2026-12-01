import { formatMessage } from './i18n.js';

/**
 * Initialize demo RSVP with scoped localStorage draft & submission persistence.
 * Never makes an outbound call unless `data.rsvp.endpoint` is explicitly configured.
 */
export function initRsvp({ data, getDict }) {
  const scope = data.invitationId || 'moonstone-courtyard-2027';
  const draftKey = `${scope}:rsvp-draft`;
  const submittedKey = `${scope}:rsvp-submission`;

  const form = document.getElementById('rsvp-form');
  const confirmedCard = document.getElementById('rsvp-confirmed-card');
  const confirmedTitle = document.getElementById('rsvp-confirmed-title');
  const confirmedBody = document.getElementById('rsvp-confirmed-body');
  const confirmedSummary = document.getElementById('rsvp-confirmed-summary');
  const statusMsg = document.getElementById('rsvp-status-msg');
  const resetBtn = document.getElementById('btn-rsvp-reset');

  const nameInput = document.getElementById('rsvp-name');
  const partySelect = document.getElementById('rsvp-party');
  const dietarySelect = document.getElementById('rsvp-dietary');
  const notesInput = document.getElementById('rsvp-notes');
  const rampCheckbox = document.getElementById('rsvp-ramp');

  if (!form || !confirmedCard) return { refreshLanguage: () => {} };

  function readStorage(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage failures in private modes.
    }
  }

  function removeStorage(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage failures.
    }
  }

  function getFormValues() {
    const attendingEl = form.querySelector('input[name="attending"]:checked');
    return {
      attending: attendingEl ? attendingEl.value : 'yes',
      guestName: (nameInput?.value || '').trim(),
      partySize: partySelect?.value || '1',
      dietary: dietarySelect?.value || 'none',
      notes: (notesInput?.value || '').trim(),
      rampAccess: Boolean(rampCheckbox?.checked)
    };
  }

  function applyFormValues(values) {
    if (!values) return;
    const radio = form.querySelector(`input[name="attending"][value="${values.attending === 'no' ? 'no' : 'yes'}"]`);
    if (radio) radio.checked = true;
    if (nameInput && typeof values.guestName === 'string') nameInput.value = values.guestName;
    if (partySelect && values.partySize) partySelect.value = String(values.partySize);
    if (dietarySelect && values.dietary) dietarySelect.value = String(values.dietary);
    if (notesInput && typeof values.notes === 'string') notesInput.value = values.notes;
    if (rampCheckbox) rampCheckbox.checked = Boolean(values.rampAccess);
  }

  function renderConfirmed(submission) {
    const dict = getDict();
    const rsvpDict = dict?.chapters?.rsvp || {};
    form.hidden = true;
    confirmedCard.hidden = false;

    if (confirmedTitle) {
      confirmedTitle.textContent = rsvpDict.demoSuccessTitle || 'Demo RSVP Recorded Locally';
    }
    if (confirmedBody) {
      const tpl = submission.attending === 'no'
        ? rsvpDict.demoDeclineBody
        : rsvpDict.demoSuccessBody;
      confirmedBody.textContent = formatMessage(tpl || '', { name: submission.guestName });
    }

    if (confirmedSummary) {
      confirmedSummary.replaceChildren();
      const dietaryLabel = rsvpDict.dietaryOptions?.[submission.dietary] || submission.dietary;
      const rows = [
        [rsvpDict.nameLabel || 'Guest', submission.guestName],
        [
          rsvpDict.attendingLabel || 'Attendance',
          submission.attending === 'no'
            ? (rsvpDict.attendingNo || 'Decline')
            : (rsvpDict.attendingYes || 'Accept')
        ],
        [rsvpDict.partyLabel || 'Party', String(submission.partySize)],
        [rsvpDict.dietaryLabel || 'Dietary', dietaryLabel]
      ];
      if (submission.notes) {
        rows.push([rsvpDict.notesLabel || 'Notes', submission.notes]);
      }
      if (submission.rampAccess) {
        rows.push([rsvpDict.rampLabel || 'Access ramp', 'Requested via hosts']);
      }

      for (const [label, value] of rows) {
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = value;
        confirmedSummary.append(dt, dd);
      }
    }
  }

  function saveDraft() {
    const values = getFormValues();
    writeStorage(draftKey, values);
    const dict = getDict();
    if (statusMsg) {
      statusMsg.classList.remove('is-error');
      statusMsg.textContent = dict?.chapters?.rsvp?.draftSaved || '';
    }
  }

  form.addEventListener('input', saveDraft);
  form.addEventListener('change', saveDraft);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const dict = getDict();
    const rsvpDict = dict?.chapters?.rsvp || {};
    const values = getFormValues();

    if (!values.guestName) {
      if (statusMsg) {
        statusMsg.classList.add('is-error');
        statusMsg.textContent = rsvpDict.validationName || 'Please enter your name.';
      }
      nameInput?.focus();
      return;
    }

    const submission = {
      ...values,
      invitationId: scope,
      recordedAt: new Date().toISOString()
    };

    const configuredEndpoint = (data.rsvp?.endpoint || '').trim();
    if (configuredEndpoint) {
      try {
        await fetch(configuredEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(submission)
        });
      } catch {
        // Fallback still keeps local record if configured endpoint fails.
      }
    }

    writeStorage(draftKey, values);
    writeStorage(submittedKey, submission);
    if (statusMsg) {
      statusMsg.classList.remove('is-error');
      statusMsg.textContent = '';
    }
    renderConfirmed(submission);
  });

  resetBtn?.addEventListener('click', () => {
    removeStorage(submittedKey);
    confirmedCard.hidden = true;
    form.hidden = false;
    const draft = readStorage(draftKey);
    if (draft) applyFormValues(draft);
    if (statusMsg) {
      statusMsg.classList.remove('is-error');
      statusMsg.textContent = '';
    }
    nameInput?.focus();
  });

  // Restore saved state on boot
  const existingSubmission = readStorage(submittedKey);
  const existingDraft = readStorage(draftKey);
  if (existingDraft) {
    applyFormValues(existingDraft);
  }
  if (existingSubmission && existingSubmission.guestName) {
    renderConfirmed(existingSubmission);
  }

  return {
    refreshLanguage() {
      const currentSub = readStorage(submittedKey);
      if (currentSub && currentSub.guestName && !confirmedCard.hidden) {
        renderConfirmed(currentSub);
      }
    }
  };
}
