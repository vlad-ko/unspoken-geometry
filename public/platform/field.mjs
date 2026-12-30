// One luminous surface per person. Wire folds have no evidentiary meaning.
// Cache the expensive curves. On each frame rotate the projection and
// draw just the live orbital paths and their moving points.
const tau = Math.PI * 2;
function cloud(seed, color) {
  const art = document.createElement('canvas');
  art.width = art.height = 480;
  const ctx = art.getContext('2d');
  if (!ctx) return null;
  ctx.translate(240,240);
  ctx.globalCompositeOperation = 'lighter';
  const glow = ctx.createRadialGradient(0,0,0,0,0,235);
  glow.addColorStop(0,color+'36');
  glow.addColorStop(0.55,color+'13');
  glow.addColorStop(1,color+'00');
  ctx.fillStyle = glow;
  ctx.fillRect(-240,-240,480,480);
  for (let i=0; i<104; i++) {
    const v = i*tau/104;
    ctx.beginPath();
    for (let j=0; j<=180; j++) {
      const u = j*tau/180;
      const r = 125 + 32*Math.sin(3*u+seed) + 22*Math.cos(4*u+v)
        + 24*Math.sin(v+seed) + 11*Math.cos(6*u-v);
      const x = r*Math.cos(u) + 22*Math.cos(2*u+v);
      const y = r*Math.sin(u)*(.75+.22*Math.cos(v)) + 35*Math.sin(2*u+v+seed);
      ctx.lineTo(x,y);
    }
    ctx.closePath();
    ctx.strokeStyle = color + (i%13===0?'69':'19');
    ctx.lineWidth = i%13===0 ? 1.5 : .85;
    ctx.stroke();
  }
  for (let i=1;i<=260;i++) {
    const a=i*2.4, radius=225*Math.abs(Math.sin(i*13+seed));
    ctx.fillStyle=color+(i%7===0?'aa':'50');
    ctx.fillRect(radius*Math.cos(a),radius*Math.sin(a),1.6,1.6);
  }
  return art;
}

export function field(canvases) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const surfaces = canvases.map((canvas,i) => {
    canvas.width=canvas.height=420;
    const ctx=canvas.getContext('2d');
    return ctx && {ctx,blue:cloud(i*1.7,'#37c5ff'),pink:cloud(i*1.7,'#ff7dda')};
  });
  let rows=[], paused=motion.matches, frame=0, last=0, phase=0;
  function draw() {
    rows.forEach((row,i) => {
      const surface=surfaces[i];
      if (!surface) return;
      const {ctx,blue,pink}=surface;
      const art=row.supported?blue:pink;
      if (!art) return;
      ctx.clearRect(0,0,420,420);
      ctx.save();
      ctx.translate(210,210);
      ctx.rotate(i*1.25+.2*Math.sin(phase+i));
      const radius=184+6*Math.cos(phase*2+i);
      ctx.drawImage(art,-radius,-radius,radius*2,radius*2);
      ctx.restore();
      ctx.save();
      ctx.translate(210,210);
      for (let j=0;j<row.routes.length;j++) {
        ctx.save();
        ctx.rotate(-.48+j*.92);
        ctx.beginPath();
        ctx.ellipse(0,0,192,84,0,0,tau);
        ctx.lineWidth=1.8;
        ctx.strokeStyle='#f7bf70bd';
        ctx.stroke();
        const t=phase*2+j*3+i;
        ctx.translate(192*Math.cos(t),84*Math.sin(t));
        ctx.shadowBlur=16;
        ctx.shadowColor='#ffbd4a';
        ctx.fillStyle='#ffe4a9';
        ctx.beginPath(); ctx.arc(0,0,5,0,tau); ctx.fill();
        ctx.restore();
      }
      ctx.shadowColor=row.supported?'#4eeaff':'#ff73bf';
      ctx.shadowBlur=22;
      ctx.fillStyle='#fff';
      ctx.rotate(Math.PI/4);
      ctx.fillRect(-6,-6,12,12);
      ctx.restore();
    });
  }
  function tick(time) {
    if (time-last>=40) {
      phase+=Math.min(90,time-last)*.00038;
      last=time;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!paused && !document.hidden) frame=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',sync);
  sync();
  return {
    update(next){ rows=next; draw(); },
    toggle(){ paused=!paused; sync(); },
    get paused(){ return paused; }
  };
}
