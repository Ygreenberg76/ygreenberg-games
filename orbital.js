(() => {
  'use strict';
  // A purely decorative viewport-sized canvas. No input interception or document-height rendering.
  const layer = document.querySelector('.orbital-environment');
  const scene = document.querySelector('.hero');
  const canvas = document.querySelector('#orbital-particles');
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let w = 0, h = 0, dpr = 1, particles = [], raf = 0, last = 0, elapsed = 0;
  let target = Math.max(0, window.scrollY), camera = target;
  let prevCamera = target, speed = 0, visible = !document.hidden;
  const rand = (a, b) => a + Math.random() * (b-a);
  const wrap = (x,n) => ((x%n)+n)%n;
  function isActive() {
    return visible && !media.matches && !document.documentElement.classList.contains('reduced-motion');
  }
  function resize() {
    w = Math.max(1, innerWidth);
    h = Math.max(1, innerHeight);
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count = Math.min(135, Math.max(40, Math.round(w*h / 9200)));
    particles = Array.from({length:count},(_,i)=>({
      x:rand(0,w), y:rand(0,h), depth:rand(.18,1), phase:rand(0,Math.PI*2), r:rand(.4,1.25),
      hue:i%8===0?'255,190,121':i%4===0?'117,222,255':'198,228,255'
    }));
    if (!isActive()) staticFrame();
    else start();
  }
  function staticFrame() {
    ctx.clearRect(0,0,w,h);
    camera=target;prevCamera=target;speed=0;
    layer.style.setProperty('--orbit-x','0px');
    layer.style.setProperty('--orbit-y','0px');
    layer.style.setProperty('--orbit-scale','1.05');
    layer.style.setProperty('--orbit-hue','0deg');
    scene.style.setProperty('--hero-travel','0px');
    scene.style.setProperty('--hero-zoom','0');
  }
  function draw(time) {
    raf = 0;
    if (!isActive()) {staticFrame();return;}
    const dt = last ? Math.min(.045,(time-last)/1000) : .016;
    last = time;
    elapsed += dt;
    camera += (target-camera)*(1-Math.exp(-dt*8));
    const v= (camera-prevCamera)/Math.max(dt,.001);
    speed+=(Math.max(-1600,Math.min(1600,v))-speed)*.18;
    prevCamera=camera;
    const depth=camera / Math.max(h,1);
    // As the visitor moves below the station, the camera appears to bank around the orbital ring.
    const phase=depth*.47;
    const x=Math.sin(phase)*Math.min(w*.075,106);
    const y=Math.sin(phase*.8+.2)*Math.min(h*.095,97) - Math.min(32,depth*6);
    const scale=1.055+.09*(1-Math.cos(phase*.65))/2;
    const hue=Math.sin(phase*.75)*9;
    layer.style.setProperty('--orbit-x',x.toFixed(2)+'px');
    layer.style.setProperty('--orbit-y',y.toFixed(2)+'px');
    layer.style.setProperty('--orbit-scale',scale.toFixed(4));
    layer.style.setProperty('--orbit-hue',hue.toFixed(2)+'deg');
    layer.style.setProperty('--bloom-x',(75+Math.sin(phase*.9)*19).toFixed(2)+'%');
    layer.style.setProperty('--bloom-y',(30+Math.cos(phase*.6)*18).toFixed(2)+'%');
    if(camera < h*1.2){
      scene.style.setProperty('--hero-travel',Math.min(camera*.12,h*.12).toFixed(2)+'px');
      scene.style.setProperty('--hero-zoom',Math.min(.15, camera/h*.15).toFixed(4));
    }
    ctx.clearRect(0,0,w,h);
    for (const p of particles) {
      // Multiple depth layers: drifting stars and light fragments are affected differently by scroll.
      const px=wrap(p.x + elapsed*(1.3+p.depth*3.4) + Math.sin(phase)*p.depth*45,w);
      const py=wrap(p.y - camera*p.depth*.12 + Math.sin(elapsed*.24+p.phase)*6,h);
      const alpha=(.17+p.depth*.40)*( .78+.22*Math.sin(elapsed*.7+p.phase));
      ctx.fillStyle='rgba('+p.hue+','+alpha.toFixed(3)+')';
      ctx.beginPath();ctx.arc(px,py,p.r*p.depth+.18,0,Math.PI*2);ctx.fill();
      if(Math.abs(speed)>70 && p.depth>.7){
        ctx.strokeStyle='rgba('+p.hue+','+(alpha*.32).toFixed(3)+')';
        ctx.lineWidth=.65;
        ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-2,py+Math.max(-25,Math.min(25,speed*.014*p.depth)));ctx.stroke();
      }
    }
    // Two distant moving craft lights with subtle engine trails. They cross the visible side margins
    // as the observer scrolls, without drawing over text or replacing any game artwork.
    for(let i=0;i<3;i++){
      const cycle=wrap(elapsed*(7+i*3)+depth*(105+i*34)+i*w*.41,w+200)-100;
      const py=wrap(h*(.15+i*.27)+Math.sin(phase+i*1.9)*h*.12,h);
      const direction=i===1?-1:1;
      const xx=direction===1?cycle:w-cycle;
      const length=28+i*15+Math.min(20,Math.abs(speed)*.013);
      const g=ctx.createLinearGradient(xx-direction*length,py+4,xx,py);
      g.addColorStop(0,'rgba(88,214,255,0)');
      g.addColorStop(.8,'rgba(88,214,255,.22)');
      g.addColorStop(1,'rgba(200,249,255,.78)');
      ctx.strokeStyle=g;ctx.lineWidth=1.2;
      ctx.beginPath();ctx.moveTo(xx-direction*length,py+4);ctx.lineTo(xx,py);ctx.stroke();
      ctx.fillStyle='rgba(224,253,255,.9)';ctx.beginPath();ctx.arc(xx,py,1.45,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(245,171,104,.65)';ctx.fillRect(xx-direction*5,py+2,1.5,1.5);
    }
    raf=requestAnimationFrame(draw);
  }
  function start() {if(!raf && isActive()){last=0;raf=requestAnimationFrame(draw);}}
  function stop() {if(raf)cancelAnimationFrame(raf);raf=0;last=0;staticFrame();}
  addEventListener('scroll',()=>{target=Math.max(0,scrollY);start();},{passive:true});
  addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible){target=Math.max(0,scrollY);start();} else stop();});
  const observer=new MutationObserver(()=>{if(isActive())start();else stop();});
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  media.addEventListener('change',()=>{if(isActive())start();else stop();});
  resize();
})();
