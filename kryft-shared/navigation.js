(() => {
  const button = document.querySelector('[data-kryft-menu-button]');
  const menu = document.getElementById('kryft-device-nav');
  if (!button || !menu) return;
  const wide = matchMedia('(min-width: 1024px)');
  function set(open, restoreFocus = false) {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (restoreFocus) button.focus();
  }
  button.addEventListener('click', () => set(menu.hidden));
  button.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    set(true);
    menu.querySelector('a')?.focus();
  });
  menu.addEventListener('click', event => { if (event.target.closest('a')) set(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) set(false, true);
  });
  document.addEventListener('pointerdown', event => {
    if (!menu.hidden && !button.contains(event.target) && !menu.contains(event.target)) set(false);
  });
  document.addEventListener('focusin', event => {
    if (!menu.hidden && !button.contains(event.target) && !menu.contains(event.target)) set(false);
  });
  wide.addEventListener?.('change', () => { if (wide.matches) set(false); });
  window.addEventListener('pagehide', () => set(false));
})();
