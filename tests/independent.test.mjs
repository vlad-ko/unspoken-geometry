import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {append,cite,compare,decode,limit,prefix,project,revision,stops} from '../public/independent-model.mjs';

const first=(note='They planned to eat together.',citation=cite(1,3,5),name='A')=>
  append(null,name,note,false,citation);
const reopen=value=>decode(JSON.stringify(value));

test('the revision and each visible prefix match the archived script',()=>{
  const source=readFileSync(new URL('../scenes/session.txt',import.meta.url),'utf8');
  const digest=createHash('sha256').update(source).digest('hex').slice(0,16);
  assert.equal(revision,'second-plate-'+digest);
  assert.deepEqual(stops,[6,9,12]);
  stops.forEach((n,i)=>assert.deepEqual(prefix(i).map(t=>t.by+': '+t.text),
    source.trim().split(/\r?\n/).slice(0,n)));
});

test('each answer survives the next disclosure without bringing it back to turn six',()=>{
  const original=first();
  const next=append(original,'','I would change my mind.',false,cite(9));
  const complete=append(next,'','Call before leaving.',true,cite(11));
  assert.deepEqual(project(reopen(complete),0),project(original,0));
  assert.deepEqual(project(reopen(complete),1),project(next,1));
  assert.doesNotMatch(JSON.stringify(project(complete,0)),/Drive safely|eaten already|change my mind|Call before/);
  assert.equal(original.entries.length,1);
  assert.throws(()=>project(original,1));
  assert.throws(()=>append(complete,'','Again',false,null),/complete/);
});

test('an explicit unsure response needs neither a citation nor invented testimony',()=>{
  assert.throws(()=>append(null,'','  ',false,null),/unsure/);
  const unsure=append(null,'','',true,null);
  const report=project(compare(first(),unsure),0);
  assert.deepEqual(report.accounts[1],{name:'Anonymous',note:'',uncertain:true,citation:null});
  assert.equal(report.alignment,'One reader marked a passage');
  assert.equal(project(compare(unsure,first('Unclear',null)),0).alignment,'Neither reader marked a passage');
});

test('exact word boundaries, including punctuation, determine overlap only',()=>{
  const left=first('Stay late.',cite(1,3,4));
  assert.equal(left.entries[0].citation.quote,'“take your');
  for(const [span,relation] of [
    [cite(1,3,4),'Same words'], [cite(1,4,5),'Overlapping words'],
    [cite(1,5),'Different words on one turn'], [cite(6),'Different turns']
  ]){
    const report=project(compare(left,first('Come home.',span,'B')),0);
    assert.equal(report.alignment,relation);
    assert.equal(report.assessment,'Unassessed');
    assert.deepEqual(report.accounts.map(a=>a.citation),[cite(1,3,4),span]);
  }
});

test('only a person decides whether two readings agree, even with identical names',()=>{
  const a=append(first(),'','I was mistaken.',true,null);
  for(const [note,decision] of [['Dinner was for two.','Same reading'],['Max could eat alone.','Different readings']]){
    const b=append(first(note),'','Still unclear.',true,cite(7));
    const pair=compare(a,b);
    assert.equal(project(pair,0).assessment,'Unassessed');
    pair.assessments[0]=decision;
    const restored=reopen(pair);
    assert.equal(project(restored,0).assessment,decision);
    assert.equal(project(restored,1).assessment,'Unassessed');
    assert.deepEqual(restored.readers,[a,b]);
    pair.readers[0].entries[0].note='changed copy';
    assert.notEqual(a.entries[0].note,'changed copy');
  }
});

test('reject duplicate files, incompatible stops, wrong revisions and invalid citations',()=>{
  const a=first(), b=first();
  assert.throws(()=>compare(a,reopen(a)),/copies/);
  assert.throws(()=>compare(a,append(b,'','More',false,null)),/different turns/);
  assert.throws(()=>compare(a,{...b,revision:'old'}),/revision/);
  assert.throws(()=>first('Early',cite(7)),/past/);
  assert.throws(()=>first('x'.repeat(1001)));
  for(const change of [
    r=>r.revision='old', r=>r.entries[0].through=9, r=>r.entries[0].citation.start++,
    r=>r.entries[0].citation.quote='fabricated',r=>r.entries[0].uncertain=1,
    r=>r.entries[0].extra=true, r=>r.entries[0].citation=cite(12)
  ]){
    const pair=compare(a,b);
    change(pair.readers[0]);
    assert.throws(()=>reopen(pair));
  }
  assert.throws(()=>reopen({...compare(a,b),assessments:['automatic']}));
  assert.throws(()=>decode('garbage'),/JSON/);
  assert.throws(()=>decode(' '.repeat(limit+1)),/64 KB/);
});
