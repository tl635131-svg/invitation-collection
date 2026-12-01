// Bounded, local-only decoration. No guest data, storage or network calls.
(() => {
  'use strict';
  const scene = document.getElementById('introScene');
  const button = document.getElementById('heartRelease');
  const particles = document.getElementById('introHearts');
  const status = document.getElementById('heartStatus');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!scene || !button) return;
  const active = new Set();
  let visible = false;
  let frame = 0;
  let lastTap = -Infinity;
  function clearHearts() {
    active.forEach(({ node, animation }) => { animation.cancel(); node.remove(); });
    active.clear();
  }
  function reset() {
    clearHearts();
    lastTap = -Infinity;
    button.classList.remove('is-loved');
    status.textContent = 'A little flutter, just for us.';
  }
  function update() {
    frame = 0;
    const playing = visible && !document.hidden && !document.getElementById('day').hidden && !reduced.matches;
    scene.classList.toggle('is-playing', playing);
    if (playing) {
      const rect = scene.getBoundingClientRect();
      const shift = Math.max(-5, Math.min(5, (innerHeight / 2 - rect.top - rect.height / 2) * .018));
      scene.style.setProperty('--street-shift', `${shift.toFixed(2)}px`);
    } else scene.style.setProperty('--street-shift', '0px');
    if (!playing && (document.hidden || !visible)) clearHearts();
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    schedule();
  }, { threshold: .05 });
  observer.observe(scene);
  button.addEventListener('click', () => {
    const now = performance.now();
    if (now - lastTap < 500) return;
    lastTap = now;
    status.textContent = 'A little love, just for us. ♥';
    button.classList.add('is-loved');
    if (reduced.matches || !Element.prototype.animate) return;
    // At most eight per tap and twenty-four live nodes; bursts stay inside the artwork.
    const count = Math.min(8, 24 - active.size);
    for (let i = 0; i < count; i++) {
      const node = document.createElement('span');
      node.className = 'heart-particle';
      node.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C9 18 2 13 2 7.8C2 2.6 8.6 1.1 12 5.8C15.4 1.1 22 2.6 22 7.8C22 13 15 18 12 21Z"/></svg>';
      node.style.width = `${10 + Math.random() * 7}px`;
      const x = (Math.random() - .5) * Math.min(180, scene.clientWidth * .5);
      const tilt = (Math.random() - .5) * 70;
      particles.append(node);
      const animation = node.animate([
        { transform: 'translate(-50%, 8px) rotate(0deg) scale(.5)', opacity: 0 },
        { offset: .16, transform: `translate(calc(-50% + ${x * .18}px), -20px) rotate(${-tilt * .3}deg) scale(1)`, opacity: .78 },
        { offset: .55, transform: `translate(calc(-50% + ${x * .68}px), -78px) rotate(${tilt * .6}deg) scale(.94)`, opacity: .64 },
        { transform: `translate(calc(-50% + ${x}px), -160px) rotate(${tilt}deg) scale(.55)`, opacity: 0 }
      ], { duration: 3300 + Math.random() * 650, delay: i * 65, easing: 'cubic-bezier(.22,.55,.35,1)', fill: 'both' });
      const entry = { node, animation };
      active.add(entry);
      animation.finished.then(() => { node.remove(); active.delete(entry); }).catch(() => {});
    }
  });
  ['replay', 'close'].forEach(id => document.getElementById(id).addEventListener('click', reset));
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearHearts(); schedule(); });
  window.addEventListener('pagehide', clearHearts);
  reduced.addEventListener('change', () => { clearHearts(); schedule(); });
  new MutationObserver(() => { if (document.getElementById('day').hidden) reset(); schedule(); }).observe(document.getElementById('day'), { attributes: true, attributeFilter: ['hidden'] });
  schedule();
})();
