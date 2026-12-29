import {plate,length} from './plate.mjs';
import {format} from './vendor/synaplicity/language.mjs';

const el=id=>document.getElementById(id);
const num=n=>String(n).padStart(2,'0');
const source=el('source');
const initial=Number(new URLSearchParams(location.search).get('turn'));
let at=Number.isInteger(initial)&&initial>=1&&initial<=length?initial:9;
let target;
function button(label,action) {
  const b=document.createElement('button');
  b.textContent=label;
  b.onclick=action;
  return b;
}
function inspect(n) {
  const turn=plate(at).turns[n-1];
  if(!turn)return;
  target=n;
  el('who').textContent='Turn '+num(n)+' · '+turn.data.by;
  el('words').textContent=turn.data.text;
  el('jump').textContent='Go to '+num(n);
  source.returnValue='';
  source.showModal();
}
function drawThreads(count) {
  const svg=el('fork');
  svg.replaceChildren();
  const colors=['#7adbfc','#ffaada'];
  const ns='http://www.w3.org/2000/svg';
  for(let i=0;i<count;i++){
    const x=count===1?480:235+i*490;
    const thread=document.createElementNS(ns,'path');
    thread.setAttribute('d','M480 6 C480 36 '+x+' 23 '+x+' 64');
    thread.setAttribute('fill','none');
    thread.setAttribute('stroke',colors[i]);
    thread.setAttribute('stroke-width','1.6');
    thread.setAttribute('vector-effect','non-scaling-stroke');
    svg.append(thread);
  }
  svg.style.display=count?'block':'none';
}
function render(n){
  const {turns,readings,shared,togetherAt,report}=plate(n);
  at=n;
  el('prev').disabled=at===1;
  el('next').disabled=at===length;
  for(const [i,b] of [...el('steps').children].entries())
    b.setAttribute('aria-current',i+1===at?'step':'false');
  el('count').textContent='Turn '+num(at)+' / '+num(length);
  const current=turns.at(-1).data;
  const who=document.createElement('b'), text=document.createElement('span');
  who.className='tiny';
  who.textContent=num(at)+' · '+current.by;
  text.textContent=current.text;
  el('now').replaceChildren(who,text);
  el('lines').replaceChildren(...turns.map(t=>button(num(t.known)+' · '+t.data.by+' · '+t.data.text,()=>inspect(t.known))));
  drawThreads(readings.length);
  el('cards').replaceChildren();
  for(const r of readings){
    const card=document.createElement('article');
    card.style.setProperty('--tone',r.id==='intent'?'var(--blue)':'var(--pink)');
    const heading=document.createElement('h2');
    heading.className='tiny';
    heading.textContent=r.by+' · '+num(r.known)+(r.id==='intent'?' · Intended':' · Heard');
    const quote=document.createElement('blockquote');
    quote.textContent=r.evidence.find(t=>t.known===r.known).text;
    const note=document.createElement('p');
    note.textContent='Reading · '+r.text;
    const links=document.createElement('div');
    links.className='links';
    for(const t of r.evidence){
      const label=shared.includes(t.id)?'Shared line':t.known===r.known?'Account':'Context';
      const b=button(num(t.known)+' · '+label,()=>inspect(t.known));
      b.setAttribute('aria-label',r.by+' cites turn '+t.known+' · '+label);
      links.append(b);
    }
    card.append(heading,quote,note,links);
    el('cards').append(card);
  }
  el('insight').textContent=togetherAt?
    'At turn '+num(togetherAt)+' we can finally compare both accounts. Robin expected dinner together. Max thought Robin had already eaten.':
    readings.length?'We have Robin’s explanation. What can we say about Max’s reading so far?':
    'Neither person has explained the phrase directly yet. Which earlier words would you want to revisit?';
  el('query').textContent=format(report.request)+'\n\n'+JSON.stringify(report,null,2);
}
source.onclose=()=>{
  if(source.returnValue==='seek'){
    render(target);
    el('steps').children[at-1].focus();
  }
  el('who').textContent=el('words').textContent=el('jump').textContent='';
};
el('original').onclick=()=>inspect(1);
for(let n=1;n<=length;n++){
  const b=button(num(n),()=>render(n));
  b.setAttribute('aria-label','Turn '+n);
  el('steps').append(b);
}
el('prev').onclick=()=>render(at-1);
el('next').onclick=()=>render(at+1);
document.addEventListener('keydown',event=>{
  if(source.open||event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();
    render(Math.min(length,Math.max(1,at+(event.key==='ArrowRight'?1:-1))));
    el('steps').children[at-1].focus();
  }
});
render(at);
