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
  const art = document.querySelector('[data-kryft-mascots]');
  const card = art?.closest('.business-feature');
  if (!art || !card) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  function stop() {
    clearTimeout(timer);
    art.removeAttribute('data-mascot-active');
  }
  function play() {
    if (reduced.matches || document.hidden || art.hasAttribute('data-mascot-active')) return;
    art.setAttribute('data-mascot-active','');
    timer = setTimeout(stop, 4800);
  }
  card.addEventListener('pointerenter', play);
  card.addEventListener('focusin', play);
  reduced.addEventListener?.('change', () => { if (reduced.matches) stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .35) return;
      observer.disconnect();
      play();
    }, {threshold:.35});
    observer.observe(art);
  }
})();
