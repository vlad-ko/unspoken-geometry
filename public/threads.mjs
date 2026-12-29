import { porch } from './porch.mjs';
const queries = new WeakMap();
export function inspectPorch(view) { return queries.get(view); }
// Synaplicity · a small, reproducible experiment in multiscale memory.
// Rows are immutable. Record order is discovery order, independent of event time.
function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}
const sources = [
  ['ask', 1, 'Last night', 'Mara', 'Will you still be up when I get there?', ['still be up','when I get there']],
  ['light', 2, 'Last night', 'Kit', 'I’ll leave the porch light on.', ['leave','porch light']],
  ['okay', 3, 'Last night', 'Mara', 'Okay.', ['Okay']],
  ['tea', 4, 'One month earlier', 'Kit', 'When I leave the porch light on, there’s tea for you.', ['porch light','tea for you']],
  ['timer', 5, 'This morning', 'Kit', 'I switched the light to a timer last week.', ['timer','last week'], 'week'],
  ['timer', 5, 'This morning', 'Kit', 'I switched the light to a timer this morning.', ['timer','this morning'], 'morning'],
  ['mug', 6, 'This morning', 'Kit', 'I kept your blue mug out, just in case.', ['your blue mug','just in case']]
];
// Grouped references are a single assertion. A reference can be another reading.
const readings = [
  ['expect',1,'Presence','A question about being awake','Mara asks about a person being awake at arrival.','A','ask.0 ask.1'],
  ['awake',2,'Presence','Kit will be awake','The promise could be an indirect yes. It never explicitly says Kit will be up.','A','expect light.0 light.1'],
  ['path',2,'Presence','A way to find the door','Kit may simply be making the entrance easier to see.','B','ask.1 light.1'],
  ['unease',3,'Tension','A question left hanging','Mara may have wanted a direct answer. The short reply leaves room for disappointment.','B','ask.0 light.1 okay.0'],
  ['ease',3,'Care','A familiar shorthand','Mara may be comfortable with the reply. A single word cannot settle that.','A','light.1 okay.0'],
  ['invite',4,'Invitation','An invitation to tea','An earlier exchange between these two people gives the light a second meaning.','A','tea.0 tea.1 light.1 okay.0'],
  ['affection',4,'Care','A gesture of affection','Leaving a familiar signal could be an act of care, even if Mara still wanted an answer.','A','invite ease'],
  ['habit',4,'Invitation','A custom, possibly out of date','An earlier custom does not guarantee a fresh invitation.','B','tea.1 light.1'],
  ['automatic',5,'Presence','A weaker clue','The timer was in place last night. The light alone gives less reason to infer that Kit was awake.','B','awake timer.0 timer.1','week'],
  ['later',5,'Presence','A later change','The timer came after the exchange. It does not explain last night’s light. Whether Kit was awake remains open.','B','awake timer.0 timer.1','morning'],
  ['return',6,'Invitation','The mug brings back the tea','The mug recalls the tea custom. It adds context to the invitation without answering whether Kit stayed up.','A','invite mug.0 mug.1'],
  ['together',6,'Care','Making room for someone','Putting out a particular mug could be a small act of love. The interpretation belongs to a reader.','A','affection return'],
  ['doubt',6,'Tension','Still no direct answer','“Just in case” leaves room for uncertainty. Warmth and unease can coexist.','B','unease mug.1 path']
];
const updates = [
  ['weaken',5,'awake','automatic','qualified'],
  ['retain',5,'awake','later','unchanged'],
  ['recall',6,'invite','return','recalled']
];
export const ledger=freeze([
  ...sources.flatMap(([id,at,when,speaker,text,spans,branch])=>[
    {id,at,when,speaker,text,branch,kind:'turn',refs:[]},
    ...spans.map((part,i)=>{
      const start=text.indexOf(part);
      if(start<0)throw Error('Missing phrase '+part);
      return {id:id+'.'+i,at,branch,kind:'span',refs:[id],start,end:start+part.length};
    })
  ]),
  ...readings.map(([id,at,topic,title,body,author,refs,branch])=>
    ({id,at,kind:'reading',topic,title,body,author,refs:refs.split(' '),branch})),
  ...updates.map(([id,at,target,via,state])=>({id,at,kind:'update',refs:[target,via],state,
    branch:readings.find(r=>r[0]===via)[7]})),
  ...['rise','fall'].map(profile=>({id:'pitch',at:3,kind:'simulation',refs:['okay.0'],
    profile,units:'semitones relative to a fictional baseline',
    samples:profile==='rise'?[-2,-2,-1,0,2,3,4]:[4,3,2,0,-1,-2,-2]}))
].sort((a,b)=>a.at-b.at));

export function snapshot({at=6,branch='week',voice='none',interpret=true}={},rows=ledger){
  if(!Number.isInteger(at)||at<1||at>6||!['week','morning'].includes(branch)
      ||!['none','rise','fall'].includes(voice))throw RangeError('Invalid replay');
  if(rows!==ledger)validateLedger(rows,at,branch,voice,interpret);
  const session=porch(rows,{at,branch,voice,interpret});
  const visible=session.visible;
  const byId=Object.fromEntries(visible.map(r=>[r.id,r]));
  const turns=visible.filter(r=>r.kind==='turn');
  const spans=visible.filter(r=>r.kind==='span').map(r=>({...r,text:byId[r.refs[0]].text.slice(r.start,r.end)}));
  const notes=visible.filter(r=>r.kind==='reading').map(r=>{
    const update=visible.filter(u=>u.kind==='update'&&u.refs[0]===r.id).at(-1);
    return {...r,state:update?.state||'proposed',via:update?.refs[1]||null};
  });
  const view=freeze({at,turns,spans,notes,byId,pitch:byId.pitch||null});
  queries.set(view,session);
  return view;
}
// Keep each supporting route. Deduplicate only when counting actual source spans.
export function paths(view,id){
  const node=view.byId[id];
  if(!node)throw RangeError('Unknown record');
  return node.refs.length?node.refs.flatMap(k=>paths(view,k).map(p=>[id,...p])):[[id]];
}
export function support(view,id){
  const ids=new Set(inspectPorch(view).phrases(id));
  return view.spans.filter(s=>ids.has(s.id));
}
// Count distinct known records, never paths, clicks, arclength or rendering particles.
export function project(view){
  const graph=view.notes.map(note=>({...note,spans:support(view,note.id).map(s=>s.id)}));
  const layers=view.turns.map(t=>{
    const spans=view.spans.filter(s=>s.refs[0]===t.id);
    const notes=graph.filter(n=>spans.some(s=>n.spans.includes(s.id)));
    return {turn:t.id,speaker:t.speaker,spans:spans.map(s=>s.id),notes:notes.map(n=>n.id),
      recalled:notes.some(n=>n.state==='recalled'),qualified:notes.some(n=>n.state==='qualified')};
  });
  return freeze({graph,layers});
}

// Find an alternate author's reading of the same evidence, retaining exact spans.
// Sort by overlap for navigation only. This does not rank truth or plausibility.
export function alternatives(view,id){
  const n=view.notes.find(r=>r.id===id);
  if(!n)return [];
  const phrases=new Set(support(view,id).map(s=>s.id));
  return view.notes.filter(r=>r.author!==n.author).map(r=>({
    id:r.id,overlap:support(view,r.id).filter(s=>phrases.has(s.id)).map(s=>s.id)
  })).filter(r=>r.overlap.length).sort((a,b)=>b.overlap.length-a.overlap.length ||
    Math.abs(view.byId[a.id].at-n.at)-Math.abs(view.byId[b.id].at-n.at));
}

function validateLedger(rows,at,branch,voice,interpret){
  const candidates=rows.filter(r=>r.at<=at&&(!r.branch||r.branch===branch)&&
    (!r.profile||r.profile===voice)&&(interpret||!['reading','update'].includes(r.kind)));
  const byId=Object.fromEntries(candidates.map(r=>[r.id,r]));
  if(Object.keys(byId).length!==candidates.length)throw Error('Duplicate id');
  const checked=new Set();
  function check(id,path){
    if(path.includes(id))throw Error('Cycle '+id);
    if(checked.has(id))return;
    const r=byId[id];
    if(!r)throw Error('Missing reference '+id);
    for(const ref of r.refs){
      check(ref,[...path,id]);
      if(byId[ref].at>r.at)throw Error('Future reference '+ref);
    }
    checked.add(id);
  }
  for(const r of candidates)check(r.id,[]);
}
