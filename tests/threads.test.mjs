import {test} from 'node:test';
import assert from 'node:assert/strict';
import {snapshot,ledger,project,paths,support,alternatives} from '../public/threads.mjs';
const note=(v,id)=>v.notes.find(n=>n.id===id);

test('late context stays out of earlier views',()=>{
  for(let at=1;at<=4;at++){
    const original=snapshot({at});
    assert.deepEqual(original,snapshot({at,branch:'morning'}));
    assert.equal(original.byId.tea?.when,at<4?undefined:'One month earlier');
    assert.equal(original.byId.timer,undefined);
    assert.equal(original.byId.mug,undefined);
    if(at<3)assert.deepEqual(original,snapshot({at,voice:'rise'}));
  }
});

test('an update can weaken one inference without weakening another',()=>{
  const week=snapshot(),after=snapshot({branch:'morning'});
  assert.equal(note(week,'awake').state,'qualified');
  assert.equal(note(after,'awake').state,'unchanged');
  assert.equal(week.byId.later,undefined);
  assert.equal(after.byId.automatic,undefined);
  assert.deepEqual(note(week,'invite'),note(after,'invite'));
  assert.equal(note(week,'invite').state,'recalled');
  assert.equal(note(snapshot({at:4}),'invite').state,'proposed');
  assert.equal(note(snapshot({at:4}),'awake').state,'proposed');
});

test('paths are reversible and do not multiply the evidence',()=>{
  const view=snapshot(),before=JSON.stringify(view);
  const all=paths(view,'together');
  const spans=support(view,'together');
  assert.ok(all.length>spans.length);
  for(const route of all)assert.equal(view.byId[route.at(-1)].kind,'turn');
  assert.ok(alternatives(view,'together').some(a=>a.id==='doubt'&&a.overlap.includes('okay.0')));
  for(let i=0;i<10;i++)project(view);
  assert.equal(JSON.stringify(view),before);
  assert.throws(()=>{ledger[0].at=6});
});

test('the voice intervention cannot label emotion or change a quote',()=>{
  const base=snapshot(),rise=snapshot({voice:'rise'}),fall=snapshot({voice:'fall'});
  assert.equal(base.pitch,null);
  assert.notDeepEqual(rise.pitch.samples,fall.pitch.samples);
  assert.deepEqual(rise.notes,base.notes);
  assert.deepEqual(project(fall),project(rise));
  const off=snapshot({interpret:false});
  assert.equal(off.notes.length,0);
  assert.deepEqual(off.turns,base.turns);
  assert.deepEqual(off.spans,base.spans);
});

test('every phrase and path resolves without future records on every replay',()=>{
  for(let at=1;at<=6;at++)for(const branch of ['week','morning'])
    for(const voice of ['none','rise','fall'])for(const interpret of [true,false]){
      const v=snapshot({at,branch,voice,interpret});
      assert.equal(v.turns.length,at);
      for(const p of v.spans)assert.ok(v.byId[p.refs[0]].text.includes(p.text)&&p.text.length>0);
      for(const n of v.notes){
        assert.ok(support(v,n.id).length>0);
        for(const r of paths(v,n.id))for(const id of r)assert.ok(v.byId[id].at<=n.at);
      }
    }
});
test('invalid ledgers fail explicitly',()=>{
  assert.throws(()=>snapshot({at:7}));
  assert.throws(()=>snapshot({},[{id:'a',at:1,refs:['a']}]),/Cycle/);
  assert.throws(()=>snapshot({},[{id:'a',at:1,refs:['b']}]),/Missing/);
  assert.throws(()=>snapshot({},[{id:'a',at:1,refs:['b']},{id:'b',at:2,refs:[]}]),/Future/);
});
