import { booking } from './booking.mjs';
const queries = new WeakMap();
export function inspectBooking(view) { return queries.get(view); }
// An authored negotiation, not a parser. Quoted spans are source addresses.
// Pressure tags describe wording. Only explicit scenario rules change a route.
export const plans=Object.freeze(['Friday · in-house','Monday · in-house','Friday · vendor']);
const script=[
 ['I need a decision right now. Can I book Friday?', 'right now', 'Deadline pressure','A demand for speed. The buyer has made no commitment.', 'push'],
 ['Book Friday.', 'Book','Booking requested','The booking puts Monday at risk when the calendar rolls over. All three plans still exist.', 'book'],
 ['I’ll send the request to scheduling.', 'send the request','Request forwarded','A request has left the call. The calendar has not changed yet.', 'submit'],
 ['Before we discuss cost, who can run the cutover?', 'who can run','A change of subject','The buyer asks about staffing before accepting a price.','check'],
 ['Our crew is free on Friday for an extra $8,000.', '$8,000','A price on the table','The price is a quote. Nobody has agreed to pay it.','quote'],
 ['We usually use our own people.', 'our own people','Preference stated','A preference leaves the vendor option open.','preference'],
 ['Then give me a name before noon.', 'before noon','A second deadline','The seller asks for a name. No staffing rule has been established.','push'],
 ['Which qualifications do you actually need?', 'Which qualifications','The buyer redirects','The buyer asks for a criterion without promising a name.','check'],
 ['It’s noon. The scheduling calendar just rolled over.', 'rolled over','The calendar changes','The calendar processes the earlier request.','clock'],
 ['Let’s look at the staffing requirements.', 'staffing requirements','Back to the work','The buyer separates the staffing question from the scheduling decision.','check'],
 ['Just approve our crew now and we’re done.', 'approve our crew now','A push to close','This is a request to approve an expense. It changes no plan by itself.','push'],
 ['Which requirement would rule out our team?', 'Which requirement','A sidestep','The buyer asks for a testable condition. No concession has been made.','check'],
 ['We need someone who can authorize a rollback.', 'authorize a rollback','A requirement surfaces','A role is named. We still need to know who can fill it.','role'],
 ['Dana and Jules can both do that.', 'Dana and Jules','Two candidates','Either person could cover the role. Their schedules are still unknown.','candidates'],
 ['Dana is available on Monday.', 'available on Monday','A staffing clue','Staff availability and a reserved date are separate conditions.','monday'],
 ['Could the lead sign off remotely on Friday?', 'remotely','A possible escape','The buyer tests whether physical presence is necessary.','check'],
 ['The rollback lead has to be on site.', 'has to be on site','A condition narrows','Remote sign-off is excluded. Friday still works if either lead can attend.','onsite'],
 ['Can either lead be there on Friday?', 'either lead','The decisive question','The buyer asks whether the on-site condition can be met.','check'],
 ['Neither lead can be there Friday. Shall I add our crew for $8,000?', 'Neither lead can be there Friday','A staffing constraint','The seller reports that both leads are unavailable. The fee remains an offer.','absent']
];
const hold=['Hold Friday.','Hold','A temporary hold','A hold reserves Friday without releasing the Monday backup. No additional cost has been accepted.','hold'];
function frozen(o){
  if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(frozen);Object.freeze(o)}
  return o;
}
frozen(script);frozen(hold);
export const length=script.length;
// Each variation adds one sentence to the same buyer reply. The action
// that drives the scheduling and staffing rules stays exactly the same.
export const variations = frozen({original:0,early:10,question:16,late:16});
export function statement(i,reply='book',variation='original'){
  if(typeof variation!=='string'||!Object.hasOwn(variations,variation))throw RangeError('Unknown variation');
  if(!Number.isInteger(i)||i<1||i>length||!['hold','book'].includes(reply))throw RangeError('Invalid turn or reply');
  const [text,phrase,title,reason,act]=i===2&&reply==='hold'?hold:script[i-1];
  if(i===variations[variation]){
    const question=variation==='question';
    const words=question?'Did we lose Monday?':'Monday’s gone.';
    return frozen({i,who:'Buyer',text:words+' '+text,start:0,end:words.length,
      title:question?'The buyer asks about Monday':'The buyer says Monday is gone',
      reason:question?'The question leaves the buyer’s conclusion open.':
        reply==='book'?'The statement agrees with the calendar. The buyer may have noticed earlier.':
        'The buyer says Monday is gone, but the hold kept it available.',
      act,variation});
  }
  const start=text.indexOf(phrase);
  if(start<0)throw Error('Missing source');
  return frozen({i,who:i%2?'Vendor':'Buyer',text,start,end:start+phrase.length,title,reason,act});
}
// Rules operate on visible moves only. Each dependency has a role in the derivation.
// The speaker's final report can be treated as unverified without altering the script.
export function replay(at,reply='book',acceptReport=true,history=null,variation='original'){
  statement(at,reply,variation);
  if(typeof acceptReport!=='boolean')throw TypeError('Expected a boolean for the report');
  const turns=Array.from({length:at},(_,i)=>statement(i+1,reply,variation));
  const session=booking(turns,reply,acceptReport,history?.snapshot(at,reply));
  const {rows,pending,released,blocked,pendingProof,sole,scheduled:schedule}=session;
  const move=key=>rows.find(r=>r.act===key)?.i;
  const request=move('book')||move('hold'), submit=move('submit'),clock=move('clock');
  const onsite=move('onsite'),absent=move('absent');
  const options=[
    {name:plans[0],state:blocked?'closed':pendingProof?'unknown':'open',
      why:blocked?'Both leads are reported absent and remote approval is ruled out.':pendingProof?'The vendor’s attendance claim still needs verification.':onsite?'An on-site lead is required. Availability is unknown.':'No evidence yet rules out the buyer’s own crew on Friday.',
      refs:absent?session.sources("friday"):onsite?session.sources("t17"):[]},
    {name:plans[1],state:released?'closed':pending?'risk':'open',
      why:released?'The submitted booking released the backup at noon.':pending?'Booking is reversible until noon. Monday is still in play.':request?'The hold keeps the Monday backup available.':'Monday starts as a backup.',
      refs:schedule?session.sources("monday"):[request,submit].filter(Boolean)},
    {name:plans[2],state:'open',why:move('quote')?'The vendor quoted $8,000. The buyer has not accepted.':'The vendor is a possible supplier. No price yet.',
      refs:[move('quote')].filter(Boolean)}
  ];
  const row=rows.at(-1);
  const remaining=options.filter(r=>r.state!=='closed').length;
  const links=[];
  for(const [i,r] of rows.entries()){
    if(r.act==='check'&&rows[i-1]?.act==='push')links.push([i,r.i,'redirects demand']);
  }
  if(submit)links.push([request,submit,'sent']);
  if(schedule)links.push([submit,clock,released?'released backup':'kept backup']);
  if(onsite)links.push([onsite-1,onsite,'answered']);
  if(absent)links.push([absent-1,absent,'answered']);
  if(absent)links.push([onsite,absent,acceptReport?'rules out own crew':'requires verification']);
  // A shared result is a conjunction of two independent paths. No edge
  // from the early booking to the leads' availability is implied.
  const grounds=sole?[options[1].refs,options[0].refs]:[];
  const result=frozen({at,row,rows,options,remaining,pressure:row.act==='push',redirect:row.act==='check'&&rows.at(-2)?.act==='push',
    links,grounds,sole,pendingProof,scheduled:schedule,released});
  queries.set(result,session);
  return result;
}
