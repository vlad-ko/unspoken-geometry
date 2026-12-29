// The scheduler's affected results form a chain for each single omission.
// Separate rules can take effect at the same turn. Keep both steps visible.
const headings = {
  stated:'Buyer said Monday was gone', booked:'Booking requested', monday:'Monday released',
  friday:'Friday ruled out for the buyer’s crew', sole:'Only the vendor remains'
};

export function bookingTrail(session, premise) {
  const report = session.read.changes(premise);
  const steps = report.rows.filter(r => r.change === 'lost').map(row => ({
    id:row.id, turn:row.known, title:headings[row.id], text:row.text,
    sources:session.sources(row.id)
  }));
  return {report,steps};
}

const pad = turn => String(turn).padStart(2,'0');
function add(parent,tag,text) {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}

export function showTrail(root, session, premise, pause) {
  const {report,steps} = bookingTrail(session,premise);
  root.replaceChildren();
  root.className = 'trail';
  if (!steps.length) {
    add(root,'p','No conclusion loses support when you set this line aside.');
    return report;
  }
  const first = report.rows.find(row => row.id === premise).known;
  const gap = steps.at(-1).turn - first;
  const heading = add(root,'div','Which conclusions lose support?');
  if (gap) add(heading,'span','Last effect · '+gap + (gap === 1 ? ' turn later' : ' turns later'));
  const route = add(root,'div','');
  route.className = 'sequence';
  const detail = add(root,'div','');
  detail.className = 'grounds';
  detail.setAttribute('aria-live','polite');
  const buttons = steps.map(step => {
    const button = add(route,'button','');
    add(button,'small','Turn '+pad(step.turn));
    add(button,'span',step.title);
    button.onclick = () => { pause(); select(step); };
    return button;
  });
  function select(step) {
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',steps[i]===step));
    detail.replaceChildren();
    const caption = add(detail,'p','');
    add(caption,'strong',step.text);
    caption.append(' These phrases support that conclusion.');
    for (const turn of step.sources) {
      const row = session.rows[turn-1];
      const quote = add(detail,'span','');
      add(quote,'b',pad(turn)+' ');
      add(quote,turn===first?'s':'span',row.text.slice(row.start,row.end));
      if (turn===first) add(quote,'em',' set aside');
    }
  }
  select(steps.at(-1));
  return report;
}
