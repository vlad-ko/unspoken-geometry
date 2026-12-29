# Read it before you compare notes

“Take your time.”

If I told you how dinner turned out, would you still remember what you thought those words meant the first time you read them?

[Open the study](https://unspoken-geometry.vercel.app/independent.html) and send the same link to a second reader. Leave the annotated version for later. Both of you get the same twelve lines of fictional dialogue.

## On your own

1. Read through turn 6. Write what you think each person meant or heard. **I’m unsure** is a complete answer. You can use an alias or leave the name blank.
2. If a line mattered, select it. Choose **First word** and **Last word** to narrow the quotation. Leave it unmarked if you can’t point to a line.
3. Choose **Save this reading**. You can download a copy now. The next three lines appear only when you ask for them.
4. Answer again at turns 9 and 12. Use **Through 06** to revisit your first answer. It stays as you wrote it. **Download reading** saves every answer so far, even when you’re looking at an earlier one.

A reload normally brings back saved answers in this tab. Drafts disappear. Use **Open file** to resume a downloaded reading. **New reading** clears the current tab’s saved view. Keep a copy before starting over.

## Together

Once you’ve both saved through the same turn, exchange files if you’re comfortable doing so. Choose **Compare two** and open the two individual JSON files. A copy of your own file won’t work as the second reading. If the versions differ, check the scene revision and the last saved turn.

Read both answers before choosing **Your assessment**. “Same words” means you highlighted the same passage. You might still disagree about it. You might also have cited different lines to make the same point.

Mark **Different readings** and the study offers a link back to the first checkpoint where you marked a difference. That’s as precisely as three checkpoints can locate it. The highlights tell you exactly which words each reader cited. Neither tells you when a person changed their mind.

**Download comparison** keeps both originals and your assessments together. **Download A** and **Download B** recover the individual readings. Reopen the comparison to check that both names and the original quotes survived.

## What stays private

The study reads files in the browser. It has no account or upload step. Use separate devices or fresh tabs and fictional material. The JSON is plain text. Anyone with the file can read or edit it. A file ID distinguishes saves and cannot verify a person’s identity. The full script ships with the site, so someone inspecting the source can read ahead.

## Check the implementation

[The study model](../public/independent-model.mjs) checks the transcript revision and each selection against [the script](../scenes/session.txt). The start and exclusive end are UTF-16 offsets within one speaker’s line. The selected text must match whole words including punctuation. A missing mark stays empty.

For each checkpoint, Unspoken Geometry sends the visible lines, question and attributed responses to the local [Synaplicity reader](synaplicity.md). Identical selections share one citation. The reader returns the accounts for that question. The app keeps the uncertainty flags and your assessment in the file. Changing an assessment leaves both accounts alone.

Run `node --test tests/independent.test.mjs`. The tests use fictional answers. To check the interface, reload a complete file at turn 6. Look for any later words in the page or accessibility tree. Try opening a file with a different revision. The current reading should survive the error.

[First pass #22](https://github.com/vlad-ko/unspoken-geometry/issues/22) · [Comparison #23](https://github.com/vlad-ko/unspoken-geometry/issues/23) · [Study protocol, including spoilers](second-plate.md)
