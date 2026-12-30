import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {groups,currentExperiment} from '../public/experiments.mjs';

test('each experiment has a unique route and includes the shared navigation once',()=>{
  const routes=new Set();
  for(const [,entries] of groups) for(const [,href] of entries){
    const url=new URL(href,'https://example.test');
    const route=currentExperiment(url);
    assert.ok(!routes.has(route),route);
    routes.add(route);
    const file=url.pathname==='/'?'index.html':'public'+url.pathname;
    const html=readFileSync(new URL('../'+file,import.meta.url),'utf8');
    assert.equal(html.split('<experiment-nav>').length,2,file);
    assert.match(html,/src="\/experiment-nav.mjs"/);
  }
});
test('reader progress and blind replay resolve to the correct experiment',()=>{
  const route=path=>currentExperiment(new URL(path,'https://example.test'));
  assert.equal(route('/index.html'),'/');
  assert.equal(route('/readings.html?turn=9'),'/readings.html');
  assert.equal(route('/dictionary.html#blind-ride'),route('/dictionary.html#history'));
  assert.notEqual(route('/dictionary.html#endings'),route('/dictionary.html'));
});
