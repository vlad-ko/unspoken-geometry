# Nebula Store · concept log

What would we lose if we stored only the latest interpretation of a conversation?

This log follows the [research chapters](README.md). Each row proposes a capability and a way to test it. Existing local files and replay are the starting point. No storage engine, schema or naming decision follows from a row.

**Name check · 26 December 2026** · [hadv/NebulaStore](https://github.com/hadv/NebulaStore) already uses the joined spelling for a .NET port of Eclipse Store that persists object graphs. The overlap is close enough to confuse searches. Keep **Nebula Store** as the working codename within Unspoken Geometry and revisit naming before any independent release. This was a project search only.

## Questions the store should be able to answer

| Chapter | Candidate distinction | Simplest check | What would justify adding it? |
| --- | --- | --- | --- |
| 01 | Source turn and attributed reading | Hide one reader's notes. Compare T1–T3 with the original. | A second reading would otherwise replace or change the first. |
| 02 | Literal recurrence and proposed meaning | Show the matched span and the reader's reason independently. | One exists without the other, or they point to different turns. |
| 03 | Encounter, participants and provenance | Swap the name on the historical card. Only the proposed shared history should change. | A convention incorrectly follows Kit into every relationship. |
| 04 | When an event happened, when it became knowable and when a reading changed | Run the timer test below. | A replay backdates evidence or loses an earlier interpretation. |
| 05 | Recorded, edited and unknown signals | Remove the audio. Keep the text. A missing gap must remain unknown. | Artificial silence gets treated as recorded behavior. |
| 06 | Shared event, audience and links involving several events | Ask what Dev could see in each version. Check the reason a reader connects tea, the timer and the key. | Splitting a group event into pairs loses who witnessed it together or leaks a private line. |
| 07 | Durable association, passing activation and an explainable path | Let the mug cue fade and replay it with the field off. | A direct reference misses useful earlier evidence that an indirect route consistently retrieves. |

Log each concept as **proposed**, **observed in a named comparison**, **retained**, or **set aside**. The rows above are proposals. Record counterexamples and the branch that prompted a change in [issue #2](https://github.com/vlad-ko/unspoken-geometry/issues/2). Keep link provenance when a reading is contested.

## The timer test

One month ago, Kit told Mara that the porch light meant tea was on the stove. Last night Mara asked if Kit would still be up. Kit promised to leave the porch light on. A reader sees the following evidence in stages.

| What the reader has seen | What the model may show | What must stay separate |
| --- | --- | --- |
| 1 · T1–T3 alone | “Okay” and the reader's initial answer, including uncertainty | No tea, mug or timer in the links, rankings or layout |
| 2 · The month-old exchange is revealed | A possible invitation linking T2 to the earlier tea exchange | That exchange happened first, but the reader only learned of it now |
| 3A · “I switched the light to a timer last week.” | A new challenge to treating the light as evidence that Kit was awake last night | The invitation may still stand. Keep the earlier reading available. |
| 3B · “I switched the light to a timer this morning.” | A change that happened after last night's exchange | No evidence from 3A. A later installation cannot explain last night's light by itself. |

**Paper check** · Return from 3A to step 1. All visible evidence should match a fresh first pass. Then move from step 2 to 3B. The branch must contain no trace of the “last week” claim. A person cannot unlearn a disclosure, so use fresh readers for an independent comparison. Rewinding the software tests reproducibility.

The key relationship here is a challenge to an inference. The timer can weaken the link from *light on* to *Kit awake* without erasing the link from *light on* to *tea*. Try an ordinary note pointing at a specific earlier link before introducing a new representation.

## Particle ideas worth testing individually

| Idea | First manipulation | Watch for |
| --- | --- | --- |
| Attraction or inhibition | Enable one directed influence between two candidate associations, then remove it. | A strong connection in an argument may coexist with disagreement. |
| Intensity and decay | Let a cue briefly raise activation and then fade over turns. | The original observation must survive fading. |
| Frequency | Compare one occurrence with several literal repeats of the same phrase. | Repetition can dominate retrieval without adding evidence. Acoustic frequency is a separate measurement. |
| Volume | Vary the spatial reach of a cue while holding its strength fixed. | A wider glow may just look impressive. Measured sound level belongs to the recording. |
| Plasticity | Compare a fixed link with one reinforced by independent new encounters. | The system retrieving its own suggestion repeatedly can manufacture apparent support. |

Before retaining a property, compare the simplest reference list with the proposed behavior on an unseen exchange. Record a helpful result, a misleading result or no difference. Preserve uncertainty. A visual effect can be worth keeping for exploration even if it does no work in storage or retrieval.
