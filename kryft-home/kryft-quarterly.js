(() => {
  const section = document.querySelector('[data-kryft-quarterly]');
  const hero = section?.querySelector('.kq-orb');
  const buttons = [...(section?.querySelectorAll('[data-quarter]') || [])];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const notes = [
    'The first scan gives you a starting point. There’s no previous quarter to compare it with yet.',
    'An internet-facing service appeared since the baseline. Ask your IT provider whether it needs to be public.',
    'A previously reported website configuration issue was no longer visible in the comparison.',
    'The public-facing service is still visible. It carries forward so it doesn’t get lost between scans.',
  ];
  const title = i => buttons[i].querySelector('.kq-quarter-note').textContent;
  const starts = [Math.PI, Math.PI / 2, Math.PI * 1.3, Math.PI * 1.65];
  let selected = 0, main = null;

  function setup(stage, mini) {
    const canvas = stage.querySelector('canvas'), fallback = stage.querySelector('img');
    const art = new Image();
    let ctx, surface, pixels, points, observer;
    const n = mini ? 230 : 400, mid = n / 2, radius = mid * .90;
    let running = true, visible = !('IntersectionObserver' in window);
    let frame = 0, elapsed = 0, lastFrame = 0, previous = 0;
    let phase = mini ? Math.PI * .83 : starts[0];
    let seed = 531;
    const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const stars = Array.from({length:55}, () => [rand()*n,rand()*n,rand()]);
    const clamp = x => Math.max(0, Math.min(1, x));
    const bg = document.createElement('canvas');
    bg.width = bg.height = n;

    function draw() {
      if (!points) return;
      const angle = phase + elapsed * (mini ? .000195 : .000235);
      const sx = Math.sin(angle) * .97, sy = -.24, sz = -Math.cos(angle) * .97;
      ctx.drawImage(bg,0,0);
      const data = pixels.data;
      for (const [i,x,y,z,r,g,b,a] of points) {
        // Illuminate one projected sphere. Its curved terminator comes from
        // the physical light angle, rather than moving duplicate discs.
        const sun = x*sx+y*sy+z*sz;
        const edge = clamp((sun+.024)/.061);
        const lit = edge * (.38 + .62 * Math.sqrt(Math.max(0,sun)));
        const shadow = .10 + .11*z;
        data[i] = r*(shadow+(1-shadow)*lit);
        data[i+1] = g*(shadow*.70+(1-shadow*.70)*lit);
        data[i+2] = b*(shadow*.92+(1-shadow*.92)*lit);
        data[i+3] = a;
      }
      surface.putImageData(pixels,0,0);
      ctx.drawImage(surface.canvas,0,0);
    }
    function schedule() {
      const moving = points && running && visible && !document.hidden &&
        !reduced.matches && (!mini || elapsed < 4350);
      if (moving && !frame) frame = requestAnimationFrame(tick);
      if (!moving) {
        if (frame) cancelAnimationFrame(frame);
        frame = previous = 0;
      }
    }
    function tick(now) {
      frame = 0;
      if (previous) elapsed += Math.min(60,now-previous);
      previous = now;
      if (now-lastFrame >= 42) { draw(); lastFrame = now; }
      schedule();
    }
    art.onload = () => {
      try {
        canvas.width = canvas.height = n;
        ctx = canvas.getContext('2d',{alpha:false});
        const layer = document.createElement('canvas');
        layer.width = layer.height = n;
        surface = layer.getContext('2d');
        surface.drawImage(art, mid-radius, mid-radius, 2*radius, 2*radius);
        pixels = surface.getImageData(0,0,n,n);
        const coords = [];
        for (let py=0;py<n;py++) for (let px=0;px<n;px++) {
          const i=(py*n+px)*4, a=pixels.data[i+3];
          if (!a) continue;
          const x=(px+.5-mid)/radius, y=(py+.5-mid)/radius;
          coords.push([i,x,y,Math.sqrt(Math.max(0,1-x*x-y*y)),pixels.data[i],pixels.data[i+1],pixels.data[i+2],a]);
        }
        const g = bg.getContext('2d');
        const sky = g.createRadialGradient(mid,mid,0,mid,mid,mid);
        sky.addColorStop(0,'#28121a'); sky.addColorStop(1,'#0e0a10');
        g.fillStyle = sky; g.fillRect(0,0,n,n);
        for (const [x,y,s] of stars) {
          g.fillStyle = `rgba(235,198,191,${.13 + .36*s})`;
          g.beginPath(); g.arc(x,y,.35+.7*s,0,2*Math.PI); g.fill();
        }
        points = coords;
        draw();
        stage.dataset.moonReady = 'true';
        if ('IntersectionObserver' in window) {
          observer = new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; schedule(); });
          observer.observe(stage);
        }
        reduced.addEventListener?.('change', () => { draw(); schedule(); });
        document.addEventListener('visibilitychange', schedule);
        schedule();
        if (!mini) sync();
      } catch { points = null; }
    };
    // Reuse the exact local fallback asset; reveal the canvas only after drawing.
    art.src = fallback.src;
    return {
      get ready(){ return !!points; },
      get playing(){ return running; },
      toggle(){ running = !running; schedule(); },
      select(i){ phase=starts[i]; elapsed=0; running=true; draw(); schedule(); },
    };
  }
  function sync() {
    buttons.forEach((button,i) => {
      const enabled = main?.ready && !reduced.matches;
      button.setAttribute('aria-pressed',String(i === selected));
      button.dataset.playing = String(i === selected && !!enabled && main.playing);
      if (!enabled) button.removeAttribute('aria-label');
      else button.setAttribute('aria-label',`Q${i+1}: ${title(i)}. ${i===selected&&main.playing?'Pause':'Play'} moon animation`);
    });
  }
  if (hero) main = setup(hero,false);
  document.querySelectorAll('[data-kaeru-moon-mini]').forEach(stage => setup(stage,true));
  buttons.forEach((button,i) => button.addEventListener('click',() => {
    if (i === selected) main?.toggle();
    else {
      selected = i;
      main?.select(i);
      section.querySelector('[data-kq-meta]').textContent = `Q${i+1} · Sample snapshot`;
      section.querySelector('[data-kq-title]').textContent = title(i);
      section.querySelector('[data-kq-text]').textContent = notes[i];
    }
    sync();
  }));
  reduced.addEventListener?.('change',sync);
  sync();
})();
