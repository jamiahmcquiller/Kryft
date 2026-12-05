(() => {
  const gallery = document.querySelector('[data-kryft-gallery]');
  if (!gallery) return;
  const cards = [...gallery.querySelectorAll('.kg-card')];
  const dialog = gallery.querySelector('dialog');
  const expanded = dialog.querySelector('img');
  const heading = dialog.querySelector('h3');
  const selectedLabel = gallery.querySelector('[data-kg-name]');
  let active = cards[0];
  cards.forEach(card => card.addEventListener('click', () => {
    if (card !== active) {
      active = card;
      cards.forEach(item => {
        const featured = item === active;
        item.classList.toggle('kg-featured', featured);
        item.setAttribute('aria-label', (featured ? 'Enlarge ' : 'Feature ') + item.dataset.sample);
        if (featured) item.setAttribute('aria-haspopup', 'dialog');
        else item.removeAttribute('aria-haspopup');
      });
      selectedLabel.textContent = active.dataset.sample;
      return;
    }
    const img = card.querySelector('img');
    heading.textContent = card.dataset.sample;
    expanded.src = img.getAttribute('src');
    expanded.alt = img.alt;
    dialog.showModal();
  }));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => active.focus({preventScroll:true}));
})();
