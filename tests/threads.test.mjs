import test from 'node:test';
import assert from 'node:assert/strict';
import {scene} from '../public/threads-case.mjs';
function check(a,reply=''){
  const vs=scene(a,reply);
  for(const [index,v] of vs.entries()){
    const available=new Set(a.flatMap((value,i)=>[[[],[0],[1],[0,1]][value].includes(index)?i:-1]));
    const hasRoute=[[0,1],[2]].some(route=>route.every(i=>available.has(i)));
    assert.equal(v.canPlace,hasRoute);
    assert.equal(v.report,reply||null);
  }
  return vs;
}
test('all access assignments, all toggles and public follow-ups',()=>{
  for(let n=0;n<64;n++){
    const a=[n%4,(n>>2)%4,n>>4];
    const original=check(a);
    for(const reply of ['angry','both','joking'])check(a,reply);
    for(let bit=0;bit<6;bit++){
      const i=bit>>1, b=1<<(bit%2);
      a[i]^=b;
      assert.deepEqual(check(a)[1-bit%2],original[1-bit%2]);
      a[i]^=b;
      assert.deepEqual(check(a),original);
    }
  }
});
test('same evidence, no relationship input',()=>{
  for(let i=0;i<3;i++)assert.ok(scene([3,3,3].with(i,0)).every(v=>v.canPlace));
  assert.deepEqual(scene([3,1,1]).map(v=>v.canPlace),[true,false]);
  assert.ok(scene([0,0,0]).every(v=>!v.canPlace));
});
