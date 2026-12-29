// Renderer-independent visual channels. Values are supplied by scenario rules.
// null means unknown, never zero. Selection and layout are not model inputs.
export function projectChannels(dictionary, snapshot) {
  const ids = new Set();
  return Object.freeze(dictionary.map(def => {
    if (typeof def.id !== 'string' || !def.id || ids.has(def.id))
      throw new TypeError('Invalid or duplicate channel id');
    ids.add(def.id);
    const {value, sources = []} = def.read(snapshot);
    if (value !== null && typeof value !== 'boolean' &&
        typeof value !== 'string' && !Number.isFinite(value))
      throw new TypeError('Invalid channel value: ' + def.id);
    if (!Array.isArray(sources) || sources.some(s => typeof s !== 'string' || !s))
      throw new TypeError('Invalid source ids: ' + def.id);
    return Object.freeze({id:def.id, label:def.label, unit:def.unit ?? '',
      encoding:def.encoding, limit:def.limit, value,
      sources:Object.freeze([...new Set(sources)])});
  }));
}

// Compare only like-for-like projections. Callers retain the original snapshots.
export function compareChannels(before, after) {
  if (before.length !== after.length) throw new TypeError('Different dictionaries');
  const prior = new Map(before.map(c => [c.id,c]));
  return Object.freeze(after.map(c => {
    const old = prior.get(c.id);
    if (!old || ['label','unit','encoding','limit'].some(k => old[k] !== c[k]))
      throw new TypeError('Different dictionaries');
    const changed = old.value !== c.value;
    const evidenceChanged = old.sources.length !== c.sources.length ||
      old.sources.some(s => !c.sources.includes(s));
    return Object.freeze({id:c.id, before:old.value, after:c.value,
      changed, evidenceChanged, sources:c.sources});
  }));
}
