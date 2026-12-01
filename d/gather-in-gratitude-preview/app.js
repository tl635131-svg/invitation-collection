'use strict';
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused = reducedMotion.matches;
let openingTimer;
const opening = $('#opening');
const invitation = $('#invitation');
function showInvitation(target = '#invitation') {
  clearTimeout(openingTimer);
  opening.hidden = true;
  invitation.hidden = false;
  invitation.classList.remove('entrance');
  if (!motionPaused) invitation.classList.add('entrance');
  const destination = $(target) || invitation;
  destination.scrollIntoView({behavior: 'auto', block: 'start'});
  if (destination === invitation) invitation.focus({preventScroll: true});
}
$('#open-invitation').addEventListener('click', () => {
  if (motionPaused) return showInvitation();
  $('#open-invitation').disabled = true;
  opening.classList.add('untying');
  openingTimer = setTimeout(() => showInvitation(), 2500);
});
$('#skip-opening').addEventListener('click', () => showInvitation());
$('.skip-link').addEventListener('click', event => {event.preventDefault(); showInvitation();});
$$('[data-jump]').forEach(link => link.addEventListener('click', event => {
  if (invitation.hidden) {event.preventDefault(); showInvitation(link.getAttribute('href'));}
}));
$('#replay-opening').addEventListener('click', () => {
  clearTimeout(openingTimer); invitation.hidden = true; opening.hidden = false;
  opening.classList.remove('untying'); $('#open-invitation').disabled = false;
  window.scrollTo({top: 0, behavior: 'auto'}); $('#open-invitation').focus({preventScroll: true});
});
if (location.hash && $(location.hash) && location.hash !== '#top') showInvitation(location.hash);
const dialog = $('#details-dialog');
const defaults = {host:'[Host name]',date:'[Date to be added]',time:'[Time to be added]',place:'[Location to be added]'};
const eventDetails = {...defaults};
function openDetails(edit = false) {
  $('#details-read').hidden = edit; $('#event-form').hidden = !edit;
  for (const key of Object.keys(defaults)) $(`#event-${key}`).value = eventDetails[key] === defaults[key] ? '' : eventDetails[key];
  if (!dialog.open) dialog.showModal();
  if (edit) $('#event-host').focus();
}
$$('[data-details]').forEach(button => button.addEventListener('click', () => openDetails()));
$$('[data-edit]').forEach(button => button.addEventListener('click', () => openDetails(true)));
$('#show-editor').addEventListener('click', () => openDetails(true));
$('[data-close]').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
});
$('#event-form').addEventListener('submit', event => {
  event.preventDefault();
  for (const key of Object.keys(defaults)) {
    eventDetails[key] = $(`#event-${key}`).value.trim() || defaults[key];
    $$(`[data-event="${key}"]`).forEach(element => {element.textContent = eventDetails[key];});
  }
  $('.placeholder-note').textContent = 'Invitation preview · Edits apply in this tab only.';
  $('.dialog-copy').textContent = 'Your preview details. Confirm these with the host before sharing a real invitation.';
  dialog.close();
});
function updateMotion() {
  document.body.classList.toggle('motion-paused', motionPaused);
  $('#motion-toggle').setAttribute('aria-pressed', String(motionPaused));
  $('#motion-toggle').setAttribute('aria-label', motionPaused ? 'Resume decorative motion' : 'Pause decorative motion');
  $('#motion-text').textContent = motionPaused ? 'Motion paused' : 'Pause motion';
  $('#motion-toggle > span').textContent = motionPaused ? '▷' : 'Ⅱ';
}
$('#motion-toggle').addEventListener('click', () => {motionPaused = !motionPaused;updateMotion();});
reducedMotion.addEventListener('change', event => {motionPaused = event.matches;updateMotion();});
updateMotion();
for (let i = 0; i < 7; i++) {
  const leaf = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  leaf.setAttribute('viewBox','0 0 100 100');leaf.classList.add('ambient-leaf');
  leaf.style.left = `${i * 15 - 5}%`;leaf.style.animationDelay = `${i * -2.8}s`;leaf.style.animationDuration = `${19 + i * 1.8}s`;
  const use = document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href','#leaf');leaf.append(use);$('#ambient-leaves').append(leaf);
}
const caught = new Set();
$$('[data-leaf]').forEach(button => button.addEventListener('click', () => {
  const index = button.dataset.leaf; if (caught.has(index)) return;
  caught.add(index);button.classList.add('caught');button.disabled = true;$('span',button).textContent = '✓';
  $(`[data-message="${index}"]`).classList.add('found');
  $('#leaf-count').textContent = caught.size === 3 ? 'All three, just for you.' : `${caught.size} of 3 little joys found`;
}));
$('#replay-leaves').addEventListener('click', () => {
  caught.clear();$$('[data-leaf]').forEach((button,index) => {button.classList.remove('caught');button.disabled = false;$('span',button).textContent = `0${index+1}`;});
  $$('.leaf-message').forEach(message => message.classList.remove('found'));$('#leaf-count').textContent = '0 of 3 little joys found';
});
$$('[data-dish]').forEach(button => button.addEventListener('click', () => {
  const expanded = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded',String(expanded));$('.dish-hint',button).textContent = expanded ? 'Tap to cover again' : 'Tap to lift the lid';
}));
function toggleCandles() {
  const lit = $('#menu').classList.toggle('candles-lit');
  $$('.candle, #candle-toggle').forEach(button => button.setAttribute('aria-pressed', String(lit)));
  $$('.candle').forEach(button => button.setAttribute('aria-label', lit ? 'Blow out the table candles' : 'Light the table candles'));
  $('#candle-toggle').textContent = lit ? 'Make a wish & blow them out ✧' : 'Light the candles ✧';
}
$$('.candle, #candle-toggle').forEach(button => button.addEventListener('click', toggleCandles));
const prompts = ['What tiny thing made your year a little brighter?','Who made you feel at home this year?','Which family recipe deserves its own standing ovation?','What would you love to make more time for?','What is a small kindness you still remember?','What is your most delicious Thanksgiving memory?','What ordinary moment would you happily live twice?'];
let promptIndex = 0;
$('#next-prompt').addEventListener('click', () => {promptIndex = (promptIndex+1)%prompts.length;$('#conversation-prompt').textContent = prompts[promptIndex];});
const gratitudePositions = [[21,28,-16],[54,38,15],[36,8,-8],[66,13,18],[6,48,-24],[51,65,10],[26,59,8],[61,48,-14]];
let gratitudeCount = 0;
$('#gratitude-note').addEventListener('input', () => {$('#gratitude-count').textContent = `${$('#gratitude-note').value.length} / 100`;});
$('#gratitude-form').addEventListener('submit', event => {
  event.preventDefault();const value = $('#gratitude-note').value.trim();
  if (!value) {$('#gratitude-status').textContent = 'Add a little something first.';$('#gratitude-note').focus();return;}
  if (gratitudeCount >= 8) {$('#gratitude-status').textContent = 'Your tree is full of thanks. Reload to start a fresh tree.';return;}
  const leaf = document.createElement('div');leaf.className = 'gratitude-leaf';
  const [left,top,rotation] = gratitudePositions[gratitudeCount];leaf.style.left = `${left}%`;leaf.style.top = `${top}%`;leaf.style.transform = `rotate(${rotation}deg)`;
  const text = document.createElement('span');text.textContent = value;leaf.append(text);$('#gratitude-leaves').append(leaf);gratitudeCount++;
  $('.gratitude-tree').classList.add('has-leaves');$('#gratitude-note').value = '';$('#gratitude-count').textContent = '0 / 100';
  $('#gratitude-status').textContent = `A little gratitude, beautifully kept. ${gratitudeCount} of 8 leaves added in this tab.`;
});
const guestCount = $('#guest-count');
function clampGuests(){guestCount.value = String(Math.max(1,Math.min(12,parseInt(guestCount.value,10)||1)));}
$('#guest-minus').addEventListener('click',()=>{guestCount.value = String(Number(guestCount.value)-1);clampGuests();});
$('#guest-plus').addEventListener('click',()=>{guestCount.value = String(Number(guestCount.value)+1);clampGuests();});
guestCount.addEventListener('change',clampGuests);
$$('[name=attendance]').forEach(input => input.addEventListener('change', () => {
  $('.guest-details').hidden = input.value === 'no';
  $('#rsvp-form button[type=submit]').textContent = input.value === 'no' ? 'Make my keepsake card ↗' : 'Make my preview place card ↗';
}));
let cardName = '', cardMessage = '';
$('#rsvp-form').addEventListener('submit', event => {
  event.preventDefault();cardName = $('#guest-name').value.trim();
  if (!cardName) {$('#guest-name').setCustomValidity('Please add a name for your preview card.');$('#guest-name').reportValidity();return;}
  clampGuests();const attendance = $('[name=attendance]:checked').value;
  cardMessage = attendance === 'no' ? 'With us in spirit, always.' : attendance === 'maybe' ? 'A little hope of seeing you.' : 'A seat is waiting for you.';
  $('#place-card-name').textContent = cardName;$('#place-card-message').textContent = cardMessage;
  const party = Number(guestCount.value);
  let summary = attendance === 'no' ? 'Demo response: with you in spirit.' : `Demo response: ${attendance === 'maybe' ? 'maybe' : "I'd love to"}. ${party} ${party === 1 ? 'place' : 'places'}.`;
  const dietary = $('#dietary').value.trim();if (dietary && attendance !== 'no') summary += `\nKitchen note (demo): ${dietary}`;
  $('#card-summary').textContent = summary;$('#rsvp-form').hidden = true;$('#place-card-result').hidden = false;
  $('#place-card-result').focus({preventScroll:true});$('#place-card-result').scrollIntoView({behavior:motionPaused?'auto':'smooth',block:'center'});
});
$('#guest-name').addEventListener('input',()=>$('#guest-name').setCustomValidity(''));
$('#edit-rsvp').addEventListener('click',()=>{$('#place-card-result').hidden = true;$('#rsvp-form').hidden = false;$('#guest-name').focus({preventScroll:true});});
function escapeXml(text){return text.replace(/[<>&"']/g, character => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[character]));}
$('#download-card').addEventListener('click',()=>{
  const fontSize = cardName.length > 24 ? 34 : cardName.length > 15 ? 43 : 57;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="540" viewBox="0 0 900 540"><rect width="900" height="540" fill="#f7eedc"/><rect x="25" y="25" width="850" height="490" fill="none" stroke="#b49464"/><rect x="33" y="33" width="834" height="474" fill="none" stroke="#d4bd99"/><g fill="#b58b4e" opacity=".4"><path d="M85 458Q42 334 92 245Q145 332 85 458Z"/><path d="M85 458Q119 352 187 348Q164 429 85 458Z"/></g><g text-anchor="middle" fill="#4b3025" font-family="Georgia,serif"><text x="450" y="142" font-size="14" letter-spacing="5">GATHER IN GRATITUDE</text><text x="450" y="275" font-size="${fontSize}" font-style="italic" fill="#9a4e2e">${escapeXml(cardName)}</text><text x="450" y="329" font-size="21">${escapeXml(cardMessage)}</text><path d="M410 382h80" stroke="#b49464"/><text x="450" y="422" font-size="12" letter-spacing="4">GOOD FOOD · FULL HEARTS</text></g></svg>`;
  const url = URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));const link = document.createElement('a');link.href = url;link.download = 'gather-in-gratitude-place-card.svg';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
