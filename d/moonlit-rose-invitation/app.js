'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const stage = $('stage'), video = $('opening-video'), panel = $('start-panel');
  const text = $('invitation-text'), controls = $('play-controls'), status = $('opening-status');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let generation = 0, watchdog, mode = 'closed';
  const clearWatchdog = () => window.clearTimeout(watchdog);
  function ready() {
    generation++; clearWatchdog(); mode = 'ready'; video.pause(); window.EnvelopeKeyer.stop(); $('open').hidden=true;
    const moveFocus = stage.contains(document.activeElement);
    stage.dataset.state = 'ready'; panel.hidden = true; controls.hidden = true;
    text.inert = false; video.setAttribute('aria-hidden', 'true');
    if (moveFocus) text.querySelector('a').focus({preventScroll:true});
  }
  function recover(message) {
    generation++; clearWatchdog(); mode = 'error'; video.pause(); window.EnvelopeKeyer.stop(); $('open').hidden=false; video.muted = true;
    stage.dataset.state = 'error'; controls.hidden = true; panel.hidden = false;
    text.inert = true; video.removeAttribute('aria-hidden');
    $('open').disabled = false; $('open').setAttribute('aria-label','Retry the invitation opening'); status.textContent = message;
    if (stage.contains(document.activeElement)) $('static-open').focus({preventScroll:true});
  }
  function reset() {
    generation++; clearWatchdog(); video.pause(); window.EnvelopeKeyer.stop(); video.muted = true; mode = 'closed'; $('open').hidden=false;
    stage.dataset.state = 'closed'; panel.hidden = false; controls.hidden = true; text.inert = true;
    video.removeAttribute('aria-hidden'); $('sound').textContent = 'Sound off'; $('sound').setAttribute('aria-pressed','false');
    $('open').disabled = false; $('open').setAttribute('aria-label',motion.matches?'Read the static invitation':'Open the wedding invitation');
    status.textContent = motion.matches ? 'Reduced motion · static invitation' : 'An eight-second opening · sound off';
    if(video.error || video.readyState === 0 || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) video.load();
    try { video.currentTime = 0; } catch (_) { /* Metadata may not yet be available. */ }
  }
  async function begin() {
    if (mode === 'playing' || mode === 'starting') return;
    if (motion.matches || !window.EnvelopeKeyer.available) { ready(); return; }
    if (mode === 'error') { video.load(); }
    const ticket = ++generation; mode = 'starting'; stage.dataset.state = 'starting';
    $('open').disabled = true; status.textContent = 'Opening your invitation…';
    video.muted = true;
    try { video.currentTime = 0; } catch (_) {}
    watchdog = window.setTimeout(() => { if(ticket === generation) recover('The opening is taking a while. Retry or read without animation.'); }, 14000);
    try {
      await video.play();
      if(ticket !== generation) return;
      mode = 'playing'; stage.dataset.state = 'playing'; panel.hidden = true; $('open').hidden=true; controls.hidden = false; window.EnvelopeKeyer.start();
      $('skip').focus({preventScroll:true});
    } catch (_) {
      if(ticket === generation) recover('The opening could not play. Retry or read without animation.');
    }
  }
  $('open').addEventListener('click',begin);
  $('static-open').addEventListener('click',ready);
  $('skip').addEventListener('click',ready);
  $('replay').addEventListener('click', () => { reset(); stage.scrollIntoView({behavior:motion.matches?'auto':'smooth',block:'start'}); if(motion.matches) ready(); else begin(); });
  $('sound').addEventListener('click', () => {
    video.muted = !video.muted;
    $('sound').textContent = video.muted ? 'Sound off' : 'Sound on';
    $('sound').setAttribute('aria-pressed',String(!video.muted));
  });
  video.addEventListener('ended',ready);
  video.addEventListener('keyerror',()=>{ ready(); });
  video.addEventListener('error',() => { if(mode === 'playing' || mode === 'starting') recover('The video is unavailable. Retry or read without animation.'); });
  document.addEventListener('visibilitychange',() => { if(document.hidden && (mode === 'playing' || mode === 'starting')) ready(); });
  motion.addEventListener('change', () => { if(motion.matches && (mode === 'playing' || mode === 'starting')) ready(); else if(mode==='closed') reset(); });
  function fitReadingPaper(){stage.style.setProperty('--card-scale',String(Math.max(2.5,stage.clientWidth/(stage.clientHeight*(9/16)*(424/720))*1.05)));}
  fitReadingPaper();window.addEventListener('resize',fitReadingPaper);
  reset();
  const wedding = Date.parse('2027-06-19T16:00:00+01:00');
  function updateCountdown() {
    const remaining = Math.max(0, Math.floor((wedding - Date.now()) / 1000));
    const parts = [Math.floor(remaining/86400),Math.floor(remaining/3600)%24,Math.floor(remaining/60)%60,remaining%60];
    ['days','hours','minutes','seconds'].forEach((id,i) => $(id).textContent = String(parts[i]).padStart(2,'0'));
    $('countdown').setAttribute('aria-label',`${parts[0]} days, ${parts[1]} hours, ${parts[2]} minutes until the fictional wedding`);
    $('countdown-note').textContent = remaining > 0 ? '19 June 2027 · 4:00 pm BST' : 'The sample wedding day has arrived.';
  }
  updateCountdown(); window.setInterval(updateCountdown,1000);
  $('rsvp-form').addEventListener('submit',event => {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    if(!name) { $('guest-name').setCustomValidity('Please enter your name.'); $('guest-name').reportValidity(); return; }
    const accepting = data.get('attendance') === 'yes';
    $('rsvp-result').textContent = accepting ? `Thank you, ${name}. Your demo reply accepts for ${data.get('guests')} adult${data.get('guests')==='1'?'':'s'}. This is a preview only; nothing was sent or saved.` : `Thank you, ${name}. Your demo reply declines. This is a preview only; nothing was sent or saved.`;
    $('rsvp-reset').hidden = false; $('rsvp-result').focus({preventScroll:true});
  });
  $('guest-name').addEventListener('input',()=> $('guest-name').setCustomValidity(''));
  $('rsvp-form').addEventListener('reset',()=> { $('rsvp-result').textContent = ''; $('rsvp-reset').hidden = true; $('guest-name').setCustomValidity(''); });
  // Preserve supplied couple scene and independent controls.
  fetch('scenes.json').then(r => { if(!r.ok) throw new Error('No scene manifest'); return r.json(); }).then(scenes => {
    Object.entries(scenes).forEach(([key,asset]) => {
      if(!asset || !asset.video || !asset.poster) return;
      const slot = document.querySelector(`[data-scene="${key}"]`); if(!slot) return;
      const clip = document.createElement('video'); clip.src = asset.video; clip.poster = asset.poster;
      clip.muted = true; clip.loop = false; clip.playsInline = true; clip.preload = 'metadata'; clip.setAttribute('aria-label',asset.label || `${key} wedding scene`);
      const toggle = document.createElement('button'); toggle.className='scene-toggle'; toggle.type='button'; toggle.textContent='Play scene';
      let userPaused = false;
      toggle.addEventListener('click',()=> { if(clip.paused) {if(clip.ended)clip.currentTime=0;userPaused=false;clip.play().then(()=>toggle.textContent='Pause scene').catch(()=>toggle.textContent='Retry scene');} else {userPaused=true;clip.pause();toggle.textContent='Play scene';} });
      clip.addEventListener('ended',()=>toggle.textContent='Replay scene');
      clip.addEventListener('error',()=> {slot.classList.remove('has-video');clip.hidden=true;toggle.hidden=true;slot.querySelector('.scene-description').textContent='Scene unavailable. The invitation details remain below.';});
      slot.prepend(clip);slot.append(toggle);slot.classList.add('has-video');
      const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting && !motion.matches && !userPaused && !clip.ended){clip.play().then(()=>toggle.textContent='Pause scene').catch(()=>{});}else{clip.pause();toggle.textContent=clip.ended?'Replay scene':'Play scene';}}),{threshold:.35});observer.observe(slot);
      motion.addEventListener('change',()=>{if(motion.matches){clip.pause();toggle.textContent='Play scene';}});
    });
  }).catch(()=>{});
})();
