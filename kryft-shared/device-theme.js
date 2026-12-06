(() => {
  // Read the current OS preference before styling the first frame. Ignore
  // preferences saved by the retired manual theme toggle.
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  const html = document.documentElement;
  const sync = () => {
    const dark = preference.matches;
    html.classList.toggle('dark', dark);
    html.dataset.theme = dark ? 'dark' : 'light';
    html.style.colorScheme = dark ? 'dark' : 'light';
  };
  sync();
  if (preference.addEventListener) preference.addEventListener('change', sync);
  else preference.addListener(sync);
})();
