(() => {
  const section = document.querySelector('[data-kryft-quarterly]');
  if (!section) return;
  const orb = section.querySelector('.kq-orb');
  const motion = section.querySelector('[data-orb-motion]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  let visible = !("IntersectionObserver" in window);
  function syncMotion() {
    motion.hidden = reducedMotion.matches;
    orb.classList.toggle('kq-paused', paused || !visible || document.hidden);
    motion.textContent = paused ? 'Resume orb' : 'Pause orb';
  }
  motion.addEventListener('click', () => { paused = !paused; syncMotion(); });
  reducedMotion.addEventListener?.('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
    });
    observer.observe(orb);
  }
  syncMotion();
  const notes = [
    ['Baseline recorded', 'The first scan gives you a starting point. There’s no previous quarter to compare it with yet.'],
    ['New exposure', 'An internet-facing service appeared since the baseline. Ask your IT provider whether it needs to be public.'],
    ['Finding resolved', 'A previously reported website configuration issue was no longer visible in the comparison.'],
    ['Still needs attention', 'The public-facing service is still visible. It carries forward so it doesn’t get lost between scans.'],
  ];
  const buttons = [...section.querySelectorAll('[data-quarter]')];
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    orb.style.setProperty('--quarter-angle', (index * 90) + 'deg');
    const quarter = 'Q' + (index + 1);
    buttons.forEach((other, i) => other.setAttribute('aria-pressed', String(index === i)));
    section.querySelector('[data-kq-meta]').textContent = quarter + ' · Sample snapshot';
    section.querySelector('[data-kq-title]').textContent = notes[index][0];
    section.querySelector('[data-kq-text]').textContent = notes[index][1];
  }));
})();
