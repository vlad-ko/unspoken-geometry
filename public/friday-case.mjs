import {prepareClaims} from './vendor/synaplicity/query.mjs';
import {choose} from './vendor/synaplicity/choose.mjs';

export const questions=['Search both calendars','Read Mara’s entry','Read Kit’s entry'];
export const dates=['Jun 12','Jun 19'];
export const worlds=[0,1,2,3].map(i=>({
  id:'pair'+i,weight:1,answer:i===0||i===3,values:[i!==0,!!(i&2),!!(i&1)]
}));
const data=text=>({text,by:'Friday study'});
const evidence=(i,b)=>'check'+i+'-'+Number(b);
const records=[
  ...worlds.map(w=>({id:w.id,known:1,kind:'claim',data:data(w.id)})),
  ...questions.flatMap((q,i)=>[false,true].map(b=>({
    id:evidence(i,b),kind:'source',known:1,data:data(q+' '+String(b))
  }))),
  ...worlds.map(w=>({id:'via-'+w.id,kind:'derived',known:1,
    refs:w.values.map((v,i)=>evidence(i,v)),data:{...data('Compatible entries'),supports:w.id}}))
];
const compare=prepareClaims({revision:'friday-v1',unit:'step',start:1,mode:'record',
  records,rules:new Map(),allow:()=>true},1);
export function study(log,limit){
  // Withhold only answers incompatible with what the viewer actually saw.
  const without=log.map(([i,v])=>evidence(i,!v));
  const result=compare({without});
  const active=worlds.filter(w=>result.rows.some(r=>r.id===w.id&&r.after.status==='supported'));
  const left=limit-log.length;
  const {plan,total}=choose(active,[1,1,1],left);
  const settled=active.every(w=>w.answer===active[0].answer);
  return {active,left,settled,total,plan,result};
}
export function outcome(i,v){
  return i===0?(v?'At least one chose Jun 19':'Neither chose Jun 19'):
    (i===1?'Mara':'Kit')+' chose '+dates[Number(v)];
}
