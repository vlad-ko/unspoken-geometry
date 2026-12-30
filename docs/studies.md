# Finding the words behind a shape

Open the [conversation player](https://unspoken-geometry.vercel.app/?study=joke) or [run the app locally](start.md#run-it-locally) from `main`. Use the paths below at the address Vite prints.

| Page | What to try |
| --- | --- |
| [Independent readings](https://unspoken-geometry.vercel.app/independent.html) at `/independent.html` | [Save an answer](independent.md) before reading on. Gold highlights the words each reader chose. A and B identify readers, regardless of which speaker they quote. |
| [The second plate](https://unspoken-geometry.vercel.app/readings.html?turn=6) at `/readings.html` | [Follow one phrase](readings.md) to two explanations. Check the shared source and the different citations. |
| [Visual dictionary](https://unspoken-geometry.vercel.app/dictionary.html) at `/dictionary.html` | Compare the sales call and negotiation. Which reply misses a concern? Which speaker says so? |
| [Shared history](https://unspoken-geometry.vercel.app/dictionary.html#history) at `/dictionary.html#history` | Keep the pause fixed. Change what you know about the two people in the car. |
| [The porch light](https://unspoken-geometry.vercel.app/depth.html) at `/depth.html` | Rotate the field and zoom to a phrase. Compare last week with this morning. |
| [Room to move](https://unspoken-geometry.vercel.app/position.html) at `/position.html` | Trace a lost option back to a word seventeen turns earlier. |

## Shared history

At turn 02, Sam has offered to put the radio on. Jo has waited four seconds and replied, “No, this is fine.” Write down what you think Jo meant. Go to 04. Jo gives an answer and two background notes arrive. To isolate the effect of the notes, stay at 04 and clear **Show history**. Jo’s answer stays in the shared dialogue.

| Mark | What you can check |
| --- | --- |
| Gold arcs in A | The note quotes Jo on an earlier drive. The arcs mark that reference. Their size says nothing about the strength of the friendship. |
| First meeting in B | A separate note explicitly says they just met. Without the notes, the two fields collapse into one with unknown history. |
| Ticks beside the pause duration | Each filled segment represents one scripted second before Jo’s reply. Change **Pause before 02**. The bridge and playback speed stay the same. |
| Diamond between the speakers | Jo confirms the preference for quiet. Only at turn 05 does Sam agree to leave the radio off. |

Rewind to 03. Both notes disappear, along with the gold arcs. The left and right arrow keys step through turns when focus is on a playback button. **Blind replay** lets you mark a visual change before reading the exchange.

[Templeton and colleagues](https://pmc.ncbi.nlm.nih.gov/articles/PMC9985966/) compared pauses among friends and strangers. This fictional ride lets you vary one detail at a time. The one- and four-second settings are examples. They carry no automatic judgment about comfort.

## The porch light

Mara asks if Kit will be awake. Kit promises to leave the light on. Drag to orbit. Scroll or pinch to zoom. The level controls also work without a gesture.

| Disclosure | Follow this connection |
| --- | --- |
| 3 | Select “Okay.” Read the two accounts before deciding whether the reply settled anything. |
| 4 | Find the earlier offer of tea. The words “porch light” now occur in two places. Select each occurrence separately. |
| 5 | Switch the installation date. A timer installed last week weakens the inference that somebody stayed up. The tea connection remains. |
| 6 | Follow the blue mug back to tea. Hide the readings. Check that the words still have the same addresses. |

At the widest scale a fold starts with 23 contours. Each distinct reading that cites the turn adds three. The local ridge gives a qualified reading a weight of 0.45 and another reading a weight of 1, up to a display limit. These are drawing choices. A crowded fold means the passage attracted annotations.

Gold follows the selection. A dashed route marks a qualification. The voice control supplies seven synthetic pitch samples for “Okay.” No one recorded a voice. Decorative points have no associated observation. The [card exercise](shared-history/README.md) uses a different wording of the tea custom. Keep its source IDs separate.

## Room to move

At turn 19 select the lost Monday option. Rewind through its citations. Replay with “Hold Friday” instead of “Book Friday.” Then leave the wording alone and question the staffing report.

| Turn | What changes | What stays open |
| --- | --- | --- |
| 2 and 3 | A booking goes to scheduling. The Monday line becomes dashed. | All three listed plans still count. |
| 9 | The noon rule releases Monday after a booking. A hold preserves it. | Either Friday plan may still work. |
| 11 and 12 | Pink reaches on a demand. Blue curves aside on a question. | The list of plans stays the same. |
| 17 and 19 | A site requirement and an accepted staffing report close the in-house Friday plan. | Contest the report and that plan remains unresolved. |

Blue size follows the number of listed plans still in play, including unresolved ones. The dotted circle is a fixed reference. Pink reach marks an explicit demand. A shrinking blue form says nothing about how intimidated the buyer felt. Notice that a dashed line here means risk, while the porch-light page uses one for a qualified reading. A combined view will need separate labels.

“Book” matters because of a scheduling rule. It has no effect on crew availability. The replay holds the later words fixed. A real supplier could answer differently. Keep an authored replay distinct from a forecast.

## Verify the evidence

Run from the project root after `npm ci`.

```sh
node --test tests/dictionary.test.mjs tests/threads.test.mjs tests/position.test.mjs
```

The tests cover authored examples, including 76 combinations of turn, reply and report acceptance. They cannot tell us whether a reader understands the pictures. Use the [reader comparison](roadmap.md) for that question.

The porch and booking studies run on [local copies of the Synaplicity reader](synaplicity.md#verify-the-dependency). The dictionary works independently. A quotation uses a scenario revision, reply, turn and a zero-based UTF-16 range with the end excluded. Preserve that address when the camera moves.

## Reasons to change the drawing

- [Shneiderman, 1996](https://www.cs.umd.edu/users/ben/papers/Shneiderman1996eyes.pdf) motivates an overview followed by filtering, zoom and details. Test whether words and evidence remain easy to locate after rotation.
- [Holten, 2006](https://pubmed.ncbi.nlm.nih.gov/17080795/) groups related edges to reduce clutter. This study collapses phrase endpoints to their turns at the widest scale. It does not implement Holten’s algorithm. Ask whether people mistake a shared curve for common cause.
- [Atcheson, Sethu and Epps, 2018](https://www.isca-archive.org/interspeech_2018/atcheson18_interspeech.html) motivate keeping disagreement visible. Show each reading separately before showing overlap. Test whether one label anchors the next reader.
- [Templeton et al., 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9985966/) motivate holding a signal fixed while changing social context. Test the same pause in a familiar and unfamiliar exchange. Their finding does not validate a pitch-to-feeling map.
- [Locatello et al., 2019](https://proceedings.mlr.press/v97/locatello19a.html) show why unsupervised disentanglement needs assumptions. Preserve a small stable dictionary for source identity and timing. Let a learned model propose patterns in a switchable layer. Require held-out evidence before giving a pattern a name.

- [Sinaceur and colleagues](https://www.gsb.stanford.edu/faculty-research/publications/hot-or-cold-communicating-anger-or-threats-more-effective-negotiation) experimentally distinguished threats from expressions of anger. This study only marks explicit requests and deadlines. It does not transfer their experimental effects to this exchange.
- [A Dynamic Strategy Coach for Effective Negotiation](https://aclanthology.org/W19-5943/) motivates looking at a move in context. Our replay asks which alternative survives a change in wording. It provides no learned strategy advice.
- [Research on dialogue control and task actions](https://aclanthology.org/2019.dnd-10.10/) informs the separation between a redirect and a change in the feasible plans.

On fresh examples, compare transcript alone with transcript plus geometry. Ask readers to locate the first reversible risk, the later loss, and a forceful move that changed nothing. Record whether they cite both independent branches, can describe a plausible alternative and avoid unsupported claims about intent. Swap speaker colors, paraphrase demands and include a case in which giving up an option is a good trade. A single score would hide that distinction.
