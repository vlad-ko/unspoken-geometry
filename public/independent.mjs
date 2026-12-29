import {append,compare,decode,paired,prefix,project,words,cite,stops,questions,judgments,limit} from './independent-model.mjs';

const $=id=>document.getElementById(id);
const num=n=>String(n).padStart(2,'0');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const voice=by=>by==='Robin'?'blue':by==='Max'?'pink':'';
const work=$('work'), dialog=$('dialog');
const key='ug-independent-v1/';
let file=null, index=0, editing=false, citation=null, token=null;
const count=()=>!file?0:paired(file)?file.assessments.length:file.entries.length;

// Ornament only. The drawing never depends on a reader's notes.
for(let i=0;i<46;i++){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  const t=i/45;
  path.setAttribute('d','M5 60 C105 '+(-90+185*t)+' 145 '+(185-140*t)+' 220 60 S350 '+(-80+200*t)+' 435 60');
  path.setAttribute('stroke',i<23?'#74d9ff':'#ff98db');
  path.setAttribute('stroke-opacity','.46');
  path.setAttribute('stroke-width','.75');
  path.setAttribute('fill','none');
  $('wave').append(path);
}

function persist(){
  try {
    // The URL always starts a new reading when shared. Reloading this
    // particular tab can recover its last saved state, never a draft.
    if(!token)token=crypto.randomUUID();
    sessionStorage.setItem(key+token,JSON.stringify(file));
    history.replaceState({reading:token},'');
    return true;
  }catch{return false}
}
function progress(message=''){
  $('status').textContent=message;
  document.querySelector('h1').focus({preventScroll:true});
  window.scrollTo(0,0);
}
function turnList(turns,selectable){
  const tag=selectable?'button':'div';
  return turns.map(({by,text,turn})=>`<${tag} class="line" ${selectable?'type="button" aria-pressed="false" data-turn="'+turn+'"':''}>
    <span class="number">${num(turn)}</span><span class="who ${voice(by)}">${escape(by)}</span>
    <span class="quote">${escape(text)}</span>${selectable?'<span class="pin" aria-hidden="true"></span>':''}
    </${tag}>`).join('');
}
function transcript(turns,selectable=false){
  return `<section class="panel transcript" aria-label="Conversation through turn ${turns.length}">
    <div class="row"><span class="kicker">Turns 01–${num(turns.length)}</span>
    ${selectable?'<small>Choose one line to cite it</small>':''}</div>${turnList(turns,selectable)}</section>`;
}
function choose(turn){
  citation=turn?cite(turn):null;
  for(const b of work.querySelectorAll('[data-turn]'))b.setAttribute('aria-pressed',Number(b.dataset.turn)===turn);
  if(!citation){
    $('selection').innerHTML='<p>No line marked. A citation is optional.</p>';
    return;
  }
  const tokens=words(turn);
  const options=tokens.map(({word},i)=>`<option value="${i}">${i+1} · ${escape(word)}</option>`).join('');
  $('selection').innerHTML=`<div class="row"><span class="kicker gold">Turn ${num(turn)} · Your citation</span><button type="button" class="text" id="remove">Remove</button></div>
    <blockquote id="excerpt"></blockquote><div class="pair"><label>First word<select id="first">${options}</select></label>
    <label>Last word<select id="last">${options}</select></label></div>`;
  $('last').value=String(tokens.length-1);
  function trim(changed){
    if(+$('first').value>+$('last').value){
      if(changed==='first')$('last').value=$('first').value;
      else $('first').value=$('last').value;
    }
    citation=cite(turn,+$('first').value,+$('last').value);
    $('excerpt').textContent=citation.quote;
  }
  trim();
  for(const id of ['first','last'])$(id).onchange=()=>trim(id);
  $('remove').onclick=()=>{choose(null);work.querySelector('[data-turn="'+turn+'"]').focus()};
}
function compose(){
  editing=true;
  index=count();
  $('mode').textContent='Independent reading · '+num(index+1)+' / 03';
  $('intro').textContent=index?'Read the new lines. Your earlier answer stays as you wrote it.':'Read the first six lines on your own. Save your answer before seeing what comes next.';
  work.innerHTML=`<div class="grid">${transcript(prefix(index),true)}
    <form class="panel entry" autocomplete="off">
    <div class="kicker">Your reading · Through ${num(stops[index])}</div>
    <h2 id="question">${questions[index]}</h2>
    ${file?'':'<label>Reader name <small>Optional · use an alias</small><input id="name" maxlength="32" placeholder="Anonymous"></label>'}
    <textarea aria-labelledby="question" id="note" maxlength="1000" rows="4" placeholder="In your own words…" spellcheck="false"></textarea>
    <label><input type="checkbox" id="unsure">I’m unsure</label>
    <div id="selection" aria-live="polite"></div>
    <p role="alert" id="invalid"></p>
    <button class="primary" type="submit">Save this reading</button>
    <small class="hint">Saved answers stay fixed. Download a copy before closing this tab.</small>
    ${file?'<button class="text" id="back" type="button">Back to saved answers</button>':''}
    </form></div>`;
  choose(null);
  work.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>choose(citation?.turn===+b.dataset.turn?null:+b.dataset.turn));
  if(file)$('back').onclick=()=>{if(canLeave())review(count()-1)};
  work.querySelector('form').oninput=()=>{$('invalid').textContent=''};
  work.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    try{file=append(file,$('name')?.value??'',$('note').value,$('unsure').checked,citation)}
    catch(err){$('invalid').textContent=err.message;return}
    review(index,persist()?'Reading saved in this tab.':'Tab storage unavailable. Download your reading before leaving.');
  };
  progress();
}
function canLeave(){
  if(!editing||(!$('note').value&&!$('unsure').checked&&!citation&&!$('name')?.value))return true;
  return confirm('Leave without saving this draft?');
}
function showCard(account,turns,i,two){
  const {name,note,uncertain,citation:c}=account;
  let link='<p class="citation">No line marked</p>';
  if(c){
    const {text,by}=turns[c.turn-1];
    link=`<div class="citation"><span class="who">Turn ${num(c.turn)} · ${escape(by)}</span>
      <blockquote>${escape(text.slice(0,c.start))}<mark>${escape(c.quote)}</mark>${escape(text.slice(c.end))}</blockquote></div>`;
  }
  return `<article class="panel saved side${i?'B':'A'}"><div class="row"><span class="who">${two?'Reader '+(i?'B':'A'):'Reader'}</span>
    ${uncertain?'<span class="gold">Unsure</span>':''}</div><h3>${escape(name)}</h3>
    <blockquote class="note">${escape(note)||'No written answer'}</blockquote>${link}</article>`;
}
function showAssessment(){
  const first=file.assessments.slice(0,index+1).indexOf('Different readings');
  const el=$('difference');
  el.replaceChildren();
  if(first<0)return;
  const jump=document.createElement('button');
  jump.className='text';
  jump.textContent='First difference you marked · Through '+num(stops[first]);
  jump.onclick=()=>review(first);
  el.append(jump);
}
function review(at,message=''){
  index=at;
  editing=false;
  const two=paired(file);
  const {turns,accounts,alignment,assessment}=project(file,index);
  $('mode').textContent=two?'Compare readings':'Your saved reading';
  $('intro').textContent=two?'Highlights show the exact words each reader chose. You decide whether they agree.':'Each answer stays attached to the words available when you wrote it.';
  const cards=accounts.map((a,i)=>showCard(a,turns,i,two)).join('');
  const stages=stops.slice(0,count()).map((n,i)=>`<button data-step="${i}" aria-current="${i===at?'step':'false'}">Through ${num(n)}</button>`).join('');
  work.innerHTML=`<div class="steps" role="group" aria-label="Saved readings">${stages}</div><h2 class="prompt">${questions[index]}</h2>
    ${two?`<div class="pair">${cards}</div><div class="context"><span class="gold">${alignment}</span>
    <label>Your assessment <select id="judgment">${judgments.map(j=>'<option'+(j===assessment?' selected':'')+'>'+j+'</option>').join('')}</select></label></div>
    <p>This assessment belongs to the comparison. Both original answers stay intact.</p><div id="difference" aria-live="polite"></div>
    <details><summary>Read through turn ${num(turns.length)}</summary>${transcript(turns)}</details>`:
    `<div class="grid"><details class="reviewLines" open><summary>Review the conversation</summary>${transcript(turns)}</details><div>${cards}</div></div>`}
    <div class="controls">
      ${!two&&count()<3?'<button id="continue" class="primary">Read turns '+num(stops[count()-1]+1)+'–'+num(stops[count()])+' →</button>':''}
      <button id="download" class="${two||count()===3?'primary':''}">Download ${two?'comparison':'reading'}</button>
      ${two?'<button id="copyA">Download A</button><button id="copyB">Download B</button>':'<button id="other">Compare with another reader</button>'}
    </div>
    <small>Downloads include ${two?'both readers’':'all your'} saved answers through turn ${num(stops[count()-1])}, including names and citations. Share only with permission.</small>`;
  if(!two && matchMedia('(max-width:700px)').matches)work.querySelector('.reviewLines').open=false;
  work.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>review(+b.dataset.step));
  $('download').onclick=()=>download(file);
  if(two){
    showAssessment();
    $('judgment').onchange=e=>{
      file.assessments[index]=e.target.value;
      showAssessment();
      $('status').textContent=persist()?'Assessment saved in this tab.':'Download your comparison before leaving.';
    };
    $('copyA').onclick=()=>download(file.readers[0]);
    $('copyB').onclick=()=>download(file.readers[1]);
  }else{
    if($('continue'))$('continue').onclick=compose;
    $('other').onclick=()=>importFiles(true,file);
  }
  progress(message);
}
function download(data){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  a.download=paired(data)?'comparison-'+crypto.randomUUID().slice(0,8)+'.json':
    'reading-'+data.id.slice(0,8)+'-through-'+num(stops[data.entries.length-1])+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function modal(title,body){
  $('heading').textContent=title;
  $('content').innerHTML=body;
  $('error').textContent='';
  dialog.showModal();
}
async function readFile(input){
  const source=input.files[0];
  if(!source)throw new Error('Choose a file first.');
  if(source.size>limit)throw new Error('Choose a JSON file of 64 KB or less.');
  return decode(await source.text());
}
function importFiles(two,current=null){
  if(!canLeave())return;
  const picker=(id,label)=>`<label>${label}<input id="${id}" type="file" accept=".json,application/json"></label>`;
  modal(two?'Compare two readings':'Open a saved file',`<p>${two?'Choose two individual readings of this scene saved through the same turn.':'Open a reading or a comparison exported by this study.'} Files are read in your browser. ${file?'Opening replaces this tab’s saved view. Download it first to keep a copy.':''}</p>
    ${current?'<p>Reader A · '+escape(current.name)+' · through '+num(stops[count()-1])+'</p>':picker('fileA',two?'Reader A':'Reading or comparison')}
    ${two?picker('fileB','Reader B'):''}
    <button class="primary" id="load">${two?'Compare readings':'Open'}</button>`);
  const load=$('load');
  load.onclick=async()=>{
    load.disabled=true;
    try{
      const a=current||await readFile($('fileA'));
      const next=two?compare(a,await readFile($('fileB'))):a;
      if(!dialog.open||!load.isConnected)return;
      dialog.close();
      file=next;
      review(0,persist()?'Opened at the first saved reading.':'Tab storage unavailable. Keep your original file.');
    }catch(e){if(load.isConnected)$('error').textContent=e.message}
    finally{load.disabled=false}
  };
}
$('open').onclick=()=>importFiles(false);
$('compare').onclick=()=>importFiles(true);
$('new').onclick=()=>{
  if(!canLeave()||file&&!confirm('Start a blank reading? Download a copy first if you want to keep this one.'))return;
  if(token){try{sessionStorage.removeItem(key+token)}catch{}}
  history.replaceState(null,'');
  file=null;token=null;compose();
};
$('close').onclick=()=>dialog.close();
dialog.onclose=()=>{$('content').replaceChildren();$('error').textContent=''};
$('help').onclick=()=>modal('How to read together',`<p>Send the <a href="/independent.html" target="_blank" rel="noopener">blank study link</a> to a second reader. Each person should use a separate tab or device. Wait to discuss your answers.</p>
  <p>Save an answer at each stop. Choose a line if it matters, then narrow the highlight with the first and last word controls. “I’m unsure” is a complete answer.</p>
  <p>Download your readings at the same stop. Open <b>Compare two</b> and choose both files. Review one stage at a time and record your own assessment.</p>
  <p>Use aliases and fictional details. Reloading normally restores saved answers in this tab. Downloads are ordinary JSON files.</p>`);
try{
  const saved=history.state?.reading;
  if(saved){
    file=decode(sessionStorage.getItem(key+saved));
    token=saved;
    review(0,'Reopened at the first saved reading.');
  }else compose();
}catch(e){
  history.replaceState(null,'');
  file=null;token=null;compose();
  $('status').textContent='Couldn’t restore this tab. '+e.message;
}
