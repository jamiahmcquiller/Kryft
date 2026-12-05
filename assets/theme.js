/* Set appearance before the first paint; the browser preference is the fallback. */
(() => {
  const key='kryft-appearance';
  const system=matchMedia('(prefers-color-scheme: dark)');
  const root=document.documentElement;
  let saved=null, button;
  try {
    const value=localStorage.getItem(key);
    if(value==='dark'||value==='light')saved=value;
  } catch {}
  const apply=()=>{
    const theme=saved??(system.matches?'dark':'light');
    root.dataset.theme=theme;
    if(button) {
      button.setAttribute('aria-pressed',String(theme==='dark'));
      button.title=theme==='dark'?'Switch to light mode':'Switch to dark mode';
    }
  };
  apply();
  system.addEventListener('change',()=>{if(!saved)apply();});
  addEventListener('storage',event=>{
    if(event.key!==key)return;
    saved=event.newValue==='dark'||event.newValue==='light'?event.newValue:null;
    apply();
  });
  document.addEventListener('DOMContentLoaded',()=>{
    button=document.querySelector('.theme-toggle');
    if(!button)return;
    apply();
    button.addEventListener('click',()=>{
      saved=root.dataset.theme==='dark'?'light':'dark';
      try {localStorage.setItem(key,saved);} catch {}
      apply();
    });
  },{once:true});
})();
