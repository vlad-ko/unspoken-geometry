import {projectChannels} from './visual-channels.mjs';

// Only the already disclosed scene enters the dictionary. Keep the source IDs
// distinct even when the two notes arrive at the same turn.
const dictionary = [
  {
    id:'ride.v1.history', label:'Previous drive', encoding:'Gold arcs',
    limit:'The arcs cannot tell us how close Sam and Jo feel today.',
    read: scene => ({
      value:scene.note ? Boolean(scene.history) : null,
      sources:scene.note ? [scene.history ? 'drive-note@04' : 'meeting-note@04'] : []
    })
  },
  {
    id:'ride.v1.pause', label:'Pause before 02', encoding:'One tick per second', unit:'s',
    limit:'Timing alone cannot tell us why Jo paused.',
    read: scene => ({value:scene.pause, sources:scene.pause === null ? [] : ['script@02']})
  }
];

export const rideChannels = scene => projectChannels(dictionary, scene);

export function rideView(scene, blind = false) {
  const [history, pause] = rideChannels(scene);
  const arcs = history.value === true;
  if (blind) return Object.freeze({arcs});

  const unknown = history.value === null;
  const summary = unknown ? 'History unknown. No note is available.'
    : arcs ? history.encoding + ' mark an earlier drive.'
    : 'The note confirms a first meeting.';
  const explanation = unknown ? 'A missing arc leaves the question open.'
    : arcs ? history.limit : 'The missing arc alone couldn’t tell us that.';
  return Object.freeze({
    arcs, summary, explanation, pause,
    evidence:history.sources.length ? Object.freeze({
      id:history.sources[0], text:scene.note, turn:4
    }) : null
  });
}
