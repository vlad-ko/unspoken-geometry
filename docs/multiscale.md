# From a shape to its evidence

Study 03 · The porch light · A research branch of the visual dictionary

**Can someone see a change from across the room and then follow it all the way down to a word?** A successful overview should be simple enough to remember. A close reading should explain why this particular shape appeared and what another reader might see.

Open [the study](../public/depth.html) through the development server at `/depth.html`. Drag to orbit, pinch or scroll to zoom, or choose a level. Move through the six disclosures. At 03 compare the readings of “Okay”. At 04 the reader learns an older custom. At 05 change when the timer was installed. At 06 choose the mug and trace it back to the invitation. Try switching off the readings. The original words remain available.

## A dictionary across scales

| Scale | What a mark means | What Synaplicity supplies |
| --- | --- | --- |
| Whole | Each speaker has a color. Each turn adds a fold. More readings add contours, even when they disagree. | Source IDs, speaker and the set of readings citing each turn. |
| Threads | A point groups the references behind one reading. Gold follows the selection. A dashed route marks a qualified inference. | Ordered references, author, availability and later updates. |
| Phrases | A glyph locates a particular span. Two occurrences of “porch light” have different addresses. | Exact text and source range. |
| Voice | The optional synthetic contour adds a ripple around “Okay”. Unknown is the default. | A separate branch of seven relative pitch samples. No human voice is present. |

The visual shape is a projection. The preset 3D locations and decorative specks carry no semantic weight. Each fold uses 23 base contours and three per distinct reading. A local ridge grows with the number of readings that cite the phrase. To illustrate sensitivity, a qualified reading contributes 0.45 instead of 1 to that ridge, which saturates. These constants are arbitrary design choices. Density measures annotation activity. It cannot establish love, tension, importance or confidence.

The two colors refer to speakers. Reader A and reader B are distinct fictional observers. Try the final readings “Making room for someone” and “Still no direct answer”. Both can survive the very same evidence. Being loved and feeling uncertain are compatible. Neither is asserted as the participants’ private state.

## What we borrowed and what to test

- [Shneiderman, 1996](https://www.cs.umd.edu/users/ben/papers/Shneiderman1996eyes.pdf) motivates an overview followed by filtering, zoom and details. Test whether words and evidence remain easy to locate after rotation.
- [Holten, 2006](https://pubmed.ncbi.nlm.nih.gov/17080795/) groups related edges to reduce clutter. This study collapses phrase endpoints to their turns at the widest scale. It does not implement Holten’s algorithm. Ask whether people mistake a shared curve for common cause.
- [Atcheson, Sethu and Epps, 2018](https://www.isca-archive.org/interspeech_2018/atcheson18_interspeech.html) motivate keeping disagreement visible. Show each reading separately before showing overlap. Test whether one label anchors the next reader.
- [Templeton et al., 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9985966/) motivate holding a signal fixed while changing social context. Test the same pause in a familiar and unfamiliar exchange. Their finding does not validate a pitch-to-feeling map.
- [Locatello et al., 2019](https://proceedings.mlr.press/v97/locatello19a.html) show why unsupervised disentanglement needs assumptions. Preserve a small stable dictionary for source identity and timing. Let a learned model propose patterns in a switchable layer. Require held-out evidence before giving a pattern a name.

## Next comparison

Counterbalance plain text, a list of references and the 3D view on fresh fictional conversations. Ask readers to locate a possible change, cite the earliest defensible evidence, identify what remained unknown and produce another account. Measure unsupported claims as well as time and source accuracy. If readers become more certain without finding better evidence, simplify the display.

Test transfer with the earlier Friday negotiation. Learning that the buyer can sign today should weaken the signature hypothesis while preserving a question about weekend support. Hold out a different topic and the speakers when evaluating a learned mapping. A cluster that tracks speaker identity or loudness has not earned the name “tension”. A participant’s account of love belongs to that participant, at that moment, with their consent.

The [study model](../public/threads.mjs) now uses the [Synaplicity reader](synaplicity.md) to retrieve visible records and trace a reading to its phrases. The [original experiment](https://github.com/vlad-ko/synaplicity/blob/9f24bd49276d05cf8f93cf90def7f49dc524db7b/research/multiscale.md) describes the design. The [replay checks](../tests/threads.test.mjs) cover this hand-authored example. The study has no automatic emotion inference, learned geometry or production storage.
