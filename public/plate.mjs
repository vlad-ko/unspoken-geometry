import {studyReader} from './study-reader.mjs';

// Authored fixture, checked against scenes/session.txt. The speaker's
// actual words are sources. The short headings are editorial readings.
const script = [
  ["Robin", "I always say “take your time.”"],
  ["Max", "That’s what I heard. So I stayed late."],
  ["Facilitator", "What happened when you got home?"],
  ["Max", "The kitchen was dark. I thought Robin wanted space."],
  ["Robin", "I’d set two places at the table."],
  ["Max", "You said “take your time.”"],
  ["Facilitator", "Robin, what did you want Max to hear?"],
  ["Robin", "I meant, “Drive safely.” I still wanted us to eat together."],
  ["Max", "I heard “take your time” as “I’ve eaten already.”"],
  ["Robin", "I kept the second plate warm until nine."],
  ["Max", "Can I call before I leave next time?"],
  ["Robin", "Yes. Then I’ll know when to put the plates out."],
];
export const length = script.length;
const accounts = new Map([
  [8,{id:'intent',refs:['t1','t5','t8'],text:'Drive carefully. We’ll eat together when you get here.'}],
  [9,{id:'heard',refs:['t1','t4','t9'],text:'Dinner’s over. I can stay late.'}]
]);

export function sources(at) {
  if (!Number.isInteger(at) || at<1 || at>length) throw new RangeError('Choose a turn in the scene');
  return script.slice(0,at).map(([by,text],i)=>({
    id:'t'+(i+1), known:i+1, kind:'source', data:{by,text}
  }));
}

export function plate(at) {
  const turns = sources(at);
  const records = [{id:'meaning',kind:'claim',known:1,
    data:{by:'Study author',text:'What did “take your time” mean?'}}];
  for (const turn of turns) {
    records.push(turn);
    const note=accounts.get(turn.known);
    if (note) records.push({id:note.id,known:turn.known,kind:'reading',refs:note.refs,
      data:{by:turn.data.by,text:note.text,about:'meaning'}});
  }
  const report=studyReader('plate','main',at,records).readings('meaning');
  const rows=new Map(report.rows.map(row=>[row.id,row]));
  const readings=report.accounts.map(({id})=>{
    const row=rows.get(id);
    return {...row, evidence:row.refs.map(ref=>rows.get(ref))};
  });
  const shared=readings.length<2 ? [] :
    readings[0].refs.filter(ref=>readings.every(r=>r.refs.includes(ref)));
  // The comparison is curated for this pair. A count alone cannot identify disagreement.
  const pair=readings.filter(r=>r.id==='intent'||r.id==='heard');
  const togetherAt=pair.length===2 ? Math.max(...pair.map(r=>r.known)) : null;
  return {turns,readings,shared,togetherAt,report};
}
