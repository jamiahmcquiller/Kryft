(() => {
  const button = document.querySelector('[data-kryft-menu-button]');
  const menu = document.getElementById('kryft-device-nav');
  const header = button?.closest('[data-kryft-topnav]');
  if (!button || !menu || !header) return;
  const wide = matchMedia('(min-width: 1024px)');

  const sections = [
    ['Products', true, [
      ['Scan', 'Find external vulnerabilities.', 'index.html#app'],
      ['Report', 'Get a plain-language fix-first list.', 'index.html#bot'],
      ['Re-scan', 'Check that your fixes held.', 'index.html#build'],
      ['Quarterly monitoring', 'Check for new exposure each quarter.', 'index.html#voice'],
      ['Sample gallery', 'See a scan, report, and re-scan.', 'index.html#image-video'],
      ['Book a scan', 'Choose a package and authorize your scope.', 'pricing.html#assess'],
    ]],
    ['Business', true, [
      ['Overview', 'External scanning for small businesses.', 'business.html'],
      ['Scan coverage', 'See what Kryft checks from the outside.', 'business.html#coverage'],
      ['Scope', 'Know what is included before you book.', 'business.html#security'],
      ['Sample work', 'See what comes back after a scan.', 'business.html#sample-work'],
    ]],
    ['Resources', false, [
      ['Help Center', 'Find answers about assessments and reports.', 'resources.html'],
      ['Browse topics', 'Explore common questions by topic.', 'resources.html#help-topics'],
    ]],
  ];

  function link(label, href, detail) {
    const anchor = document.createElement('a');
    anchor.href = href;
    const title = document.createElement('span');
    title.textContent = label;
    anchor.append(title);
    if (detail) {
      const description = document.createElement('small');
      description.textContent = detail;
      anchor.append(description);
    }
    const current = new URL(href, location.href);
    const ending = url => url.pathname.replace(/\/index\.html$/, '/');
    if (!current.hash && ending(current) === ending(location)) anchor.setAttribute('aria-current','page');
    return anchor;
  }
  const contents = document.createDocumentFragment();
  for (const [title, initial, entries] of sections) {
    const group = document.createElement('details');
    group.className = 'kn-group';
    group.open = initial;
    const summary = document.createElement('summary');
    summary.textContent = title;
    const list = document.createElement('div');
    list.className = 'kn-group-links';
    for (const [label, description, href] of entries) list.append(link(label,href,description));
    group.append(summary,list);
    contents.append(group);
  }
  for (const [label, href] of [['Pricing','pricing.html'],['Contact Sales','contact-sales.html']]) {
    const action = link(label,href);
    action.className = 'kn-direct';
    contents.append(action);
  }
  menu.replaceChildren(contents);
  menu.classList.add('kn-fullscreen');

  let background = [];
  function isolatePage(open) {
    if (!open) {
      background.forEach(element => { element.inert = false; });
      background = [];
      return;
    }
    for (let element = header; element.parentElement; element = element.parentElement) {
      for (const sibling of element.parentElement.children) {
        if (sibling === element || sibling.inert || /^(SCRIPT|LINK|STYLE|TEMPLATE)$/.test(sibling.tagName)) continue;
        sibling.inert = true;
        background.push(sibling);
      }
      if (element.parentElement === document.body) break;
    }
  }
  function fit() {
    if (menu.hidden) return;
    menu.style.setProperty('--kn-menu-top', Math.ceil(header.getBoundingClientRect().bottom) + 'px');
  }
  function set(open, restoreFocus = false) {
    if (open && !menu.hidden) return;
    header.toggleAttribute('data-kryft-menu-open', open);
    document.documentElement.classList.toggle('kn-lock', open);
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    isolatePage(open);
    if (open) {
      menu.scrollTop = 0;
      fit();
    }
    if (restoreFocus) button.focus({preventScroll:true});
  }

  button.addEventListener('click', () => set(menu.hidden));
  button.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    set(true);
    menu.querySelector('summary')?.focus();
  });
  header.addEventListener('click', event => { if (event.target.closest('a') && !menu.hidden) set(false); });
  window.addEventListener('resize', fit, {passive:true});
  window.visualViewport?.addEventListener('resize', fit, {passive:true});
  document.addEventListener('keydown', event => {
    if (menu.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      set(false,true);
    } else if (event.key === 'Tab') {
      const items = [...header.querySelectorAll('a[href],button:not([disabled]),summary')]
        .filter(node => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden');
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items.at(-1).focus();
      } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
        event.preventDefault();
        items[0].focus();
      }
    }
  });
  wide.addEventListener?.('change', () => { if (wide.matches) set(false); });
  window.addEventListener('pageshow', () => { if (!menu.hidden) set(false); });
  window.addEventListener('pagehide', () => { if (!menu.hidden) set(false); });
})();
