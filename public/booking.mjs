import { studyReader } from './study-reader.mjs';

// These are rules of this fictional scheduler. Synaplicity only evaluates
// the declared dependencies. A hold is a different input, not a missing one.
const rules = new Map([
  ['booking-v1', ([act]) => act === 'book' ? true : null],
  ['release-v1', ([booked, request, time]) =>
    booked && request === 'submit' && time === 'clock' ? true : null],
  ['staffing-v1', ([site, staff]) => site === 'onsite' && staff === 'absent' ? true : null]
]);

export function bookingRecords(turns) {
  const records = [];
  const id = i => 't' + i;
  function derive(key, known, text, refs, rule = null) {
    records.push({id:key, known, kind:'derived', refs,
      data:{text, by:'Scenario rules', rule}});
  }
  for (const row of turns) {
    records.push({id:id(row.i), known:row.i, kind:'source',
      data:{text:row.text, by:row.who, value:row.act}});
    if (row.i === 2) derive('booked',2,'The buyer requested a booking.',['t2'],'booking-v1');
    if (row.i === 9) derive('monday',9,'Monday was released.',['booked','t3','t9'],'release-v1');
    if (row.i === 19) {
      derive('friday',19,'Neither in-house lead can attend.',['t17','t19'],'staffing-v1');
      derive('sole',19,'The vendor is the only listed option.',['monday','friday']);
    }
  }

  return records;
}

export function booking(turns, reply, acceptReport, saved) {
  const at = turns.length;
  const path = at === 1 ? 'opening' : reply;
  const source = new Map(turns.map(row=>['t'+row.i,row]));
  const records = saved?.records ?? bookingRecords(turns);
  const read = studyReader('booking',path,at,records,rules,
    path === 'hold' ? 'hypothetical' : 'record',saved?.revision);
  const result = read.select();
  const evidence = result.rows.filter(r => r.kind === 'source').map(r => source.get(r.id));
  const hasReport = source.has('t19');
  const comparison = hasReport ? read.impact('t19') : null;
  const active = hasReport && !acceptReport ? comparison : result;
  const states = new Map(active.rows.map(r => [r.id,r.after ?? r.state]));
  const supported = key => states.get(key)?.status === 'supported';
  const scheduled = states.has('monday');
  const pendingProof = states.get('t19')?.status === 'withheld';
  return {
    rows:evidence, read, comparison, scheduled, pendingProof,
    pending:supported('booked') && !scheduled,
    released:supported('monday'), blocked:supported('friday'), sole:supported('sole'),
    sources(key) {
      return read.review(key).rows.filter(r => source.has(r.id)).map(r => source.get(r.id).i);
    }
  };
}
