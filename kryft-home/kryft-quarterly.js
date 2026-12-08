(() => {
  const section = document.querySelector('[data-kryft-quarterly]');
  const mini = document.querySelector('[data-kaeru-moon-mini]');
  const stage = section?.querySelector('.kq-orb') || mini;
  if (!stage) return;
  const canvas = stage.querySelector('canvas');
  const buttons = [...(section?.querySelectorAll('[data-quarter]') || [])];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const notes = [
    'The first scan gives you a starting point. There’s no previous quarter to compare it with yet.',
    'An internet-facing service appeared since the baseline. Ask your IT provider whether it needs to be public.',
    'A previously reported website configuration issue was no longer visible in the comparison.',
    'The public-facing service is still visible. It carries forward so it doesn’t get lost between scans.',
  ];
  const quarterPhases = [1,3,5,7];
  const tau = Math.PI * 2, n = mini ? 280 : 520;
  const clamp = (v, lo=0, hi=1) => Math.max(lo, Math.min(hi, v));
  const title = i => buttons[i].querySelector('.kq-quarter-note').textContent;
  let ctx = null, texture = null, satellites = [], selected = 0, playing = true;
  let visible = !('IntersectionObserver' in window), frame = 0, clock = 0, anchor = 0, last = 0;
  let seed = 7319;
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const stars = Array.from({length:135}, () => {
    const a=random()*tau, r=Math.sqrt(random())*.53;
    return [Math.cos(a)*r,Math.sin(a)*r,.20+random()*.95,random()];
  });
  const lerp = (a,b,t) => a + (b-a)*t;
  function sample(x,y) {
    const i = Math.floor(x), j = Math.floor(y);
    const hash = (a,b) => {
      let z = Math.imul(a+18547,1597334677) ^ Math.imul(b+28471,3812015801);
      z = Math.imul(z^(z>>>16),2246822519);
      return ((z^(z>>>13))>>>0)/4294967295;
    };
    const sm = t => t*t*(3-2*t);
    const u=sm(x-i),v=sm(y-j);
    return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v);
  }
  function buildMoon() {
    const skin = document.createElement('canvas'), size = 300, rad=(size-3)/2;
    skin.width=skin.height=size;
    const g=skin.getContext('2d'), pixels=g.createImageData(size,size), data=pixels.data;
    const craters = Array.from({length:68}, () => ({
      x:random()*1.86-.93,y:random()*1.86-.93,
      r:.020+Math.pow(random(),3.5)*.153, depth:.12+random()*.49,
    }));
    craters.push({x:.34,y:-.26,r:.19,depth:.48},{x:-.43,y:.21,r:.14,depth:.32},
      {x:.06,y:.51,r:.058,depth:.62},{x:-.12,y:-.31,r:.11,depth:.42});
    for(let py=0;py<size;py++) for(let px=0;px<size;px++){
      const x=(px-size/2)/rad,y=(py-size/2)/rad,d=x*x+y*y;
      if(d>1.01)continue;
      const z=Math.sqrt(Math.max(0,1-d)), u=x*(1+.17*d), v=y*(1+.17*d);
      const f1=sample(u*4.0+8,v*4.0+5),f2=sample(u*10+1,v*10+8),f3=sample(u*26+18,v*26+6);
      const mare=clamp((sample(u*2.2+39,v*2.6+71)*.7+f1*.3-.45)*4);
      let reflect=.83+.20*f1+.16*f2+.13*f3+.10*sample(u*73+22,v*73+69)-.34*mare;
      for(const c of craters) {
        const dx=x-c.x,dy=(y-c.y)*1.1;
        if(Math.abs(dx)>c.r*1.15||Math.abs(dy)>c.r*1.15)continue;
        const t=Math.sqrt(dx*dx+dy*dy)/c.r;
        const lip=Math.exp(-((t-.89)**2)*49);
        reflect-=c.depth*.28*Math.max(0,1-t*t);
        reflect+=lip*c.depth*(-dx*.55+dy*.75)/(c.r+.001);
      }
      const dust=sample(u*134+32,v*134+98);
      const warmth=clamp(.21+.53*y+.29*x+.30*f2);
      const light=clamp(.34+.38*z+.33*y+.18*x,.12,1);
      const l=clamp(reflect*light*(.94+.12*dust));
      const k=(py*size+px)*4;
      data[k]=52+202*l;data[k+1]=8+(46+76*warmth)*l;data[k+2]=16+(37-13*warmth)*l;
      data[k+3]=255*clamp((1.007-d)*92);
    }
    g.putImageData(pixels,0,0);
    return skin;
  }
  function phase(amount, size=66, tint=true){
    const cut=document.createElement('canvas');
    cut.width=cut.height=size;
    const g=cut.getContext('2d'),r=(size-2)/2,m=size/2;
    g.drawImage(texture,0,0,size,size);
    g.globalCompositeOperation='source-atop';
    g.fillStyle='rgba(16,7,12,.79)';g.fillRect(0,0,size,size);
    const angle=-Math.PI/2, waxing=amount<=Math.PI, frac=(1-Math.cos(amount))/2;
    const wide=Math.abs(2*frac-1)*r, terminatorRight=waxing ? frac<.5 : frac>.5;
    const path=new Path2D();
    path.moveTo(m,m-r);path.arc(m,m,r,angle,Math.PI/2,!waxing);
    if(wide>.12)path.ellipse(m,m,wide,r,0,Math.PI/2,Math.PI*1.5,terminatorRight);
    else path.lineTo(m,m-r);
    path.closePath();
    if(frac>.001){
      g.save();g.clip(path);g.globalCompositeOperation='source-over';g.drawImage(texture,0,0,size,size);
      if(tint && amount>Math.PI){g.globalCompositeOperation='screen';g.fillStyle='rgba(183,105,91,.15)';g.fillRect(0,0,size,size);}
      g.restore();
    }
    return cut;
  }
  function draw() {
    if(!ctx || !texture)return;
    const t=clock/1000, mid=n/2;
    ctx.clearRect(0,0,n,n);
    const bg=ctx.createRadialGradient(mid,mid,15,mid,mid,n*.52);
    bg.addColorStop(0,'#291118'); bg.addColorStop(.57,'#170b12');bg.addColorStop(1,'#09080c');
    ctx.fillStyle=bg;ctx.fillRect(0,0,n,n);
    for(const [x,y,r,a] of stars){
      const alpha=(.24+a*.48)*(.77+.23*Math.sin(t*.7+a*19));
      ctx.fillStyle='rgba(255,205,193,'+alpha+')';
      ctx.beginPath();ctx.arc(mid+x*n,mid+y*n,r,0,tau);ctx.fill();
    }
    ctx.strokeStyle='rgba(255,182,162,.20)';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(mid,mid,n*.400,n*.398,0,0,tau);ctx.stroke();
    const d=n*.528, xx=mid+Math.sin(t*.39)*4, yy=mid+Math.sin(t*.30)*5;
    const halo=ctx.createRadialGradient(xx,yy,d*.34,xx,yy,d*.71);
    halo.addColorStop(0,'rgba(193,50,58,.27)');halo.addColorStop(1,'rgba(193,41,53,0)');
    ctx.fillStyle=halo;ctx.fillRect(0,0,n,n);
    ctx.drawImage(texture,xx-d/2,yy-d/2,d,d);
    for(let i=0;i<satellites.length;i++){
      const phi=-Math.PI*.5+i*tau/satellites.length+t*.096;
      const x=mid+Math.cos(phi)*n*.400,y=mid+Math.sin(phi)*n*.398;
      const chosen=!mini&&i===quarterPhases[selected], w=chosen?n*.101:n*.091;
      if(chosen){
        ctx.strokeStyle='#edb0a0';ctx.lineWidth=1.15;
        ctx.beginPath();ctx.arc(x,y,w*.60,0,tau);ctx.stroke();
      }
      ctx.drawImage(satellites[i],x-w/2,y-w/2,w,w);
    }
  }
  function tick(now) {
    frame=0;
    if(anchor)clock+=Math.min(55,now-anchor);
    anchor=now;
    if(now-last>=32){draw();last=now;}
    schedule();
  }
  function schedule(){
    // The secondary artwork gets one short entrance preview so its card
    // retains the original layout without adding a second set of controls.
    const moving=ctx&&playing&&visible&&!document.hidden&&!reduced.matches&&(!mini||clock<4400);
    if(moving&&!frame)frame=requestAnimationFrame(tick);
    if(!moving){if(frame)cancelAnimationFrame(frame);frame=0;anchor=0;}
  }
  function sync(){
    buttons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===selected));
      button.dataset.playing=String(i===selected && playing && !!ctx && !reduced.matches);
      if(reduced.matches || !ctx)button.removeAttribute('aria-label');
      else button.setAttribute('aria-label',`Q${i+1}: ${title(i)}. ${i===selected&&playing?'Pause':'Play'} moon animation`);
    });
    draw();schedule();
  }
  try{
    canvas.width=canvas.height=n;
    ctx=canvas.getContext('2d',{alpha:false});
    if(ctx){
      texture=buildMoon();
      satellites=Array.from({length:14},(_,i)=>phase(i*tau/14));
      draw();
      stage.dataset.moonReady='true';
    }
  }catch{ctx=null;}
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{
    const same=i===selected;
    if(!same){
      selected=i;playing=true;
      section.querySelector('[data-kq-meta]').textContent=`Q${i+1} · Sample snapshot`;
      section.querySelector('[data-kq-title]').textContent=title(i);
      section.querySelector('[data-kq-text]').textContent=notes[i];
    }else playing=!playing;
    sync();
  }));
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();}).observe(stage);
  }
  reduced.addEventListener?.('change',sync);
  document.addEventListener('visibilitychange',schedule);
  sync();
})();
