# Finding the words behind a shape

The initial player, the visual dictionary and the two later studies answer different questions. Open the first player from the [main checkout](../README.md). Use the research checkout below for the other pages.

## Open the research pages

Use Git, Node.js 24 and npm. Run from a clone with this project as `origin`. Choose a new directory for the worktree.

```sh
git fetch origin research/room-to-move
git worktree add --detach ../ug-study FETCH_HEAD
cd ../ug-study
npm ci
npm run dev
```

At the local address Vite prints, open one of the paths below. If the main player appears instead, check that `public/position.html` exists in the checkout running Vite. This guide covers [revision 02bd7ebb](https://github.com/vlad-ko/unspoken-geometry/tree/02bd7ebbe17cfab791e1cdae23cff5b05d5be4cae1d2630beb1c128e42dfa357). The research branch may move.

| Page | What to try |
| --- | --- |
| [Visual dictionary](https://github.com/vlad-ko/unspoken-geometry/pull/8) at `/dictionary.html` | Compare the sales and negotiation examples. Follow the first possible miss and the later turn that names it. The examples give the same pattern different words. A confirmed reading can still include disagreement. |
| [The porch light](https://github.com/vlad-ko/unspoken-geometry/pull/9) at `/depth.html` | Rotate the field and zoom to a phrase. Compare last week with this morning. |
| [Room to move](https://github.com/vlad-ko/unspoken-geometry/pull/10) at `/position.html` | Trace a lost option back to a word seventeen turns earlier. |

The dictionary tracks an annotated connection, stance, history and emphasis for each speaker. Change one annotation at a time. The shared pattern checks how the drawing responds to the labels. Would two independent readers choose the same labels?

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

Run from the research worktree.

```sh
node --test tests/dictionary.test.mjs tests/threads.test.mjs tests/position.test.mjs
```

Expect 16 tests to pass at the reviewed revision. The tests cover authored examples, including 76 combinations of turn, reply and report acceptance. They cannot tell us whether a reader understands the pictures. Use the [reader comparison](roadmap.md) for that question.

The studies use local copies of [threads.mjs](https://github.com/vlad-ko/synaplicity/blob/594871f8dbcc669b0fff132eeee502aa36fa4bd6/research/threads.mjs) and [position.mjs](https://github.com/vlad-ko/synaplicity/blob/594871f8dbcc669b0fff132eeee502aa36fa4bd6/research/position.mjs). They run independently of a storage service. A quotation uses a scenario revision, reply, turn and a zero-based UTF-16 range with the end excluded. Preserve that address when the camera moves.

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
