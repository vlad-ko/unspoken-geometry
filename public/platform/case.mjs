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
function prepare(pin, at) {
  const snapshot=store.view(pin);
  return {pin,compare:prepareClaims(snapshot,at), minimum:prepareMinimum(snapshot,at)};
}
const cases = new Map([['main',prepare(original,1)],['backup',prepare(alternate,2)]]);
function scenario(branch) {
  if (!cases.has(branch)) throw new RangeError('Unknown case history');
  return cases.get(branch);
}
export function minimum(request, branch='main') {
  return scenario(branch).minimum(request);
}
export function investigate(without = [], branch='main') {
  const {compare} = scenario(branch);
  if (typeof without === "string" && !sources.some(([id]) => id === without))
    throw new RangeError("Choose one of the listed sources");
  const result = compare({without:Array.isArray(without) ? without : [without]});
  const alibis = result.rows.map(row => ({
    name:people.find(name => name.toLowerCase() === row.id),
    supported:row.after.status === 'supported',
    routes:row.after.via.map(id => id.slice(4)),
    change:row.change
  }));
  return {alibis, result};
}

// All records in this authored case are public. Keep omissions in the
// comparison so a reader can still inspect the document they set aside.
export function evidence(request, branch='main') {
  const {pin,minimum}=scenario(branch);
  const proof=minimum(request);
  const omitted=new Set(request.without);
  const routes=proof.routes.map(({id})=>{
    const route=store.get(pin,id);
    const inputs=route.refs.map(key=>({
      record:store.get(pin,key), omitted:omitted.has(key)
    }));
    return {id,active:proof.active.includes(id),inputs};
  });
  return {proof,routes};
}
