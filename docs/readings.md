# The second plate

[Start at turn 6](https://unspoken-geometry.vercel.app/readings.html?turn=6). Robin says “take your time.” Max quotes those same words. Is anyone still waiting for dinner?

Use the arrow keys or select a turn. Open a numbered citation to inspect the original line. **Back to comparison** keeps your place. **Go to** rewinds the entire view.

| At this turn | What a reader can check |
| --- | --- |
| 06 | Max saw a dark kitchen. Robin had set two places. Neither has explained the phrase directly yet. |
| 08 | Robin explains the wish for a safe drive and dinner together. |
| 09 | Max describes hearing that Robin had already eaten. Both accounts are available for comparison. |
| 12 | They agree on a phone call. The two earlier readings remain. |

## Why two threads?

The gold words locate the common source at turn 1. Blue follows Robin’s explanation and pink follows Max’s. On a phone each account has a colored edge and a speaker label. Both cite turn 1. Robin’s other citations are 5 and 8. Max’s are 4 and 9.

Turn 9 is the first time we can show both accounts. We have no timestamp for the moment the two people began to understand the phrase differently.

The quotations come from [the fictional script](../scenes/session.txt). The short text beside **Reading** is an editorial paraphrase. The author chose the links. The study supplies the comparison explicitly. It does not infer disagreement from the wording.

## How the comparison travels

Open **Inspect the Synaplicity query**. The study runs this request at turn 9.

~~~sql
READINGS FOR meaning IN plate ON main AS OF 9
~~~

The browser supplies the dataset. The standalone store CLI has its own [incident example](https://github.com/vlad-ko/synaplicity/blob/main/docs/readings.md). Both use the same contract. Each account ID points to a reading in the returned rows. Each reading cites earlier or simultaneous sources. The shared line occurs once in the reply.

[The scene adapter](../public/plate.mjs) passes only the visible prefix to the [pinned reader](synaplicity.md#verify-the-dependency). The static site contains the whole fictional script, so rewind is a display feature. It offers no access control. Run `node --test tests/plate.test.mjs` to check every prefix against the archived dialogue.

[Issue #21](https://github.com/vlad-ko/unspoken-geometry/issues/21) tracks the display. [Synaplicity #24](https://github.com/vlad-ko/synaplicity/issues/24) tracks the query. Use [independent readings](independent.md) to collect and compare two readers’ answers before showing them this example.
