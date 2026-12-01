/**
 * Escape text per RFC 5545 iCalendar specification.
 */
function escapeIcsText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/**
 * Format a Date as a UTC basic iCalendar timestamp (YYYYMMDDTHHMMSSZ).
 */
function toIcsUtc(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

/**
 * Build RFC 5545 calendar content for the Poruwa Nekath & Wedding Celebration.
 */
export function buildWeddingIcs(data, lang = 'en') {
  const nekathDate = new Date(data.event.nekathISO);
  const farewellDate = new Date(data.event.farewellISO || '2027-06-14T14:30:00+05:30');
  const partnerOne = data.couple.partnerOne[lang] || data.couple.partnerOne.en;
  const partnerTwo = data.couple.partnerTwo[lang] || data.couple.partnerTwo.en;
  const venueName = data.venue.name[lang] || data.venue.name.en;
  const venueAddr = data.venue.address[lang] || data.venue.address.en;

  const summary = `${partnerOne} & ${partnerTwo} — Poruwa Ceremony`;
  const description = [
    data.sampleBadge ? 'Sample wedding invitation' : 'Wedding invitation',
    ...((data.programme || []).map((item) => `${item.time[lang] || item.time.en} — ${item.title[lang] || item.title.en}`)),
    `Venue: ${venueName}, ${venueAddr}`
  ].join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Moonstone Courtyard//Poruwa Invitation Demo//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${data.invitationId}-nekath@moonstone-courtyard.local`,
    `DTSTAMP:${toIcsUtc(new Date())}`,
    `DTSTART:${toIcsUtc(nekathDate)}`,
    `DTEND:${toIcsUtc(farewellDate)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(`${venueName}, ${venueAddr}`)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ];

  return lines.join('\r\n');
}

/**
 * Trigger a client-side Blob download of the .ics calendar invite (no network call).
 */
export function downloadWeddingIcs(data, lang = 'en') {
  const icsContent = buildWeddingIcs(data, lang);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${data.invitationId || 'wedding'}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
