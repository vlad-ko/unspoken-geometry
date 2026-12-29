// Version 1. Both the parser and the structured API end here.
const id = {type: 'string', pattern: '^[a-z][a-z0-9-]{0,39}$'};
const common = {
  dataset: id, path: id,
  asOf: {type: 'integer', minimum: 0, maximum: 999999999}
};
const fields = ['id','kind','known','occurred','text','by','refs','rule','state'];
const delta = ['before','after','change'];
const whereFields = ['id','kind','change'];
const object = (properties, required = Object.keys(properties)) =>
  ({type:'object', properties, required, additionalProperties:false});

export const requestSchema = {
  oneOf: [
    object({...common, since:common.asOf}),
    object({...common, firstSupport:id, without:id}, [...Object.keys(common),'firstSupport']),
    object({...common, readings:id}),
    object({...common, claim:id}),
    object({...common, record:id}),
    ...[false,true].map(compare => {
      const select = {type:'array', minItems:1, uniqueItems:true,
        items:{enum:columns(compare)}};
      const where = object({
        field:{enum:whereFields.filter(f => compare || f !== 'change')}, value:id,
        negate:{const:true}
      }, ['field','value']);
      const props = {...common, select, ...(compare ? {without:id} : {})};
      return object({...props, where}, Object.keys(props));
    })
  ]
};

function columns(compare) {
  return compare ? [...fields.slice(0,-1), ...delta] : fields;
}

function requireThat(ok, message) {
  if (!ok) throw new SyntaxError(message);
}

function validId(value) {
  return typeof value === 'string' && new RegExp(id.pattern).test(value);
}

function exact(value, names) {
  requireThat(value && Object.getPrototypeOf(value) === Object.prototype &&
    Object.keys(value).length === names.length &&
    names.every(k => Object.hasOwn(value,k)), 'Unexpected or missing fields');
}

export function normalize(input) {
  requireThat(input && typeof input === 'object', 'Expected a query object');
  const {dataset,path,asOf} = input;
  requireThat(validId(dataset) && validId(path), 'Invalid dataset or path');
  requireThat(Number.isSafeInteger(asOf) && asOf >= 0 && asOf <= common.asOf.maximum,
    'Expected an integer cutoff from 0 to 999999999');
  const q = {dataset,path,asOf};
  if (Object.hasOwn(input,'since')) {
    exact(input,[...Object.keys(q),'since']);
    const {since} = input;
    requireThat(Number.isSafeInteger(since) && since >= 0 && since <= asOf,
      'Expected an integer baseline from 0 through the final cutoff');
    return {...q,since};
  }
  for (const key of ['claim','record','firstSupport','readings']) {
    if (Object.hasOwn(input,key)) {
      requireThat(validId(input[key]), 'Invalid target');
      q[key] = input[key];
      if (key === 'firstSupport' && Object.hasOwn(input,'without')) {
        requireThat(validId(input.without), 'Invalid record');
        q.without = input.without;
      }
      exact(input,Object.keys(q));
      return q;
    }
  }
  const compare = Object.hasOwn(input,'without');
  const options = columns(compare);
  requireThat(Array.isArray(input.select), 'Expected a field list');
  const select = Array.from(input.select);
  requireThat(select.length && select.length === new Set(select).size &&
    select.every(f => options.includes(f)), 'Choose distinct fields from ' + options.join(', '));
  q.select = select;
  if (compare) {
    requireThat(validId(input.without), 'Invalid record');
    q.without = input.without;
  }
  if (Object.hasOwn(input,'where')) {
    const negative = Object.hasOwn(input.where ?? {},'negate');
    exact(input.where,negative ? ['field','value','negate'] : ['field','value']);
    if (negative) requireThat(input.where.negate === true, 'Expected negate to be true');
    const {field,value} = input.where;
    requireThat(whereFields.includes(field) && options.includes(field) && validId(value),
      'Expected id, kind or a comparison change and a quoted identifier');
    q.where = {field,value};
    if (negative) q.where.negate = true;
  }
  exact(input,Object.keys(q));
  return q;
}

export function parse(text) {
  requireThat(typeof text === 'string' && text.length <= 4096,'Expected at most 4096 characters');
  const tokens = text.match(/<>|[A-Za-z0-9-]+|'[a-z][a-z0-9-]*'|[^\s]/g) || [];
  let i = 0;
  function accept(word) {
    if (tokens[i]?.toUpperCase() !== word) return false;
    i++;
    return true;
  }
  const need = word => requireThat(accept(word), 'Expected ' + word + ' at token ' + (i+1));
  const take = () => tokens[i++];
  const q = {};
  function cutoff() {
    const n = take();
    requireThat(/^(0|[1-9][0-9]{0,8})$/.test(n), 'Invalid cutoff');
    return Number(n);
  }
  const changes = accept('CHANGES');
  if (changes) need('IN');
  else if (accept('SELECT')) {
    q.select = [];
    if (!accept('*')) {
      do { q.select.push(take()?.toLowerCase()); } while (accept(','));
    }
    need('FROM');
  } else {
    if (accept('REVIEW')) q.claim = take();
    else if (accept('IMPACT')) q.record = take();
    else if (accept('READINGS')) {
      need('FOR');
      q.readings = take();
    } else if (accept('FIRST')) {
      need('SUPPORT');
      need('FOR');
      q.firstSupport = take();
    } else throw new SyntaxError('Start with SELECT, REVIEW, READINGS, IMPACT, FIRST SUPPORT or CHANGES');
    need('IN');
  }
  q.dataset = take();
  need('ON');
  q.path = take();
  if (changes) {
    need('BETWEEN');
    q.since = cutoff();
    need('AND');
  } else {
    need('AS');
    need('OF');
  }
  q.asOf = cutoff();
  if ((q.select || q.firstSupport) && accept('WITHOUT')) q.without = take();
  if (q.select?.length === 0) q.select = columns(Boolean(q.without));
  if (q.select && accept('WHERE')) {
    const field = take()?.toLowerCase();
    const negative = accept('<>');
    if (!negative) need('=');
    const raw = take();
    requireThat(/^'[a-z][a-z0-9-]*'$/.test(raw), 'Quote the filter value with single quotes');
    q.where = {field, value:raw.slice(1,-1)};
    if (negative) q.where.negate = true;
  }
  accept(';');
  requireThat(i === tokens.length, 'Expected the end of one statement');
  return normalize(q);
}

export function format(input) {
  const q = normalize(input);
  if (q.since !== undefined) {
    return 'CHANGES IN ' + q.dataset + ' ON ' + q.path + ' BETWEEN ' + q.since + ' AND ' + q.asOf;
  }
  const start = q.select ? 'SELECT ' + q.select.join(', ') + ' FROM ' :
    q.readings ? 'READINGS FOR ' + q.readings + ' IN ' :
    q.firstSupport ? 'FIRST SUPPORT FOR ' + q.firstSupport + ' IN ' :
    (q.record ? 'IMPACT ' + q.record : 'REVIEW ' + q.claim) + ' IN ';
  return start + q.dataset + ' ON ' + q.path + ' AS OF ' + q.asOf +
    (q.without ? ' WITHOUT ' + q.without : '') +
    (q.where ? ' WHERE ' + q.where.field + (q.where.negate ? " <> '" : " = '") + q.where.value + "'" : '');
}
