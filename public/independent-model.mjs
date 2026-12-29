// Only this application knows the scene, the three questions and the
// meaning of a word selection. Synaplicity sees attributed readings.
import {sources,length} from './plate.mjs';
import {studyReader} from './study-reader.mjs';

export const revision='second-plate-46ccc902005bf8a8';
export const stops=[6,9,12];
export const questions=[
  'What did “take your time” mean to each of them?',
  'Which earlier line would you read differently now, if any?',
  'What did they settle by agreeing to a call? What remains open?'
];
export const judgments=['Unassessed','Same reading','Different readings','Unclear'];
export const limit=65536;
const single='ug/reading-v1', pair='ug/comparison-v1';
export const prefix=index=>sources(stops[index]).map(t=>({...t.data,turn:t.known}));
function check(ok,message='This file doesn’t match the reading format.'){
  if(!ok)throw new Error(message);
}
function fields(obj,keys){
  check(obj && typeof obj==='object' && !Array.isArray(obj) &&
    Object.keys(obj).length===keys.length && keys.every(k=>Object.hasOwn(obj,k)));
}
const validString=(s,max)=>typeof s==='string' && s.length<=max && s===s.trim();

export function words(turn){
  check(Number.isInteger(turn)&&turn>=1&&turn<=length,'Unknown turn.');
  return Array.from(sources(turn)[turn-1].data.text.matchAll(/\S+/g),m=>({
    start:m.index,end:m.index+m[0].length,word:m[0]
  }));
}
export function cite(turn,first=0,last=words(turn).length-1){
  const tokens=words(turn);
  check(Number.isInteger(first)&&Number.isInteger(last)&&first>=0&&last>=first&&last<tokens.length);
  const start=tokens[first].start, end=tokens[last].end;
  return {turn,start,end,quote:sources(turn)[turn-1].data.text.slice(start,end)};
}

function validateEntry(entry,index){
  fields(entry,['through','note','uncertain','citation']);
  const {through,note,uncertain,citation}=entry;
  check(through===stops[index],'The saved turns are out of order.');
  check(typeof uncertain==='boolean'&&validString(note,1000));
  check(note.length||uncertain,'Write a reading or choose “I’m unsure”.');
  if(citation!==null){
    fields(citation,['turn','start','end','quote']);
    const {turn,start,end,quote}=citation;
    check(turn<=through,'A citation points past the saved turn.');
    const tokens=words(turn);
    check(tokens.some(t=>t.start===start)&&tokens.some(t=>t.end===end)&&start<end&&
      sources(turn)[turn-1].data.text.slice(start,end)===quote,'The selected words don’t match this transcript.');
  }
}
function validateReading(r){
  fields(r,['format','revision','id','name','entries']);
  check(r.format===single,'Choose an individual reading file.');
  check(r.revision===revision,'Different transcript revision. Use files from this edition of The second plate.');
  check(typeof r.id==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(r.id));
  check(validString(r.name,32)&&r.name.length);
  check(Array.isArray(r.entries)&&r.entries.length>=1&&r.entries.length<=stops.length);
  r.entries.forEach(validateEntry);
  return r;
}

export function append(previous,name,note,uncertain,citation){
  const start=previous?validateReading(previous):{
    format:single,revision,id:crypto.randomUUID(),name:name.trim()||'Anonymous',entries:[]
  };
  check(start.entries.length<stops.length,'This reading is complete.');
  const entry={through:stops[start.entries.length],note:note.trim(),uncertain,citation};
  return validateReading(structuredClone({...start,entries:[...start.entries,entry]}));
}

export function compare(a,b){
  validateReading(a);
  validateReading(b);
  check(a.id!==b.id,'These are copies of one reading. Choose a separate reading for B.');
  check(a.entries.length===b.entries.length,'These readings stop at different turns. Use two files saved at the same stage.');
  return structuredClone({format:pair,revision,readers:[a,b],assessments:a.entries.map(()=>judgments[0])});
}

export const paired=file=>file?.format===pair;
export function decode(text){
  check(typeof text==='string' && new TextEncoder().encode(text).length<=limit,'Choose a reading file of 64 KB or less.');
  let r;
  try { r=JSON.parse(text); } catch { throw new Error('This isn’t a JSON reading file.'); }
  if(!paired(r))return validateReading(r);
  fields(r,['format','revision','readers','assessments']);
  check(r.revision===revision,'Different transcript revision. Choose a comparison from this edition.');
  check(Array.isArray(r.readers)&&r.readers.length===2);
  const out=compare(...r.readers);
  check(Array.isArray(r.assessments)&&r.assessments.length===out.assessments.length&&
    r.assessments.every(value=>judgments.includes(value)));
  return {...out,assessments:r.assessments};
}

function alignment([a,b]){
  if(!a&&!b)return 'Neither reader marked a passage';
  if(!a||!b)return 'One reader marked a passage';
  if(a.turn!==b.turn)return 'Different turns';
  if(a.start===b.start&&a.end===b.end)return 'Same words';
  return Math.max(a.start,b.start)<Math.min(a.end,b.end)?'Overlapping words':'Different words on one turn';
}

// One question per checkpoint. An unmarked response cites only the
// question it answers. Never invent a source line for an uncertain reader.
export function project(file,index){
  const group=paired(file);
  const readers=group?file.readers:[file];
  check(Number.isInteger(index)&&index>=0&&index<readers[0].entries.length);
  const through=stops[index], turns=prefix(index);
  const records=[
    {id:'answer',kind:'claim',known:1,data:{by:'Study',text:'How did readers interpret this exchange?'}},
    ...sources(through),
    {id:'prompt',kind:'source',known:through,data:{by:'Study',text:questions[index]}}
  ];
  const citations=new Map();
  for(const [i,r] of readers.entries()){
    const entry=r.entries[index], c=entry.citation, id='reader-'+i;
    // Different spans of one turn have different identities. Reuse an
    // identical span so both readers refer to the same stored evidence.
    const refs=['prompt'];
    if(c){
      const key='s'+c.turn+'-'+c.start+'-'+c.end;
      if(!citations.has(key)){
        records.push({id:key,kind:'derived',known:through,refs:['t'+c.turn],
          data:{by:turns[c.turn-1].by,text:c.quote}});
        citations.set(key,c);
      }
      refs.push(key);
    }
    records.push({id,kind:'reading',known:through,refs,
      data:{about:'answer',by:r.name,text:entry.note}});
  }
  const report=studyReader('independent','main',through,records,new Map(),'record',revision).readings('answer');
  const rows=new Map(report.rows.map(r=>[r.id,r]));
  const accounts=report.accounts.map(({id})=>{
    const row=rows.get(id), slot=Number(id.split('-')[1]);
    return {name:row.by,note:row.text,uncertain:readers[slot].entries[index].uncertain,
      citation:citations.get(row.refs[1])??null};
  });
  return {through,turns,accounts,alignment:group?alignment(accounts.map(a=>a.citation)):null,
    assessment:group?file.assessments[index]:null};
}
