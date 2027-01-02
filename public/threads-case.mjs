import {prepareClaims} from './vendor/synaplicity/query.mjs';

export const memories=[
  ['The tape','2006','Two voices laugh as a car bumps a cone. One says “Beautiful landing!” Neither voice is named.'],
  ['The sleeve','2006','A handwritten label identifies the two voices on that tape as Mara and Kit.'],
  ['The postcard','2019','“Kit, remember our driving lesson? Beautiful landing! Love, Mara.”']
];
const records=[];
function add(id,kind,text,refs=[],supports){
  records.push({id,kind,known:1,refs,data:{text,by:'Shared threads',supports}});
}
add('reference','claim','The line is documented in their shared past.');
memories.forEach(([name,,text],i)=>add('m'+i,'source',name+' · '+text));
add('recording','derived','Identified recording',['m0','m1'],'reference');
add('letter','derived','Signed postcard',['m2'],'reference');
for(const id of ['joking','angry','both']){
  add(id,'claim','Mara reports '+id);
  add('reply-'+id,'source','Follow-up reply',[],id);
}
const evaluator=reply=>prepareClaims({revision:'threads-v1',unit:'step',start:1,mode:'record',
  records:records.filter(r=>!r.id.startsWith('reply-')||r.id==='reply-'+reply),rules:new Map(),allow:()=>true},1);

// Low bit is Mara, high bit is Kit. A zero removes a source from both views.
export function view(access,person,reply=''){
  const without=records.filter(r=>r.kind==='source'&&
    !r.id.startsWith('reply-')&&(!(access[Number(r.id[1])]&person))).map(r=>r.id);
  const {rows,revision}=evaluator(reply)({without});
  const supported=rows.filter(r=>r.after.status==='supported').map(r=>r.id);
  return {revision,person,without,canPlace:supported.includes('reference'),
    report:supported.find(id=>id!=='reference')??null,rows};
}
export function scene(access,reply=''){
  return [view(access,1,reply),view(access,2,reply)];
}
