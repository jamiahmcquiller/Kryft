(() => {
  const button = document.querySelector('[data-kryft-menu-button]');
  const menu = document.getElementById('kryft-device-nav');
  const header = button?.closest('[data-kryft-topnav]');
  if (!button || !menu || !header) return;
  const wide = matchMedia('(min-width: 1024px)');

  const sections = [
    ['Products', [
      ['Scan', 'Find external vulnerabilities.', 'index.html#app'],
      ['Report', 'Get a plain-language fix-first list.', 'index.html#bot'],
      ['Re-scan', 'Check that your fixes held.', 'index.html#build'],
      ['Quarterly monitoring', 'Check for new exposure each quarter.', 'index.html#voice'],
      ['Sample gallery', 'See a scan, report, and re-scan.', 'index.html#image-video'],
      ['Book a scan', 'Choose a package and authorize your scope.', 'pricing.html#assess'],
    ]],
    ['Business', [
      ['Overview', 'External scanning for small businesses.', 'business.html'],
      ['Scan coverage', 'See what Kryft checks from the outside.', 'business.html#coverage'],
      ['Scope', 'Know what is included before you book.', 'business.html#security'],
      ['Sample work', 'See what comes back after a scan.', 'business.html#sample-work'],
    ]],
    ['Developer', [
      ['Developer overview', 'Browse offline examples and integration notes.', 'developers.html'],
      ['Integration inquiries', 'Talk to Kryft about your workflow.', 'contact-sales.html'],
      ['Documentation and support', 'Browse scan and reporting guides.', 'resources.html#help-topics'],
    ]],
    ['Resources', [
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
  for (const [title, entries] of sections) {
    const group = document.createElement('details');
    group.className = 'kn-group';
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
    action.className = label === 'Contact Sales' ? 'kn-direct kn-sales-fallback' : 'kn-direct';
    contents.append(action);
  }
  menu.replaceChildren(contents);
  menu.classList.add('kn-fullscreen');
  menu.querySelectorAll('.kn-group').forEach(group => {
    group.addEventListener('toggle', () => {
      if (group.open) menu.querySelectorAll('.kn-group[open]').forEach(other => {
        if (other !== group) other.open = false;
      });
    });
  });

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
    const sales = header.querySelector('.kn-sales-fallback');
    const saleLinks = [...header.querySelectorAll('a[href$="contact-sales.html"]')];
    if (sales) sales.hidden = saleLinks.some(a => !menu.contains(a) &&
      a.getClientRects().length > 0 && getComputedStyle(a).visibility !== 'hidden');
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
      menu.querySelectorAll('.kn-group[open]').forEach(group => { group.open = false; });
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

/* Shared desktop dropdowns for the modern section headers. Legacy headers
   still own their existing desktop menus; the mobile menu is independent. */
(() => {
  const header = document.querySelector('[data-kryft-topnav]');
  const list = header?.querySelector('[aria-label="Sections"]');
  const triggers = [...(list?.querySelectorAll('a[data-card]') || [])];
  if (!triggers.length) return;

  const models = {
    products: {
      name:'Products', items:[
        ['Scan','Find external vulnerabilities.','index.html#app','Recorded sample','External exposure overview'],
        ['Report','Get a plain-language fix-first list.','index.html?demo=report#app','Sample report','Know what to fix first'],
        ['Re-scan','Check that your fixes held.','index.html?demo=rescan#app','Sample comparison','See what changed after a fix'],
        ['Quarterly','Check for new exposures each quarter.','index.html#voice','Quarterly monitoring','New, resolved, and still open'],
        ['Sample gallery','See what you get before you book.','index.html#image-video','Sample work','Scan, report, and re-scan'],
      ],
      footer:['Book a scan','Compare the scan packages.','pricing.html#assess'],
    },
    enterprise: {
      name:'Business', items:[
        ['Overview','External scanning for small businesses.','business.html','Kryft for business','Know where you’re exposed'],
        ['Scan coverage','See what Kryft checks from outside.','business.html#coverage','Scan coverage','Public-facing systems only'],
        ['Scan scope','Understand the rules before you book.','business.html#security','Scan scope','Written authorization required'],
        ['Sample work','See what comes back after a scan.','business.html#sample-work','Sample deliverables','Get a report you can act on'],
      ],
      footer:['Contact Sales','Talk through your scope.','contact-sales.html'],
    },
    developer: {
      name:'Developer', items:[
        ['Developer overview','Browse offline examples and integration notes.','developers.html','Developer preview','See the example workflows'],
        ['Integration inquiries','Talk to Kryft about your workflow.','contact-sales.html','Integration inquiries','Tell us what you need'],
        ['Documentation and support','Browse scan and reporting guidance.','resources.html#help-topics','Documentation','Get help with Kryft'],
      ],
      footer:['Help Center','Browse more resources.','resources.html'],
    },
    resources: {
      name:'Resources', items:[
        ['Help Center','Read about assessments and reports.','resources.html','Help Center','Find an answer before you book'],
        ['Browse topics','Explore common questions by topic.','resources.html#help-topics','Guides and topics','Scope, reporting, and follow-up'],
        ['Sample gallery','Review example deliverables.','index.html#image-video','Sample work','See what a report looks like'],
      ],
      footer:['Written authorization','Learn what you need to approve.','pricing.html#written-authorization'],
    },
  };

  const wide = matchMedia('(min-width: 1024px)');
  const panel = document.createElement('nav');
  panel.id = 'kryft-desktop-dropdown';
  panel.className = 'kn-desktop-dropdown';
  panel.hidden = true;
  document.body.append(panel);
  const add = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  let active = null, timer, suppressFocus = false;

  function place() {
    if (!active || panel.hidden) return;
    const r = active.getBoundingClientRect(), h = header.getBoundingClientRect();
    panel.style.top = Math.ceil(Math.max(h.bottom, r.bottom) + 2) + 'px';
    panel.style.left = Math.max(12, Math.min(innerWidth - panel.offsetWidth - 12, r.left + r.width / 2 - panel.offsetWidth / 2)) + 'px';
  }
  function close(restore = false) {
    clearTimeout(timer);
    const previous = active;
    if (previous) previous.setAttribute('aria-expanded','false');
    active = null;
    panel.hidden = true;
    if (restore && previous) {
      suppressFocus = true;
      previous.focus({preventScroll:true});
      suppressFocus = false;
    }
  }
  function closeSoon() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!panel.matches(':hover') && !active?.matches(':hover') && !panel.contains(document.activeElement)) close();
    }, 180);
  }
  function open(trigger) {
    clearTimeout(timer);
    if (!wide.matches || !models[trigger.dataset.card] || !trigger.getClientRects().length) return;
    if (trigger === active && !panel.hidden) return;
    active?.setAttribute('aria-expanded','false');
    active = trigger;
    active.setAttribute('aria-expanded','true');
    const model = models[trigger.dataset.card];
    panel.setAttribute('aria-label', model.name + ' dropdown');
    const columns = add('div','kn-desktop-columns');
    const links = add('div','kn-desktop-links');
    const scene = add('div','kn-desktop-scene');
    scene.setAttribute('aria-hidden','true');
    const tiles = [];
    function preview(index) {
      tiles.forEach((item,i) => item.classList.toggle('kn-desktop-selected',i===index));
      const [label, detail,, tag,title] = model.items[index];
      const frame = add('div','kn-desktop-preview');
      frame.append(add('small',null,tag),add('strong',null,title),add('p',null,detail));
      scene.replaceChildren(add('span','kn-desktop-preview-label',label),frame);
    }
    model.items.forEach(([label,detail,href],index) => {
      const item = add('a');
      item.href = href;
      item.append(add('strong',null,label), add('small',null,detail));
      item.addEventListener('pointerenter',()=>preview(index));
      item.addEventListener('focus',()=>preview(index));
      tiles.push(item); links.append(item);
    });
    preview(0);
    columns.append(links,scene);
    const [label,detail,href] = model.footer;
    const footer = add('a','kn-desktop-footer');
    footer.href = href;
    const arrow = add('span',null,'→');
    arrow.setAttribute('aria-hidden','true');
    footer.append(add('strong',null,label),add('small',null,detail),arrow);
    panel.replaceChildren(columns,footer);
    panel.hidden = false;
    place();
  }

  for (const trigger of triggers) {
    if (!models[trigger.dataset.card]) continue;
    trigger.setAttribute('aria-controls',panel.id);
    trigger.setAttribute('aria-expanded','false');
    trigger.addEventListener('pointerenter', event => {if (event.pointerType!=='touch') open(trigger);});
    trigger.addEventListener('pointerleave', closeSoon);
    trigger.addEventListener('focus', () => { if (!suppressFocus) open(trigger); });
    trigger.addEventListener('blur', event => {
      if (!panel.contains(event.relatedTarget) && !triggers.includes(event.relatedTarget)) closeSoon();
    });
    trigger.addEventListener('keydown', event => {
      if (!wide.matches || (event.key!=='ArrowDown' && (event.key!=='Tab'||event.shiftKey||active!==trigger))) return;
      open(trigger);
      if (panel.hidden) return;
      event.preventDefault();
      panel.querySelector('a')?.focus();
    });
  }
  panel.addEventListener('pointerenter', () => clearTimeout(timer));
  panel.addEventListener('pointerleave', closeSoon);
  panel.addEventListener('focusout', event => {
    if (!panel.contains(event.relatedTarget) && event.relatedTarget!==active) closeSoon();
  });
  panel.addEventListener('click', event => {
    if (event.target.closest('a')) close();
  });
  panel.addEventListener('keydown', event => {
    if (event.key!=='Tab' || !active) return;
    const items = [...panel.querySelectorAll('a[href]')];
    if (event.shiftKey && document.activeElement===items[0]) {
      event.preventDefault();
      const trigger = active;
      trigger.focus({preventScroll:true});
    } else if (!event.shiftKey && document.activeElement===items.at(-1)) {
      event.preventDefault();
      const topLinks = [...header.querySelectorAll('a[href],button')].filter(item => item.getClientRects().length);
      const next = topLinks[topLinks.indexOf(active)+1];
      close(); next?.focus({preventScroll:true});
    }
  });
  document.addEventListener('keydown',event => {
    if (event.key==='Escape' && active) {event.preventDefault();close(true);}
  });
  document.addEventListener('pointerdown',event => {
    if (active&&!panel.contains(event.target)&&!active.contains(event.target)) close();
  });
  list.addEventListener('pointerover',event => {
    const anchor=event.target.closest('a[href]');
    if (anchor&&!models[anchor.dataset.card]) close();
  });
  window.addEventListener('resize',place,{passive:true});
  window.addEventListener('scroll',place,{passive:true});
  wide.addEventListener?.('change',() => {if (!wide.matches) close();});
  window.addEventListener('pagehide',()=>close());
})();
