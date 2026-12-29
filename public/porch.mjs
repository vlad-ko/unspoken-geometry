import { studyReader } from './study-reader.mjs';

// Source addresses such as light.1 predate the query grammar. Keep the
// original address for the canvas and a reversible mapping for each view.
const key = id => id.replaceAll('.', '-');
const kind = {turn:'source',span:'derived',reading:'reading',update:'reading',simulation:'derived'};

export function porch(rows, {at, branch, voice, interpret}) {
  const selected = rows.filter(r => (!r.branch || r.branch === branch) &&
    (!r.profile || r.profile === voice) && (interpret || !['reading','update'].includes(r.kind)));
  const original = new Map();
  const records = selected.map(r => {
    const id = key(r.id);
    if (original.has(id)) throw Error('Ambiguous source ID');
    const turn = r.kind === 'span' && original.get(key(r.refs[0]));
    const text = turn ? turn.text.slice(r.start,r.end) :
      r.text ?? r.body ?? r.state ?? 'Synthetic pitch · ' + r.profile;
    const by = turn ? turn.speaker : r.speaker ?? (r.author ? 'Reader ' + r.author : 'Study author');
    original.set(id,r);
    return {id,known:r.at,kind:kind[r.kind],refs:r.refs.map(key),data:{text,by}};
  });

  const path = [at < 5 ? 'opening' : branch, at < 3 ? 'none' : voice, interpret ? 'notes' : 'words'].join('-');
  const read = studyReader('porch',path,at,records,new Map(),
    (at >= 3 && voice !== 'none') || (at >= 5 && branch === 'morning') ? 'hypothetical' : 'record');
  const selectedRows = read.select().rows;
  const visible = selectedRows.map(row => original.get(row.id));
  if (selectedRows.length !== selected.filter(r => r.at <= at).length) {
    throw Error('Incomplete query result');
  }
  const cache = new Map();
  const review = id => read.review(key(id));
  return {
    visible, review, impact:id => read.impact(key(id)),
    phrases(id) {
      if (!cache.has(id)) {
        const spans = review(id).rows.map(r => original.get(r.id)).filter(r => r.kind === 'span');
        cache.set(id,Object.freeze(spans.map(r => r.id)));
      }
      return cache.get(id);
    }
  };
}
