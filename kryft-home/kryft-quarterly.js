(() => {
  const section = document.querySelector('[data-kryft-quarterly]');
  if (!section) return;
  const orb = section.querySelector('.kq-orb');
  const canvas = orb.querySelector('canvas');
  const art = orb.querySelector('img');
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
  const treatments = [
    {main:[244,184,89], accent:[175,173,255], shade:[53,31,16], tint:-29, rim:5.5},
    {main:[255,125,191], accent:[93,226,239], shade:[55,22,50], tint:12, rim:3.55},
    {main:[108,167,255], accent:[178,236,106], shade:[18,33,66], tint:91, rim:5.15},
    {main:[62,225,177], accent:[255,129,151], shade:[17,54,43], tint:144, rim:.19},
  ];
  const title = i => buttons[i].querySelector('.kq-quarter-note').textContent;
  const meta = section.querySelector('[data-kq-meta]');
  const heading = section.querySelector('[data-kq-title]');
  const note = section.querySelector('[data-kq-text]');
  let selected=0, playing=false, visible=!('IntersectionObserver' in window);
  let frame=0, clock=0, last=0, lastDraw=0, hue=0;
  let seed=2307;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const stars=Array.from({length:350},()=>{
    const y=random()*2-1, phi=random()*Math.PI*2, d=Math.sqrt(1-y*y);
    return [d*Math.cos(phi),y,d*Math.sin(phi),.35+Math.pow(random(),3)*2,random(),random()];
  });
  // Original optical model: a disturbed sphere normal samples two virtual
  // softboxes and a thin-film interference band. No reference assets are used.
  function createOpticalSurface() {
    const surface=document.createElement('canvas');
    surface.className='kq-orb-surface kq-optical';
    surface.width=480;
    surface.height=480;
    let gl;
    try { gl=surface.getContext('webgl',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'}); }
    catch { return null; }
    if(!gl) return null;
    const vert=`
      attribute vec2 a;
      varying vec2 p;
      void main(){ p=a; gl_Position=vec4(a,0.,1.); }
    `;
    const frag=`
      precision mediump float;
      varying vec2 p;
      uniform float time, phase, angle;
      uniform vec3 base, prism;
      mat2 turn(float t){ return mat2(cos(t),sin(t),-sin(t),cos(t)); }
      float soft(float x,float radius){ return exp(-x*x/radius); }
      vec3 film(float x){ return .52+.48*cos(x*6.283+vec3(.4,2.35,4.44)); }
      void main(){
        float dist=length(p);
        if(dist>=1.) discard;
        float depth=sqrt(max(.0,1.-dot(p,p)));
        vec2 q=turn(-angle-.22*sin(.63*time+phase))*p;
        float wave=.6*sin(q.y*5.8+q.x*2.3-time*.74)
          +.36*sin(q.x*7.4+q.y*1.8+time*.85)
          +.18*sin((q.y-q.x)*12.+time*1.15);
        float fine=sin(q.x*14.+q.y*12.-time*1.45)*.015;
        vec3 n=normalize(vec3(q.x+.12*wave, q.y+.14*sin(q.x*4.5+q.y*2.+time*.55), depth+.025*wave));
        vec3 ray=reflect(vec3(0.,0.,-1.),n);
        float fres=pow(1.-depth,2.5);
        float white=soft(ray.x-.55,.088)*soft(ray.y+.42,.20)*smoothstep(-.82,.38,ray.z);
        float spill=soft(ray.x-.37,.33)*soft(ray.y+.28,.49)*smoothstep(-.98,.52,ray.z);
        float blue=soft(ray.x+.77,.10)*soft(ray.y-.38,.29);
        float cloud=soft(q.y+q.x*.63-.11-.37*wave,.14)*soft(q.x+.03,.58);
        float ghost=soft(q.y-q.x*.47+.28+.28*wave,.043)*soft(q.x-.32,.53);
        float band=q.x+.26*q.y*q.y+.13*wave+fine;
        float iris=soft(band-.62,.017)*soft(q.y+.08,.41)*smoothstep(-.35,.72,q.x);
        float rim=soft(dist-.92,.016);
        float arc=soft(q.y+.14,.25)*smoothstep(.09,.95,q.x);
        vec3 col=vec3(.016,.015,.019)+base*.041;
        col+=base*(cloud*.20+spill*.36+rim*arc*.13);
        col+=prism*(ghost*.28+blue*.22+fres*.10);
        col+=film(band*7.1+q.y*.17+.067*time)*iris*(.13+.65*fres+.29*cloud);
        col+=mix(base,vec3(.97,.98,1.),.64)*white*.85;
        col+=vec3(.77,.83,.87)*smoothstep(.8,1.,dist)*(.15+.41*arc);
        col*=.81+.19*soft(q.y+.2,.54);
        col=1.-exp(-col*1.25);
        gl_FragColor=vec4(col,1.-smoothstep(.995,1.,dist));
      }
    `;
    function compile(kind,src){
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error('Unable to compile orb renderer');
      return shader;
    }
    try {
      const p=gl.createProgram();
      gl.attachShader(p,compile(gl.VERTEX_SHADER,vert));
      gl.attachShader(p,compile(gl.FRAGMENT_SHADER,frag));
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS)) return null;
      gl.useProgram(p);
      const buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const attr=gl.getAttribLocation(p,'a');
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
      const [t,s,a,b,c]=['time','phase','angle','base','prism'].map(key=>gl.getUniformLocation(p,key));
      gl.viewport(0,0,480,480);
      orb.insertBefore(surface,canvas);
      let lost=false;
      surface.addEventListener('webglcontextlost',event=>{
        event.preventDefault();lost=true;surface.remove();render();
      },{once:true});
      return (seconds,mood,phase)=>{
        if(lost || gl.isContextLost()) return false;
        gl.clearColor(0,0,0,0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(t,seconds);
        gl.uniform1f(a,mood.rim);
        gl.uniform1f(s,phase);
        gl.uniform3fv(b,mood.main.map(x=>x/255));
        gl.uniform3fv(c,mood.accent.map(x=>x/255));
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        return true;
      };
    } catch {return null;}
  }
  const optics=ctx ? createOpticalSurface() : null;
  function render() {
    if (!ctx) return;
    const r=canvas.width/2;
    const {main:palette,accent,shade:tint,rim}=treatments[selected];
    const angle=.65+clock*.46, cs=Math.cos(angle), sn=Math.sin(angle);
    ctx.clearRect(0,0,2*r,2*r);
    const hasOptics=optics?.(clock,treatments[selected],hue);
    ctx.globalCompositeOperation='source-over';
    const mix=(rgb,a)=>'rgba('+rgb.join(',')+','+a+')';
    if (!hasOptics) {
    const shade=ctx.createRadialGradient(r*.77,r*.65,r*.22,r,r,r);
    shade.addColorStop(0,'rgba('+tint.join(',')+',.25)');
    shade.addColorStop(.72,'#05050974');shade.addColorStop(1,'#110d1799');
    ctx.fillStyle=shade;ctx.fillRect(0,0,2*r,2*r);
    ctx.globalCompositeOperation='screen';
    function glow(x,y,stretch,size,stops) {
      ctx.save();ctx.translate(x,y);ctx.scale(1,stretch);
      const light=ctx.createRadialGradient(0,0,0,0,0,size);
      for (const [at,color] of stops) light.addColorStop(at,color);
      ctx.fillStyle=light;ctx.fillRect(-size,-size,2*size,2*size);ctx.restore();
    }
    // The reflection follows the curved shell, rather than crossing its face.
    const rimAngle=rim+Math.sin(clock*.51+hue*.36)*.8+Math.sin(clock*.26)*.67;
    const breathe=.83+.17*Math.sin(clock*2.2+hue);
    function reflection(at, radius, length, width, colors, intensity) {
      ctx.save();
      ctx.translate(r,r);
      ctx.rotate(at);
      ctx.scale(1,length/width);
      const spread=ctx.createRadialGradient(radius,0,0,radius,0,width);
      for (const [stop,rgb,alpha] of colors) spread.addColorStop(stop,mix(rgb,alpha*intensity));
      ctx.fillStyle=spread;
      ctx.fillRect(radius-width,-width,width*2,width*2);
      ctx.restore();
    }
    reflection(rimAngle-.13,r*.83,r*.55,r*.28,[
      [0,palette,.28],[.53,palette,.15],[1,palette,0]
    ],breathe);
    reflection(rimAngle,r*.87,r*.57,r*.21,[
      [0,[255,231,219],.96],[.29,palette,.78],[.55,accent,.47],[1,palette,0]
    ],breathe);
    reflection(rimAngle+.08,r*.99,r*.51,r*.091,[
      [0,accent,.64],[.51,accent,.23],[1,palette,0]
    ],breathe);
    reflection(rimAngle+2.96,r*.93,r*.44,r*.17,[
      [0,[217,151,142],.54],[.39,palette,.28],[1,palette,0]
    ],1);
    // Short prismatic ribbons stretch down the curved surface from the rim.
    const spectrum=[[233,122,137],[248,208,113],[154,231,191],[108,183,253],[174,154,252]];
    const curl=.14*Math.sin(clock*1.24+hue);
    ctx.save();
    ctx.translate(r,r);
    ctx.rotate(rimAngle+.16);
    ctx.lineCap='round';
    ctx.filter='blur(2.5px)';
    for(let i=0;i<spectrum.length;i++) {
      const shift=(i-2)*r*.027;
      const spec=ctx.createLinearGradient(r*.95,0,r*.46,0);
      spec.addColorStop(0,mix(spectrum[i],0));
      spec.addColorStop(.19,mix(spectrum[i],.33*breathe));
      spec.addColorStop(.46,mix(spectrum[i],.49*breathe));
      spec.addColorStop(1,mix(spectrum[i],0));
      ctx.strokeStyle=spec;ctx.lineWidth=r*.032;
      ctx.beginPath();
      ctx.moveTo(r*.98,r*.24+shift);
      ctx.bezierCurveTo(r*.8,r*(.21+curl)+shift,r*.65,-r*.12+shift,r*.46,-r*.23+shift);
      ctx.stroke();
    }
    ctx.restore();
    // Muted interior caustics drift at a different speed from the outer shell.
    const drift=clock*.44+hue;
    glow(r*(.86+.25*Math.cos(drift)),r*(1.07+.28*Math.sin(drift)),1.18,r*.57,[
      [0,mix(palette,.23)],[.48,mix(palette,.13)],[1,mix(palette,0)]
    ]);
    glow(r*(1.36-.36*Math.sin(drift*.8)),r*(.84+.32*Math.cos(drift*.9)),.71,r*.39,[
      [0,mix(accent,.27)],[.35,mix(accent,.17)],[1,mix(accent,0)]
    ]);
    }
    ctx.globalCompositeOperation='screen';
    for (const [sx,sy,sz,size,kind,phase] of stars) {
      const depth=sz*cs+sx*sn;
      if(depth<.015) continue;
      const px=sx*cs-sz*sn, py=sy;
      const glint=.62+.38*Math.sin(phase*17+clock*(.9+phase));
      const alpha=glint*(.17+.85*depth);
      const rad=size*(.54+.58*depth);
      const xx=(1+.975*px)*r, yy=(1+.975*py)*r;
      if (rad>1.37) {
        const halo=ctx.createRadialGradient(xx,yy,0,xx,yy,rad*2.7);
        halo.addColorStop(0,mix([235,248,255],alpha*.58));
        halo.addColorStop(1,'#faffff00');
        ctx.fillStyle=halo;
        ctx.fillRect(xx-rad*3,yy-rad*3,rad*6,rad*6);
      }
      if (hasOptics && depth<.44 && kind>.79 && phase>.59) {
        const tilt=Math.atan2(py,px)+Math.PI*.5;
        const glintSize=1.45+phase*1.35;
        [[250,42,116],[38,231,154],[63,139,255]].forEach((color,j)=>{
          ctx.fillStyle=mix(color,.59*glint);
          ctx.beginPath();
          ctx.ellipse(xx+(j-1)*.9*Math.cos(tilt),yy+(j-1)*.9*Math.sin(tilt),
            glintSize,.44,tilt,0,Math.PI*2);
          ctx.fill();
        });
      }
      ctx.fillStyle=mix(kind>.87?palette:[235,248,255],alpha);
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
    if(ctx) art.style.filter=`brightness(.54) saturate(.84) hue-rotate(${treatments[selected].tint}deg)`;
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
