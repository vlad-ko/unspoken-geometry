// One directory for the player, the static studies and the original prototypes.
export const groups = [
  ['Investigation', [['What if one of them lied?', '/']]],
  ['Conversations', [
    ['Old friends and strangers', '/threads.html'],
    ['The missed joke', '/?study=joke'],
    ['Room to move', '/position.html'],
    ['The porch light', '/depth.html']
  ]],
  ['Visual dictionary', [
    ['Shared history', '/dictionary.html#history'],
    ['Across topics', '/dictionary.html'],
    ['Two endings', '/dictionary.html#endings']
  ]],
  ['Reading studies', [
    ['Independent readings', '/independent.html'],
    ['The second plate', '/readings.html?turn=6']
  ]],
  ['Original prototypes', [
    ['Dialogue notebook', '/prototypes/notebook.html'],
    ['Two voices', '/prototypes/voices.html']
  ]]
];

export function currentExperiment({pathname, hash, search}) {
  if (pathname === '/index.html' || pathname === '/')
    return new URLSearchParams(search).get('study') === 'joke' ? '/?study=joke' : '/';
  if (pathname === '/dictionary.html') {
    if (hash === '#blind-ride') return pathname+'#history';
    if (['#history','#endings'].includes(hash)) return pathname+hash;
  }
  return pathname;
}
