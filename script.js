document.querySelector('#year').textContent = new Date().getFullYear();

async function animateCover() {
  const portrait = document.querySelector('.portrait');
  const image = portrait.querySelector('img');
  const canvas = portrait.querySelector('canvas');
  const title = document.querySelector('#title span');
  const word = title.textContent.toUpperCase();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  await image.decode();

  // Sample once from the original alpha channel to keep the silhouette transparent.
  canvas.width = 480;
  canvas.height = Math.round(canvas.width * image.naturalHeight / image.naturalWidth);
  canvas.style.objectFit = 'contain';
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const particles = [];
  for (let y = 0; y < canvas.height; y += 3) {
    for (let x = 0; x < canvas.width; x += 3) {
      const i = (y * canvas.width + x) * 4;
      if (pixels[i + 3] < 100) continue;
      particles.push({
        x, y, dx: (Math.random() - .5) * 420, dy: (Math.random() - .5) * 300,
        light: .11 + pixels[i] / 285, size: 1 + Math.random() * 1.35
      });
    }
  }
  const start = performance.now();
  function draw(now) {
    const elapsed = motion.matches ? 3000 : now - start;
    const progress = Math.max(0, Math.min(1, (elapsed - 550) / 2000));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#e4e5ff';
    const spread = (1 - progress) ** 3;
    for (const p of particles) {
      ctx.globalAlpha = p.light * progress;
      ctx.fillRect(p.x + spread * p.dx, p.y + spread * p.dy, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    portrait.classList.add('rendered');
    const resolved = Math.floor(Math.max(0, elapsed - 350) / 150);
    title.textContent = elapsed < 350 ? '•' : Array.from(word, (letter, i) => {
      if (i < resolved) return letter;
      if (i > resolved + 1) return '';
      return 'KTXYZ'[Math.floor(elapsed / 85 + i) % 5];
    }).join('');
    if (progress < 1) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
animateCover().catch(() => { /* The HTML supplies a static portrait and title. */ });
