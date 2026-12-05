(() => {
  const desktop = document.querySelector('header nav');
  const open = document.querySelector('header button[aria-label="Open menu"]');
  if (desktop) {
    for (const link of desktop.querySelectorAll('a')) {
      link.removeAttribute('aria-expanded');
      link.removeAttribute('aria-controls');
      link.removeAttribute('aria-haspopup');
      if (link.textContent.trim() === 'Products') link.href = 'products.html';
    }
  }
  if (open && desktop) {
    const menu = document.createElement('nav');
    menu.setAttribute('aria-label', 'Mobile navigation');
    menu.className = 'release-mobile';
    menu.id = 'kryft-mobile-menu';
    menu.hidden = true;
    for (const source of desktop.querySelectorAll('a')) {
      const link = document.createElement('a');
      link.href = source.getAttribute('href');
      link.textContent = source.textContent.trim();
      menu.append(link);
    }
    document.body.append(menu);
    open.setAttribute('aria-controls', menu.id);
    function toggle(active) {
      menu.hidden = !active;
      open.setAttribute('aria-expanded', String(active));
      open.setAttribute('aria-label', active ? 'Close menu' : 'Open menu');
    }
    open.addEventListener('click', () => toggle(menu.hidden));
    menu.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
    document.addEventListener('keydown', e => { if (e.key==='Escape'&&!menu.hidden) { toggle(false); open.focus(); } });
  }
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
