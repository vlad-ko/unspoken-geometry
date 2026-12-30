import test from 'node:test';
import assert from 'node:assert/strict';
import {projectChannels, compareChannels} from '../public/visual-channels.mjs';

const dictionary = [{id:'plans',label:'Available plans',unit:'plans',
  encoding:'blue extent',limit:'Not a measure of emotion',
  read:s=>({value:s.plans,sources:s.refs})}];
const project = (plans,refs=['t2']) => projectChannels(dictionary,{plans,refs});

test('unknown is distinct from zero',()=>{
  assert.equal(compareChannels(project(null),project(0))[0].changed,true);
});
test('selection and layout cannot affect this projection',()=>{
  const a=projectChannels(dictionary,{plans:3,refs:['t2'],seed:1,selected:'a'});
  const b=projectChannels(dictionary,{plans:3,refs:['t2'],seed:2,selected:'b'});
  assert.deepEqual(a,b);
});
test('changed outcome and changed evidence are separate',()=>{
  const a=project(3);
  const b=project(1,['t2','t9']);
  assert.deepEqual(compareChannels(a,b)[0],{id:'plans',before:3,after:1,
    changed:true,evidenceChanged:true,sources:['t2','t9']});
  assert.equal(compareChannels(a,project(3,['t3']))[0].changed,false);
  assert.equal(compareChannels(a,project(3,['t3']))[0].evidenceChanged,true);
});
test('projections own their evidence arrays',()=>{
  const refs=['t2','t2'];
  const a=project(3,refs);
  refs.push('t9');
  assert.deepEqual(a[0].sources,['t2']);
  assert.ok(Object.isFrozen(a[0].sources));
});
test('reject incompatible dictionary and invalid values',()=>{
  assert.throws(()=>compareChannels(project(3),[]),TypeError);
  assert.throws(()=>project(NaN),TypeError);
  assert.throws(()=>projectChannels([...dictionary,...dictionary],{plans:3,refs:[]}),TypeError);
});
