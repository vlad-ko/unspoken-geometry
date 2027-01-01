// Finite research helper. Caller supplies permitted, deterministic observations.
// Each world has {answer:boolean, values:boolean[], weight:positive integer}.
export function choose(worlds, costs, budget, greedy=false) {
  if(!worlds.length || worlds.length>30 || !Number.isInteger(budget) || budget<0 ||
    !costs.every(x=>Number.isInteger(x)&&x>0) ||
    !worlds.every(w=>Number.isSafeInteger(w.weight)&&w.weight>0&&typeof w.answer==='boolean'&&
      w.values.length===costs.length&&w.values.every(x=>typeof x==='boolean')) ||
    !Number.isSafeInteger(worlds.reduce((n,w)=>n+w.weight,0))) throw Error('invalid finite model');
  const mask=fn=>worlds.reduce((m,w,i)=>m|(fn(w)?1<<i:0),0);
  const yes=mask(w=>w.answer), full=(1<<worlds.length)-1;
  const bits=costs.map((_,i)=>mask(w=>w.values[i]));
  const cache=new Map(), masses=new Map();
  let splits=0;
  function mass(m){
    if(!masses.has(m)) masses.set(m,worlds.reduce((s,w,i)=>s+((m>>i)&1)*w.weight,0));
    return masses.get(m);
  }
  const settled=m=>!(yes&m)||!(~yes&m);
  const immediate=m=>settled(m)?mass(m):0;
  function solve(m,b) {
    if(settled(m)||b===0) return {score:immediate(m)};
    const key=b+'-'+m;
    if(cache.has(key)) return cache.get(key);
    let best=null;
    for(let i=0;i<bits.length;i++){
      const cost=costs[i], a=m&~bits[i], z=m&bits[i];
      if(!a||!z||cost>b) continue;
      splits++;
      const now=immediate(a)+immediate(z);
      const score=greedy ? now/cost : b===cost ? now :
        solve(a,b-cost).score+solve(z,b-cost).score;
      if(!best || score>best.score || (score===best.score && cost<best.cost))
        best={i,score,cost};
    }
    // Greedy breaks zero-gain ties by lower cost, then input order.
    if(best && (greedy || best.score>0)){
      const {i,cost}=best;
      const no=solve(m&~bits[i],b-cost), yes=solve(m&bits[i],b-cost);
      best={i,score:no.score+yes.score,no,yes};
    } else best={score:0};
    cache.set(key,best);
    return best;
  }
  const plan=solve(full,budget);
  return {plan,total:mass(full),splits};
}
