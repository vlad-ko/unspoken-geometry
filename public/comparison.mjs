// Only this adapter knows the file format and the two paths of the study.
import {history,restore} from './vendor/synaplicity/history.mjs';
import {bookingRecords} from './booking.mjs';
import {statement,length,variations} from './position.mjs';

const format = 'room-to-move/v1';
const replies = ['book','hold'];
export const limit = 128 * 1024;

function build() {
  const log = history('booking','turn');
  const opening = log.append({path:'book',parent:null,records:bookingRecords([statement(1)])});
  for (const path of replies) {
    const turns = Array.from({length:length-1},(_,i)=>statement(i+2,path));
    log.append({path,parent:opening,records:bookingRecords(turns)});
  }
  return log;
}

function position({at,reply,proof,premise,plan,since,variation}) {
  if (!Number.isInteger(at) || at < 1 || at > length || !replies.includes(reply) ||
      (variation!==undefined && (typeof variation!=='string' || !Object.hasOwn(variations,variation))) ||
      (since!==undefined && (!Number.isInteger(since) || since<1 || since>at)) ||
      typeof proof !== 'boolean' || ![0,1,2].includes(plan) ||
      !Array.from({length:at},(_,i)=>'t'+(i+1)).includes(premise))
    throw Error('Unknown study position');
  return {at,reply,proof,premise,plan,...(since===undefined?{}:{since}),
    ...(variation===undefined?{}:{variation})};
}

function comparison(log) {
  return Object.freeze({
    snapshot(at,reply) {
      // Both paths inherit the same first turn. Never expose the other reply.
      const {records,revision} = log.view(at === 1 ? 1 : log.head(reply));
      return {records:records.filter(row=>row.known<=at),revision};
    },
    encode(cursor) {
      return JSON.stringify({format,cursor:position(cursor),history:log});
    }
  });
}

export function newComparison() {return comparison(build());}

// Restore only this fictional edition. Rules, quote ranges and display
// labels belong to the study and have to agree with the saved record.
function same(a,b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' ||
      Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length &&
    keys.every(k=>Object.hasOwn(b,k) && same(a[k],b[k]));
}

export function reopen(text) {
  if (typeof text !== 'string' || text.length > limit) throw Error('Invalid study file');
  const data = JSON.parse(text);
  if (data?.format !== format || !same(build().toJSON(),data.history))
    throw Error('Incompatible study edition');
  return {cursor:position(data.cursor),study:comparison(restore(data.history))};
}
