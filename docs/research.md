# Unspoken Geometry

**Dialogue Visualizer · Research notebook 01 · 25 December 2026**

Working names. Everything here is open to revision. The aim is to leave a good question and a runnable experiment for whoever picks this up next.

> What if you could watch a conversation with the sound off, notice that something had shifted, and go straight to the words that made you curious?

## 1. The conversation that started it

Consider a fictional conversation about casting between a person and an AI. The AI liked nearly every suggestion. The person asked for a little more disagreement and wit. A joke landed. The AI stretched it into a second joke that made no sense to the person. Then the AI explained the punchline. Then it finally acknowledged the missing connection. The banter came back.

Where did they lose each other? At the failed joke? At the first sign that the AI would endorse almost any suggestion? When it explained a joke the other person had already told it did not work?

Keep all three readings. A single point on a timeline would conceal the most interesting disagreement.

The original ambition was to see empathy, confidence, determination and factual grounding move through an AI conversation. The idea became more interesting when the subject expanded to the relationship itself. A close friend and a stranger in traffic may shout with the same intensity. Only one of those arguments carries twenty years of shared references. A salesperson and a buyer may sound perfectly aligned while talking about different deadlines.

The central design question is **what should remain visible when the words have passed?**

## 2. A visual language worth protecting

Imagine a single translucent volume suspended in space. Thousands of fine threads fold across each other. A small region becomes active. A remote part answers. A phrase that meant little ten minutes ago lights up because of something somebody just said. The old connection is still there when the flare fades.

At a distance, follow the movement. Up close, follow a thread to its source. Turn off the interpretation and see what is left.

| Time scale | What could be carried forward | Visual experiment |
| --- | --- | --- |
| Within a word | Pitch contour, emphasis, breath, change in level | A local ripple that travels along an existing fold |
| Between turns | Delay, interruption, overlap, pace, repeat or repair | A strand reaches, stalls, collides or continues |
| Across a conversation | A question left open, a term reused with a new meaning | A dormant point brightens when the idea returns |
| Across encounters | Shared references, familiar rituals, unresolved commitments | A persistent structure survives a sudden local disturbance |
| After new information | A participant revises what an old remark meant | A new path back to the old moment, with its own date and author |

Color can help track continuity. Assigning every red patch to anger would teach viewers an interpretation before they have seen the evidence. Let the form be expressive. Make the evidence inspectable.

### Four distinctions to preserve

1. **Intensity and closeness.** An argument can be loud and intimate. A courteous exchange can be remote.
2. **Agreement and understanding.** “I know why you want this. I still can’t do it” may be the clearest understanding in the room.
3. **Familiarity and trust.** Years of history can carry affection, fear, obligations, injuries or all four.
4. **Confidence and evidence.** An AI can sound certain while being wrong. A linked source, a source that supports a claim and an independently verified claim are three different observations.

For each participant, leave space for curiosity, warmth, perceived empathy, defensiveness, determination, humor and uncertainty. Between people, investigate reciprocity, tension, mirroring, interruption, deference, avoidance and repair. Over longer periods, ask what recurs or changes. These are prompts for inquiry. No full emotional taxonomy is required.

## 3. The first experiment you can run today

Open **../public/prototypes/notebook.html** in a browser. It works offline. The four scenes are original fiction. The readings are deliberately contestable.

**Start with “The second plate.”** Select the simulated session and turn off **Include later turns**. Read the opening line. Write your reading before advancing. At turn 8, add a different reading and link it back to turn 1. Return to turn 1. Toggle the later turns back on. The opening words have stayed exactly the same.

| Scene | Compare | Ask |
| --- | --- | --- |
| Negotiation, “The Friday deadline” | 1, 4, 7, 9 | When could the supplier first have noticed the distinction between a signature and weekend coverage? |
| Mock testimony, “The unopened envelope” | 2, 5, 8, 10 | What can “yes” establish about receipt, opening and knowledge? Which distinction did the objection introduce? |
| Simulated session, “The second plate” | 1, 5, 8, 9 | Can both accounts of “take your time” be sincere? What does each person think was understood? |
| Control, “The same words twice” | 1 and 4 | Is the second line a reminder, reassurance, irony or a simple repeat? Does the image tempt you to invent a story? |

The final scene is a check on us. If a beautiful animation makes every repeat look profound, the visualization has introduced a new source of bias.

### Reading the current prototype

- A light represents a turn. The white ring locates the selected one. Tap another light or choose a line in the transcript.
- Solid threads show repeated words after a small English exclusion list. The viewer lists the matching terms. A repeat may have no shared meaning. A paraphrase can go undetected.
- A reader adds a dashed gold link by writing a note on a later turn and choosing an earlier one. Multiple readers can disagree. The example comments were written by hand.
- **Include later turns** adds later matches and notes referring back to the selected turn. The transcript itself remains available in full. The switch supports exploration, not blinded evaluation.
- The curves respond to the selected speaker, text, turn and linked positions. Their exact geometry, color, depth and motion are artistic choices. Looking close together carries no measured emotional meaning.
- The display samples the graph to remain legible. The reading list carries more detail. The tool uses text alone. The playback pace is a reading aid. It did not hear any pauses or changes of pitch.
- Use **Open transcript** to paste speaker-labeled text or import a text file. **Save session** downloads the current scene, notes and selected turn. Reopen its JSON through the same dialog. Reloading without saving discards edits.

## 4. What the system might become

Start by preserving the original encounter. Add interpretations without changing the source. Give the renderer freedom to move while keeping each meaningful link traceable.

| Layer | Keep | First question |
| --- | --- | --- |
| Source | Exact turn, speaker label, source reference and available time boundaries | What was actually recorded? |
| Observation | A repeat, pause, overlap, explicit correction or change in reply length, with a source span | Can a second reader locate it? |
| Interpretation | Who proposed a connection, when, what supports it, alternatives and missing evidence | Whose reading is this? |
| Relationship memory | Repeated motifs, links across sessions and evidence that a link has weakened or returned | What changed because these people have a history? |
| Rendering | A reproducible layout plus an optional free-flowing view | Would another rendering lead the viewer to the same evidence? |

A useful engineering model is a graph that changes with each turn. Nodes can represent events, ideas and speakers. A single interpretation might connect an objection, two earlier statements and a later clarification. Give that connection its own identity so another reader can challenge it. Store **when the event happened** and **when someone proposed the connection** separately. A later revelation should never overwrite the earlier record.

Ordinary files and time-indexed records can store observations. The interesting behavior comes from which old patterns are activated together, what persists and how a new event propagates. Begin with an in-memory graph. A database decision can wait.

### Three modes to explore

- **Witness.** Watch an uninterrupted conversation with minimal interface. Pause when something feels significant.
- **Investigate.** Inspect the original lines, surrounding context, signal source and competing readings. Later, replay the audio and mask features one at a time.
- **Reconsider.** Compare what was visible then with what is visible now. Let two participants annotate independently. If a response is changed in a simulation, keep that branch visibly separate from the recorded conversation.

A future live version could take speaker-separated audio, align it with transcript spans and measure timing, pitch range and changes in loudness. Start with the speaker’s usual delivery in comparable situations. Treat the history of this particular pair as a separate source of context. Microphone gain, latency, language, disability, task demands and the need to think can all complicate interpretation. Unknown stays unknown.

## 5. Related work worth building on

This targeted reading list leaves questions of novelty open. The sources include academic papers, a dissertation, project descriptions and performance art. They support different parts of the idea. None validates an emotion detector for an individual interaction.

### Seeing a conversation

- **Bergstrom and Karahalios, [Conversation Clock](https://experts.illinois.edu/en/publications/conversation-clock-visualizing-audio-patterns-in-co-located-group/) (2006).** Group speech leaves a persistent visual history. Borrow the ability to see who has occupied the conversation over time. Ask what becomes visible if someone listens for a long time and then contributes one decisive sentence.
- **Pietrowicz and Karahalios, [Visualizing Vocal Expression](https://experts.illinois.edu/en/publications/visualizing-vocal-expression/) (2014).** Different ways to render voice parameters were studied for interpretability. Run a silent test. Can viewers locate a change in delivery without needing a legend of emotional labels?
- **MIT Center for Constructive Communication, [Anthology](https://www.ccc.mit.edu/project/anthology/).** A research interface organizes recorded conversations into navigable threads and lets people add responses later. Borrow the route from overview back into dialogue. A later participant’s response and a later interpretation need different marks.
- **Levin, Lieberman, Blonk and La Barbara, [Messa di Voce](https://www.flong.com/archive/projects/messa/) (2003).** This performance project turns vocal expression into responsive imagery. Study how tightly an image can follow a human gesture. Its relevance is aesthetic and interactive.
- **Kim and colleagues, [review of two-person conversation visualizations](https://arxiv.org/abs/1905.00653) (2019, preprint).** A useful map of prior designs and research purposes. Use it to compare whom each visualization helps and which question it lets them ask.

### Recognizing a return

- **Angus, Smith and Wiles, [Conceptual Recurrence Plots](https://doi.org/10.1109/TVCG.2011.100) (2012).** A way to study where concepts recur across discourse. Start by comparing an early turn with later turns, including turns from the other speaker.
- **Angus and colleagues, [Discursis in doctor–patient consultations](https://doi.org/10.1371/journal.pone.0038014) (2012).** The system derives conceptual material from transcripts and provides an interactive view of the conversation. It is a methodological comparator for our simple word matching.
- **Jungsu Oh, [University of Georgia dissertation on analogue psychotherapy sessions](https://openscholar.uga.edu/nanna/record/6038/files/Oh_Dissertation_Final_Revised.pdf?registerDownload=1&version=1&withMetadata=0).** An exploratory application to three psychotherapy transcripts examined phenomena including the return of earlier concepts. Begin with a few carefully read scenes. Three cases offer a method to try, not a general conclusion.
- **Brinberg and colleagues, [state space grids for dyadic conversation](https://doi.org/10.1080/19312458.2024.2413973) (online 2024).** Study the pair as an evolving joint system. Compare lingering, revisiting and transitioning between states with a simple grid before deciding which nonlinear effects earn a place.
- **Hua and colleagues, [How did we get here?](https://aclanthology.org/2024.naacl-long.414/) (2024).** Their work evaluates summaries of changing interaction patterns in a derailment forecasting task. Compare our image against a concise written account of the same trajectory. Their task differs from recognizing mutual understanding.

### Context changes what a signal can mean

- **Templeton and colleagues, [response timing and social connection](https://pubmed.ncbi.nlm.nih.gov/35042815/) (2022) and [long pauses among friends and strangers](https://doi.org/10.1098/rstb.2021.0471) (2023).** Faster replies were associated with connection in the first work. In the second, gaps longer than two seconds were associated with lower connection between strangers and increased connection among friends. Avoid a universal penalty for silence. The threshold belongs to that study. It is not a setting for the product.
- **[Systematic review of coordination during therapeutic rupture and repair](https://doi.org/10.3389/fpsyg.2023.1291155) (2023).** Seventeen studies considered signals across modalities. Methods varied and the authors called out selection bias. Preserve a distinction between behavioral alignment, reported connection and a clinician’s interpretation.
- **Danescu-Niculescu-Mizil, Lee, Pang and Kleinberg, [Echoes of Power](https://www.cs.cornell.edu/~cristian/Echoes_of_power.html) (2012).** The researchers examined linguistic style coordination in Supreme Court arguments and Wikipedia discussions. Who echoes whom matters. In court, role and procedure can explain a pattern. Word overlap in this prototype differs from the paper’s style measures.
- **Chawla and colleagues, [Towards Emotion-Aware Agents for Negotiation Dialogues](https://arxiv.org/abs/2107.13165) (2021, preprint).** The study treats satisfaction with the outcome and perception of the other person as separate prediction targets. Keep those two questions separate when examining a successfully signed deal.

**Working hypothesis.** A visual that holds several interpretations of the same exchange, lets later information reactivate earlier moments and lets the reader inspect the evidence may be more useful than a single emotional score. The papers above offer pieces to test. Whether the combination helps remains open.

## 6. Material for the next round

The source package contains only fictional dialogue. The following are possible research inputs, each governed by its own access and use conditions. Check those before acquiring, redistributing or publishing examples. The project’s MIT license does not cover these collections.

| Collection | Why it fits | First experiment |
| --- | --- | --- |
| [CaSiNo](https://www.convokit.cornell.edu/documentation/casino-corpus.html) · [paper](https://aclanthology.org/2021.naacl-main.254/) | 1,030 campsite negotiations, with participants’ reports about the outcome and counterpart | Hide final ratings, locate when priorities become explicit, then compare the two reports. The outcome cannot identify a unique turning point. |
| [Supreme Court Oral Arguments Corpus](https://www.convokit.cornell.edu/documentation/supreme.html) | Many speakers, role information and sentence timing where available | Follow one term across advocates and justices. Compare turns that clarify a premise with turns that challenge it. Oral argument differs from witness testimony. |
| [AnnoMI](https://github.com/uccollab/AnnoMI) · [study](https://www.mdpi.com/1999-5903/15/3/110) | 133 expert-annotated motivational interviewing demonstrations | Mark possible reflections independently, then reveal the existing labels. These are demonstrations, not private couples therapy records. |
| [CANDOR](https://talkbank.org/ca/access/CANDOR.html) · [metadata](https://convokit.infosci.cornell.edu/documentation/candor.html) | Video conversations between strangers and survey context | Later, compare transcript-only and timing-aware replays. This collection alone cannot answer questions about long-standing relationships. |

## 7. How to learn whether the picture helps

Start with a reader who has not seen the example notes. Give them a blank transcript from the scenes folder. Ask them to mark a moment that changed their understanding and quote the evidence. Have a second reader do the same independently. Their disagreement is data.

For a small pilot, rotate different excerpts across readers and three views. Use plain text, text with a list of recurrence links, and text with the animated field. Keep later information hidden until the first reading is recorded. Counterbalance which scene gets which view. The built-in scenes are for exploration. For a blinded pass, use truncated files and withhold the ending.

Record time to find relevant lines, whether the proposed change is supported by the quoted words, alternative explanations offered, and certainty before and after the reveal. Include scenes with no intended turning point. Compare with a visually similar animation whose links have been shuffled in a disclosed research condition. If the shuffled version produces equally convincing explanations, redesign the visual encoding.

### Questions to keep open

- Can a relationship have a recognizable visual signature when speaker names and topics are hidden? Does the effect survive changing the layout seed?
- Which parts of a conversation deserve to fade? What makes a dormant thread worth reactivating?
- Can the system show that two participants experienced the same moment differently while giving neither account automatic priority?
- How might someone mark “I felt heard here” without revealing the rest of a private conversation?
- How would a human–AI exchange show confident agreement, evasive reassurance or genuine correction? What evidence would distinguish them?
- What would a visibly uncertain connection look like? When is the honest choice to draw nothing?

## 8. Keep the notebook alive

Copy this entry for each experiment. Save the original source separately from the reading. Never publish another person’s private words as a test fixture.

- **Experiment / date / reader**
- **Question I had before watching**
- **Source, permission and context available**
- **Moment I noticed and exact words**
- **Earlier moment it brought back**
- **Another plausible account**
- **What changed after later context**
- **What the visualization may have led me to imagine**
- **What I would change or remove next**

The first milestone is small. Find one exchange where the visualization helps somebody ask a better question, then make sure they can show another person why.
