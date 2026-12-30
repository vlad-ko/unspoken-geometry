import {people,sources,minimum,investigate} from './case.mjs';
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
  Four have alibis. Can you reopen three by questioning <em>one source?</em></p>
  <section aria-label="Alibis">
    <div id="people"></div>
    <p id="detail"></p>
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
  </section>
  <footer><span>Fictional case · An open alibi says nothing about guilt.</span>
    <button id="motion"></button><button id="share">Copy link</button>
    <a href="/dictionary.html#history">Try Shared history ↗</a></footer>
  <input id="copy" readonly hidden aria-label="Link to this comparison">
  <dialog id="inspect" aria-labelledby="heading">
    <button id="close">Close ×</button><h2 id="heading">How was this built?</h2>
    <p>Each gold orbit is one surviving route to an alibi. Blue means at least one route survives. Pink means none does. The folds are decorative.</p>
    <p>The author supplied the dependencies. Synaplicity evaluates them. The field redraws from the returned claims.</p>
    <h3>Run this comparison</h3><pre id="query"></pre>
    <p>Try the snippet in the browser console on this page. Edit the source IDs to run a new comparison.</p>
    <details><summary>See the exact response</summary><pre id="result"></pre></details>
    <p><a href="/platform/case.mjs">Case data</a> · <a href="/platform/field.mjs">Renderer</a> · <a href="https://github.com/vlad-ko/synaplicity/blob/66498c75ff6bcbfa564613007817b830d243a672/docs/prepared.md">Engine quick start</a></p>
  </dialog>
</main>`;

const sourceMap = new Map(sources.map(([id,name,text])=>[id,{name,text}]));
const params = new URLSearchParams(location.search);
const removed = new Set(params.getAll('without').filter(id=>sourceMap.has(id)));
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
  undo.push([...removed]);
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

function render() {
  const {alibis,result} = investigate([...removed]);
  scene.update(alibis);
  for (const [i,a] of alibis.entries()) {
    cards[i].classList.toggle('open',!a.supported);
    cards[i].setAttribute('aria-pressed',String(a.name===selected));
    cards[i].querySelector('span').textContent=a.supported?
      (a.routes.length===1?'1 route':a.routes.length+' routes'):(a.change==='lost'?'Reopened':'Open');
  }
  for (const [id,button] of choices) {
    button.setAttribute('aria-pressed',String(removed.has(id)));
  }
  const current = alibis.find(a=>a.name===selected);
  const request=current?{claim:current.name.toLowerCase(),without:result.without}:null;
  const proof=request?minimum(request):null;
  offer(proof);
  const facts=proof?.routes.map(route=>
    route.sources.map(id=>id==='call'?'Live broadcast (independent time)':sourceName(id)).join(' + ') +
    (proof.active.includes(route.id)?' ✓':' ×'));
  $('detail').textContent = current ? current.name+' · '+(facts.join('   /   ')||'No alibi on file.')
    : 'Select a person to inspect their alibi. Each gold orbit is one way to support it.';
  const lost = alibis.filter(a=>a.change==='lost').length;
  $('count').textContent = alibis.filter(a=>a.supported).length+' / '+alibis.length+' supported';
  const clock = removed.has('clock');
  $('answer').textContent = !removed.size ? 'Select any source to question it. Select it again to restore it.'
    : clock && removed.size===1 ? 'Nobody had to lie. Five reports used one clock. Only Dee has independent timing from a live broadcast.'
    : clock ? 'The station reports lost their timing. '+(removed.has('call')?'Dee’s broadcast is also set aside.':'Dee still has the broadcast.')
    : (removed.size===1 ? sourceMap.get([...removed][0]).text+' ' : '') +
      (lost ? lost+' of the original four alibis reopened.' : 'All four original alibis still have support.');
  $('reset').disabled=!removed.size;
  $('undo').disabled=!undo.length;
  $('query').textContent = "const { investigate, minimum } = await import('/platform/case.mjs')\ninvestigate("+JSON.stringify(result.without)+").result" +
    (request?"\nminimum("+JSON.stringify(request)+")":"");
  $('result').textContent = JSON.stringify(proof?{...result,minimum:proof}:result,null,2);
  const url=new URL(location.href);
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
  previous.forEach(id=>removed.add(id));
  render();
};
$('reset').onclick=()=>change(()=>removed.clear());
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
