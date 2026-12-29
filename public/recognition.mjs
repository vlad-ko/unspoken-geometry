import {inspectBooking,variations,length} from './position.mjs';
import {format} from './vendor/synaplicity/language.mjs';

export function compareWords(view) {
  const {read,variation} = inspectBooking(view);
  if (!view.scheduled) return {status:'pending',queries:[],closed:null,said:null,gap:null};
  const calendar = read.first('monday');
  const words = read.first('stated');
  const closed = calendar.firstAt;
  const said = words.firstAt;
  const gap = closed!==null && said!==null ? said-closed : null;
  const status = said!==null ? (closed===null?'conflict':'agrees') :
    variation==='question'?'asked':'unstated';
  return {status,queries:[calendar,words],closed,said,gap};
}

const pad = n=>String(n).padStart(2,'0');

export function recognitionPanel(root,{pause,choose,seek,switchReply}) {
  const get = id=>root.querySelector('#'+id);
  const variants = [...root.querySelectorAll('[data-version]')];
  for(const button of variants) button.onclick=()=>choose(button.dataset.version);
  get('word-proof').ontoggle=()=>{if(get('word-proof').open) pause();};
  const track = get('word-track');
  for(let i=1;i<=length;i++) track.append(document.createElement('i'));

  return (view,version)=>{
    const {status,closed,said,gap,queries} = compareWords(view);
    const {reply,variation} = inspectBooking(view);
    const edit = view.rows.find(r=>r.variation);
    const book = reply==='book';
    const finish = get('word-through');
    finish.textContent='Through turn '+pad(view.at);
    for(const button of variants) button.setAttribute('aria-pressed',button.dataset.version===version);
    get('word-switch').hidden=view.at<2;
    get('word-switch').textContent=book?'Try “Hold”':'Try “Book”';
    get('word-switch').onclick=()=>switchReply(book?'hold':'book');
    get('word-mode').textContent=variation!=='original'?'Hypothetical reply · '+pad(edit.i):
      version!=='original'?'Edit pending · '+pad(variations[version]):
      book?'Original dialogue':'Hypothetical hold';
    const calendar = get('calendar-jump'), buyer = get('buyer-jump');
    const clock = view.rows.find(row=>row.act==='clock');
    calendar.disabled=!clock;
    calendar.textContent=clock?'Turn '+pad(clock.i)+' · '+(closed===null?'Monday retained':'Monday released'):'No calendar update yet';
    calendar.onclick=()=>seek(clock.i);
    // A question is navigable even though it does not support the assertion.
    buyer.disabled=!edit;
    buyer.textContent=edit?'Turn '+pad(edit.i)+' · “'+edit.text.slice(edit.start,edit.end)+'”':'No explicit statement';
    buyer.onclick=()=>seek(edit.i);
    const point = edit?.i;
    for(const [j,cell] of [...track.children].entries()){
      const turn=j+1;
      cell.className=turn>view.at?'future':turn===closed?'released':turn===said?'spoken':
        turn===point?'asked':gap!==null && turn>closed && turn<said?'between':'';
      cell.textContent=cell.className==='released'||cell.className==='spoken'||cell.className==='asked'?pad(turn):'';
    }
    const result=get('word-result');
    result.dataset.status=status;
    const answer = {
      pending:['The calendar hasn’t rolled over yet.','Only the words heard so far count.'],
      conflict:['The buyer and the calendar disagree.','The buyer says Monday is gone. The hold kept the date available.'],
      asked:['A question leaves the answer open.','The buyer asks about Monday. That alone tells us little about what they believed.'],
      unstated:['No statement to time.',view.at>=15?
        '“Dana is available on Monday” tells us about Dana’s schedule. It leaves open what the buyer understood.':
        'The buyer has yet to say Monday is gone. Silence leaves the timing open.'],
      agrees:[gap+' turn'+(gap===1?'':'s')+' later','That’s the gap between losing Monday and saying so. The buyer may have noticed earlier.']
    }[status];
    get('word-finding').textContent=answer[0];
    get('word-note').textContent=answer[1];
    get('word-proof').hidden=!queries.length;
    get('word-code').textContent=queries.map(q=>format(q.request)).join('\n');
    get('word-json').textContent=JSON.stringify(queries,null,2);
    get('word-json').scrollTop=0;
  };
}
