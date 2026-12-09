(() => {
  const tabs=[...document.querySelectorAll('#security [role="tab"]')];
  const panel=document.querySelector('#business-scope-panel');
  function activate(active) {
    for (const tab of tabs) {
      tab.setAttribute('aria-selected',String(tab===active));
      tab.tabIndex=tab===active?0:-1;
    }
    panel.setAttribute('aria-labelledby',active.id);
    panel.querySelector('h3').textContent=active.textContent.trim();
    panel.querySelector('p').textContent=active.dataset.scopeDetail;
  }
  for(const [index,tab] of tabs.entries()) {
    tab.addEventListener('click',()=>activate(tab));
    tab.addEventListener('keydown',event=>{
      const n=tabs.length;
      const target={ArrowDown:(index+1)%n,ArrowUp:(index-1+n)%n,Home:0,End:n-1}[event.key];
      if(target===undefined)return;
      event.preventDefault();
      activate(tabs[target]);tabs[target].focus();
    });
  }
})();
