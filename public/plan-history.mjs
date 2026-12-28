import {replay,inspectBooking} from './position.mjs';
import {format} from './vendor/synaplicity/language.mjs';

// In this study only scheduler and staffing rules change the plan states.
// Find their disclosure times, then use the same projection as the field.
// The evidence log always includes the report, even if the buyer doubts it.
export function planHistory(view, since, study) {
  const report = inspectBooking(view).read.timeline(since);
  const reply = report.request.path === 'hold' ? 'hold' : 'book';
  const ticks = new Set(report.rows.filter(r=>r.kind==='derived').map(r=>r.at));
  const project = turn => turn === view.at ? view : replay(turn,reply,!view.pendingProof,study);
  const start = project(since);
  const changes = [];
  let previous = start;
  for (const at of ticks) {
    const next = project(at);
    next.options.forEach((option,plan)=>{
      const from = previous.options[plan].state;
      if (option.state === from) return;
      const sources = option.refs.map(i=>{
        const row = next.rows[i-1];
        return {turn:i,quote:row.text.slice(row.start,row.end)};
      });
      changes.push({at,plan,from,to:option.state,why:option.why,sources});
    });
    previous = next;
  }
  return {report,start,changes};
}

const pad = n=>String(n).padStart(2,'0');
const labels = {risk:'At risk',open:'Possible',unknown:'Unverified',closed:'Closed'};
function add(parent,tag,cls,text='') {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text;
  parent.append(el);
  return el;
}

export function historyPanel(root, {length,pause,seek}) {
  const get = id=>root.querySelector('#'+id);
  const from = get('since'), end = get('through');
  for (let i=1;i<=length;i++) {
    from.add(new Option(pad(i),i));
    end.add(new Option(pad(i),i));
  }
  end.onchange = ()=>seek(Number(end.value));
  get('time-query').ontoggle = ()=>{if(get('time-query').open) pause();};
  return (view,study)=>{
    const at = view.at;
    end.value = at;
    for (const option of from.options) option.disabled = Number(option.value)>at;
    from.value = Math.min(Number(from.value)||1,at);
    function refresh() {
      const since = Number(from.value);
      const {start,changes,report} = planHistory(view,since,study);
      get('time-code').textContent = format(report.request);
      get('time-json').textContent = JSON.stringify(report,null,2);
      get('time-json').scrollTop = 0;
      get('time-summary').textContent = since===at ? 'Choose two different turns to see what changed.' :
        !changes.length ? 'The same plans remain in the same state throughout this interval.' :
        'Possible plans · '+start.remaining+' at turn '+pad(since)+' → '+view.remaining+' at turn '+pad(at);
      get('time-note').hidden = !view.pendingProof;
      const tracks = get('tracks'), steps = get('moments'), detail = get('moment');
      tracks.replaceChildren();
      steps.replaceChildren();
      detail.replaceChildren();
      // Each equal-width segment represents a turn, including the baseline.
      const markers = new Map();
      view.options.forEach((option,index)=>{
        const line = add(tracks,'div','plan-line');
        add(line,'span','plan-name',option.name);
        const track = add(line,'div','track');
        let state = start.options[index].state;
        const points = changes.filter(c=>c.plan===index);
        for (let i=since;i<=at;i++) {
          const event = points.find(c=>c.at===i);
          if (event) state=event.to;
          const cell = add(track,'i',state);
          if (event) {
            const marker = add(cell,'button','',pad(i));
            marker.setAttribute('aria-label',option.name+' · '+labels[state]+' at turn '+i);
            marker.onclick = ()=>{pause();select(event);};
            markers.set(event,marker);
          }
        }
        const initial = start.options[index].state;
        const label = labels[initial]+points.map(c=>' → '+labels[c.to]).join('');
        add(line,'span','plan-state',label);
      });
      const buttons = changes.map(event=>{
        const button = add(steps,'button','');
        add(button,'b','',pad(event.at));
        const name = event.plan===1?'Monday':'Friday in-house';
        add(button,'span','',name+' · '+labels[event.to]);
        button.onclick=()=>{pause();select(event);};
        return button;
      });
      function select(event) {
        buttons.forEach((button,i)=>button.setAttribute('aria-pressed',changes[i]===event));
        for (const [change,marker] of markers) marker.setAttribute('aria-pressed',change===event);
        detail.replaceChildren();
        const words = add(detail,'div','moment-words');
        add(words,'p','',event.why);
        for (const source of event.sources) {
          const tag = add(words,'span',source.turn===event.at?'trigger':'');
          add(tag,'b','',pad(source.turn)+' ');
          tag.append('“'+source.quote+'”');
        }
        const jump = add(detail,'button','outline','Go to turn '+pad(event.at)+' ↑');
        jump.onclick=()=>seek(event.at,event.plan,true);
      }
      if (changes.length) select(changes.find(c=>c.to==='closed')??changes[0]);
    }
    from.onchange=()=>{pause();refresh();};
    refresh();
  };
}
