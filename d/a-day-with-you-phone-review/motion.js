// Scroll work is event-driven and bounded. All responses remain in memory.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const journey = $('journey'), route = journey.querySelector('.route'), ink = $('routeInk');
  const stops = [...journey.querySelectorAll('.stop')];
  let frame = 0, routeStart = 0, routeEnd = 1, anchors = [];
  const clamp = v => Math.min(1, Math.max(0,v));
  function measure() {
    if ($('day').hidden) return;
    const r = journey.getBoundingClientRect();
    // Layout coordinates ignore the temporary reveal transform on each chapter.
    anchors = stops.map(s => { const m = s.querySelector('.moment');return s.offsetTop+m.offsetTop+m.offsetHeight/2; });
    routeStart = Math.max(0, anchors[0]-70); routeEnd = anchors[3]+75;
    route.setAttribute('viewBox', `0 0 100 ${r.height}`);
    let d = `M50 ${routeStart}`;
    const points = [routeStart,...anchors,routeEnd];
    for (let i=1;i<points.length;i++) {
      const a=points[i-1], b=points[i], bend=i%2?76:24;
      d+=` C${bend} ${a+(b-a)*.34} ${100-bend} ${a+(b-a)*.68} 50 ${b}`;
    }
    route.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));
    route.querySelectorAll('.route-dot').forEach(n=>n.remove());
    anchors.forEach(y=>{const n=document.createElementNS('http://www.w3.org/2000/svg','circle');n.setAttribute('cx','50');n.setAttribute('cy',String(y));n.setAttribute('r','3');n.classList.add('route-dot');route.append(n);});
    schedule();
  }
  function update() {
    frame=0;
    if ($('day').hidden) return;
    const r=journey.getBoundingClientRect(), cursor=innerHeight*.62-r.top;
    ink.style.strokeDashoffset=String(reduced.matches?0:1-clamp((cursor-routeStart)/(routeEnd-routeStart)));
    route.querySelectorAll('.route-dot').forEach((n,i)=>n.classList.toggle('is-reached',reduced.matches||cursor>=anchors[i]));
    const bridge=$('poolBridge'), br=bridge.getBoundingClientRect(), p=clamp((innerHeight*.72-br.top)/(innerHeight*.45+br.height));
    const x=Math.sin(p*Math.PI*2)*22, y=p*84;
    $('journeyBall').style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${(p*680).toFixed(1)}deg)`;
    $('journeyBall').style.opacity=String(p===0?0:p>.93?(1-p)/.07:1);
    bridge.classList.toggle('is-arriving',p>.12);
    const sr=$('introScene').getBoundingClientRect(), light=clamp((innerHeight*.88-sr.top)/Math.max(100,sr.height*.7));
    $('introScene').style.setProperty('--lamp-left',String(reduced.matches?.72:clamp(light*1.5)));
    $('introScene').style.setProperty('--lamp-right',String(reduced.matches?.72:clamp((light-.25)*1.6)));
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update);}
  $('coffeeCup').addEventListener('click',()=>{
    const open=$('coffeeNote').hidden;
    $('coffeeNote').hidden=!open;
    $('coffeeCup').setAttribute('aria-expanded',String(open));
    measure();
  });
  const hearts=new Set();let lastTap=-Infinity;
  function clearHearts(){hearts.forEach(e=>{e.animation.cancel();e.node.remove();});hearts.clear();}
  $('finaleLove').addEventListener('click',()=>{
    const now=performance.now();if(now-lastTap<500)return;lastTap=now;
    $('finaleLove').classList.add('is-loved');$('finaleHeartStatus').textContent='A little love to keep, just for us.';
    if(reduced.matches||!Element.prototype.animate)return;
    for(let i=0,n=Math.min(8,24-hearts.size);i<n;i++){
      const node=document.createElement('span');node.className='heart-particle';node.innerHTML=$('finaleLove').querySelector('svg').outerHTML;node.style.width=`${11+Math.random()*5}px`;$('finaleHearts').append(node);
      const x=(Math.random()-.5)*150, a=(Math.random()-.5)*70;
      const animation=node.animate([{transform:'translate(-50%,10px) scale(.4)',opacity:0},{offset:.2,transform:`translate(calc(-50% + ${x*.2}px),-25px) rotate(${-a*.3}deg)`,opacity:.55},{offset:.6,transform:`translate(calc(-50% + ${x*.65}px),-100px) rotate(${a*.5}deg)`,opacity:.4},{transform:`translate(calc(-50% + ${x}px),-190px) rotate(${a}deg) scale(.6)`,opacity:0}],{duration:3500+Math.random()*500,delay:i*65,easing:'ease-out',fill:'both'});
      const e={node,animation};hearts.add(e);animation.finished.then(()=>{node.remove();hearts.delete(e);}).catch(()=>{});
    }
  });
  function reset(){clearHearts();lastTap=-Infinity;$('coffeeNote').hidden=true;$('coffeeCup').setAttribute('aria-expanded','false');$('finaleLove').classList.remove('is-loved');$('finaleHeartStatus').textContent='One last little flutter.';schedule();}
  ['replay','close'].forEach(id=>$(id).addEventListener('click',reset));
  const sizeObserver=new ResizeObserver(measure);sizeObserver.observe(journey);
  new MutationObserver(()=>{if($('day').hidden)reset();else measure();}).observe($('day'),{attributes:true,attributeFilter:['hidden']});
  new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)clearHearts();},{threshold:.01}).observe($('rsvp'));
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',()=>{measure();schedule();},{passive:true});
  window.addEventListener('pagehide',clearHearts);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearHearts();schedule();});
  reduced.addEventListener('change',()=>{clearHearts();schedule();});
  measure();
})();
