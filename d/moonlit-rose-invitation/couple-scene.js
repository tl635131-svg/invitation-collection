'use strict';
(() => {
 const slot=document.querySelector('[data-scene=couple]');if(!slot)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const surface=document.createElement('div');surface.className='portrait-surface';surface.setAttribute('role','img');surface.setAttribute('aria-label','Fictional adult bride and groom, shown at full length');
 const poster=document.createElement('img');poster.src='assets/couple-keyed-first.png';poster.alt='';poster.className='couple-keyed-poster';poster.width=720;poster.height=1280;
 const canvas=document.createElement('canvas');canvas.className='couple-canvas';canvas.hidden=true;surface.append(poster,canvas);
 const clip=document.createElement('video');clip.src='assets/couple-blue.mp4';clip.muted=true;clip.playsInline=true;clip.preload='metadata';clip.loop=false;clip.className='couple-raw';clip.setAttribute('aria-hidden','true');
 const toggle=document.createElement('button');toggle.className='scene-toggle';toggle.type='button';toggle.textContent='Play scene';toggle.setAttribute('aria-label','Play the couple scene');
 const note=document.createElement('p');note.className='scene-status';note.setAttribute('role','status');
 slot.prepend(surface,clip);slot.append(toggle,note);slot.classList.add('has-video','has-keyed-couple');
 const renderer=window.createCoupleKeyer(clip,canvas);let userPaused=false,busy=false,ticket=0,failed=false;
 function staticFallback(message){ticket++;busy=false;clip.pause();renderer.stop();canvas.hidden=true;poster.hidden=false;note.textContent=message;toggle.disabled=false;toggle.textContent='Static portrait';toggle.setAttribute('aria-label','Static couple portrait');}
 function fail(){ticket++;busy=false;failed=true;clip.pause();renderer.stop();canvas.hidden=true;poster.hidden=false;note.textContent='The scene could not play. You can retry or enjoy the portrait.';toggle.disabled=false;toggle.textContent='Retry scene';toggle.setAttribute('aria-label','Retry the couple scene');}
 async function play(){
  if(busy)return;if(!renderer.available){staticFallback('Static portrait is available on this browser.');return;}
  const turn=++ticket;busy=true;toggle.disabled=true;note.textContent='';surface.setAttribute('aria-busy','true');
  const timeout=setTimeout(()=>{if(turn===ticket)fail();},12000);
  try{if(failed||clip.error){clip.load();failed=false;}if(clip.ended)clip.currentTime=0;await clip.play();if(turn!==ticket)return;renderer.start();if(turn!==ticket)return;poster.hidden=!canvas.hidden;userPaused=false;toggle.textContent='Pause scene';toggle.setAttribute('aria-label','Pause the couple scene');}
  catch(_){if(turn===ticket)fail();}finally{clearTimeout(timeout);if(turn===ticket){busy=false;toggle.disabled=false;}surface.removeAttribute('aria-busy');}
 }
 function pause(user=false){ticket++;busy=false;clip.pause();renderer.stop(true);if(user)userPaused=true;toggle.disabled=false;toggle.textContent=clip.ended?'Replay scene':'Play scene';toggle.setAttribute('aria-label',clip.ended?'Replay the couple scene':'Play the couple scene');}
 toggle.addEventListener('click',()=>{if(!clip.paused)pause(true);else play();});
 clip.addEventListener('ended',()=>{renderer.capture();renderer.stop(true);poster.src='assets/couple-keyed-last.png';toggle.textContent='Replay scene';toggle.setAttribute('aria-label','Replay the couple scene');});
 clip.addEventListener('error',()=>{if(busy||!clip.paused)fail();});clip.addEventListener('keyerror',()=>staticFallback('The animated scene is unavailable. Enjoy the static portrait.'));
 new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting&&!motion.matches&&!userPaused&&!clip.ended)play();else pause();}),{threshold:.35}).observe(slot);
 motion.addEventListener('change',()=>{if(motion.matches)pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
})();
