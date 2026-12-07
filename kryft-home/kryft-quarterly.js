(() => {
  const section = document.querySelector('[data-kryft-quarterly]');
  if (!section) return;
  const orb = section.querySelector('.kq-orb');
  const canvas = orb.querySelector('canvas');
  let ctx;
  try { ctx = canvas.getContext('2d'); } catch { /* The original artwork is the fallback. */ }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = [...section.querySelectorAll('[data-quarter]')];
  const notes = [
    'The first scan gives you a starting point. There’s no previous quarter to compare it with yet.',
    'An internet-facing service appeared since the baseline. Ask your IT provider whether it needs to be public.',
    'A previously reported website configuration issue was no longer visible in the comparison.',
    'The public-facing service is still visible. It carries forward so it doesn’t get lost between scans.',
  ];
  const colors = [[130,198,245],[247,169,81],[110,226,200],[197,150,247]];
  const title = i => buttons[i].querySelector('.kq-quarter-note').textContent;
  const meta = section.querySelector('[data-kq-meta]');
  const heading = section.querySelector('[data-kq-title]');
  const note = section.querySelector('[data-kq-text]');
  let selected=0, playing=false, visible=!('IntersectionObserver' in window);
  let frame=0, clock=0, last=0, lastDraw=0, hue=0;
  let seed=2307;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const stars=Array.from({length:155},()=>{
    const y=random()*2-1, phi=random()*Math.PI*2, d=Math.sqrt(1-y*y);
    return [d*Math.cos(phi),y,d*Math.sin(phi),.35+Math.pow(random(),3)*2,random(),random()];
  });
  function render() {
    if (!ctx) return;
    const r=canvas.width/2;
    const palette=colors[selected];
    const angle=.65+clock*.46, cs=Math.cos(angle), sn=Math.sin(angle);
    ctx.clearRect(0,0,2*r,2*r);
    ctx.globalCompositeOperation='source-over';
    const shade=ctx.createRadialGradient(r*.77,r*.65,r*.22,r,r,r);
    shade.addColorStop(0,'#06070913');shade.addColorStop(.83,'#0a080e6e');shade.addColorStop(1,'#11101506');
    ctx.fillStyle=shade;ctx.fillRect(0,0,2*r,2*r);
    ctx.globalCompositeOperation='screen';
    function glow(x,y,stretch,size,stops) {
      ctx.save();ctx.translate(x,y);ctx.scale(1,stretch);
      const light=ctx.createRadialGradient(0,0,0,0,0,size);
      for (const [at,color] of stops) light.addColorStop(at,color);
      ctx.fillStyle=light;ctx.fillRect(-size,-size,2*size,2*size);ctx.restore();
    }
    const mix=(rgb,a)=>'rgba('+rgb.join(',')+','+a+')';
    const x=r*(1+Math.cos(hue+clock*.75)*.75), y=r*(.78+Math.sin(hue+clock*.61)*.31);
    glow(x,y,1.24,r*.44,[[0,'#faffffdd'],[.12,'#f6fff0b0'],[.32,mix(palette,.66)],[.64,mix(palette,.18)],[1,mix(palette,0)]]);
    glow(r*(.91+Math.sin(clock*.32+hue)*.42),r*(1.38+Math.cos(clock*.5)*.18),.78,r*.75,[[0,mix(palette,.31)],[.53,mix(palette,.11)],[1,mix(palette,0)]]);
    for (const [sx,sy,sz,size,kind,phase] of stars) {
      const depth=sz*cs+sx*sn;
      if(depth<.015) continue;
      const px=sx*cs-sz*sn, py=sy;
      const glint=.62+.38*Math.sin(phase*17+clock*(.9+phase));
      const alpha=glint*(.14+.72*depth);
      const rad=size*(.54+.58*depth);
      const xx=(1+.975*px)*r, yy=(1+.975*py)*r;
      if (rad>1.55) glow(xx,yy,1,rad*2.8,[[0,mix([235,248,255],alpha*.48)],[1,'#faffff00']]);
      ctx.fillStyle=mix(kind>.81?palette:[235,248,255],alpha);
      ctx.beginPath();ctx.ellipse(xx,yy,rad,rad*(.66+depth*.34),0,0,Math.PI*2);ctx.fill();
    }
  }
  function tick(now) {
    frame=0;
    if (last) clock+=Math.min(.05,(now-last)/1000);
    last=now;
    hue+=(selected*1.18-hue)*.063;
    if(now-lastDraw>=30){render();lastDraw=now;}
    schedule();
  }
  function schedule() {
    const moving=ctx && playing && visible && !document.hidden && !reduced.matches;
    if(moving && !frame) frame=requestAnimationFrame(tick);
    else if(!moving && frame){cancelAnimationFrame(frame);frame=0;last=0;}
  }
  function sync() {
    if (reduced.matches || !ctx) {playing=false;hue=selected*1.18;}
    buttons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===selected));
      button.dataset.playing=String(i===selected && playing);
      if (reduced.matches || !ctx) button.removeAttribute('aria-label');
      else button.setAttribute('aria-label',`Q${i+1}: ${title(i)}. ${i===selected && playing?'Pause':'Play'} orb animation`);
    });
    render();
    schedule();
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{
    const same=i===selected;
    playing=!same || !playing;
    selected=i;
    if(!same){
      meta.textContent=`Q${i+1} · Sample snapshot`;
      heading.textContent=title(i);
      note.textContent=notes[i];
    }
    sync();
  }));
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();}).observe(orb);
  }
  reduced.addEventListener?.('change',sync);
  document.addEventListener('visibilitychange',schedule);
  sync();
})();
