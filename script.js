const motion = matchMedia('(prefers-reduced-motion: reduce)');

function setupDialogs() {
  const jump = document.querySelector('#jump');
  for (const button of document.querySelectorAll('[data-open]')) {
    button.addEventListener('click', () => document.getElementById(button.dataset.open).showModal());
  }
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      const active = document.querySelector('dialog[open]');
      active?.close();
      if (active !== jump) jump.showModal();
    }
  });
  jump.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    jump.close();
    const section = document.querySelector(link.hash);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  });
}

function setupField() {
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const nodes = Array.from({length: 34}, () => ({
    x: Math.random(), y: Math.random(), depth: Math.random()
  }));
  let dx = 0, dy = 0, frame = 0;
  function draw() {
    frame = 0;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#818cf8';
    ctx.strokeStyle = '#818cf83d';
    const points = nodes.map(n => [n.x * width + dx * n.depth, n.y * height + dy * n.depth]);
    points.forEach(([x,y], index) => {
      ctx.fillRect(x,y,2,2);
      ctx.beginPath();
      for (const [u,v] of points.slice(index + 1)) {
        if (Math.hypot(u-x,v-y) > 125) continue;
        ctx.moveTo(x,y);
        ctx.lineTo(u,v);
      }
      ctx.stroke();
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  hero.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType === 'touch') return;
    const box = hero.getBoundingClientRect();
    dx = 12 * ((event.clientX - box.left) / box.width - .5);
    dy = 12 * ((event.clientY - box.top) / box.height - .5);
    schedule();
  });
  new ResizeObserver(schedule).observe(hero);
}

setupDialogs();
setupField();
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    if (!motion.matches) entry.target.classList.add('arrive');
    observer.unobserve(entry.target);
  }
});
document.querySelectorAll('.card,.community article,.row').forEach(el => observer.observe(el));
