(() => {
  const scope = [
    ['Written authorization', [['Approval','Signed written authorization'],['Targets','Only those you list and approve'],['Start','After authorization is received']]],
    ['External scope', [['Public targets','Up to 16 public IPs or hostnames'],['Website','One public-facing website'],['Checks','Exposed services, TLS and known vulnerabilities']]],
    ['What’s excluded', [['Network','No internal scanning'],['Testing','No penetration testing or password testing'],['Fixes','No hands-on remediation']]],
    ['What you receive', [['Delivery','Within five business days'],['Format','Plain-language report and executive summary'],['Priority','CVSS scores and a fix-first list']]],
  ];
  const tabs = [...document.querySelectorAll('.kpe-scope-tabs button')];
  const box = document.querySelector('#business-scope-panel');
  function use(index, focus = false) {
    const [title, entries] = scope[index];
    const tab = tabs[index];
    tabs.forEach((item, i) => {
      item.setAttribute('aria-selected', String(index === i));
      item.tabIndex = index === i ? 0 : -1;
    });
    box.setAttribute('aria-labelledby', tab.id);
    box.querySelector('[data-scope-heading]').textContent = title;
    box.querySelector('[data-scope-rows]').replaceChildren(...entries.map(([key,value]) => {
      const row = document.createElement('div'), term = document.createElement('dt'), detail = document.createElement('dd');
      term.textContent = key; detail.textContent = value; row.append(term,detail); return row;
    }));
    if (focus) tab.focus();
  }
  tabs.forEach((tab,i) => {
    tab.addEventListener('click', () => use(i));
    tab.addEventListener('keydown', event => {
      const choice = {Home:0,End:tabs.length-1,ArrowDown:(i+1)%tabs.length,ArrowUp:(i+tabs.length-1)%tabs.length}[event.key];
      if (choice===undefined) return;
      event.preventDefault(); use(choice,true);
    });
  });
  const track = document.querySelector('[data-team-track]');
  const prev = document.querySelector('[data-team-prev]');
  const next = document.querySelector('[data-team-next]');
  if (!track || !prev || !next) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sync = () => {
    prev.disabled = track.scrollLeft<=2;
    next.disabled = track.scrollLeft+track.clientWidth>=track.scrollWidth-2;
  };
  const move = direction => {
    const width = track.firstElementChild.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({left:(width+gap)*direction,behavior:reduced.matches?'instant':'smooth'});
  };
  prev.addEventListener('click',()=>move(-1));
  next.addEventListener('click',()=>move(1));
  track.addEventListener('scroll',sync,{passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(sync).observe(track);
  else window.addEventListener('resize',sync);
  sync();
})();

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const instances = new Map();
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      const state = instances.get(entry.target);
      if (!state) continue;
      state.visible = entry.intersectionRatio >= .18;
      state.sync();
    }
  }, {threshold:.18}) : null;
  document.querySelectorAll('[data-kryft-mascots]').forEach(art => {
    const control = art.closest('.kpe-mascot-card')?.querySelector('[data-mascot-control]');
    if (!control) return;
    const name = control.dataset.mascotName || 'character motion';
    const state = {visible:!observer, paused:false, sync() {
      const label = (state.paused ? 'Resume ' : 'Pause ') + name;
      art.toggleAttribute('data-mascot-active', state.visible && !state.paused && !reduced.matches && !document.hidden);
      control.hidden = reduced.matches;
      control.toggleAttribute('data-paused', state.paused);
      control.setAttribute('aria-label', label);
      control.title = label;
    }};
    instances.set(art,state);
    control.addEventListener('click', () => { state.paused = !state.paused; state.sync(); });
    observer?.observe(art);
    state.sync();
  });
  const syncAll = () => instances.forEach(state => state.sync());
  reduced.addEventListener?.('change', syncAll);
  document.addEventListener('visibilitychange', syncAll);
})();
