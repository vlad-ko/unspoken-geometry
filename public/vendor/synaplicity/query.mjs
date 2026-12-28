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

// The host binds the dataset version, scope and rule registry. Query text
// cannot supply callbacks, adjust the grant, or access a live store directly.
export function reader(resolve, {fullScan = false} = {}) {
  return input => {
    const q = typeof input === 'string' ? parse(input) : normalize(input);
    const view = resolve(q.dataset,q.path,q.asOf);
    if (!view || q.asOf < view.start) unavailable();
    const {revision,unit,mode,records,allow,rules} = view;
    const {rows,ordered,next} = graph(records,q.asOf,allow);
    const omit = q.record ?? q.without;
    const target = q.claim ?? omit;
    if (target && !rows.has(target)) unavailable();
    const review = q.claim && reach(q.claim, id => {
      const row = rows.get(id);
      return [...row.refs,...row.context];
    });
    const affected = omit && reach(omit, id => next.get(id) || []);
    const before = new Map(), after = new Map();
    for (const row of ordered) {
      if (review && !review.has(row.id)) continue;
      const initial = evaluate(row,before,rules);
      before.set(row.id,initial);
      if (!omit) continue;
      if (row.id === omit) after.set(row.id,state('withheld'));
      else if (fullScan || affected.has(row.id)) after.set(row.id,evaluate(row,after,rules));
      else after.set(row.id,initial);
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
    return {version:1,request:q,revision,unit,mode,rows:results};
  };
}
