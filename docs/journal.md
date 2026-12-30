# Intellectual journal

The dated entries preserve earlier decisions. The early entries are edited summaries. See the [principles](principles.md) for what the marks mean. Use the [roadmap](roadmap.md) for current work and the [research notebook](research.md) for sources.

## 2026-12-25–26 · Origins (reconstructed)

This reconstruction draws on the original research notebook and a recovered conversation summary.

A casting joke landed, a follow-up failed, and explaining the joke did not immediately repair the missing connection. This prompted a shift from evaluating individual AI responses to exploring the evolving relationship between participants. One question stayed with us. **What should remain visible when the words have passed?**

We began keeping intensity separate from closeness, agreement from understanding, familiarity from trust and confidence from evidence. Preserve competing interpretations and distinguish the time an event occurred from the time a reading became possible.

## 2026-12-26 · Continuity

An interrupted conversation prompted the decision to keep a journal under version control. We discussed a ChatGPT Project and an export of the original conversation. A custom GPT and an integration remain possibilities.

## 2026-12-27 · Two projects

Design decision, summarized. Synaplicity stands on its own. Unspoken Geometry is one application. The question that made the boundary clear was whether a claim about a timestamp could survive the loss of a witness. A storage system can answer that question without knowing what a speaker is.

The immediate experiment here is [a twelve-turn exchange](roadmap.md). An earlier phrase acquires a second meaning. Preserve the first reading. A separate trial changes a reply and follows a possible continuation. Keep the two exercises distinct.

Open question for the adapter proposal. Can we recover the [same sources](chapters/synaplicity.md) while letting either project change its implementation independently?

## 2026-12-29 · Competing interpretations

Design decision, summarized. Two people can agree on every observable detail and give different accounts of it. Keep their explanations on the same history. A change to the underlying exchange gets a separate path.

In [The second plate](readings.md) the phrase appears at turn 1. We can show both interpretations only at turn 9. The speaker labels and the choice of citations belong to this study. [Synaplicity #26](https://github.com/vlad-ko/synaplicity/pull/26) supplies a query for the accounts visible at a given turn.

[Issue #21](https://github.com/vlad-ko/unspoken-geometry/issues/21) covers the authored example. The next question is whether [saving an independent first reading](https://github.com/vlad-ko/unspoken-geometry/issues/22) changes what a reader can explain after seeing the second.

## 2026-12-29 · Before comparing notes

Implementation note for [#18](https://github.com/vlad-ko/unspoken-geometry/issues/18). Two readers underline the same words. Have they agreed on anything besides the quotation?

The [independent study](independent.md) saves each answer before revealing more of the conversation. The program compares the passages. Whoever opens the pair can record whether the explanations agree. A later assessment belongs to the comparison file, leaving both readers’ answers intact.

[First pass](https://github.com/vlad-ko/unspoken-geometry/issues/22) and [comparison](https://github.com/vlad-ko/unspoken-geometry/issues/23) cover the mechanics. We still need to find out whether the picture helps a reader locate better evidence than a plain list of citations. Keep that [comparison](https://github.com/vlad-ko/unspoken-geometry/issues/25) separate from the software checks.

## 2026-12-29 · Two reasons for a missing arc

At turn 03 neither ride has a gold arc. At 04 the right side still has none. What changed on the right? We now have a note saying Sam and Jo just met. The drawing alone cannot distinguish those two states.

The [ride dictionary](../public/ride-channels.mjs) gives prior history three values. Unknown and a documented first meeting draw alike. The explanation and transcript retain the distinction. Both use the same disclosed note as the drawing. The blind view receives only the arc flag. The timing key has its own source. Neither change requires a new storage format.

The first mobile review raised a question. Why show two identical rides and two copies of the same reply? The guided comparison now opens at 04 and shows the script once. When the histories are unavailable, a single drawing represents both rides. The blind replay keeps both fields so that their number cannot signal when a note arrives.

Serve the built site over HTTP and open `/dictionary.html#history`. Inspect both notes, toggle **Show history**, then rewind to 03. Check that the notes disappear. Select **Compare at 04** and switch between one and four seconds. Only the timing key and duration should change. For an unprompted first pass, open `/dictionary.html#blind-ride` directly. Whether the revised comparison helps readers remains an open question.

## 2026-12-29 · Moving between experiments

The footer links assumed readers would finish a study before choosing another. The upper-left menu now follows readers across the player, dictionary, reading studies and prototypes. [One directory](../public/experiments.mjs) supplies the links. Each page mounts [the same navigation](../public/experiment-nav.mjs) outside its study controls. Selecting the current study preserves the current turn. Switching pages can still discard unsaved edits.

To check a new entry, open it on a narrow screen, select another study and use Back. Check the current marker. In the dictionary, switch tabs and check the marker again. Use Tab and Enter to open the list and Escape to close it. Start a blind replay directly with `/dictionary.html#blind-ride` to check that no explanation appears in the bar.

## Entry protocol

Record date, source and provenance (verbatim, reconstructed, or new proposal), initiating question, competing interpretations, decisions and rationale, unresolved questions, and links to relevant experiments. Append corrections rather than silently rewriting history. Distinguish user-approved decisions from assistant proposals. Keep original private conversations outside the source repository, which contains the public examples. Do not commit credentials, personal material or raw transcripts. Use redacted excerpts only with explicit approval.

## Open questions

- Can visual continuity reveal something useful beyond a transcript and recurrence list?
- How should later information reactivate earlier moments without rewriting their history?
- How can uncertainty and disagreement remain visible without suggesting that the system reads minds?
- What is the minimum useful ChatGPT integration, and how would we evaluate it against the independent prototype?
