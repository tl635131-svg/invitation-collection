(()=>{'use strict';
const $=s=>document.querySelector(s);let paused=false;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;document.body.classList.toggle('reduced',reduced);
// Select a stable source before any scripted playback; never replace a playing film.
const filmStates=new Map();
const ua=navigator.userAgent;
const directHD=(/AppleWebKit/i.test(ua)&&!/Chrome|Chromium|CriOS|Edg|Android/i.test(ua))||/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||innerWidth>=700||devicePixelRatio>=2;
function muteFilm(v){
  v.muted=true;v.defaultMuted=true;v.playsInline=true;
  v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.loop=true;
}
function prepareFilm(s){s.video.preload='auto'}
function hint(s,playing=false){
  const frame=s.video.closest('.film');if(!frame)return;
  frame.classList.toggle('is-playing',playing);
  frame.querySelector('.play-label').textContent='Tap to play';
}
function canAutoplay(s){
  if(reduced||paused||document.hidden)return false;
  if(s.video.id==='introVideo')return !$('#opening').hidden&&$('#opening').classList.contains('playing');
  return s.inView&&!s.manualPaused&&$('#opening').hidden;
}
async function startFilm(s,manual=false){
  if(paused||document.hidden||(!manual&&!canAutoplay(s)))return;
  const v=s.video;prepareFilm(s);muteFilm(v);
  try{if(v.ended)v.currentTime=0;await v.play()}catch(error){hint(s)}
}
function retryFilm(s){
  if(canAutoplay(s)||(s.video.id!=='introVideo'&&s.inView&&s.manualPlay&&!paused&&!document.hidden&&$('#opening').hidden))startFilm(s,s.manualPlay);
}
function updateInView(s){
  const frame=s.video.closest('.film');if(!frame)return;
  const r=frame.getBoundingClientRect();
  s.inView=r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
}
function resumeVisible(){filmStates.forEach(s=>{updateInView(s);retryFilm(s)})}
document.querySelectorAll('video').forEach(video=>{
  const s={video,started:false,resume:false,inView:false,manualPaused:false,manualPlay:false,swapping:false};
  filmStates.set(video,s);muteFilm(video);
  video.preload=video.id==='introVideo'?'auto':'metadata';
  if(directHD&&video.getAttribute('src')!==video.dataset.hd)video.src=video.dataset.hd;
  video.addEventListener('play',()=>{
    s.started=true;s.resume=true;
    // Markup autoplay must still respect the doors, offscreen pause and motion setting.
    updateInView(s);
    if(!canAutoplay(s)&&!(s.manualPlay&&!paused&&!document.hidden&&$('#opening').hidden))video.pause();
  });
  video.addEventListener('playing',()=>{if(video.id==='introVideo')$('#openingStatus').textContent='Welcome to the party.';else hint(s,true)});
  ['loadeddata','canplay','canplaythrough'].forEach(event=>video.addEventListener(event,()=>retryFilm(s)));
});
const nearFilms='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){prepareFilm(filmStates.get(entry.target.querySelector('video')));nearFilms.unobserve(entry.target)}});
},{rootMargin:'40% 0px'}):null;
document.querySelectorAll('.film').forEach(frame=>nearFilms?.observe(frame));
const visibleFilms='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  entries.forEach(entry=>{const s=filmStates.get(entry.target.querySelector('video'));
    s.inView=entry.isIntersecting&&entry.intersectionRatio>=.25;
    if(s.inView){prepareFilm(s);startFilm(s)}else{s.manualPaused=false;s.manualPlay=false;s.video.pause();hint(s)}
  });
},{threshold:[0,.25],rootMargin:'20% 0px'}):null;
document.querySelectorAll('.film').forEach(frame=>visibleFilms?.observe(frame));
// Retry synchronously inside natural gestures, including the existing doors/Skip event.
['touchstart','pointerdown'].forEach(event=>document.addEventListener(event,resumeVisible,{passive:true,capture:true}));
window.addEventListener('first-gesture',resumeVisible);
document.addEventListener('scroll',()=>{
  filmStates.forEach(s=>{
    if(s.video.id==='introVideo'){retryFilm(s);return}
    const wasInView=s.inView;updateInView(s);
    if(s.inView)retryFilm(s);
    else{if(wasInView){s.manualPaused=false;s.manualPlay=false}s.video.pause();hint(s)}
  });
},{passive:true,capture:true});
Object.defineProperty(window,'__films',{get:()=>Array.from(filmStates.keys(),v=>({id:v.id,src:v.currentSrc||v.src,quality:(/(?:hall-1080|[^/]+-hd)\.mp4(?:[?#]|$)/.test(v.currentSrc||v.src)||v.videoWidth>=720)?'hd':'preview',w:v.videoWidth,h:v.videoHeight,t:v.currentTime,paused:v.paused,ready:v.readyState}))});
let openingTimer;function enter(){clearTimeout(openingTimer);$('#introVideo').pause();$('#opening').hidden=true;$('#opening').inert=true;$('#hero').scrollIntoView({behavior:'instant'});$('#hero').setAttribute('tabindex','-1');$('#hero').focus({preventScroll:true});resumeVisible();}
$('#doors').addEventListener('click',()=>{$('#openingFilm').hidden=false;$('#opening').classList.add('playing');const v=$('#introVideo');if(v.currentTime!==0)v.currentTime=0;startFilm(filmStates.get(v));window.dispatchEvent(new Event('first-gesture'));openingTimer=setTimeout(enter,11000)});
$('#skip').addEventListener('click',()=>{window.dispatchEvent(new Event('first-gesture'));enter()});$('#introVideo').addEventListener('ended',enter);$('#introVideo').addEventListener('error',()=>{$('#openingStatus').textContent='Film unavailable. Skip into the celebration.'});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#opening').hidden)enter()});
document.querySelector('.skiplink').addEventListener('click',enter);
document.addEventListener('contextmenu',e=>{if(e.target.closest('img,video,.film,#doors'))e.preventDefault()});document.querySelectorAll('img,video').forEach(el=>el.setAttribute('draggable','false'));
async function play(id){const s=filmStates.get($('#video-'+id));s.manualPaused=false;s.manualPlay=true;s.resume=true;await startFilm(s,true);return s.video;}
document.querySelectorAll('.film').forEach(b=>{const v=b.querySelector('video'),s=filmStates.get(v);hint(s);b.addEventListener('click',()=>{if(!v.paused||(s.swapping&&s.resume)){s.manualPaused=true;s.manualPlay=false;v.pause();hint(s)}else play(b.dataset.film)});v.addEventListener('pause',()=>hint(s));v.addEventListener('error',()=>hint(s));});
let snaps=0;document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.action;const sec=$('#'+id);play(id);if(id==='family'){snaps++;const flash=$('#flash');flash.classList.remove('flash');void flash.offsetWidth;if(!reduced&&!paused)flash.classList.add('flash');const f=document.createElement('figure');const im=document.createElement('img');im.src='family.webp';im.alt='Atmospheric family party snapshot '+snaps;im.style.objectPosition=`${20+snaps%3*30}% ${30+snaps%3*20}%`;const cap=document.createElement('figcaption');cap.textContent=['All together','One more!','The happy crowd'][(snaps-1)%3];f.append(im,cap);$('#photoWall').append(f);if($('#photoWall').children.length>3)$('#photoWall').firstElementChild.remove();sec.querySelector('.act-status').textContent=`Snapshot ${snaps} added to your party wall.`}
else if(id==='friends'){sec.classList.toggle('clinked');sec.querySelector('.act-status').textContent='Clink! Here’s to a night worth remembering.'}
else if(id==='dj'){sec.classList.add('party');window.dispatchEvent(new Event('party-beat'));sec.querySelector('.act-status').textContent='The party arrangement is on. Your floor, your moment.'}
else if(id==='firstdance'){sec.classList.toggle('sparkling');sec.querySelector('.act-status').textContent='A little sparkle for the first of many dances.'}
else sec.querySelector('.act-status').textContent='Welcome to The Emerald Room.'}));
$('#motion').addEventListener('click',()=>{paused=!paused;document.body.classList.toggle('paused',paused);$('#motion').setAttribute('aria-pressed',String(paused));$('#motion').textContent=paused?'Resume motion':'Pause motion';if(paused)document.querySelectorAll('video').forEach(v=>v.pause());else resumeVisible()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)document.querySelectorAll('video').forEach(v=>v.pause());else resumeVisible()});
const key='emerald-room-rsvp-v1',form=$('#replyForm'),status=$('#saveStatus');try{const data=JSON.parse(localStorage.getItem(key)||'null');if(data){for(const [k,v]of Object.entries(data)){if(form.elements[k])form.elements[k].value=v}status.textContent='Your saved reply is here, on this device only.'}}catch(e){status.textContent='Device storage is unavailable; your reply can stay here until you close the page.'}
form.addEventListener('submit',e=>{e.preventDefault();const data=Object.fromEntries(new FormData(form));try{localStorage.setItem(key,JSON.stringify(data));status.textContent='Saved on this device only. Nothing has been sent.'}catch(e){status.textContent='Could not save on this device. Nothing has been sent.'}});$('#erase').addEventListener('click',()=>{try{localStorage.removeItem(key);form.reset();status.textContent='Saved reply erased from this device.'}catch(e){status.textContent='Storage unavailable; no saved reply could be changed.'}});
const params=new URLSearchParams({action:'TEMPLATE',text:'Noor & Julian — Tonight, The Emerald Room',dates:'20270904T160000/20270905T000000',ctz:'America/Toronto',location:'The Emerald Room, Halloway House (fictional)',details:'Fictional wedding invitation. Ceremony 4:30 PM, dinner 6:30 PM, dancing 9 PM. All times America/Toronto.'});$('#googleCalendar').href='https://calendar.google.com/calendar/render?'+params;
const days=Math.max(0,Math.ceil((new Date('2027-09-04T16:00:00-04:00')-Date.now())/86400000));$('#countdown').textContent=days?`${days} DAYS UNTIL WE LIGHT UP THE ROOM`:'TONIGHT IS OUR KIND OF NIGHT';
})();
  /* ---------- scroll-aware music ----------
     5 generated stems per invitation (hero, schedule, venues, story, rsvp): same key, tempo and loop length.
     Web Audio: decode each mp3, trim the mp3 encoder delay (read from the LAME/Xing tag) so AudioBufferSourceNode loops are gapless,
     equal-power crossfade (2.5 s) to the stem of the section in view, incoming stem starts at the same loop phase (beat/bar aligned).
     Fallback when Web Audio is missing or decoding fails: two alternating <audio> elements. */
  (() => {
    try {
      const AUDIO_DIR = '';
      const STEMS = ['hero', 'schedule', 'venues', 'story', 'rsvp'];
      const MAP = {"hero": "hero", "programme": "schedule", "hall": "venues", "ceremony": "schedule", "family": "schedule", "friends": "venues", "dinner": "schedule", "firstdance": "hero", "cake": "schedule", "dj": "story", "sendoff": "schedule", "dress": "venues", "rsvp": "rsvp", "calendar": "rsvp", "closing": "rsvp"};
      const VOL = .5, XF = 2.5, FADE_IN = 1;
      const btn = document.querySelector('#sound');
      if (!btn) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      const forceEl = /[?&]music=el/.test(location.search);
      const onoff = /^Turn music/.test(btn.getAttribute('aria-label') || '');
      const st = { enabled: false, started: false, choice: false, mode: 'wa', ctx: null, master: null, buf: {}, node: {}, src: {}, level: {},
        pend: {}, fail: {}, current: null, want: 'hero', sec: 'hero', t0: -1, mv: 0, xf: null, mr: null, timer: 0, log: [], els: [] };
      const log = m => { st.log.push(m); if (st.log.length > 30) st.log.shift(); };
      const ui = on => { btn.textContent = on ? 'Music on' : 'Music off'; btn.setAttribute('aria-pressed', String(on)); if (onoff) btn.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on'); };
      Object.defineProperty(window, '__musicState', { configurable: true, get: () => ({
        current: st.current, want: st.want, section: st.sec, enabled: st.enabled, started: st.started, mode: st.mode,
        ctx: st.ctx ? st.ctx.state : null, master: +st.mv.toFixed(3), loaded: Object.keys(st.buf), playing: Object.keys(st.src),
        levels: Object.fromEntries(Object.keys(st.level).map(k => [k, +st.level[k].toFixed(3)])), fading: !!st.xf,
        info: Object.fromEntries(Object.entries(st.buf).map(([k, o]) => [k, { lead: Math.round(o.lead), loop: Math.round(o.len), sr: o.b.sampleRate, raw: o.b.length }])),
        elementState: Object.fromEntries(Object.entries(st.src).filter(([k,v])=>st.mode==='el').map(([k,v])=>[k,{paused:v.paused,duration:v.duration,ready:v.readyState,error:v.error?.message}])), elementTimes: Object.fromEntries(Object.entries(st.src).filter(([k,v])=>st.mode==='el').map(([k,v])=>[k,v.currentTime])), fail: st.fail, log: st.log.slice() }) });
      window.__musicDebug = { seam: stem => {   /* loop-seam jump vs typical sample step, per channel */
        const o = st.buf[stem]; if (!o) return null; const out = [];
        for (let c = 0; c < o.b.numberOfChannels; c++) {
          const d = o.b.getChannelData(c), a = Math.round(o.lead), n = Math.round(o.len);
          let s = 0, k = 0; for (let i = a; i < a + 4000 && i < d.length - 1; i++) { s += Math.abs(d[i + 1] - d[i]); k++; }
          out.push({ jump: Math.abs(d[a + n - 1] - d[a]), step: s / k, head: Math.max(...Array.from(d.subarray(a, a + 64), Math.abs)) });
        } return out; },
        rms: () => { if (!st.master || !st.ctx) return null; if (!st.an) { st.an = st.ctx.createAnalyser(); st.an.fftSize = 2048; st.master.connect(st.an); }
          const a = new Float32Array(2048); st.an.getFloatTimeDomainData(a); let t = 0; for (let i = 0; i < a.length; i++) t += a[i] * a[i]; return Math.sqrt(t / a.length); },
        time: () => (st.ctx ? st.ctx.currentTime : null) };

      /* ---- mp3 gapless info: LAME/Xing tag (frames, encoder delay, padding) ---- */
      const lame = ab => {
        const u = new Uint8Array(ab, 0, Math.min(ab.byteLength, 600));
        for (let i = 0; i < u.length - 40; i++) {
          const tag = String.fromCharCode(u[i], u[i + 1], u[i + 2], u[i + 3]);
          if (tag !== 'Xing' && tag !== 'Info') continue;
          const fl = u[i + 7]; let p = i + 8, frames = 0;
          if (fl & 1) { frames = ((u[p] << 24) | (u[p + 1] << 16) | (u[p + 2] << 8) | u[p + 3]) >>> 0; p += 4; }
          if (fl & 2) p += 4; if (fl & 4) p += 100; if (fl & 8) p += 4;
          const d = p + 21; if (!frames || d + 3 > u.length) return null;
          const delay = (u[d] << 4) | (u[d + 1] >> 4), pad = ((u[d + 1] & 15) << 8) | u[d + 2];
          return delay < 4000 && pad < 6000 ? { frames, delay, pad } : null;
        } return null;
      };
      const prep = (b, tag) => {
        const r = b.sampleRate / 44100; let lead = 0, len = b.length;
        if (tag) {
          const raw = tag.frames * 1152, N = (raw - tag.delay - tag.pad) * r;
          if (b.length > N + 600 * r) lead = (tag.delay + 529) * r;      /* decoder kept the encoder delay: skip it */
          len = Math.min(N, b.length - lead);
        }
        return { b, lead, len, loopStart: lead / b.sampleRate, loopEnd: (lead + len) / b.sampleRate, loopDur: len / b.sampleRate };
      };
      const decode = ab => new Promise((res, rej) => { const p = st.ctx.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); });
      const load = stem => {
        if (st.buf[stem]) return Promise.resolve(st.buf[stem]);
        if (st.pend[stem]) return st.pend[stem];
        return (st.pend[stem] = fetch(AUDIO_DIR + stem + '.mp3').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); })
          .then(ab => { const tag = lame(ab); return decode(ab.slice(0)).then(b => prep(b, tag)); })
          .then(o => (st.buf[stem] = o)).catch(e => { st.fail[stem] = String(e && e.message || e); delete st.pend[stem]; throw e; }));
      };

      /* ---- engine ---- */
      const applyMaster = () => {
        if (st.mode === 'wa' && st.master) st.master.gain.setTargetAtTime(st.mv, st.ctx.currentTime, .015);
        else Object.keys(st.src).forEach(k => { st.src[k].volume = Math.max(0, Math.min(1, st.level[k] * st.mv)); });
      };
      const setLevel = (k, v) => {
        st.level[k] = v;
        if (st.mode === 'wa') st.node[k].gain.setTargetAtTime(v, st.ctx.currentTime, .015);
        else st.src[k].volume = Math.max(0, Math.min(1, v * st.mv));
      };
      const stopStem = k => {
        const s = st.src[k]; if (!s) return;
        if (st.mode === 'wa') { try { s.stop(); } catch (_) {} try { s.disconnect(); st.node[k].disconnect(); } catch (_) {} }
        else { s.pause(); st.els.push(s); }
        delete st.src[k]; delete st.node[k]; delete st.level[k];
      };
      const startStem = (k, lvl) => {
        if (st.mode === 'wa') {
          const o = st.buf[k], c = st.ctx, g = c.createGain(); g.gain.value = lvl; g.connect(st.master);
          const s = c.createBufferSource(); s.buffer = o.b; s.loop = true; s.loopStart = o.loopStart; s.loopEnd = o.loopEnd; s.connect(g);
          const when = c.currentTime + .03; if (st.t0 < 0) st.t0 = when;
          const phase = (((when - st.t0) % o.loopDur) + o.loopDur) % o.loopDur;
          s.start(when, o.loopStart + phase); st.src[k] = s; st.node[k] = g; st.level[k] = lvl;
        } else {
          const ref = st.src[st.current]; let el = st.els.pop();
          if (!el && Object.keys(st.src).length >= 2) { const lowest = Object.keys(st.src).sort((a, b) => st.level[a] - st.level[b])[0]; if (lowest) { el = st.src[lowest]; delete st.src[lowest]; delete st.level[lowest]; } }
          if (!el) { el = new Audio(); el.loop = true; el.preload = 'auto'; }
          const t = ref && isFinite(ref.currentTime) ? ref.currentTime : 0;
          el.src = AUDIO_DIR + k + '.mp3'; el.loop = true; st.src[k] = el; st.level[k] = lvl; el.volume = Math.max(0, Math.min(1, lvl * st.mv));
          const seek = () => { try { if (t && isFinite(el.duration)) el.currentTime = t % el.duration; } catch (_) {} };
          el.addEventListener('loadedmetadata', seek, { once: true });
          const p = el.play(); if (p && p.catch) p.catch(e => log('el play ' + e));
        }
      };
      const drive = () => {
        if (st.timer) return; let last = performance.now();
        st.timer = setInterval(() => {
          const now = performance.now(), dt = document.hidden ? 0 : Math.min(100, now - last); last = now;
          if (st.mr) { const m = st.mr; m.t += dt; const p = Math.min(1, m.t / m.dur); st.mv = m.from + (m.to - m.from) * p; applyMaster();
            if (p >= 1) { const f = m.done; st.mr = null; if (f) f(); } }
          if (st.xf) { const x = st.xf; x.t += dt; const p = Math.min(1, x.t / x.dur);
            Object.keys(x.from).forEach(k => { if (!st.src[k]) return; const f = x.from[k], to = k === x.want ? 1 : 0;
              setLevel(k, to > f ? f + (to - f) * Math.sin(p * Math.PI / 2) : to + (f - to) * Math.cos(p * Math.PI / 2)); });
            if (p >= 1) { Object.keys(st.src).forEach(k => { if (k !== x.want) stopStem(k); }); st.xf = null; } }
          if (!st.xf && !st.mr) { clearInterval(st.timer); st.timer = 0; }
        }, 30);
      };
      const ramp = (to, dur, done) => { st.mr = { from: st.mv, to, dur: dur * 1000, t: 0, done }; drive(); };
      const crossfade = want => { const from = {}; Object.keys(st.src).forEach(k => { from[k] = st.level[k]; }); st.xf = { from, want, dur: XF * 1000, t: 0 }; drive(); };
      const ready = () => st.started && st.enabled && (st.mode === 'el' || (st.ctx && st.master));
      const go = stem => {
        st.want = stem; if (!ready()) return;
        if (st.mode === 'wa' && !st.buf[stem]) { load(stem).then(() => { if (st.want === stem) go(stem); }).catch(() => {}); return; }
        if (st.current === stem && st.src[stem]) return;
        if (!st.src[stem]) startStem(stem, 0);
        st.current = stem; crossfade(stem); log('->' + stem);
      };
      const first = () => {   /* first stem, then lazy-load the rest in the background */
        const k = st.want;
        const run = () => { if (!st.enabled) return; startStem(k, 1); st.current = k; st.mv = 0; applyMaster(); ramp(VOL, FADE_IN);
          if (st.mode === 'wa') STEMS.filter(s => s !== k).reduce((p, s) => p.then(() => load(s).then(() => { if (st.want === s) go(s); }).catch(() => {})), Promise.resolve()); };
        if (st.mode === 'el') return run();
        load(k).then(run).catch(e => { log('wa failed ' + e); toEl(); });
      };
      const toEl = () => {
        Object.keys(st.src).forEach(stopStem);
        st.mode = 'el'; try { if (st.ctx) st.ctx.close(); } catch (_) {} st.ctx = null; st.master = null; st.els = []; st.t0 = -1; first();
      };
      const begin = () => {
        st.started = true;
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
        if (!AC || forceEl) { st.mode = 'el'; return first(); }
        try { try { st.ctx = new AC({ latencyHint: 'playback', sampleRate: 44100 }); } catch (_) { st.ctx = new AC({ latencyHint: 'playback' }); }
          const c = st.ctx; st.master = c.createGain(); st.master.gain.value = 0; st.master.connect(c.destination);
          const p = c.resume(); if (p && p.catch) p.catch(() => {});
          const z = c.createBufferSource(); z.buffer = c.createBuffer(1, 1, 22050); z.connect(c.destination); z.start(0);   /* iOS unlock */
          c.addEventListener('statechange', () => log('ctx ' + c.state));
        } catch (e) { st.mode = 'el'; }
        first();
      };
      const pauseAll = () => { if (st.mode === 'wa' && st.ctx && st.ctx.state === 'running') st.ctx.suspend().catch(() => {}); else if (st.mode === 'el') Object.keys(st.src).forEach(k => st.src[k].pause()); };
      const playAll = () => { if (st.mode === 'wa' && st.ctx && st.ctx.state !== 'running' && st.ctx.state !== 'closed') st.ctx.resume().catch(() => {}); else if (st.mode === 'el') Object.keys(st.src).forEach(k => { const p = st.src[k].play(); if (p && p.catch) p.catch(() => {}); }); };
      const setOn = on => {
        st.enabled = on; ui(on);
        if (on) {
          if (!st.started) return begin();
          playAll(); if (!Object.keys(st.src).length) { st.current = null; return first(); }
          ramp(VOL, .8); go(st.want);
        } else { if (st.started) ramp(0, .4, () => { if (!st.enabled) pauseAll(); }); }
      };
      btn.addEventListener('click', () => { st.choice = true; setOn(!st.enabled); });
      /* autoplay after the guest's first tap (opening tap/skip or any first tap); never after the guest muted */
      const auto = e => { if (st.choice || st.started) return; if (e && e.target && e.target.closest && e.target.closest('#sound')) return; setOn(true); };
      window.addEventListener('first-gesture', auto);
      ['pointerup', 'click', 'keydown'].forEach(t => document.addEventListener(t, auto, { capture: true, passive: true }));
      document.addEventListener('visibilitychange', () => { if (document.hidden) pauseAll(); else if (st.enabled && st.started) playAll(); });
      ['pointerup', 'touchend', 'click'].forEach(t => document.addEventListener(t, () => { if (st.enabled && st.mode === 'wa' && st.ctx && st.ctx.state !== 'running' && !document.hidden) st.ctx.resume().catch(() => {}); }, true));

      window.addEventListener('party-beat', () => { st.sec='dj'; go('story'); });
      /* ---- which section is in view ---- */
      let deb = 0;
      const seen = new Map();
      const pick = () => { let best = null; seen.forEach((v, k) => { if (v) best = k; }); if (best) { st.sec = best; const stem = MAP[best]; if (stem) { clearTimeout(deb); deb = setTimeout(() => go(stem), 250); } } };
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(es => { es.forEach(e => seen.set(e.target.id || 'footer', e.isIntersecting)); pick(); }, { rootMargin: '-48% 0px -48% 0px', threshold: 0 });
        Object.keys(MAP).forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
        const f = document.querySelector('footer'); if (f) { MAP.footer = 'rsvp'; io.observe(f); }
      }
    } catch (e) { (window.__invitation && window.__invitation.errors || []).push('music: ' + e); console.warn('music init', e); }
  })();
