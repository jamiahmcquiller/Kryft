(() => {
  const root = document.querySelector('.kryft-demo');
  if (!root) return;
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const steps = [...root.querySelectorAll('.kd-steps li')];
  const result = root.querySelector('.kd-result');
  const announcement = root.querySelector('[data-demo-status]');
  const stepSummary = root.querySelector('[data-kd-summary]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  let started = false;

  function update(completed, running) {
    steps.forEach((step, i) => {
      step.dataset.state = i < completed ? 'done' : running && i === completed ? 'running' : 'queued';
      step.lastElementChild.textContent = {done:'Complete',running:'Running…',queued:'Queued'}[step.dataset.state];
    });
    result.hidden = completed !== steps.length;
    if (stepSummary) stepSummary.textContent = completed === steps.length ? `${steps.length} checks completed` : `${completed} of ${steps.length} checks completed`;
  }

  // This only replays supplied sample data. There is no scanner or network call.
  function replay() {
    started = true;
    clearTimeout(timer);
    if (reduced.matches) {
      update(steps.length, false);
      announcement.textContent = 'Sample replay complete. 41 findings.';
      return;
    }
    let current = 0;
    update(current, true);
    announcement.textContent = 'Replaying the sample scan.';
    function next() {
      current++;
      update(current, current < steps.length);
      if (current < steps.length) timer = setTimeout(next, 630);
      else announcement.textContent = 'Sample replay complete. 41 findings.';
    }
    timer = setTimeout(next, 630);
  }

  function activate(index, moveFocus) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (index === 0 && !started) replay();
    if (moveFocus) tabs[index].focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index, false));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activate(next, true);
    });
  });
  root.querySelector('.kd-replay').addEventListener('click', replay);
  const linkedDemo = new URLSearchParams(location.search).get('demo');
  if (linkedDemo === 'report' || linkedDemo === 'rescan') activate(linkedDemo === 'report' ? 1 : 2, false);
  document.querySelectorAll('[data-open-sample-report]').forEach(link => link.addEventListener('click', () => activate(1, true)));
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (!started && !panels[0].hidden) replay();
    });
    observer.observe(panels[0]);
  }
})();
