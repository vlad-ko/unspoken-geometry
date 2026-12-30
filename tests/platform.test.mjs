import test from 'node:test';
import assert from 'node:assert/strict';
import {investigate, sources} from '../public/platform/case.mjs';
import {currentExperiment} from '../public/experiments.mjs';

test('shared links and the original conversation player have distinct routes',()=>{
  const route=path=>currentExperiment(new URL(path,'https://example.test'));
  assert.equal(route('/?without=clock'),'/');
  assert.equal(route('/?study=joke'),'/?study=joke');
  assert.equal(route('/index.html?study=joke'),'/?study=joke');
});

test('all source combinations preserve route identities and the original snapshot',()=>{
  const initial=investigate();
  for(let mask=0;mask<128;mask++){
    const without=sources.filter((_,i)=>mask & (1<<i)).map(([id])=>id);
    const actual=investigate(without);
    const stays=id=>!without.includes(id) && (id==='call'||!without.includes('clock'));
    const expected=[['gate','lift'],['ticket'],['locker'],['cafe','call'],[]].map(arr=>arr.filter(stays));
    assert.deepEqual(actual.alibis.map(a=>a.routes),expected);
    assert.deepEqual(actual.alibis.map(a=>a.supported),expected.map(r=>!!r.length));
    assert.deepEqual(actual.result.without,without);
  }
  assert.deepEqual(investigate(),initial);
});

import {minimum} from '../public/platform/case.mjs';
test('Dee has two equal minimum challenges and one after losing the clock',()=>{
  const answer=minimum({claim:'dee'});
  assert.deepEqual(answer.sets,[['cafe','call'],['call','clock']]);
  for(const set of answer.sets)
    assert.equal(investigate(set).alibis.find(a=>a.name==='Dee').supported,false);
  assert.deepEqual(minimum({claim:'dee',without:['clock']}).sets,[['call']]);
});

test('a separate timestamp helps only when the ticket survives, across both histories',()=>{
  for(let mask=0;mask<128;mask++){
    const without=sources.filter((_,i)=>mask & (1<<i)).map(([id])=>id);
    const main=investigate(without);
    const branch=investigate(without,'backup');
    const expected=main.alibis.map(a=>[...a.routes]);
    if(!without.includes('ticket')) expected[1].push('backup');
    assert.deepEqual(branch.alibis.map(a=>a.routes),expected);
    assert.deepEqual(investigate(without),main);
    assert.notEqual(branch.result.revision,main.result.revision);
    assert.equal(minimum({claim:'ben',without},'backup').revision,branch.result.revision);
  }
  assert.deepEqual(minimum({claim:'ben'},'backup').sets,[['ticket']]);
  assert.deepEqual(minimum({claim:'ben'}).sets,[['clock'],['ticket']]);
  assert.throws(()=>investigate([],'unknown'),RangeError);
});

import {evidence} from '../public/platform/case.mjs';
test('the file distinguishes an omitted source from an assumption on the selected pin',()=>{
  const request={claim:'ben',without:['clock']};
  const original=evidence(request);
  const fork=evidence(request,'backup');
  assert.equal(original.routes.length,1);
  assert.deepEqual(fork.routes.map(r=>r.active),[false,true]);
  assert.deepEqual(fork.routes[0].inputs.map(i=>i.omitted),[false,true]);
  const assumption=fork.routes[1].inputs[1].record;
  assert.equal(assumption.kind,'assumption');
  assumption.data.text='edited';
  assert.notEqual(evidence(request,'backup').routes[1].inputs[1].record.data.text,'edited');
  assert.deepEqual(evidence(request),original);
  assert.deepEqual(evidence({claim:'eli'}).routes,[]);
});

test('studio correction changes only the broadcast route and keeps earlier answers',()=>{
  for(const branch of ['main','backup']) for(let mask=0;mask<128;mask++){
    const without=sources.filter((_,i)=>mask & (1<<i)).map(([id])=>id);
    const before=investigate(without,branch);
    const late=branch+'-late';
    const after=investigate(without,late);
    assert.deepEqual(after.alibis.map(a=>a.routes),before.alibis.map(a=>a.routes.filter(r=>r!=='call')));
    assert.deepEqual(after.update.changes.map(c=>c.id),without.includes('call')?[]:['dee']);
    assert.equal(after.update.delta.right[0].records[0].data.retracts,'call');
    const {proof,routes}=evidence({claim:'dee',without},late);
    assert.equal(proof.revision,after.result.revision);
    assert.deepEqual(proof.sets,without.includes('clock')||without.includes('cafe')?[]:[['cafe'],['clock']]);
    assert.equal(routes.find(r=>r.id==='via-call').inputs[0].withdrawn,true);
    after.withdrawn.length=0;
    assert.deepEqual(investigate([],late).withdrawn,['call']);
    assert.deepEqual(investigate(without,branch),before);
  }
});

import {createEvidenceReader} from '../public/platform/case.mjs';
import {restore} from '../public/vendor/synaplicity/history.mjs';

test('the same inspector can use a pinned batch reader without repeating shared sources',()=>{
  const batches=[];
  const inspect=createEvidenceReader(packet=>{
    const read=restore(packet).prepareGet();
    return (pin,ids)=>{
      batches.push([pin,ids]);
      return ids.map(id=>read(pin,id));
    };
  });
  const request={claim:'ada',without:['clock']};
  assert.deepEqual(inspect(request),evidence(request));
  assert.deepEqual(batches,[[1,['via-gate','via-lift']],[1,['gate','clock','lift']]]);
  for(const branch of ['main','backup','main-late','backup-late'])
    for(const claim of ['ada','ben','cy','dee','eli']){
      const req={claim,without:['clock']};
      assert.deepEqual(inspect(req,branch),evidence(req,branch));
    }
});

import {createRouteInspector} from '../public/platform/case.mjs';
test('one expansion per nonempty proof preserves order, omissions and editions',()=>{
  let calls=0;
  const inspect=createRouteInspector(packet=>{
    const read=restore(packet).prepareGet();
    return (pin,ids)=>{
      calls++;
      const routes=ids.map(id=>read(pin,id));
      const keys=new Set(routes.flatMap(route=>route.refs));
      return [...routes,...Array.from(keys,id=>read(pin,id))];
    };
  });
  for(const branch of ['main','backup','main-late','backup-late'])
    for(const claim of ['ada','ben','cy','dee','eli']){
      const req={claim,without:['clock']};
      const before=calls;
      assert.deepEqual(inspect(req,branch),evidence(req,branch));
      assert.equal(calls-before,claim==='eli'?0:1);
    }
  const malformed=createRouteInspector(()=>()=>[]);
  assert.throws(()=>malformed({claim:'ada'}),/order/);
});
