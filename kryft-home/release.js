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
