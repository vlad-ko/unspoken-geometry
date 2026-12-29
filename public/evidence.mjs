import {format} from './vendor/synaplicity/language.mjs';

const make = (name, text, cls) => {
  const element = document.createElement(name);
  if (text) element.textContent = text;
  if (cls) element.className = cls;
  return element;
};

// The preview below compares against the same unedited path every time.
// It never stacks a new omission on top of an earlier one.
export function inspector(root, pause) {
  const style = make('style', `
    .impact{margin:18px 0;padding:18px 21px;border:1px solid #35374f;border-radius:14px;background:#131524}
    .impact .badge{color:#b3acf0;text-transform:uppercase;letter-spacing:1.6px;font:600 11px/1.5 monospace}
    .impact .ask{display:flex;align-items:center;gap:9px 18px;flex-wrap:wrap;margin:7px 0 10px}
    .impact label{font:normal 23px/1.2 Georgia,serif;letter-spacing:-.4px}
    .impact select{min-width:0;max-width:100%;font:14px/1.45 system-ui;background:#20223a;color:#eeeaff;
      padding:9px 10px;border:1px solid #515575;border-radius:8px;cursor:pointer;text-overflow:ellipsis}
    .impact .answer{font:14px/1.5 system-ui;color:#e6e7f3;margin-top:7px}
    .impact .source{font:14px/1.5 system-ui;color:#acb4ce}
    .impact .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
    .impact .chips:empty{display:none}
    .impact .chips button{padding:7px 11px;border-radius:8px;color:#ffdc9d;font-size:13px;
      background:#ffcb8110;border:1px solid #735e43;text-align:left}
    .impact .chips button:hover{background:#ffcb8125}
    .impact details{margin:10px 0 0;padding:0;border:0}
    .impact summary{padding:4px 0;cursor:pointer;color:#bcb4f4;font-size:13px}
    .impact pre{padding:13px;white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto;
      background:#0a0d17;color:#b4dbfa;border-radius:9px;font:12px/1.5 monospace}
    .impact code{display:block;font:13px/1.6 monospace;overflow-wrap:anywhere;color:#92d5f6;margin:10px 0}
    @media(max-width:560px){.impact{padding:14px}.impact select{width:100%;font-size:16px}}
  `);
  document.head.append(style);
  root.className = 'impact';
  const ask = make('div',null,'ask');
  const label = make('label','What depends on this line?');
  const menu = make('select');
  menu.id = 'premise';
  label.htmlFor = menu.id;
  ask.append(label,menu);
  const source = make('p',null,'source');
  const answer = make('p',null,'answer');
  answer.setAttribute('aria-live','polite');
  const chips = make('div',null,'chips');
  const details = make('details');
  const command = make('code');
  const json = make('pre');
  json.tabIndex = 0;
  details.append(make('summary','Inspect the query and JSON'), command, json);
  details.ontoggle = () => {if (details.open) pause();};
  const trail = make('div');
  const switchView = make('button');
  let full = false;
  root.append(make('div','Synaplicity  /  Evidence check','badge'),ask,source,trail,answer,chips,details);

  return ({sources, focus, run, explain, follow, trace}) => {
    menu.replaceChildren();
    for (const {id,label} of sources) menu.add(new Option(label,id));
    menu.value = focus;
    if (menu.selectedIndex < 0) menu.selectedIndex = 0;
    function display() {
      const report = run(menu.value);
      const target = report.rows.find(r => r.change === 'withheld');
      const {description,links} = explain(report.rows);
      source.textContent = 'Set aside for this check · ' + target.by + ' · “' + target.text + '”';
      answer.textContent = description;
      chips.replaceChildren();
      for (const {id,title} of links) {
        const button = make('button',title+' ›');
        button.onclick = () => follow(id);
        chips.append(button);
      }
      const compact = trace?.(trail, menu.value);
      if (compact) details.insertBefore(switchView,command);
      function showQuery() {
        const visible = full || !compact ? report : compact;
        switchView.textContent = full ? 'Show affected rows only' : 'Show full impact';
        command.textContent = format(visible.request);
        json.textContent = JSON.stringify(visible,null,2);
        json.scrollTop = 0;
      }
      switchView.onclick = () => { full = !full; showQuery(); };
      showQuery();
    }
    menu.onchange = () => { pause(); display(); };
    display();
  };
}

export function planCheck(rows) {
  const links = [];
  const descriptions = [];
  for (const [key,index,name] of [['monday',1,'Monday'],['friday',0,'Friday with the buyer’s team']]) {
    const line = rows.find(row => row.id === key);
    if (!line) continue;
    if (line.change === 'lost') {
      descriptions.push('The evidence no longer rules out ' + (index ? 'Monday' : 'the buyer’s team on Friday') + '.');
      links.push({id:index,title:'Trace ' + (index ? 'Monday' : 'Friday')});
    } else if (line.after.status === 'supported') {
      descriptions.push(name + ' stays closed.');
    } else if (key === 'monday') descriptions.push('Nothing in this check rules out Monday.');
  }
  if (rows.some(r => r.id === 'stated' && r.change === 'lost')) {
    descriptions.push('The record loses the buyer’s explicit statement. The schedule stays the same.');
  }
  if (rows.some(r => r.id === 'sole' && r.change === 'lost')) {
    descriptions.push('We can no longer say the vendor is the only choice.');
  }
  if (rows.some(r => r.id === 'booked' && r.change === 'lost') && !rows.some(r => r.id === 'monday')) {
    descriptions.push('The risk to Monday loses its basis. No plan has closed yet.');
  }
  if (!descriptions.length) descriptions.push('No plan has closed by this turn. Setting this line aside leaves the count unchanged.');
  return {description:descriptions.join(' '),links};
}

export function readingCheck(rows, notes) {
  const changed = new Set(rows.filter(r => r.change === 'review').map(r => r.id));
  const links = notes.filter(n => changed.has(n.id)).map(n => ({id:n.id,title:n.title}));
  const description = !notes.length ? 'There are no visible interpretations to check.' :
    !links.length ? 'No visible reading cites this line yet.' :
    (links.length === 1 ? 'One reading needs another look.' : links.length+' readings need another look.') +
    ' Open a reading to follow the words behind it.';
  return {description,links};
}
