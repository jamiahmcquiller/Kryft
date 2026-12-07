(() => {
  const tabs = [...document.querySelectorAll('#build [role="tab"]')];
  const panel = document.querySelector('#build [role="tabpanel"]');
  if (tabs.length !== 2 || !panel) return;
  const desktopArt = document.createElement('div');
  while (panel.firstChild) desktopArt.append(panel.firstChild);
  panel.append(desktopArt);
  const sample = document.createElement('div');
  sample.className = 'release-cli';
  sample.hidden = true;
  sample.innerHTML = '<p>ILLUSTRATIVE SAMPLE RE-SCAN</p><strong>OpenSSH Terrapin Attack detection</strong><p>Before: Detected</p><p>After: Fixed in this example</p>';
  panel.append(sample);
  function select(index) {
    desktopArt.hidden = index !== 0;
    sample.hidden = index !== 1;
    panel.setAttribute('aria-label', index === 1 ? 'CLI' : 'Desktop');
    tabs.forEach((tab,i) => { tab.tabIndex = i===index ? 0:-1; tab.setAttribute('aria-selected',String(i===index)); });
  }
  tabs.forEach((tab,i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const next = e.key==='Home'?0:e.key==='End'?1:1-i;
      select(next); tabs[next].focus();
    });
  });
})();

(() => {
  const panel = document.querySelector('[data-kryft-sample-cta]');
  if (!panel) return;
  const picker = panel.querySelector('[data-sample-choice]');
  const prompt = panel.querySelector('[data-prompt]');
  const go = panel.querySelector('[data-sample-go]');
  const choices = {
    scan: ['Show me what an external scan finds.', 'scan'],
    report: ['Show me which findings to fix first.', 'report'],
    rescan: ['Show me what changed after a fix.', 're-scan'],
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let timer, visible = false;
  function refresh(animate) {
    const key = Object.hasOwn(choices,picker.value) ? picker.value : 'scan';
    const [text,name] = choices[key];
    const chars = Array.from(text);
    go.href = 'index.html?demo=' + key + '#app';
    go.setAttribute('aria-label','Open the sample ' + name);
    clearTimeout(timer);
    prompt.removeAttribute('data-typing');
    if (!animate || reduced.matches || document.hidden) {prompt.textContent = text; return;}
    let count = 5;
    prompt.dataset.typing = '';
    const draw = () => {
      prompt.textContent = chars.slice(0,count++).join('');
      if (count <= chars.length) timer = setTimeout(draw,24);
      else prompt.removeAttribute('data-typing');
    };
    draw();
  }
  picker.closest('label').hidden = false;
  picker.addEventListener('change', () => refresh(visible));
  reduced.addEventListener?.('change', () => refresh(false));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || visible) return;
      visible = true; observer.disconnect(); refresh(true);
    },{threshold:.33});
    observer.observe(panel);
  }
})();
