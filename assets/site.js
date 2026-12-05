/* All header behavior is shared; menus are ordinary links behind disclosures. */
(() => {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  const mobile = nav.querySelector('.mobile-toggle');
  const drawers = Array.from(nav.querySelectorAll(':is(.product-menu,.biz-menu,.dev-menu)'), root => ({
    root, trigger: root.querySelector('[aria-controls]'), panel: root.querySelector('[id]')
  }));
  const compact = matchMedia('(max-width: 850px)');
  const desktop = () => !compact.matches;
  let timer;
  const cancel = () => clearTimeout(timer);
  const show = (drawer, open) => {
    drawer.panel.hidden = !open;
    drawer.trigger.setAttribute('aria-expanded', String(open));
  };
  const closeDrawers = () => drawers.forEach(drawer => show(drawer, false));
  const openDrawer = drawer => drawers.forEach(entry => show(entry, entry === drawer));
  const showMobile = open => {
    nav.classList.toggle('mobile-open', open);
    mobile.setAttribute('aria-expanded', String(open));
    if (!open) closeDrawers();
  };
  drawers.forEach(drawer => {
    const {root,trigger,panel} = drawer;
    let pointerOpened = false;
    trigger.addEventListener('click', event => {
      event.preventDefault();
      cancel();
      if (panel.hidden || pointerOpened) openDrawer(drawer);
      else show(drawer,false);
      pointerOpened = false;
    });
    root.addEventListener('pointerenter', event => {
      cancel();
      if (desktop() && event.pointerType === 'mouse') {
        pointerOpened = panel.hidden;
        openDrawer(drawer);
      }
    });
    root.addEventListener('pointerleave', event => {
      if (desktop() && event.pointerType === 'mouse' && !panel.contains(document.activeElement)) {
        pointerOpened = false;
        timer = setTimeout(() => show(drawer,false),220);
      }
    });
    root.addEventListener('focusout', event => {
      if (desktop() && event.relatedTarget && !root.contains(event.relatedTarget)) show(drawer,false);
    });
    root.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' && event.target === trigger) {
        event.preventDefault(); cancel(); openDrawer(drawer); panel.querySelector('a')?.focus();
      }
      if (event.key === 'Escape' && !panel.hidden) {
        event.preventDefault(); event.stopPropagation(); cancel(); show(drawer,false); trigger.focus();
      }
    });
    const links = [...panel.querySelectorAll('[data-product]')];
    links.forEach((link,index) => {
      const preview = () => {
        panel.querySelectorAll('[data-art]').forEach((art,i) => { art.hidden = i !== index; });
        links.forEach((entry,i) => entry.classList.toggle('active',i === index));
      };
      link.addEventListener('pointerenter', preview);
      link.addEventListener('focus', preview);
    });
  });
  mobile.addEventListener('click', () => showMobile(mobile.getAttribute('aria-expanded') !== 'true'));
  compact.addEventListener('change', () => { cancel(); showMobile(false); });
  document.addEventListener('pointerdown', event => {
    if (!nav.contains(event.target)) { cancel(); showMobile(false); }
    else if (!drawers.some(({root}) => root.contains(event.target))) closeDrawers();
  });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('mobile-open')) {
      showMobile(false); mobile.focus();
    }
  });
  nav.querySelectorAll('a[href]').forEach(link => {
    if (!link.hasAttribute('aria-controls') && link.getAttribute('href').split('#')[0] === location.pathname.split('/').pop()) {
      if (!link.hash) link.setAttribute('aria-current','page');
    }
    if (!link.hasAttribute('aria-controls')) link.addEventListener('click', () => showMobile(false));
  });
  const sync = () => nav.classList.toggle('is-scrolled', scrollY > 12);
  sync(); addEventListener('scroll',sync,{passive:true});

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const reveals = new IntersectionObserver(entries => {
      entries.forEach(({isIntersecting,target}) => {
        if (!isIntersecting) return;
        target.animate([{opacity:.55,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.22,.61,.36,1)'});
        reveals.unobserve(target);
      });
    },{threshold:.15});
    document.querySelectorAll('main > section, #products .feature').forEach(node => {
      if (node.getBoundingClientRect().top > innerHeight * .8) reveals.observe(node);
    });
  }
})();
