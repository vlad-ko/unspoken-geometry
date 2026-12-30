// The case author supplies the alibis and their dependencies.
// Each route needs all its inputs. Any surviving route supports an alibi.
import {prepareClaims} from '../vendor/synaplicity/query.mjs';

export const people = ['Ada', 'Ben', 'Cy', 'Dee', 'Eli'];
export const sources = [
  ['clock', 'Station clock', 'Every station device took its time from this clock.'],
  ['gate', 'Gate scan', 'Ada entered the north terminal.'],
  ['lift', 'Lift camera', 'Ada appeared in the north lift.'],
  ['ticket', 'Ticket machine', 'Ben bought a fare in the north hall.'],
  ['locker', 'Locker log', 'Cy opened a locker in the north hall.'],
  ['cafe', 'Café camera', 'Dee appeared in the north café.'],
  ['call', 'Live broadcast', 'An independently timed live interview places Dee across town from the vault.'],
];
export const routes = [
  ['Ada', 'gate'], ['Ada', 'lift'], ['Ben', 'ticket'],
  ['Cy', 'locker'], ['Dee', 'cafe'], ['Dee', 'call']
];
const by = 'Case file';
const records = [
  ...people.map(name => ({id:name.toLowerCase(), kind:'claim', known:1,
    data:{by, text:name + ' was elsewhere at 21:10'}})),
  ...sources.map(([id, label, text]) => ({id, kind:'source', known:1, data:{by:label,text}})),
  ...routes.map(([name, id]) => ({
    id:'via-' + id, kind:'derived', known:1,
    refs:id === 'call' ? [id] : [id, 'clock'],
    data:{by, text:name + ' has a timed alibi via ' + id, supports:name.toLowerCase()}
  }))
];
import {history} from '../vendor/synaplicity/history.mjs';
import {prepareMinimum} from '../vendor/synaplicity/minimum.mjs';

const store = history('platform','disclosure');
const original = store.append({path:'main', parent:null, records});
const alternate = store.append({path:'backup', parent:original, records:[
  {id:'timestamp',kind:'assumption',known:2,
    data:{by:'What if',text:'A separate clock confirms the time on Ben’s ticket.'}},
  {id:'via-backup',kind:'derived',known:2,refs:['ticket','timestamp'],
    data:{by,text:'Ben has independent timing for the ticket',supports:'ben'}}
]});
export const view = store.view(original);
function update(path,parent) {
  return store.append({path,parent,records:[{
    id:'correction',known:3,kind:'source',
    data:{by:'Studio correction',retracts:'call',
      text:'The interview aired at 21:10, but it was recorded that afternoon. The studio has withdrawn its live confirmation.'}
  }]});
}
function prepare(pin, at) {
  const snapshot=store.view(pin);
  const withdrawn=store.withdrawals(pin,at);
  return {pin,withdrawn,compare:prepareClaims(snapshot,at), minimum:prepareMinimum(snapshot,at)};
}
const cases = new Map([['main',prepare(original,1)],['backup',prepare(alternate,2)]]);
for (const [name,pin] of [['main',original],['backup',alternate]]) {
  cases.set(name+'-late',{...prepare(update(name,pin),3),earlier:cases.get(name)});
}
function scenario(branch) {
  if (!cases.has(branch)) throw new RangeError('Unknown case history');
  return cases.get(branch);
}
export function minimum(request, branch='main') {
  const state=scenario(branch);
  return state.minimum({...request,without:combine(request.without,state.withdrawn)});
}
function combine(ids=[],withdrawn) {
  if (!Array.isArray(ids)) throw new TypeError('Expected source list');
  return [...new Set([...ids,...withdrawn])];
}
export function investigate(without = [], branch='main') {
  const {compare,withdrawn,pin,earlier} = scenario(branch);
  if (typeof without === "string" && !sources.some(([id]) => id === without))
    throw new RangeError("Choose one of the listed sources");
  const temporary=typeof without==='string'?[without]:without;
  const result=compare({without:combine(temporary,withdrawn)});
  const alibis = result.rows.map(row => ({
    name:people.find(name => name.toLowerCase() === row.id),
    supported:row.after.status === 'supported',
    routes:row.after.via.map(id => id.slice(4)),
    change:row.change
  }));
  if (!withdrawn.length) return {alibis,result,withdrawn:[...withdrawn]};
  const delta=store.diff(earlier.pin,pin);
  const before=earlier.compare({without:temporary});
  const changes=result.rows.flatMap(row=>{
    const previous=before.rows.find(old=>old.id===row.id).after;
    if (previous.via.length===row.after.via.length) return [];
    return [{id:row.id,from:previous.via.length,to:row.after.via.length}];
  });
  return {alibis,result,withdrawn:[...withdrawn],update:{delta,changes}};
}

// All records in this authored case are public. Keep omissions in the
// comparison so a reader can still inspect the document they set aside.
function inspector(readMany,expand) {
  return function evidence(request, branch='main') {
    const {pin,withdrawn}=scenario(branch);
    const proof=minimum(request,branch);
    const omitted=new Set(proof.without);
    const ids=proof.routes.map(route=>route.id);
    if (!ids.length) return {proof,routes:[]};
    // A backend can return the ordered routes and their distinct direct
    // premises in one operation, without taking over support evaluation.
    const bundle=expand?.(pin,ids);
    const routes=bundle?bundle.slice(0,ids.length):readMany(pin,ids);
    const keys=[...new Set(routes.flatMap(route=>route.refs))];
    const records=bundle?bundle.slice(ids.length):readMany(pin,keys);
    if(bundle && (routes.length!==ids.length || records.length!==keys.length ||
        routes.some((row,i)=>row.id!==ids[i]) || records.some((row,i)=>row.id!==keys[i])))
      throw new Error('Unexpected evidence order');
    const inputs=new Map(keys.map((key,i)=>[key,records[i]]));
    return {proof,routes:routes.map(({id,refs})=>({
      id,active:proof.active.includes(id),
      inputs:refs.map(key=>({
        record:inputs.get(key), omitted:omitted.has(key), withdrawn:withdrawn.includes(key)
      }))
    }))};
  };
}
export const evidence=inspector((pin,ids)=>ids.map(id=>store.get(pin,id)));

// Test an alternative record reader on a detached copy of this public case.
// The engine still computes the proof and resolves withdrawals on the same pin.
export function createEvidenceReader(build) {
  return inspector(build(store.toJSON()));
}

export function createRouteInspector(build) {
  return inspector(null,build(store.toJSON()));
}
