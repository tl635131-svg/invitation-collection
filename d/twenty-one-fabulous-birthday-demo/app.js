'use strict';
const cfg = window.INVITATION;
const $ = id => document.getElementById(id);
document.querySelectorAll('[data-name]').forEach(el => el.textContent = cfg.name);
document.querySelectorAll('[data-date]').forEach(el => el.textContent = cfg.dateLabel);
document.querySelectorAll('[data-time]').forEach(el => el.textContent = cfg.time);
document.querySelectorAll('[data-venue]').forEach(el => el.textContent = cfg.venue);
document.querySelectorAll('[data-venue-line]').forEach(el => el.textContent = cfg.venueLine);
document.querySelectorAll('[data-zone]').forEach(el => el.textContent = cfg.timezone);
document.querySelectorAll('[data-rsvp-date]').forEach(el => el.textContent = cfg.rsvpBy);
document.querySelector('.letter-preview strong').textContent = `${cfg.name} is ${cfg.age}`;
let state = 'sealed';
let timers = [];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const entrance = $('entrance');
const content = $('invitation');
function cancelTimers(){timers.forEach(clearTimeout);timers=[];}
function burst(){
  if(reducedMotion.matches) return;
  const wrap = document.createElement('div');wrap.className='confetti-burst';wrap.setAttribute('aria-hidden','true');
  const colors=['#d77496','#8aa6ac','#b493c6','#c39a54','#e2a299'];
  for(let n=0;n<32;n++){
    const bit=document.createElement('i');bit.className='confetti-bit';
    bit.style.cssText=`left:${(n*37)%100}%;background:${colors[n%5]};animation-delay:${(n%8)*.055}s;--drift:${(n%2?-1:1)*(30+n%70)}px;--spin:${(n%2?-1:1)*(350+n*31)}deg;border-radius:${n%3===0?'50%':'1px'}`;
    wrap.append(bit);
  }document.body.append(wrap);setTimeout(()=>wrap.remove(),3200);
}
function finishOpening(instant=false){
  if(state==='open')return;
  cancelTimers();state='open';
  content.hidden=false;content.inert=false;
  entrance.classList.toggle('finishing',!instant&&!reducedMotion.matches);
  const exit=()=>{entrance.hidden=true;entrance.inert=true;document.body.classList.remove('sealed');$('hero-title').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});};
  if(instant||reducedMotion.matches)exit();
  else timers.push(setTimeout(exit,650));
  // The envelope's seam light supplies the reveal accent; keep the card clear.
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
}
function openInvitation(){
  if(state!=='sealed')return;
  if(reducedMotion.matches){finishOpening(true);return;}
  const letter = document.querySelector('.letter-preview');
  const stage = document.querySelector('.birthday-envelope');
  const bounds = letter.getBoundingClientRect();
  const lift = Math.min(bounds.height * 1.05, Math.max(0, bounds.top - 24));
  stage.style.setProperty('--letter-lift', `${-lift}px`);
  stage.style.setProperty('--shell-delay', lift < bounds.height * .95 ? '1.8s' : '2.5s');
  state='opening';entrance.classList.add('opening');$('open').disabled=true;
  $('skip').focus({preventScroll:true});
  timers.push(setTimeout(()=>finishOpening(),4100));
}
$('open').addEventListener('click',openInvitation);
$('skip').addEventListener('click',()=>finishOpening(true));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&state!=='open')finishOpening(true);});
$('replay').addEventListener('click',()=>{
  cancelTimers();state='sealed';window.scrollTo({top:0,behavior:'instant'});
  content.inert=true;content.hidden=true;
  entrance.hidden=false;entrance.inert=false;entrance.classList.remove('opening','finishing');
  document.body.classList.add('sealed');$('open').disabled=false;
  $('open').focus({preventScroll:true});
});
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target);}}),{threshold:.12});
function countdown(){
  const remaining=Math.max(0,new Date(cfg.date).getTime()-Date.now());
  const s=Math.floor(remaining/1000);
  const values={days:Math.floor(s/86400),hours:Math.floor(s/3600)%24,minutes:Math.floor(s/60)%60,seconds:s%60};
  Object.entries(values).forEach(([key,value])=>$(key).textContent=String(value).padStart(2,'0'));
  if(remaining===0)$('count-status').textContent='The demo birthday date has arrived. Let the memories begin!';
}countdown();setInterval(countdown,1000);

// Original 16-bar music-box composition, synthesized locally. No remote audio.
let audioContext=null, musicOn=false, musicInterval=null, nextNote=0, step=0;
const melody=[76,79,81,79,76,72,74,76,77,81,83,81,77,74,76,77,79,83,84,83,79,76,77,79,81,84,86,84,81,77,79,81,79,76,74,72,74,76,79,76,77,74,72,71,72,74,77,74,76,79,81,79,76,74,72,74,76,72,74,71,72,null,72,null];
const roots=[48,53,55,57,48,53,55,48];
function note(midi,time,duration,volume=.04){
  if(!audioContext||midi===null)return;
  const hz=440*Math.pow(2,(midi-69)/12);
  const gain=audioContext.createGain();gain.connect(audioContext.destination);
  gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(volume,time+.015);gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
  const oscillator=audioContext.createOscillator();oscillator.type='sine';oscillator.frequency.value=hz;oscillator.connect(gain);oscillator.start(time);oscillator.stop(time+duration+.1);
  const harmonic=audioContext.createOscillator(), soft=audioContext.createGain();harmonic.type='sine';harmonic.frequency.value=hz*2;soft.gain.value=.15;harmonic.connect(soft);soft.connect(gain);harmonic.start(time);harmonic.stop(time+duration+.1);
}
function schedule(){
  if(!musicOn||!audioContext)return;
  while(nextNote<audioContext.currentTime+.4){
    note(melody[step%64],nextNote,.9,.045);
    if(step%4===0){const root=roots[Math.floor(step/8)%8];note(root,nextNote,1.8,.025);note(root+7,nextNote+.12,1.6,.014);}
    nextNote+=.42;step++;
  }
}
function musicLabels(){
  $('gate-music').textContent=musicOn?'Music on':'Music off';
  $('music').querySelector('span').textContent=musicOn?'Music on':'Music off';
  $('music').setAttribute('aria-pressed',String(musicOn));
  $('gate-music').setAttribute('aria-pressed',String(musicOn));
}
async function toggleMusic(){
  try{
    if(!audioContext)audioContext=new (window.AudioContext||window.webkitAudioContext)();
    if(musicOn){musicOn=false;clearInterval(musicInterval);await audioContext.suspend();}
    else{await audioContext.resume();musicOn=true;nextNote=audioContext.currentTime+.05;step=0;schedule();musicInterval=setInterval(schedule,150);}
    musicLabels();
  }catch(error){$('music').querySelector('span').textContent='Music unavailable';$('gate-music').textContent='Music unavailable';}
}
$('music').addEventListener('click',toggleMusic);$('gate-music').addEventListener('click',toggleMusic);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&musicOn){musicOn=false;clearInterval(musicInterval);audioContext?.suspend();musicLabels();}});

$('rsvp-form').addEventListener('submit',event=>{
  event.preventDefault();const form=event.currentTarget;
  if(!form.reportValidity())return;
  const name=$('guest-name').value.trim();
  if(!name){$('guest-name').setCustomValidity('Enter a pretend name for the demo.');$('guest-name').reportValidity();return;}
  const attendance=new FormData(form).get('attendance');
  const result=$('rsvp-result');result.replaceChildren();
  const message=document.createElement('span');message.textContent=attendance==='yes'?`A little spot for you, ${name}!`:`Sending a little love back, ${name}.`;
  const detail=document.createElement('small');detail.textContent='Demo response only. Nothing has been sent or saved.';
  result.append(message,detail);result.hidden=false;form.hidden=true;$('edit-rsvp').hidden=false;$('edit-rsvp').focus({preventScroll:true});
  if(attendance==='yes')burst();
});
$('guest-name').addEventListener('input',()=> $('guest-name').setCustomValidity(''));
$('edit-rsvp').addEventListener('click',()=>{$('rsvp-form').hidden=false;$('rsvp-result').hidden=true;$('edit-rsvp').hidden=true;$('guest-name').focus({preventScroll:true});});
