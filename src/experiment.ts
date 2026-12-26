// Fictional stimuli. Keep the opening identical and the branch identity out of the renderer.
const opening = [
  'I like a little pushback. You can tease me.',
  'Fine. Your casting budget would bankrupt a small country.',
  'That one landed.',
  'And the customs officer gets a producer credit.',
  'You lost me.',
];
const endings = {
  A: [
    'The joke is that you hired so many movie stars.',
    'I understood the budget part. Where did customs come from?',
    'Well, the movie stars would have to fly in.',
  ],
  B: [
    'I skipped a step. I had a different scene in my head.',
    'Ah, I thought we were still talking about the budget.',
    'We were. The customs officer wandered in from another movie.',
  ],
  C: ['The customs officer gets a producer credit.', 'The customs officer?', 'A producer credit.'],
};
export type Ending = keyof typeof endings;
export const options = Object.keys(endings) as Ending[];
export const split = opening.length;
export const length = split + endings.A.length;
export const names = ['Lee', 'Ari'];
export const lines = (ending: Ending) => [...opening, ...endings[ending]];

const skip = new Set('the you and that one was have would your gets were still'.split(' '));
function tokens(line: string) {
  return new Set(
    (line.toLowerCase().match(/[a-z]+/g) ?? []).filter((w) => w.length > 2 && !skip.has(w)),
  );
}
function seed(text: string) {
  let h = 41;
  for (const char of text) h = (Math.imul(h, 31) + char.charCodeAt(0)) >>> 0;
  return (h % 65536) / 65536;
}
export type Thread = { from: number; to: number; words: string[] };
export function snapshot(ending: Ending, at: number) {
  if (!Number.isInteger(at) || at < 0 || at >= length) throw RangeError('Invalid turn');
  const prefix = lines(ending).slice(0, at + 1);
  const terms = prefix.map(tokens);
  const threads: Thread[] = [];
  const turns = prefix.map((text, i) => {
    for (let j = 0; j < i; j++) {
      const words = [...terms[i]].filter((w) => terms[j].has(w));
      if (words.length) threads.push({ from: j, to: i, words });
    }
    return { text, speaker: names[i % 2], seed: seed(text) };
  });
  const phase = turns.reduce((sum, turn) => sum + 0.35 + turn.seed * 0.7, 0);
  return { turns, threads, phase, at };
}
export type Snapshot = ReturnType<typeof snapshot>;
