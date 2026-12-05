(() => {
  const track = document.getElementById('kb-use-track');
  const previous = document.querySelector('[data-kb-prev]');
  const next = document.querySelector('[data-kb-next]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const update = () => {
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };
  const move = dir => {
    const cards = track.querySelectorAll('li');
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    track.scrollBy({left:dir*step,behavior:reduced.matches?'instant':'smooth'});
  };
  previous.addEventListener('click',()=>move(-1));
  next.addEventListener('click',()=>move(1));
  track.addEventListener('scroll',update,{passive:true});
  new ResizeObserver(update).observe(track);
  update();
  const tabs = [...document.querySelectorAll('.kb-example-tabs [role="tab"]')];
  const select = index => {
    for (const [i,tab] of tabs.entries()) {
      const active = i===index;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    }
  };
  for (const [i,tab] of tabs.entries()) {
    tab.addEventListener('click',()=>select(i));
    tab.addEventListener('keydown',e=>{
      const n=tabs.length;
      const target={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
      if(target===undefined)return;
      e.preventDefault();select(target);tabs[target].focus();
    });
  }
})();
