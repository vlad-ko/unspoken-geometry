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
export const view = {revision:'platform-v1', unit:'disclosure', start:1, mode:'record',
  records, rules:new Map(), allow:() => true};
const compare = prepareClaims(view, 1);

export function investigate(without = []) {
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

import {prepareMinimum} from '../vendor/synaplicity/minimum.mjs';
export const minimum = prepareMinimum(view, 1);
