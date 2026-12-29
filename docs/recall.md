# What came back at “You lost me”?

In the missed joke a word can repeat after the speakers have lost each other. A reply can also pick up an earlier thought without repeating a word. Check what the reader recalls before showing a link.

## Read from the main checkout

Use Node.js 24 at the repository root. This example prints ending A through turn 5. Change the turn to 6, then 7, then 8. Save each answer before continuing. Give B and C to fresh readers.

```sh
node --input-type=module <<'JS'
import {snapshot} from './src/experiment.ts'
const turn = 5
const view = snapshot('A', turn - 1)
for (const row of view.turns) console.log(row.speaker, row.text)
JS
```

The last line reads “Lee You lost me.” Ask which earlier line, if any, came to mind. Leave room for “nothing.” Record the cited words, the reader’s reason and anything that remains open. Keep responses private.

## Check the word filter

Use this second command after collecting the answers.

```sh
node --input-type=module <<'JS'
import {snapshot} from './src/experiment.ts'
for (const ending of ['A','B','C']) {
  const view = snapshot(ending, 5)
  const matches = view.threads.filter(t => t.to === view.at)
  console.log(ending, matches.flatMap(t => t.words).join(', ') || 'none')
}
JS
```

```text
A none
B none
C customs, officer, producer, credit
```

The [existing word filter](../src/experiment.ts) produces these links. Each cell names earlier turns that share selected words with the current turn. These are reproducible program outputs. Reader responses remain open.

| Current turn | A | B | C |
| --- | --- | --- | --- |
| T5 | None | None | None |
| T6 | None | None | T4 (customs, officer, producer, credit) |
| T7 | T2 (budget), T4 (customs) | T2 (budget) | T4 and T6 (customs, officer) |
| T8 | T6 (movie, stars) | T4 (customs, officer) | T4 and T6 (producer, credit) |

At T6 in B, “I skipped a step” could bring “You lost me” back to mind without repeating a selected word. In C the speaker repeats four selected words from T4. Neither result establishes that the speakers have understood each other.

Compare an explicit link supplied by a reader with the word filter. Keep a missed connection the reader can explain and a match the reader found unhelpful. Test any proposed improvement on a fresh exchange.

The [earlier prompt tool](https://github.com/vlad-ko/unspoken-geometry/pull/4) prints a question and can reveal matches for one turn. On that draft checkout, run `node tools/recall.mjs A 5`, then `node tools/recall.mjs A 6 --reveal` after the first pass. The latter reports no match. The commands above work without that tool.
