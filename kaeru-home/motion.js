(() => {
  const cards = [...document.querySelectorAll('[data-preview-product]')];
  const byKind = kind => cards.find(card => card.dataset.previewProduct === kind);

  function decorate(kind, selector, className, step) {
    byKind(kind)?.querySelectorAll(selector).forEach((item, i) => {
      item.classList.add(className);
      item.style.setProperty('--delay', `${i * step}ms`);
    });
  }
  decorate('chat', 'span[class*="rounded-t-xl"]', 'motion-bar', 110);
  decorate('bots', 'svg:has(.grok-bot-mark__eye)', 'motion-bot', 350);
  decorate('code', 'span[class*="whitespace-pre"]', 'motion-code', 200);
  decorate('api', 'span[class*="first:border-t-0"]', 'motion-row', 260);

  // The Quarterly artwork is drawn exclusively by kryft-quarterly.js.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('motion-active', entry.isIntersecting);
      }
    }, { threshold: .15 });
    cards.forEach(card => observer.observe(card));
  }
})();
