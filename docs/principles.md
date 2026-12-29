# What does the line mean?

Two friends can disagree fiercely and understand every word. Two strangers can agree on Friday and mean different things by it. Start by showing the reader what connected two turns.

## The missed joke

| Visible feature | Source | Check |
| --- | --- | --- |
| Light | One turn, in order | Reveal the dialogue and find the speaker. |
| Thread | A selected word repeated in an earlier turn | Read the matched terms. A paraphrase can pass unnoticed. |
| Fold and motion | A deterministic value from each line drives the phase. The renderer supplies the rest. | A spelling change can move the surface without changing anyone’s position. |
| Mark | A viewer’s selection for the current ending | Switch away and back before reloading. |

In the [Transcript lab](../public/prototypes/notebook.html), a reader can add a dashed gold link. Open the note to find out why. The **Include later turns** switch changes the references in view. The transcript is still readable in full. For a blind reading, supply only the text available at that step.

## A visual dictionary needs a scope

In the porch-light study, density reflects how often readers cite a phrase. In the booking study, the blue form shrinks when a plan closes. Those are different quantities. Keep the key beside each [study](studies.md). Reusing a color for an unrelated measurement without a label invites the reader to carry the wrong lesson across screens.

For a common dictionary, reserve color for speaker identity and a stable address for each source. A selection should take the reader to the exact words and any competing accounts. A layer may change how a connection looks. Hiding that layer must leave the original words and their order intact. Test whether two paraphrased exchanges with the same annotated pattern still look related after swapping speakers.

In [Shared history](studies.md#shared-history), a gold arc refers to the earlier drive described in a note. A first meeting also needs evidence. When neither note is available, both histories are unknown. The pause has its own scale so a longer silence never pulls the speakers apart.

## Where to look in the code

[experiment.ts](../src/experiment.ts) takes an ending and a zero-based turn index. It cuts off later turns before selecting words and computing the phase. The tokenizer keeps runs of English letters longer than two characters and removes a short list of common words. A phrase in another language may yield no useful matches.

[Field.tsx](../src/Field.tsx) manages the canvas and motion preference. [render.ts](../src/render.ts) and [three.ts](../src/three.ts) draw the field, including a Canvas fallback. [main.tsx](../src/main.tsx) controls seeking and marks. Keep the model independent of the renderer. A repeatable snapshot is a better regression test than a screenshot alone.

## What the store needs to know

A person can learn on Friday what a remark on Monday referred to. Keep Monday’s text, Friday’s disclosure and the reader’s new explanation separately. Follow a [specific timer example](chapters/synaplicity.md). The [porch and booking studies](synaplicity.md) pass references and their availability to a local copy of the Synaplicity reader. The meaning of a pause and the shape of a fold stay here.
