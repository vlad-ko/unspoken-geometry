import {groups, currentExperiment} from './experiments.mjs';

// Isolate the navigation from each experiment's global styles and selectors.
const host = document.querySelector('experiment-nav');
const root = host.attachShadow({mode:'open'});
root.innerHTML = `
  <link rel="stylesheet" href="/experiment-nav.css">
  <nav aria-label="Experiments">
    <button type="button" aria-label="Experiments" aria-expanded="false" aria-controls="directory">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 5h18M3 12h18M3 19h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <span>Experiments</span>
    </button>
    <strong></strong>
    <div id="directory" hidden></div>
  </nav>`;
const button = root.querySelector('button');
const directory = root.querySelector('#directory');
const links = [];
for (const [label, entries] of groups) {
  const section = document.createElement('section');
  const title = document.createElement('h2');
  title.textContent = label;
  section.append(title);
  for (const [name, href] of entries) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = name;
    links.push(link);
    section.append(link);
  }
  directory.append(section);
}

function update() {
  const route = currentExperiment(location);
  for (const link of links) {
    if (currentExperiment(link) === route) {
      link.setAttribute('aria-current','page');
      root.querySelector('strong').textContent = location.hash === '#blind-ride' ? 'Blind replay' : link.textContent;
    } else link.removeAttribute('aria-current');
  }
}

function show(open) {
  directory.hidden = !open;
  button.setAttribute('aria-expanded', String(open));
  if (open) directory.scrollTop = 0;
}
button.onclick = () => {
  button.focus({preventScroll:true});
  show(directory.hidden);
};
directory.onclick = event => {
  const link = event.target.closest('a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  show(false);
  button.focus();
  if (link.hasAttribute('aria-current') && location.hash !== '#blind-ride') {
    event.preventDefault(); // Keep the turn, local edits and reader session.
    window.scrollTo(0,0);
  }
};
root.addEventListener('keydown', event => {
  event.stopPropagation();
  if (event.key === 'Escape') {
    show(false);
    button.focus();
  }
});
document.addEventListener('pointerdown', e => {
  if (!directory.hidden && !e.composedPath().includes(host)) show(false);
});
host.addEventListener('focusout', () => queueMicrotask(() => {
  if (!root.activeElement) show(false);
}));
window.addEventListener('pageshow', () => { show(false); update(); });
window.addEventListener('hashchange', update);
host.addEventListener('routechange',update);
update();
