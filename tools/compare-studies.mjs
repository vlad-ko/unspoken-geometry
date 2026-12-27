// Run from the project root with a directory containing the original study modules.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import * as porch from '../public/threads.mjs';
import * as booking from '../public/position.mjs';

const dir = process.argv[2];
if (!dir) throw Error('Expected the directory containing the earlier threads.mjs and position.mjs');
const baseline = name => import(pathToFileURL(resolve(dir,name+'.mjs')).href);
const oldPorch = await baseline('threads');
const oldBooking = await baseline('position');

const picture = (module,cfg) => {
  const v = module.snapshot(cfg);
  return [v,module.project(v),v.notes.map(n=>module.support(v,n.id).map(s=>s.id))];
};
let views=0, plans=0;
for (let at=1;at<=6;at++) for (const branch of ['week','morning'])
  for (const voice of ['none','rise','fall']) for (const interpret of [true,false]) {
    const cfg={at,branch,voice,interpret};
    assert.deepEqual(picture(porch,cfg),picture(oldPorch,cfg),JSON.stringify(cfg));
    views++;
  }
for (const reply of ['book','hold']) for (const accept of [false,true])
  for (let at=1;at<=19;at++) {
    assert.deepEqual(booking.replay(at,reply,accept),oldBooking.replay(at,reply,accept),
      JSON.stringify({at,reply,accept}));
    plans++;
  }
console.log(views,'porch views and',plans,'negotiation views match.');
