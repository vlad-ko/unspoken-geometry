import test from 'node:test';
import assert from 'node:assert/strict';
import {replay,statement,length} from '../public/position.mjs';

test('one early word varies, the subsequent turns stay fixed',()=>{
  assert.equal(length,19);
  for(let i=1;i<=length;i++){
    const a=statement(i),b=statement(i,'hold');
    if(i===2)assert.equal(a.text.replace('Book','Hold'),b.text);
    else assert.deepEqual(a,b);
    for(const row of [a,b])assert.ok(row.text.slice(row.start,row.end).trim().length);
  }
});

test('all 76 prefixes replay deterministically with no future evidence',()=>{
  for(const reply of ['book','hold'])for(const accepted of [true,false]){
    for(let i=length;i>0;i--){
      const s=replay(i,reply,accepted);
      assert.equal(s.rows.length,i);
      assert.equal(s.remaining,3-Number(reply==='book'&&i>=9)-Number(accepted&&i===19));
      if(i<19)assert.deepEqual(s,replay(i,reply,!accepted));
      if(i===1)assert.deepEqual(s,replay(i,'hold'));
      for(const option of s.options){
        assert.ok(Object.isFrozen(option.refs));
        for(const ref of option.refs)assert.ok(ref>0&&ref<=i);
      }
      for(const [a,b] of s.links)assert.ok(0<a&&a<b&&b<=i);
      assert.deepEqual(s,replay(i,reply,accepted));
    }
  }
});

test('an explicit push and a redirect do not close a route',()=>{
  for(const i of [7,11]){
    assert.equal(replay(i).pressure,true);
    assert.equal(replay(i+1).redirect,true);
    assert.deepEqual(replay(i+1).options,replay(i-1).options);
    assert.ok(replay(i+1).links.some(([from,to,kind])=>from===i&&to===i+1&&kind==='redirects demand'));
  }
});

test('the booking only releases the backup at noon',()=>{
  assert.equal(replay(2).options[1].state,'risk');
  assert.equal(replay(8).options[1].state,'risk');
  assert.equal(replay(9).options[1].state,'closed');
  assert.equal(replay(9,'hold').options[1].state,'open');
  assert.deepEqual(replay(9).options[1].refs,[2,3,9]);
});

test('a sole plan needs two independent paths and a trusted report',()=>{
  const end=replay(19);
  assert.equal(end.sole,true);
  assert.deepEqual(end.grounds,[[2,3,9],[17,19]]);
  for(const s of [replay(18),replay(19,'hold'),replay(19,'book',false)]){
    assert.equal(s.sole,false);assert.deepEqual(s.grounds,[]);
  }
  assert.equal(replay(19,'book',false).options[0].state,'unknown');
  assert.deepEqual(end.options[0],replay(19,'hold').options[0]);
  assert.deepEqual(end.options[1],replay(19,'book',false).options[1]);
  assert.deepEqual(end.rows,replay(19,'book',false).rows);
});

test('invalid assumptions, replies and offsets fail explicitly',()=>{
  for(const i of [0,20,NaN,2.5])assert.throws(()=>replay(i),RangeError);
  assert.throws(()=>replay(2,'pass'),RangeError);
  assert.throws(()=>replay(19,'book','no'),TypeError);
});
