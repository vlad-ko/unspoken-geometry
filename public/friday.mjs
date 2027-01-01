import {worlds,study,questions,dates,outcome} from './friday-case.mjs';
const $=id=>document.getElementById(id);
let limit=2, log=[], ending=1;
const canvas=document.querySelector('canvas');
let active=worlds;
function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(2,window.devicePixelRatio||1);
  canvas.width=w*scale; canvas.height=h*scale;
  const c=canvas.getContext('2d');
  c.scale(scale,scale);
  const edge=w<480?57:84;
  const xy=(i,j)=>[i?w-edge:edge,h*(j?.75:.25)];
  const tau=2*Math.PI;
  let seed=41;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<700;i++){
    c.fillStyle='rgba(168,181,255,'+rand()*.43+')';
    c.fillRect(rand()*w,rand()*h,1,1);
  }
  c.globalCompositeOperation='lighter';
  for(const p of worlds){
    const [x,y]=xy(0,p.values[1]),[xx,yy]=xy(1,p.values[2]);
    const on=active.includes(p),sign=p.values[1]?1:-1;
    const color=p.answer?'255,173,81':'145,104,255';
    const positions=(t,z)=>{
      const envelope=Math.sin(t*Math.PI);
      const base=y+(yy-y)*(1-Math.cos(Math.PI*t))/2;
      const a=(p.answer?.084:.055)*h*sign*envelope;
      const wave=Math.sin(z+tau*t*1.35)*(.035+.039*Math.cos(t*tau*2+z*.15))*h;
      return [x+t*(xx-x),base+a+envelope*wave];
    };
    for(let j=0;j<61;j++){
      c.beginPath();
      for(let k=0;k<=120;k++) c.lineTo(...positions(k/120,j*.1047));
      c.strokeStyle='rgba('+color+','+(on?.116:.006)+')';
      c.lineWidth=.66;c.stroke();
    }
    if(on)for(let k=0;k<360;k++){
      const [px,py]=positions(rand(),rand()*tau);
      c.fillStyle='rgba('+color+','+rand()*.88+')';
      c.fillRect(px,py+(rand()-.5)*21,1.2,1.2);
    }
  }
  for(let side=0;side<2;side++)for(const bit of [false,true]){
    const [x,y]=xy(side,bit),on=active.some(p=>p.values[side+1]===bit);
    const rgb=side?'255,124,212':'45,199,255';
    const glow=c.createRadialGradient(x,y,0,x,y,49);
    glow.addColorStop(0,'rgba('+rgb+','+(on?.7:.05)+')');glow.addColorStop(1,'transparent');
    c.fillStyle=glow;c.fillRect(x-49,y-49,98,98);
    for(let k=0;k<40;k++){
      c.strokeStyle='rgba('+rgb+','+(on?.24:.03)+')';
      c.beginPath();c.ellipse(x,y,9+k*.55,5+k*.19,side+k*.09,0,tau);c.stroke();
    }
    c.beginPath();c.arc(x,y,4,0,tau);c.fillStyle=on?'white':'#42425a';c.fill();
  }
}
new ResizeObserver(draw).observe(canvas);
function render(){
  const {active:remaining,left,settled,total,plan,result}=study(log,limit);
  active=remaining;draw();
  $('one').setAttribute('aria-pressed',String(limit===1));
  $('two').setAttribute('aria-pressed',String(limit===2));
  $('remaining').textContent=total+' OF 4 PAIRS REMAIN';
  $('answer').textContent=settled?(active[0].answer?'Same Friday.':'A week apart.'):'Still open.';
  $('reason').textContent=settled?'The calendar entries settle the dates. They can’t tell us what either friend intended.':
    'Both a match and a mix-up still fit the evidence.';
  $('pairs').replaceChildren(...active.map(w=>{
    const div=document.createElement('div');
    div.textContent='Mara · '+dates[Number(w.values[1])]+'   /   Kit · '+dates[Number(w.values[2])]+(w.answer?'   ✓ Same':'   ≠ Different');
    return div;
  }));
  $('tip').textContent=settled?'Compare another ending with the same opening words.':
    !left?'Out of checks. Undo a check or reset to try another path.':
    limit===2&&!log.length?'Read each entry. Together they settle all four pairs, even though neither can do it alone.':
    plan.i===undefined?'No remaining check can settle the dates.':
    plan.score===total?'The suggested check settles every remaining pair.':
    'The suggested check settles '+plan.score+' of '+total+' possible pairs. The outcome matters.';
  $('choices').replaceChildren(...questions.map((q,i)=>{
    const saved=log.find(([j])=>i===j);
    const btn=document.createElement('button');
    const picked=!settled&&plan.i===i;
    btn.className='choice'+(picked?' pick':'')+(saved?' used':'');
    btn.disabled=!!saved||settled||!left;
    const desc=['Does either entry say June 19?','Which Friday did Mara save?','Which Friday did Kit save?'][i];
    btn.innerHTML=(picked?'<em>SUGGESTED NEXT</em>':'')+'<strong>'+q+'</strong><span>'+(saved?outcome(...saved):desc)+'</span>';
    btn.onclick=()=>{log.push([i,worlds[ending].values[i]]);render();($('choices').querySelector('.pick')||$('undo')).focus({preventScroll:true})};
    return btn;
  }));
  $('logtitle').textContent=left+' check'+(left===1?'':'s')+' left';
  $('undo').disabled=!log.length;
  $('history').replaceChildren(...log.map((entry,i)=>{
    const li=document.createElement('li');li.textContent=(i+1)+'. '+outcome(...entry);return li;
  }));
  $('ending').replaceChildren();
  if(settled||!left){
    const btn=document.createElement('button');
    btn.textContent='Try another ending ↻';
    btn.onclick=()=>{ending=[1,3,0,2][ending];log=[];render();$('answer').scrollIntoView({block:'center'})};
    $('ending').append(btn);
  }
  $('payload').textContent=JSON.stringify({revision:result.revision,checks:log.map(x=>outcome(...x)),
    remaining:active.map(w=>w.id),next:questions[plan.i]??null,
    resolvedByPlan:settled?null:plan.score,possiblePairs:total,method:'finite budget search'},null,2);
}
$('one').onclick=()=>{limit=1;log=[];render()};
$('two').onclick=()=>{limit=2;log=[];render()};
$('undo').onclick=()=>{log.pop();render()};
$('reset').onclick=()=>{log=[];render()};
render();
