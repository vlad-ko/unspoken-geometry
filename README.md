# Unspoken Geometry

*Every conversation has a shape and a soul.*

“Want me to put the radio on?”

Four seconds go by.

“No, this is fine.”

I’m curious how long those four seconds felt to you. Would it make a difference if the two people in the car had been driving home together for twenty years? What if they’d just met?

[Try the ride in your browser](https://unspoken-geometry.vercel.app/dictionary.html#history). Read the reply at turn 02. Then go to 04 and read the two notes under **Trace the turn**. Stay at 04 and switch the notes off. Did you read “fine” any differently?

## What you can do with it

Unspoken Geometry is an interactive way to review a conversation. Follow a line between two speakers back to the words that prompted it. Try a different reply in a scripted exchange and see where the two versions part company.

If you’re reviewing a sales call, you might want to know where the seller started answering a question the buyer never asked. If you’re teaching negotiation, ask the class when the buyer lost Monday as a backup. Have each person point to the sentence that cost them the option.

| Open a study | A question to try |
| --- | --- |
| [The missed joke](https://unspoken-geometry.vercel.app/) | Hide the words. Where would you stop to check whether the joke landed? |
| [Visual dictionary](https://unspoken-geometry.vercel.app/dictionary.html) | The buyer says “Exactly” and still turns down the price. What did the two people actually agree on? |
| [The porch light](https://unspoken-geometry.vercel.app/depth.html) | If the light was on a timer, would you still expect someone to be awake? |
| [Room to move](https://unspoken-geometry.vercel.app/position.html#recognition) | When did Monday disappear from the schedule? When did the buyer say it was gone? |

The examples are fictional. Each study has its own [key to the drawing](docs/studies.md). Some connections come from repeated words. Others are a reader’s interpretation. The pictures can’t tell you what someone felt or predict how a person would have answered.

## Why we built it

It started with a joke. The first one landed. The follow-up didn’t. Explaining it took more words and somehow we were still looking for the moment we’d lost each other.

A transcript gave us every word. What we wanted to keep was the difference between what made sense at the time and what seemed obvious a few sentences later. Two people can point to the very same line for entirely different reasons. We wanted room for both.

[Dingemanse and colleagues](https://doi.org/10.1371/journal.pone.0136100) studied how people signal trouble in conversation and get one another to clarify it. That gave us a reason to mark “You lost me” separately from the reply that follows. [Templeton and colleagues](https://pmc.ncbi.nlm.nih.gov/articles/PMC9985966/) found that long pauses carried different social meanings for friends and strangers. That’s why our example lets you change the background while keeping the silence exactly as long.

Does the drawing actually help you find the line you missed? The [next comparison](docs/roadmap.md) asks readers to show their evidence. If all we’ve done is make a guess look convincing, we’d be better off with the transcript.

## Run it locally

Use Node.js 24 and npm. Run these commands at the repository root.

```sh
npm ci
npm run dev
```

Open the local address Vite prints. The first study is **The missed joke**. The [Friday negotiation](scenes/negotiation.txt) is in the Transcript lab. Both examples are fictional. The app needs no microphone or model account.

1. Select **Hide words** and press **Play**. If something catches your attention, select **Mark this turn**.
2. Reveal the words. Which line would you show another reader to explain your mark?
3. Change endings. A, B and C share their first five turns. If you have gone further, the player returns to turn 5. Marks belong to the selected ending and clear on reload.
4. Compare turn 6 in B and C. C repeats four words from turn 4 that the filter tracks. B repeats none. Which reply does more to address “You lost me”?

A light marks a turn. A line joins turns that repeat a selected word. The folds respond to the text and the preceding turns. Their movement leaves the interpretation to you. A brighter connection cannot tell you how well the speakers understood each other.

## Read a transcript

Open [Transcript lab](https://unspoken-geometry.vercel.app/prototypes/notebook.html). Select a built-in scene or choose **Open transcript** and paste one turn per line.

```text
Lee: Can we still make Friday?
Ari: I thought Friday was the deadline for the signature.
```

Add a note to a later turn and link it to an earlier one. Use **Save session** before reloading. Reopen the JSON file through **Open transcript**. The lab also reads Resonance 0.1 sessions.

Processing stays in the browser. The exported file includes the words and notes. Keep it out of issues and commits. Other examples include [mock testimony](scenes/testimony.txt), [a simulated session](scenes/session.txt) and [a repetition control](scenes/echo.txt). The [original standalone prototypes](public/prototypes) still open offline.

## How the projects fit together

[Synaplicity](https://github.com/vlad-ko/synaplicity) is a separate project. It keeps track of which records support a claim and when they became available. The porch light and booking studies use [pinned copies of its reader](docs/synaplicity.md) in the browser. The dialogue and the drawing rules live here. You can run every study without a database server.

- [What the marks mean](docs/principles.md) explains how to check a connection.
- The [research notebook](docs/research.md) and [chapters](docs/chapters/README.md) connect the examples to the papers that informed them.
- [Contributing](CONTRIBUTING.md) covers builds and tests. The [journal](docs/journal.md) keeps the history.

The code uses the [MIT license](LICENSE). External datasets and publications retain their own terms.
