import {parse, normalize} from './language.mjs';

function unavailable() { throw new Error('Unavailable in this view'); }

function check(ok) {
  if (!ok) throw new Error('Invalid host snapshot');
}

// Input order is append order. Supporting arguments may arrive after the claim.
// Claims are terminal questions in v1. Ordinary derivations may be chained.
function graph(snapshot, asOf, allow) {
  const rows = new Map(), claims = [], ordered = [], next = new Map();
  const seen = new Set();
  for (const item of snapshot) {
    if (item.known > asOf || !allow(item.id)) continue;
    const {id, kind, known, occurred = null, refs = [], data} = item;
    check(!seen.has(id) && Number.isInteger(known) && Array.isArray(refs));
    check(typeof id === 'string' && /^[a-z][a-z0-9-]{0,39}$/.test(id));
    check(occurred === null || Number.isInteger(occurred));
    check(new Set(refs).size === refs.length);
    seen.add(id);
    // Withhold a dependent row in full if even one required input is hidden.
    // A question can mention a source without taking it as a premise.
    if (refs.some(ref => !rows.has(ref)) ||
        data.requires?.some(ref => !rows.has(ref))) continue;
    check(refs.every(ref => rows.get(ref).kind !== 'claim'));
    const {text, by, rule = null, value = null, supports, about} = data;
    check(typeof text === 'string' && typeof by === 'string');
    check(rule === null || (kind === 'derived' && typeof rule === 'string'));
    check(value === null || ['string','boolean'].includes(typeof value) || Number.isFinite(value));
    check(['source','assumption','derived','claim','reading'].includes(kind));
    check(['derived','reading'].includes(kind) ? refs.length > 0 : refs.length === 0);
    const target = supports ?? about;
    if (target !== undefined) {
      if (!rows.has(target)) continue;
      check(rows.get(target).kind === 'claim' && kind !== 'claim' && !(supports && about));
    }
    const row = {id,kind,known,occurred,text,by,refs:[...refs],rule,value,context:[]};
    rows.set(id,row);
    if (target) rows.get(target)[supports ? 'refs' : 'context'].push(id);
    if (kind === 'claim') claims.push(row);
    else ordered.push(row);
  }
  ordered.push(...claims);
  for (const row of ordered) {
    for (const ref of row.refs) {
      if (!next.has(ref)) next.set(ref,[]);
      next.get(ref).push(row.id);
    }
  }
  return {rows,ordered,next};
}

function reach(start, links) {
  const visited = new Set(), stack = [start];
  while (stack.length) {
    const id = stack.pop();
    if (visited.has(id)) continue;
    visited.add(id);
    for (const ref of links(id)) stack.push(ref);
  }
  return visited;
}

const state = (status, via = [], value = null) => ({status,via,value});

function evaluate(row, previous, rules) {
  const inputs = row.refs.map(id => previous.get(id));
  const via = row.refs.filter((id,i) => inputs[i].status === 'supported');
  if (row.kind === 'claim') {
    if (via.length) return state('supported',via);
    if (inputs.some(s => s.status === 'needs-review')) return state('needs-review');
    return state(inputs.length ? 'unsupported' : 'unresolved');
  }
  if (row.kind === 'reading' || inputs.some(s => s.status === 'needs-review')) {
    return state('needs-review');
  }
  if (via.length !== inputs.length) return state('unsupported');
  if (!row.rule) return state('supported',via,row.value);
  const apply = rules.get(row.rule);
  if (!apply) return state('needs-review');
  const value = apply(inputs.map(s => s.value));
  if (value === null) return state('unsupported');
  check(['string','boolean'].includes(typeof value) || Number.isFinite(value));
  return state('supported',via,value);
}

function difference(before, after, touched) {
  if (after.status === 'withheld') return 'withheld';
  if (!touched) return 'unchanged';
  // Removing a pending interpretation can leave a claim with no support.
  // Neither side had an active route, but the question still changed.
  if (after.status === 'needs-review' || before.status === 'needs-review') return 'review';
  if (before.status === 'supported' && after.status === 'unsupported') return 'lost';
  if (before.via.length !== after.via.length) return 'fewer-routes';
  return 'unchanged';
}

// In this append-only model, only terminal claims can acquire new links.
// Build each claim's visible prefix as we go. The final graph already knows
// its later arguments, which must stay out of the earlier events.
function timeline(rows, rules, since) {
  const events = [], values = new Map(), targets = new Map();
  const dirty = new Set(), previous = new Map();
  let tick = since;
  function record(row) {
    const {id,refs,context,value,...metadata} = row;
    const state = evaluate(row,values,rules);
    if (row.kind !== 'claim') values.set(id,state);
    const after = {state,refs:[...refs],context:[...context]};
    if (tick > since) {
      events.push({id,...metadata,at:tick,before:previous.get(id) ?? null,after});
    }
    if (row.kind === 'claim') previous.set(id,after);
  }
  function finish() {
    for (const claim of dirty) record(claim);
    dirty.clear();
  }
  let last = -Infinity;
  for (const row of rows.values()) {
    check(row.known >= last);
    last = row.known;
    if (row.known > tick) {
      finish();
      tick = row.known;
    }
    if (row.kind === 'claim') {
      const claim = {...row,refs:[],context:[]};
      for (const field of ['refs','context']) {
        for (const id of row[field]) targets.set(id,{claim,field});
      }
      dirty.add(claim);
    } else {
      record(row);
      const link = targets.get(row.id);
      if (link) {
        link.claim[link.field].push(row.id);
        dirty.add(link.claim);
      }
    }
  }
  finish();
  return events;
}

// Terminal claims collect alternatives. Every other supported row uses
// fixed, earlier premises, so its support begins at its own disclosure.
// Restrict output to complete routes available at the earliest legal cutoff.
function firstProof(target, rows, states, start) {
  const result = states.get(target);
  if (result.status !== 'supported') return {firstAt:null,rows:[]};
  const row = rows.get(target);
  let firstAt = row.known;
  let roots = result.via;
  if (row.kind === 'claim') {
    const time = id => rows.get(id).known;
    firstAt = roots.reduce((t,id)=>Math.min(t,time(id)),Infinity);
    roots = roots.filter(id=>time(id)<=Math.max(start,firstAt));
  }
  firstAt = Math.max(start,firstAt);
  const links = id => id===target ? roots : states.get(id).via;
  const keep = reach(target,links);
  const proof = [];
  for (const [id,item] of rows) {
    if (!keep.has(id)) continue;
    const {value,...data}=item;
    const via=links(id);
    proof.push({...data,refs:[...via],context:[],state:{...states.get(id),via:[...via]}});
  }
  return {firstAt,rows:proof};
}

// List direct interpretations in disclosure order. Evidence can itself
// include a reading, so distinguish the direct accounts from their citations.
function readingsFor(target,rows) {
  const claim = rows.get(target);
  if (claim?.kind !== 'claim') unavailable();
  const supports = new Set(claim.refs), about = new Set(claim.context);
  const accounts = [];
  for (const {id,kind} of rows.values()) {
    if (kind !== 'reading') continue;
    if (supports.has(id)) accounts.push({id,relation:'supports'});
    else if (about.has(id)) accounts.push({id,relation:'about'});
  }
  const keep = reach(target,id => id === target
    ? accounts.map(account=>account.id) : rows.get(id).refs);
  // The claim itself may name other routes which are outside this projection.
  keep.delete(target);
  return {accounts,keep};
}

// The host binds the dataset version, scope and rule registry. Query text
// cannot supply callbacks, adjust the grant, or access a live store directly.
export function reader(resolve, {fullScan = false} = {}) {
  return input => {
    const q = typeof input === 'string' ? parse(input) : normalize(input);
    const view = resolve(q.dataset,q.path,q.asOf);
    if (!view || (q.since ?? q.asOf) < view.start) unavailable();
    const {revision,unit,mode,records,allow,rules} = view;
    const {rows,ordered,next} = graph(records,q.asOf,allow);
    if (q.since !== undefined) {
      return {version:1,request:q,revision,unit,mode,rows:timeline(rows,rules,q.since)};
    }
    const omit = q.record ?? q.without;
    const trace = q.claim ?? q.firstSupport;
    const target = trace ?? omit;
    if ((trace && !rows.has(trace)) || (omit && !rows.has(omit))) unavailable();
    if (q.firstSupport) {
      let previous = -Infinity;
      for (const row of rows.values()) {
        check(row.known >= previous);
        previous = row.known;
      }
    }
    const group = q.readings && readingsFor(q.readings,rows);
    const review = group ? group.keep : trace && reach(trace, id => {
      const row = rows.get(id);
      return q.firstSupport ? row.refs : [...row.refs,...row.context];
    });
    const affected = !q.firstSupport && omit && reach(omit, id => next.get(id) || []);
    const before = new Map(), after = new Map();
    for (const row of ordered) {
      if (review && !review.has(row.id)) continue;
      // FIRST SUPPORT needs only the surviving proof. Never run a rule
      // on a premise the caller has set aside.
      if (q.firstSupport) {
        before.set(row.id,row.id === omit ? state('withheld') : evaluate(row,before,rules));
        continue;
      }
      const initial = evaluate(row,before,rules);
      before.set(row.id,initial);
      if (!omit) continue;
      if (row.id === omit) after.set(row.id,state('withheld'));
      else if (fullScan || affected.has(row.id)) after.set(row.id,evaluate(row,after,rules));
      else after.set(row.id,initial);
    }
    if (q.firstSupport) {
      return {version:1,request:q,revision,unit,mode,...firstProof(target,rows,before,view.start)};
    }
    const results = [];
    for (const [id,row] of rows) {
      if (review && !review.has(id)) continue;
      const base = before.get(id);
      const change = omit && difference(base,after.get(id),affected.has(id));
      if (q.where) {
        const {field, value, negate} = q.where;
        const equal = (field === 'change' ? change : row[field]) === value;
        if (negate ? equal : !equal) continue;
      }
      if (q.select) {
        const selected = {};
        for (const key of q.select) {
          if (key === 'state' || key === 'before') selected[key] = base;
          else if (key === 'after') selected[key] = after.get(id);
          else if (key === 'change') selected[key] = change;
          else selected[key] = row[key];
        }
        results.push(selected);
      } else {
        const {value,...result} = row;
        if (omit) Object.assign(result,{before:base,after:after.get(id),change});
        else result.state = base;
        results.push(result);
      }
    }
    const response = {version:1,request:q,revision,unit,mode,rows:results};
    if (group) response.accounts = group.accounts;
    return response;
  };
}

// Prepare one already-authorized view. Capture the dependency graph and
// evaluate the unmodified state once. Callers replace this handle on any
// change to the revision, permissions, rules or disclosure boundary.
export function prepareClaims(view, asOf) {
  check(Number.isSafeInteger(asOf) && asOf >= view.start);
  const {rows, ordered, next} = graph(view.records, asOf, view.allow);
  const rules = new Map(view.rules);
  const revision = view.revision;
  const base = new Map();
  const claims = [];
  for (const row of ordered) {
    const result = evaluate(row, base, rules);
    Object.freeze(result.via);
    base.set(row.id, Object.freeze(result));
    if (row.kind === 'claim') claims.push(row);
  }
  return function compare({without = []} = {}) {
    if (!Array.isArray(without)) throw new TypeError('Expected an array of source IDs');
    const changed = new Set();
    const after = new Map();
    for (const id of without) {
      if (rows.get(id)?.kind !== 'source') unavailable();
      changed.add(id);
      after.set(id, state('withheld'));
    }
    // Set iteration also visits newly added entries. A diamond reaches
    // its join only once. Evaluate the union in dependency order.
    for (const id of changed) {
      for (const dependent of next.get(id) ?? []) changed.add(dependent);
    }
    const current = {get: id => after.get(id) ?? base.get(id)};
    if (changed.size) {
      for (const row of ordered) {
        if (changed.has(row.id) && !after.has(row.id))
          after.set(row.id, evaluate(row, current, rules));
      }
    }
    return {revision, asOf, without:[...new Set(without)], rows:claims.map(({id}) => {
      const before = base.get(id), result = current.get(id);
      return {id,before,after:result,change:difference(before,result,changed.has(id))};
    })};
  };
}
