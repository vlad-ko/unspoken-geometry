import {people,sources,evidence,investigate} from './case.mjs';
import {field} from './field.mjs';

const $ = id => document.getElementById(id);
const root = $('root');
root.innerHTML = `
<main class="platform">
  <header><span>Unspoken Geometry <b>/</b> Case 01</span>
    <button id="build" aria-haspopup="dialog">&lt;/&gt; How was this built?</button>
  </header>
  <h1>What if one of them lied?</h1>
  <p class="lead">At 21:10 a courier was killed in the south vault. Five people had keys. <br>
  Four initially have alibis. <span id="puzzle">Can you reopen three by questioning <em>one source?</em></span><span id="variant" hidden>What changes if Ben’s ticket has independent timing?</span></p>
  <section aria-label="Alibis">
    <div id="people"></div>
    <p id="detail"></p>
    <details id="file" hidden><summary>Read the evidence</summary><div id="reports"></div></details>
    <div id="challenge" hidden>
      <button id="reveal" aria-expanded="false" aria-controls="options">What would reopen this alibi?</button>
      <div id="options" hidden></div>
    </div>
  </section>
  <section class="desk">
    <div class="tools"><h2>Set evidence aside</h2>
      <button id="undo">Undo</button><button id="reset">Reset</button></div>
    <div id="sources"></div>
    <div id="outcome" aria-live="polite" aria-atomic="true">
      <strong id="count"></strong><span id="answer"></span>
    </div>
    <label id="alternative" hidden><input type="checkbox" id="backup"> What if a separate clock confirmed the time on Ben’s ticket?</label>
    <div id="bulletin">
      <button id="edition" aria-pressed="false"></button>
      <div id="notice" aria-live="polite"></div>
    </div>
  </section>
  <footer><span>Fictional case · An open alibi says nothing about guilt.</span>
    <button id="motion"></button><button id="share">Copy link</button>
    <a href="/dictionary.html#history">Try Shared history ↗</a></footer>
  <input id="copy" readonly hidden aria-label="Link to this comparison">
  <dialog id="inspect" aria-labelledby="heading">
    <button id="close">Close ×</button><h2 id="heading">How was this built?</h2>
    <p>Each gold orbit is one surviving route to an alibi. Blue means at least one route survives. Pink means none does. The folds are decorative.</p>
    <p>A separate timestamp is a hypothetical branch of the original file. It still needs the ticket. The author supplied the dependencies. Synaplicity evaluates them. The field redraws from the returned claims.</p>
    <h3>Run this comparison</h3><pre id="query"></pre>
    <p>Try the snippet in the browser console on this page. Edit the source IDs to run a new comparison.</p>
    <details><summary>See the exact response</summary><pre id="result"></pre></details>
    <p><a href="/platform/case.mjs">Case data</a> · <a href="/platform/field.mjs">Renderer</a> · <a href="https://github.com/vlad-ko/synaplicity/blob/66498c75ff6bcbfa564613007817b830d243a672/docs/prepared.md">Engine quick start</a></p>
  </dialog>
</main>`;

const sourceMap = new Map(sources.map(([id,name,text])=>[id,{name,text}]));
const params = new URLSearchParams(location.search);
const removed = new Set(params.getAll('without').filter(id=>sourceMap.has(id)));
let branch = params.get('branch')==='backup'?'backup':'main';
let late=params.get('edition')==='late';
const undo = [];
let selected = people.includes(params.get('person')) ? params.get('person') : null;
const cards = people.map(name => {
  const card = document.createElement('button');
  card.innerHTML='<canvas aria-hidden="true"></canvas><strong></strong><span></span>';
  card.querySelector('strong').textContent=name;
  card.onclick=()=>{ selected=selected===name?null:name; render(); };
  $('people').append(card);
  return card;
});
const scene = field(cards.map(card=>card.querySelector('canvas')));
function change(fn) {
  undo.push({branch,late,ids:[...removed]});
  fn();
  render();
}
const choices = new Map();
for (const [id,name,text] of [...sources.slice(1),sources[0]]) {
  const button=document.createElement('button');
  button.title=text;
  button.textContent=name;
  button.onclick=()=>change(()=>removed.has(id)?removed.delete(id):removed.add(id));
  choices.set(id,button);
  $('sources').append(button);
}

const sourceName = id => sourceMap.get(id).name;
$('reveal').onclick=()=>{
  $('options').hidden=!$('options').hidden;
  $('reveal').setAttribute('aria-expanded',String(!$('options').hidden));
};

function offer(answer) {
  $('challenge').hidden=!answer || answer.status==='already-open';
  $('options').hidden=true;
  $('options').replaceChildren();
  $('reveal').setAttribute('aria-expanded','false');
  if ($('challenge').hidden) return;
  if (answer.status!=='minimum') {
    $('options').textContent=answer.status==='budget'
      ? 'Search limit reached. The minimum is unknown.'
      : 'A protected route still supports this alibi.';
    return;
  }
  const prompt=document.createElement('p');
  prompt.textContent='Fewest additional sources: '+answer.size+'. Try a comparison below.';
  $('options').append(prompt);
  for (const set of answer.sets) {
    const button=document.createElement('button');
    button.textContent='Set aside '+set.map(sourceName).join(' + ');
    button.onclick=()=>{
      change(()=>set.forEach(id=>removed.add(id)));
      $('undo').focus({preventScroll:true});
    };
    $('options').append(button);
  }
}

function reports(routes) {
  $('file').hidden=!routes.length;
  $('reports').replaceChildren();
  for (const [i,route] of routes.entries()) {
    const group=document.createElement('section');
    const heading=document.createElement('strong');
    heading.textContent='Route '+(i+1)+(route.active?' · Supported':' · Interrupted');
    group.append(heading);
    for (const {record,omitted,withdrawn} of route.inputs) {
      const line=document.createElement('p');
      const label=document.createElement('b');
      label.textContent=record.kind==='assumption'?'Assumption':record.data.by;
      if (withdrawn) label.textContent+=' · Withdrawn by studio';
      else if (omitted) label.textContent+=' · Set aside';
      line.append(label,document.createTextNode(record.data.text));
      group.append(line);
    }
    $('reports').append(group);
  }
}

function render() {
  const version=late?branch+'-late':branch;
  const comparison=investigate([...removed],version);
  const {alibis,result,withdrawn,update}=comparison;
  $('edition').textContent=late?'Return to the original report':'Read the studio update';
  $('edition').setAttribute('aria-pressed',String(late));
  $('notice').textContent='';
  if (update) {
    const notice=update.delta.right[0].records[0];
    const effects=update.changes.map(({id,from,to})=>{
      const name=people.find(person=>person.toLowerCase()===id);
      return name+' went from '+from+(from===1?' route':' routes')+' to '+to+'.';
    });
    $('notice').textContent=notice.data.text+' '+(effects.join(' ')||'You had already set this report aside. No routes changed.');
  }
  scene.update(alibis);
  for (const [i,a] of alibis.entries()) {
    cards[i].classList.toggle('open',!a.supported);
    cards[i].setAttribute('aria-pressed',String(a.name===selected));
    cards[i].querySelector('span').textContent=a.supported?
      (a.routes.length===1?'1 route':a.routes.length+' routes'):(a.change==='lost'?'Reopened':'Open');
  }
  for (const [id,button] of choices) {
    button.disabled=withdrawn.includes(id);
    button.setAttribute('aria-pressed',String(button.disabled||removed.has(id)));
    button.textContent=sourceName(id)+(button.disabled?' (withdrawn)':'');
  }
  const current = alibis.find(a=>a.name===selected);
  const request=current?{claim:current.name.toLowerCase(),without:[...removed]}:null;
  const {proof,routes}=request?evidence(request,version):{proof:null,routes:[]};
  reports(routes);
  offer(proof);
  const facts=routes.map(route=>
    route.inputs.map(({record})=>record.kind==='assumption'?'separate clock (assumed)':record.data.by).join(' + ') +
    (route.active?' ✓':' ×'));
  $('detail').textContent = current ? current.name+' · '+(facts.join('   /   ')||'No alibi on file.')
    : 'Select a person to inspect their alibi. Each gold orbit is one way to support it.';
  const lost = alibis.filter(a=>a.change==='lost').length;
  $('count').textContent = alibis.filter(a=>a.supported).length+' / '+alibis.length+' supported';
  const clock = removed.has('clock');
  const survivors = alibis.filter(a=>a.supported).map(a=>
    a.name+' ('+a.routes.map(id=>id==='backup'?'ticket + separate clock':sourceName(id)).join(', ')+')');
  $('answer').textContent = !removed.size && !late ? 'Select any source to question it. Select it again to restore it.'
    : clock ? 'Station timing is unavailable. '+(survivors.length?'Still supported by independent timing — '+survivors.join(' and ')+'.':'No timed alibi remains.')
    : (removed.size===1 && !late ? sourceMap.get([...removed][0]).text+' ' : '') +
      (lost ? lost+' '+(lost===1?'alibi reopened.':'alibis reopened.') : 'No alibis reopened.');
  $('alternative').hidden=!clock && branch==='main';
  $('backup').checked=branch==='backup';
  $('puzzle').hidden=branch==='backup';
  $('variant').hidden=branch==='main';
  $('reset').disabled=!late && !removed.size && branch==='main';
  const suffix=', '+JSON.stringify(version)+')';
  $('undo').disabled=!undo.length;
  $('query').textContent = "const { investigate, evidence } = await import('/platform/case.mjs')\ninvestigate("+JSON.stringify([...removed])+suffix +
    (request?"\nevidence("+JSON.stringify(request)+suffix:"");
  $('result').textContent = JSON.stringify({...result,withdrawn,update,...(proof?{minimum:proof,routes}:{})},null,2);
  const url=new URL(location.href);
  if (branch==='backup') url.searchParams.set('branch',branch);
  else url.searchParams.delete('branch');
  if(late) url.searchParams.set('edition','late');
  else url.searchParams.delete('edition');
  url.searchParams.delete('without');
  url.searchParams.delete('person');
  for (const id of removed) url.searchParams.append('without',id);
  if (selected) url.searchParams.set('person',selected);
  if (url.href!==location.href) history.replaceState(null,'',url);
  $('share').textContent='Copy link';
  $('copy').hidden=true;
}
$('undo').onclick=()=>{
  const previous=undo.pop();
  removed.clear();
  branch=previous.branch;
  late=previous.late;
  previous.ids.forEach(id=>removed.add(id));
  render();
};
$('backup').onchange=()=>change(()=>{branch=$('backup').checked?'backup':'main';});
$('edition').onclick=()=>change(()=>{late=!late;});
$('reset').onclick=()=>change(()=>{removed.clear();branch='main';late=false;});
$('build').onclick=()=>$('inspect').showModal();
$('close').onclick=()=>$('inspect').close();
$('share').onclick=async()=>{
  try { await navigator.clipboard.writeText(location.href); $('share').textContent='Copied'; }
  catch { $('copy').hidden=false; $('copy').value=location.href; $('copy').select(); }
};
function motionLabel(){ $('motion').textContent=scene.paused?'Play motion':'Pause motion'; }
$('motion').onclick=()=>{scene.toggle();motionLabel();};
motionLabel();
render();
