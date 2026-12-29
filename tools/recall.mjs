// Text-only companion to Experiment 001. No new matching rules or saved readings.
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { length, options, snapshot } from '../src/experiment.ts';

export function page(ending, turn, showMatches = false) {
  if (!options.includes(ending) || !Number.isInteger(turn) || turn < 1 || turn > length) {
    throw new RangeError('Choose a listed ending and a valid turn.');
  }
  const { turns, threads, at } = snapshot(ending, turn - 1);
  const lines = turns.map(({ speaker, text }, i) => `T${i + 1} · ${speaker} · ${text}`);
  if (!showMatches) {
    lines.push('', 'Which earlier line, if any, came to mind at this turn? Quote it and say why.');
  } else {
    const matches = threads.filter(link => link.to === at);
    lines.push('', `Repeated words at T${turn}`);
    for (const { from, words } of matches) lines.push(`T${from + 1} · ${words.join(', ')}`);
    if (!matches.length) lines.push('No match under the current word filter.');
  }
  return lines.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { positionals, values } = parseArgs({
      allowPositionals: true, options: { reveal: { type: 'boolean' } },
    });
    if (positionals.length !== 2 || !/^\d+$/.test(positionals[1])) throw new Error();
    console.log(page(positionals[0], Number(positionals[1]), values.reveal));
  } catch {
    console.error(`Usage: node tools/recall.mjs <${options.join('|')}> <1-${length}> [--reveal]`);
    process.exitCode = 1;
  }
}
