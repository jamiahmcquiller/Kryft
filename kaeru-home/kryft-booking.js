(() => {
  const root = document.querySelector('[data-kryft-booking]');
  if (!root) return;
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const options = [...root.querySelectorAll('input[name="preview-package"]')];
  const name = root.querySelector('[data-kb-plan]');
  const price = root.querySelector('[data-kb-total]');

  function choose(plan) {
    const option = options.find(item => item.value.toLowerCase() === String(plan).toLowerCase());
    if (!option) return;
    option.checked = true;
    name.textContent = option.value + ' external scan';
    price.textContent = '$' + option.dataset.price;
  }
  function show(index, moveFocus = false) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (moveFocus) tabs[index].focus({ preventScroll:true });
  }
  options.forEach(option => option.addEventListener('change', () => choose(option.value)));
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(i));
    tab.addEventListener('keydown', event => {
      const keys = {ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1};
      if (!Object.hasOwn(keys,event.key)) return;
      event.preventDefault();
      show(keys[event.key], true);
    });
  });
  root.querySelectorAll('[data-kb-next]').forEach(button => button.addEventListener('click', () => show(Number(button.dataset.kbNext),true)));
  document.querySelectorAll('[data-kb-pick]').forEach(link => link.addEventListener('click', () => { choose(link.dataset.kbPick); show(0); }));
  const params = new URLSearchParams(location.search);
  choose(params.get('package'));
  if (params.get('step') === 'authorization') show(2);
})();
