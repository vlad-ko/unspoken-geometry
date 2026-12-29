// The host fixes the scenario and the disclosure boundary for a single render.
// No user credentials, server or mutable global cursor are involved.
import { reader } from './vendor/synaplicity/query.mjs';

export function studyReader(dataset, path, at, records, rules = new Map(), mode = 'record', revision = dataset + '-v1') {
  const request = {dataset, path, asOf:at};
  const view = {
    revision, unit:dataset === 'porch' ? 'disclosure' : 'turn',
    start:1, mode, records, rules, allow:() => true
  };
  const run = reader((name, branch, cutoff) =>
    name === dataset && branch === path && cutoff === at ? view : null);
  return {
    select:() => run({...request, select:['id','kind','known','text','by','refs','state']}),
    first:firstSupport => run({...request, firstSupport}),
    readings:readings => run({...request, readings}),
    review:claim => run({...request, claim}),
    timeline:since => run({...request, since}),
    changes:without => run({...request, without, select:['id','known','text','refs','change'],
      where:{field:'change',value:'unchanged',negate:true}}),
    impact:record => run({...request, record})
  };
}
