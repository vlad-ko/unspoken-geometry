import {reader} from './query.mjs';
import {normalize} from './language.mjs';

const format = 'synaplicity/history-v1';
function check(ok, message = 'Invalid history') {
  if (!ok) throw new Error(message);
}
function fields(value, names) {
  check(value && Object.getPrototypeOf(value) === Object.prototype &&
    Object.keys(value).every(k => names.includes(k) && value[k] !== undefined), 'Unexpected history fields');
}

// Hold new IDs separately until every reference in the batch has passed.
function validateRows(records, earliest, existing) {
  const pending = new Map();
  const kindOf = id => pending.get(id) ?? existing.get(id);
  check(Array.isArray(records) && records.length > 0, 'Empty revision');
  for (const row of records) {
    fields(row,['id','known','kind','refs','occurred','data']);
    const {id,known,kind,occurred,data,refs=[]} = row;
    check(Number.isSafeInteger(known) && known >= earliest && known <= 999999999,
      'Disclosures must be in order');
    earliest = known;
    check(occurred == null || Number.isSafeInteger(occurred));
    fields(data,['by','text','rule','value','requires','supports','about','retracts']);
    check(typeof id === 'string' && /^[a-z][a-z0-9-]{0,39}$/.test(id) && !kindOf(id),
      'Invalid or duplicate record ID');
    check(['source','assumption','derived','reading','claim'].includes(kind));
    check(typeof data.text === 'string' && typeof data.by === 'string');
    if ('value' in data) check(data.value === null || Number.isFinite(data.value) ||
      ['boolean','string'].includes(typeof data.value));
    if (data.rule != null) check(kind === 'derived' && typeof data.rule === 'string' && data.rule);
    if ('requires' in data) check(Array.isArray(data.requires) && Array.from(data.requires).every(kindOf),
      'Missing disclosure requirement');
    check(Array.isArray(refs) && new Set(refs).size === refs.length &&
      Array.from(refs).every(key => kindOf(key) && kindOf(key) !== 'claim'), 'Missing or invalid premise');
    check(['derived','reading'].includes(kind) ? refs.length > 0 : !refs.length);
    check(!('supports' in data && 'about' in data));
    for (const k of ['supports','about']) {
      if (k in data) check(kind !== 'claim' && kindOf(data[k]) === 'claim', 'Unknown claim');
    }
    if ('retracts' in data)
      check(kind==='source' && kindOf(data.retracts)==='source', 'Expected earlier source');
    pending.set(id,kind);
  }
}

// Revisions start at one within each history. A fork shares a prefix by ID.
export function history(dataset, unit) {
  normalize({dataset,path:'root',asOf:0,select:['id']});
  check(typeof unit === 'string' && unit.trim().length > 0);
  const commits = [];
  const heads = new Map();
  const indexes = new Map();

  function at(revision) {
    check(Number.isSafeInteger(revision) && revision > 0 && revision <= commits.length,
      'Unknown revision');
    return commits[revision - 1];
  }
  function chain(revision) {
    const batches = [];
    while (revision !== null) {
      const batch = at(revision);
      batches.push(batch.records);
      revision = batch.parent;
    }
    return batches.reverse().flat();
  }
  // One append-only index per path. Each link captures the precise
  // revision inherited from its parent, even if that parent grows later.
  function pathIndex(previous, parent) {
    return {local:new Map(), inherited:previous ? indexes.get(previous.path) : null, parent};
  }
  function lookup(index, id, limit = Infinity) {
    for (let part=index; part; part=part.inherited) {
      const entry = part.local.get(id);
      if (entry && entry.revision <= limit) return entry.row;
      limit = part.parent;
    }
  }
  function append(input) {
    fields(input,['path','parent','records']);
    const {path,parent,records} = input;
    normalize({dataset,path,asOf:0,select:['id']});
    const first = commits.length === 0;
    const fork = !first && !heads.has(path);
    if (first) check(parent === null, 'Root requires a null parent');
    else if (!fork) check(heads.get(path) === parent, 'Stale path revision');
    const previous = first ? null : at(parent);
    const batch = structuredClone(records);
    const index = indexes.get(path) ?? pathIndex(previous,parent);
    validateRows(batch, previous?.records.at(-1).known ?? 0, {get:id=>lookup(index,id)?.kind});
    const start = fork ? batch[0].known : previous?.start ?? 0;
    const mode = fork ? 'hypothetical' : previous?.mode ?? 'record';
    for (const row of batch) index.local.set(row.id,{row,revision:commits.length+1});
    indexes.set(path,index);
    const revision = commits.push({path,parent,records:batch,start,mode});
    heads.set(path,revision);
    return revision;
  }
  // Trusted raw access, just like commit() and view(). No disclosure filtering.
  function get(revision, id) {
    const {path} = at(revision);
    check(typeof id === 'string', 'Expected a record ID');
    const row = lookup(indexes.get(path), id, revision);
    return row ? structuredClone(row) : null;
  }
  // Commit numbers strictly decrease on both walks. Stop before copying
  // anything in the common prefix. Preserve both sides of sibling ID reuse.
  function diff(left,right) {
    at(left);
    at(right);
    const a=[], b=[];
    while (left!==right) {
      if (left>right) { a.push(left); left=at(left).parent; }
      else { b.push(right); right=at(right).parent; }
    }
    const changes=ids=>ids.reverse().map(revision=>({revision,...commit(revision)}));
    return {common:left,left:changes(a),right:changes(b)};
  }

  // Trusted host only. A later notice can itself be retracted. Resolve
  // backwards so only still-active notices suppress earlier sources.
  function withdrawals(revision, asOf) {
    at(revision);
    check(Number.isSafeInteger(asOf) && asOf>=0,'Expected disclosure time');
    const excluded=new Set();
    for (let pin=revision;pin!==null;) {
      const batch=at(pin);
      for (let i=batch.records.length-1;i>=0;i--) {
        const row=batch.records[i];
        if (row.known<=asOf && row.data.retracts && !excluded.has(row.id))
          excluded.add(row.data.retracts);
      }
      pin=batch.parent;
    }
    return [...excluded];
  }

  // Optional index for repeated reads across a fixed set of revisions.
  // Each record belongs to a subtree. Intervals for one ID cannot overlap
  // because append rejects duplicate IDs along a path.
  function prepareGet() {
    const size=commits.length;
    const children=Array.from({length:size+1},()=>[]);
    for (let i=1;i<=size;i++) children[at(i).parent??0].push(i);
    const start=new Array(size+1), end=new Array(size+1), entries=new Map();
    const stack=[0];
    let clock=0;
    while (stack.length) {
      const pin=stack.pop();
      if (pin<0) { end[-pin]=clock; continue; }
      if (pin) {
        start[pin]=++clock;
        stack.push(-pin);
        for (const row of at(pin).records) {
          if (!entries.has(row.id)) entries.set(row.id,[]);
          entries.get(row.id).push({pin,row});
        }
      }
      for (const child of children[pin]) stack.push(child);
    }
    return function read(pin,id) {
      check(Number.isSafeInteger(pin)&&pin>0&&pin<=size,'Unknown prepared revision');
      check(typeof id==='string','Expected a record ID');
      const list=entries.get(id);
      if (!list) return null;
      const key=start[pin];
      let lo=0, hi=list.length;
      while (lo<hi) {
        const mid=Math.floor((lo+hi)/2);
        if (start[list[mid].pin]<=key) lo=mid+1;
        else hi=mid;
      }
      const hit=list[lo-1];
      return hit && key<=end[hit.pin] ? structuredClone(hit.row) : null;
    };
  }
  function view(revision, {rules = new Map(), allow = () => true} = {}) {
    const {path,mode,start} = at(revision);
    return {dataset,path,unit,mode,start,revision:dataset+'@'+revision,
      records:structuredClone(chain(revision)),rules:new Map(rules),allow};
  }
  function query(revision, options) {
    const snapshot = view(revision,options);
    return reader((name,path) =>
      name === dataset && path === snapshot.path ? snapshot : null);
  }
  function commit(revision) {
    const {path,parent,records} = at(revision);
    return {path,parent,records:structuredClone(records)};
  }
  function toJSON() {
    return {format,dataset,unit,commits:commits.map((_,i)=>commit(i+1))};
  }
  return Object.freeze({append,commit,get,prepareGet,diff,withdrawals,view,query,toJSON,head:path=>heads.get(path) ?? null,
    get size(){return commits.length;}});
}

export function restore(packet) {
  fields(packet,['format','dataset','unit','commits']);
  check(packet.format === format && Array.isArray(packet.commits),'Unknown history format');
  const store = history(packet.dataset,packet.unit);
  for (const entry of packet.commits) store.append(entry);
  return store;
}
