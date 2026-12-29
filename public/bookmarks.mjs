import {limit,reopen} from './comparison.mjs';

export function bookmarks({capture,apply,pause}) {
  const key = 'ug.room-to-move.v1';
  const $ = id=>document.getElementById(id);
  const say = text=>{$('notice').textContent=text;};
  function label({at,reply,proof,variation='original'}) {
    const change={original:'',question:' · question at 16',early:' · statement at 10',late:' · statement at 16'};
    return 'Turn '+at+' · '+(reply==='hold'?'Hold':'Book')+change[variation]+
      (at===19 ? (proof?' · report accepted':' · report disputed') : '');
  }
  function refresh() {
    try {
      const data = localStorage.getItem(key);
      $('resume').disabled = !data;
      $('saved').textContent = data ? 'On this device · '+label(reopen(data).cursor) : 'No comparison saved here yet.';
      $('save').textContent = data ? 'Replace local save' : 'Save both paths';
    } catch {
      $('resume').disabled = true;
      $('saved').textContent = 'Local save unavailable. You can still use a JSON file.';
    }
  }
  function open(text) {
    const {cursor,study} = reopen(text);
    apply(cursor,study);
    say('Reopened both paths at turn '+cursor.at+'.');
  }
  $('save').onclick=()=>{
    pause();
    try {
      const text = capture();
      localStorage.setItem(key,text);
      refresh();
      say('Saved in this browser on this site.');
    } catch {say('Could not save locally. Download the JSON file to keep this comparison.');}
  };
  $('resume').onclick=()=>{
    pause();
    try {open(localStorage.getItem(key));}
    catch {refresh();say('Could not reopen the local save.');}
  };
  $('download').onclick=()=>{
    pause();
    const url=URL.createObjectURL(new Blob([capture()],{type:'application/json'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='room-to-move.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    say('Use Open file to revisit this comparison on another device.');
  };
  $('choose').onclick=()=>{pause();$('upload').click();};
  $('upload').onchange=async e=>{
    const file=e.target.files[0];
    e.target.value='';
    if (!file) return;
    try {
      if (file.size>limit) throw Error('File too large');
      open(await file.text());
    } catch {say('Choose a Room to move JSON file from this edition. Your view is unchanged.');}
  };
  window.addEventListener('storage',e=>{if(e.key===key || !e.key)refresh();});
  refresh();
}
