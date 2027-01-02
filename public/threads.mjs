import {scene,memories} from './threads-case.mjs';
const $=id=>document.getElementById(id);
const canvases=document.querySelectorAll('canvas');
const arcs=[-.36,-.21,.33];
let access=[3,3,3], reply='', history=[];
function paint(canvas,links){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio);
  canvas.width=w*d;canvas.height=h*d;
  const c=canvas.getContext('2d');
  c.scale(w*d/560,h*d/250);
  let seed=167;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  c.globalCompositeOperation='lighter';
  for(let i=0;i<1300;i++){
    c.fillStyle='rgba(140,151,253,'+rnd()*.52+')';
    c.fillRect(rnd()*560,rnd()*250,1,1);
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  for(let side=0;side<2;side++){
    const x=side?425:135,color=side?'254,112,220':'42,186,255';
    glow(x,125,127,'rgba('+color+',.12)');
    for(let k=0;k<112;k++){
      const z=k/111;
      c.beginPath();
      for(let j=0;j<=200;j++){
        const a=j*Math.PI/100;
        const r=72+18*Math.sin(3*a+z*5+side)+14*Math.sin(5*a-z*3)+9*Math.cos(2*a+z*4);
        const px=x+r*Math.cos(a)+24*Math.sin(6*z+a+side);
        const py=125+r*.91*Math.sin(a)+15*Math.cos(5*z-2*a);
        c.lineTo(px,py);
        if(rnd()<.08){
          c.fillStyle='rgba('+color+','+rnd()*.63+')';
          c.fillRect(px+22*(rnd()-.5),py+22*(rnd()-.5),1,1);
        }
      }
      c.strokeStyle='rgba('+color+',.12)';c.lineWidth=.56;c.stroke();
    }
    glow(x,125,34,'rgba('+color+',.78)');
    c.fillStyle='white';c.beginPath();c.arc(x,125,4,0,7);c.fill();
  }
  links.forEach((mask,i)=>{
    if(!mask)return;
    for(let k=-1;k<=1;k++){
      c.beginPath();
      for(let j=mask===2?65:0;j<=(mask===1?35:100);j++){
        const t=j/100;
        c.lineTo(135+290*t,125+(250*arcs[i]+k*5)*Math.sin(t*Math.PI));
      }
      c.lineWidth=.9;c.strokeStyle=k?'#ffb65b45':'#ffbe77d9';c.stroke();
    }
  });
}
function draw(){
  paint(canvases[0],access);paint(canvases[1],[]);
}
new ResizeObserver(draw).observe(canvases[0]);
function change(next,r=reply){
  history.push([access,reply]);access=next;reply=r;render();
}
const answers={joking:'Just teasing.',angry:'Yes, I was.',both:'Both. I joked and I was angry.'};
memories.forEach(([title,date,body],i)=>{
  const el=document.createElement('article');
  el.innerHTML='<strong><small>'+date+'</small><b>0'+(i+1)+'</b>'+title+'</strong><p>'+body+'</p>';
  const pick=document.createElement('select');
  pick.setAttribute('aria-label',title+' availability');
  ['Set aside','Mara only','Kit only','Both friends'].forEach(s=>pick.add(new Option(s)));
  pick.onchange=()=>change(access.with(i,pick.selectedIndex));
  el.append(pick);$('cards').append(el);
});
for(const [id,label] of Object.entries(answers)){
  const b=document.createElement('button');b.textContent=label;
  b.id=id;b.onclick=()=>change(access,id===reply?'':id);$('replies').append(b);
}
function describe(views,names,headline){
  $(names).replaceChildren(...views.map((v,i)=>{
    const s=document.createElement('span');
    s.textContent=(i?'KIT':'MARA')+' · '+(v.canPlace?'CAN PLACE IT':'OPEN');return s;
  }));
  $(headline).textContent=['No shared reference established.','Only one can place the line.','Both can place the line.'][views.filter(v=>v.canPlace).length];
}
function render(){
  draw();
  const friends=scene(access,reply),strangers=scene([0,0,0]);
  describe(friends,'names','status');describe(strangers,'baseline','control');
  $('pins').replaceChildren();
  access.forEach((mask,i)=>{
    const el=$('cards').children[i],select=el.querySelector('select');
    select.selectedIndex=mask;
    if(!mask)return;
    const t=mask===3?(i===0?.44:i===1?.56:.5):mask===1?.35:.65;
    const b=document.createElement('button');b.textContent=i+1;
    b.style.left=(135+t*290)/5.6+'%';b.style.top=50+100*arcs[i]*Math.sin(t*Math.PI)+'%';
    b.setAttribute('aria-label','Inspect '+memories[i][0]);
    b.onclick=()=>{select.focus({preventScroll:true});el.scrollIntoView({block:'center'})};
    $('pins').append(b);
  });
  $('undo').disabled=!history.length;
  $('recap').textContent=Array.from($('names').children,s=>s.textContent).join(' / ');
  const report=friends[0].report;
  $('report').textContent=report?'Mara says “'+answers[report]+'” The history stays the same.':'The records leave this open. Try a reply from Mara.';
  for(const id of Object.keys(answers))$(id).setAttribute('aria-pressed',id===report);
  $('trace').replaceChildren(...friends.map((v,i)=>{
    const p=document.createElement('p');
    const routes=v.rows.find(r=>r.id==='reference').after.via.map(id=>id==='letter'?'the postcard':'the tape with its sleeve');
    p.textContent=(i?'Kit':'Mara')+(routes.length?' can trace the phrase through '+routes.join(' and ')+'.':' needs either the signed postcard or the tape together with its sleeve.');return p;
  }));
  document.querySelector('pre').textContent=JSON.stringify({access,reply,friends,strangers},null,2);
}
$('undo').onclick=()=>{[access,reply]=history.pop();render()};
$('reset').onclick=()=>change([3,3,3],'');
render();
