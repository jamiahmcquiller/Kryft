(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = [...document.querySelectorAll('[data-preview-product]')];
  const byKind = kind => cards.find(card => card.dataset.previewProduct === kind);
  const calls = byKind('calls');
  const canvas = calls?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  let visible = false;
  let frameId = 0;
  let previous = -Infinity;

  function decorate(kind, selector, className, step) {
    byKind(kind)?.querySelectorAll(selector).forEach((item, i) => {
      item.classList.add(className);
      item.style.setProperty('--delay', `${i * step}ms`);
    });
  }
  decorate('chat', 'span[class*="rounded-t-xl"]', 'motion-bar', 110);
  decorate('bots', 'svg:has(.grok-bot-mark__eye)', 'motion-bot', 350);
  decorate('code', 'span[class*="whitespace-pre"]', 'motion-code', 200);
  decorate('api', 'span[class*="first:border-t-0"]', 'motion-row', 260);

  function paint(time) {
    const gradient = ctx.createRadialGradient(170 + Math.sin(time) * 65, 140 + Math.cos(time * .8) * 45, 8, 260, 260, 260);
    gradient.addColorStop(0, '#e5d5bb');
    gradient.addColorStop(.3, '#a89cbb');
    gradient.addColorStop(.65, '#555c78');
    gradient.addColorStop(1, '#171a24');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 520, 520);
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      for (let x = 0; x <= 520; x += 4) {
        const y = 245 + i * 12 + Math.sin(x * .019 + time + i * .6) * 35 * Math.sin(x / 520 * Math.PI);
        if (x) ctx.lineTo(x,y);
        else ctx.moveTo(x,y);
      }
      ctx.strokeStyle = `rgba(230,220,255,${.12 + i * .025})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  const animate = () => ctx && visible && !reduced.matches && !document.hidden;
  function frame(now) {
    frameId = 0;
    if (!animate()) return;
    if (now - previous >= 32) { paint(now / 900); previous = now; }
    frameId = requestAnimationFrame(frame);
  }
  function sync() {
    if (animate() && !frameId) frameId = requestAnimationFrame(frame);
    else if (!animate() && frameId) { cancelAnimationFrame(frameId); frameId = 0; }
  }
  if (ctx) {
    canvas.width = canvas.height = 520;
    paint(0);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('motion-active', entry.isIntersecting);
        if (entry.target === calls) { visible = entry.isIntersecting; sync(); }
      }
    }, { threshold: .15 });
    cards.forEach(card => observer.observe(card));
  }
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener?.('change', sync);
})();
