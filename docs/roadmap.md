# Unspoken Geometry
*Every conversation has a shape.*

Open-source project backlog · 26 December 2026 · Draft 01

## First milestone · Find the turn

Can a viewer watching a silent, evolving shape notice a moment worth revisiting and then use the original conversation to explain what changed? Can they recognize when there is too little evidence to tell?

**Demo target.** Play the same short exchange twice. Only the ending changes. Until that point, both visualizations must match. Afterward, the viewer can follow a reactivated thread back to an earlier line, save a reading and compare it with somebody else’s.

### Starting point

- [x] Build the offline Resonance prototype with transcript import, playback, word recurrence, reader notes, retrospective links and JSON export.
- [x] Write four fictional examples covering negotiation, testimony, a simulated session and a control.
- [x] Collect academic references, candidate datasets and unresolved design questions in the research notebook.
- [x] Run seven model tests and two adapter tests against synthetic fixtures. Real-corpus testing remains open.

## Next work session

- [x] **UG-01 · Preserve the baseline.** Put the current source under version control locally. Keep the original demo runnable. Use Unspoken Geometry in the new README and interface, and keep opening old `resonance-0.1` sessions. Decide public hosting separately.
- [ ] **UG-02 · Check the existing demo.** Test on a desktop browser and an Android phone. Paste text, play, scrub, pick a point, add a note, save, reopen and test reduced motion. Log failures with the shortest reproducing example.
- [x] **UG-03 · Create the first paired test.** Make the two endings below selectable using a shared opening. Start with blank annotations. Assert the shared opening in tests. Add a third version with literal repetition as a control.

### Experiment 001 · The missed joke

Use this fictionalized exchange to test the impulse behind the project without publishing a private chat.

| Turn | Speaker | Shared opening |
| --- | --- | --- |
| 1 | Lee | I like a little pushback. You can tease me. |
| 2 | Ari | Fine. Your casting budget would bankrupt a small country. |
| 3 | Lee | That one landed. |
| 4 | Ari | And the customs officer gets a producer credit. |
| 5 | Lee | You lost me. |

| Turn | A · The assumption gets explained | B · The assumption gets questioned |
| --- | --- | --- |
| 6 · Ari | The joke is that you hired so many movie stars. | I skipped a step. I had a different scene in my head. |
| 7 · Lee | I understood the budget part. Where did customs come from? | Ah, I thought we were still talking about the budget. |
| 8 · Ari | Well, the movie stars would have to fly in. | We were. The customs officer wandered in from another movie. |

Ask readers when the mismatch first became possible, when it became explicit, and whether either ending resolved it. These can be three different moments. “Unclear” is a valid answer.

## Build the smallest useful experiment

| Order | Issue | Completion check |
| --- | --- | --- |
| 4 | **UG-04 · Separate observation from interpretation** | Every proposed connection carries source turns, origin and the point at which it became available. Users can hide suggestions without hiding the words. |
| 5 | **UG-05 · Reproducible playback** | A fixed layout seed and the same prefix produce the same logical state at turns 1–5 in both stories. Scrubbing back restores it. No future words, notes or layout effects leak into the initial viewing. |
| 6 | **UG-06 · Give the field memory** | A later reference can wake an older thread. Put a hand-linked reference next to automatic word matching. Changing the seed moves the art while preserving the evidence. |
| 7 | **UG-07 · Silent viewing** | Hide transcript, hints and later context. A viewer can mark a moment or select “No clear change,” then reveal the words and revise their account without erasing the original. |
| 8 | **UG-08 · Two independent readings** | Load two exports of the same transcript, align by turn and compare linked passages. Warn if the transcripts differ. Preserve both accounts. |
| 9 | **UG-09 · Run a small pilot** | Compare text alone, text with a list of links and the interactive field. Use comparable excerpts in different orders so no one has to rediscover a twist they already know. Record which view helped and where it misled. |

**Development order.** UG-01, UG-02 and UG-03 can proceed independently. Build UG-04 and UG-05 before adding new visual effects. UG-07 can use the current renderer. A pilot can begin with two separately saved files while UG-08 is in progress.

### Decide what deserves another iteration

For each viewing record the scene, viewing condition, first marked turn, source words cited, alternative explanation, time to locate the evidence and confidence before and after the reveal. Ask what the viewer thought the colors meant.

- If the field helps people find defensible connections they missed in text, investigate which visual behavior helped.
- If a plain list works as well, keep the list as a baseline. Test whether the field helps with longer conversations.
- If a shuffled-link control generates equally confident stories, reduce the visual suggestion of meaning. Tell pilot participants that some links may be experimental controls.
- If two readers disagree, preserve the disagreement. Do not average it into an emotion score.

## Next research tracks

- [ ] **Negotiations.** Try one permitted CaSiNo conversation using the local extractor. Check turn order against the original. Hide outcome labels until readers finish. Compare satisfaction with the deal and perception of the other person separately.
- [ ] **Courtroom dialogue.** Follow one disputed term through a Supreme Court oral argument. Keep roles visible. Distinguish procedural interruptions from inferred disagreement. Use a separate fictional witness examination to test evidentiary distinctions.
- [ ] **Simulated counseling.** Try one AnnoMI demonstration and compare proposed reflection links with the available expert annotations. Record misses and ambiguity. Keep clinical claims out of the interface.
- [ ] **Voice.** Record two consented readings of identical lines, varying one feature at a time. Measure pause duration, pitch or level. Let the listener supply context. Never invent audio cues from a text file.
- [ ] **History.** Repeat the same exchange with and without prior context. Keep the transcript constant. Let a later disclosure add a dated interpretation to an earlier turn.
- [ ] **Open-source release.** Check name, domain and package availability, document dataset conditions, review the MIT license, add contribution notes and a reproducible build, and publish only after a release decision.

## Architecture for now

Keep the browser as the playground. Keep transcript parsing, observations, reader interpretations, evolving graph state and rendering separable. Use local files and a deterministic in-memory model. Preserve the current Canvas version as a reference when experimenting with Three.js or shaders.

Postpone a hosted backend, accounts, a graph database, live recording and automated emotion classification until a specific experiment gives them a job. Keep private transcripts and exported readings outside the public source tree.

## Decision log

| Date | Question | Working decision | Revisit when |
| --- | --- | --- | --- |
| 26 Dec 2026 | What are we calling it? | Unspoken Geometry, working title | Before public release |
| 26 Dec 2026 | What should the prototype demonstrate? | Revisiting a specific exchange with evidence | After the first pilot |
| 26 Dec 2026 | What should remain open? | Visual language, emotional dimensions and long-term memory model | When a controlled comparison gives a reason to choose |
