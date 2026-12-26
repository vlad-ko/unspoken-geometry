# What comes back at “You lost me”?

This is the first comparison proposed in [issue #2](https://github.com/vlad-ko/unspoken-geometry/issues/2). Start with the words a reader remembers and the words the current model repeats. The field stays off. Nothing is recorded automatically.

## Try one ending

Use Node 24 at the repository root. No install, credentials or running server are needed for these commands. Pick one ending per reader. For a clean first pass, share only the printed prompt. Keep the table below out of sight.

```sh
node tools/recall.mjs A 5
node tools/recall.mjs A 6
```

Pause after each command. Save the response privately before printing the next page. Repeat for turns 7 and 8. “Nothing” is a valid response. Keep the first answer even if a later turn changes it. Use B or C with a fresh reader so they have not already seen another ending.

After all four answers, run each page again with the reveal flag.

```sh
node tools/recall.mjs A 6 --reveal
```

| Ending and turn | Earlier line(s) recalled | Quoted cue or reason | Word matches revealed | Alternative reading or change of mind |
| --- | --- | --- | --- | --- |
| | | | | |

Use one row per turn per reader. Keep files outside the public repository. A reader and a match can point to the same line for different reasons.

## Facilitator check

The [existing word filter](../src/experiment.ts) produces these links. Each cell names earlier turns that share selected words with the current turn. These are reproducible program outputs. We have no reader results yet.

| Current turn | A | B | C |
| --- | --- | --- | --- |
| T5 | None | None | None |
| T6 | None | None | T4 (customs, officer, producer, credit) |
| T7 | T2 (budget), T4 (customs) | T2 (budget) | T4 and T6 (customs, officer) |
| T8 | T6 (movie, stars) | T4 (customs, officer) | T4 and T6 (producer, credit) |

At T6 in B, “I skipped a step” could bring “You lost me” back to mind without repeating a selected word. In C the speaker repeats four selected words from T4. Neither result establishes that the speakers have understood each other.

## Before trying a memory model

- Look for a connection readers can explain that the word filter misses. Also keep a strong word match a reader found unhelpful. Preserve the responses separately.
- For a missed connection, first try showing a reader's explicit link. Would a second reader find the evidence easier to locate or simply adopt the suggestion?
- Only if an indirect path seems useful, compare retrieval with and without that path on a fresh exchange. Restrict each method to what was available then. Keep the reader's answers out of the inputs.

A tiny fictional example can expose a failure. It cannot establish which approach works best in real conversations. Leave the renderer, persistence and any emotion labels out of this comparison.
