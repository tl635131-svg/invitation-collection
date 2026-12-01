/**
 * Optional illustrative silver foil scratch keepsake.
 * Never hides critical event data and always provides a Reveal/Skip button.
 */
export function initKeepsake() {
  const stage = document.getElementById('keepsake-stage');
  const canvas = document.getElementById('keepsake-canvas');
  const revealBtn = document.getElementById('btn-keepsake-reveal');
  const resetBtn = document.getElementById('btn-keepsake-reset');

  if (!stage || !canvas || !revealBtn || !resetBtn) return;

  const ctx = canvas.getContext('2d');
  let isDrawing = false;
  let scratchCount = 0;

  function drawFoil() {
    if (!ctx) return;
    const { width, height } = canvas;
    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#9aa3b4');
    grad.addColorStop(0.5, '#d5dbe6');
    grad.addColorStop(1, '#7c8596');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(26, 35, 56, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, width - 20, height - 20);

    ctx.fillStyle = '#1b2336';
    ctx.font = '600 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MOONSTONE SEAL', width / 2, height / 2);
    scratchCount = 0;
  }

  function setRevealed(revealed) {
    stage.dataset.revealed = revealed ? 'true' : 'false';
    revealBtn.hidden = revealed;
    resetBtn.hidden = !revealed;
  }

  function scratchAt(clientX, clientY) {
    if (!ctx || stage.dataset.revealed === 'true') return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    scratchCount += 1;
    if (scratchCount >= 28) {
      setRevealed(true);
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    isDrawing = true;
    canvas.setPointerCapture?.(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDrawing) return;
    scratchAt(e.clientX, e.clientY);
  });

  window.addEventListener('pointerup', () => {
    isDrawing = false;
  });

  revealBtn.addEventListener('click', () => setRevealed(true));
  resetBtn.addEventListener('click', () => {
    drawFoil();
    setRevealed(false);
  });

  drawFoil();
  setRevealed(false);
}
