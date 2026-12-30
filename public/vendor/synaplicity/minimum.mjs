import {reader} from './query.mjs';

// Compile through the regular reader so visibility, disclosure and references
// come from the same authorized snapshot as the comparison.
export function prepareMinimum(view, asOf) {
  const {rows,revision}=reader(()=>view)({
    dataset:'snapshot',path:'main',asOf,select:['id','kind','refs','rule']
  });
  const index=new Map(rows.map(row=>[row.id,row]));
  const cache=new Map();
  const unavailable=()=>{ throw new Error('Unavailable in this view'); };

  function routesFor(claim) {
    if (index.get(claim)?.kind!=='claim') unavailable();
    if (cache.has(claim)) return cache.get(claim);
    const routes=index.get(claim).refs.map(id=>{
      const seen=new Set([id]), sources=[];
      for (const key of seen) {
        const row=index.get(key);
        if (row.kind==='reading'||row.rule)
          throw new TypeError('Minimum search requires explicit positive dependencies');
        if (row.kind==='source') sources.push(key);
        for (const ref of row.refs) seen.add(ref);
      }
      return Object.freeze({id,sources:Object.freeze(sources.sort())});
    });
    cache.set(claim,Object.freeze(routes));
    return routes;
  }

  return function minimum({claim,without=[],fixed=[],maxStates=4096}) {
    if (!Number.isSafeInteger(maxStates)||maxStates<1) throw new RangeError('Invalid search budget');
    if (!Array.isArray(without)||!Array.isArray(fixed)) throw new TypeError('Expected source lists');
    const omitted=new Set(without), protectedIds=new Set(fixed);
    for (const id of [...omitted,...protectedIds]) {
      if (index.get(id)?.kind!=='source') unavailable();
      if (omitted.has(id)&&protectedIds.has(id)) throw new RangeError('Cannot remove a fixed source');
    }
    const routes=routesFor(claim);
    const active=routes.filter(r=>!r.sources.some(s=>omitted.has(s)));
    const choices=active.map(r=>r.sources.filter(s=>!protectedIds.has(s)))
      .sort((a,b)=>a.length-b.length);
    let states=0;
    const result=(status,size,sets)=>({revision,asOf,claim,without:[...omitted],fixed:[...protectedIds],
      routes,active:active.map(r=>r.id),status,size,sets,states});
    if (!choices.length) return result('already-open',0,[]);
    if (!choices[0].length) return result('protected',null,[]);

    // Every solution must hit the first uncovered route. Expand one level
    // at a time and return every tie only after checking the whole level.
    let level=[[]];
    states=1;
    while (level.length) {
      const matches=[], pending=[];
      for (const chosen of level) {
        const set=new Set(chosen);
        const missed=choices.find(route=>!route.some(id=>set.has(id)));
        if (!missed) matches.push(chosen);
        else pending.push([chosen,missed]);
      }
      if (matches.length) return result('minimum',matches[0].length,matches);
      const next=new Map();
      for (const [chosen,missed] of pending) for (const id of missed) {
        const candidate=[...chosen,id].sort();
        const key=JSON.stringify(candidate);
        if (next.has(key)) continue;
        if (states>=maxStates) return result('budget',null,[]);
        next.set(key,candidate);
        states++;
      }
      level=[...next.values()];
    }
    throw new Error('Unexpected empty search');
  };
}
