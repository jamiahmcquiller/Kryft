(() => {
  const lab = document.querySelector('.ks-lab');
  if (!lab) return;
  const tabs = lab.querySelector('.ks-tabs');
  const buttons = [...tabs.querySelectorAll('[data-stage]')];
  const panels = [...lab.querySelectorAll('[data-sample]')];
  const pause = lab.querySelector('.ks-pause');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0, paused = false, inView = !('IntersectionObserver' in window);
  const syncMotion = () => {
    pause.hidden = reduced.matches;
    pause.textContent = paused ? 'Resume animation' : 'Pause animation';
    lab.dataset.motion = !paused && !reduced.matches && inView && !document.hidden ? 'on' : 'off';
  };
  function show(index, focus = false, updateLink = false) {
    active = index;
    buttons.forEach((button, i) => {
      button.setAttribute('aria-selected', String(i === index));
      button.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) buttons[index].focus({preventScroll:true});
    if (updateLink) {
      const url = new URL(location.href);
      url.searchParams.set('view', buttons[index].dataset.stage);
      history.replaceState(history.state, '', url);
    }
  }
  tabs.setAttribute('role','tablist');
  buttons.forEach((button, i) => {
    button.setAttribute('role','tab');
    button.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role','tabpanel');
    panels[i].setAttribute('aria-labelledby',button.id);
    panels[i].tabIndex = 0;
    button.addEventListener('click', () => show(i, false, true));
    button.addEventListener('keydown', event => {
      const last = buttons.length - 1;
      const next = {ArrowRight:(active+1)%buttons.length,ArrowLeft:(active+last)%buttons.length,Home:0,End:last}[event.key];
      if (!Number.isInteger(next)) return;
      event.preventDefault();
      show(next, true, true);
    });
  });
  const requested = new URLSearchParams(location.search).get('view');
  show(Math.max(0, buttons.findIndex(button => button.dataset.stage === requested)));
  tabs.hidden = false;
  pause.addEventListener('click', () => {paused = !paused; syncMotion();});
  reduced.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  if ('IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      inView = visible.size > 0;
      syncMotion();
    });
    panels.forEach(panel => observer.observe(panel.querySelector('.ks-visual')));
  }
  syncMotion();
})();
