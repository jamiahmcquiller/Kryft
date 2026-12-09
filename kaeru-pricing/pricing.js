(() => {
  const root = document.documentElement;
  const theme = document.querySelector('#theme-switch');
  function setTheme(value) {
    root.classList.toggle('dark',value==='dark');
    root.dataset.theme = value;
    theme.setAttribute('aria-pressed',String(value==='dark'));
    theme.setAttribute('aria-label', value==='dark'?'Switch to light mode':'Switch to dark mode');
  }
  let saved;
  try { saved = localStorage.getItem('preview-theme'); } catch {}
  setTheme(saved==='light'?'light':(saved==='dark'||matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
  theme.addEventListener('click',()=>{
    const next=root.dataset.theme==='dark'?'light':'dark';
    setTheme(next);
    try { localStorage.setItem('preview-theme',next); } catch {}
  });
  const nav = document.querySelector('[data-business-nav]');
  const open = nav.querySelector('button[aria-label="Open menu"]');
  const menu = document.createElement('nav');
  menu.id='kryft-business-menu';
  menu.className='business-nav-mobile';
  menu.setAttribute('aria-label','Mobile navigation');
  for (const [label,href] of [['Home','index.html'],['Products','products.html'],['Business','business.html'],['Resources','resources.html'],['Pricing','pricing.html'],['Contact Sales','contact-sales.html']]) {
    const a = document.createElement('a');
    a.textContent=label;
    a.href=href;
    if(label==='Pricing') a.setAttribute('aria-current','page');
    menu.append(a);
  }
  document.body.append(menu);
  open.setAttribute('aria-controls',menu.id);
  function show(visible) {
    menu.hidden=!visible;
    open.setAttribute('aria-expanded',String(visible));
    open.setAttribute('aria-label',visible?'Close menu':'Open menu');
  }
  show(false);
  open.addEventListener('click',()=>show(menu.hidden));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!menu.hidden) {show(false);open.focus();}
  });
})();
