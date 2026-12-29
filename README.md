# Unspoken Geometry

*Every conversation has a shape and a soul.*

A buyer asks, “Can we still make Friday?” The supplier holds the price through Monday. The buyer needs someone to answer the phone on Saturday.

At what point could the supplier have picked up on that?

Unspoken Geometry lets you mark a moment in a conversation and follow a visual connection back to the words. Someone else may pick a different moment. The interesting part is often the line they noticed and you missed.

## Run the first study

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

Open **Transcript lab**. Select a built-in scene or choose **Open transcript** and paste one turn per line.

```text
Lee: Can we still make Friday?
Ari: I thought Friday was the deadline for the signature.
```

Add a note to a later turn and link it to an earlier one. Use **Save session** before reloading. Reopen the JSON file through **Open transcript**. The lab also reads Resonance 0.1 sessions.

Processing stays in the browser. The exported file includes the words and notes. Keep it out of issues and commits. Other examples include [mock testimony](scenes/testimony.txt), [a simulated session](scenes/session.txt) and [a repetition control](scenes/echo.txt). The [original standalone prototypes](public/prototypes) still open offline.

## How the projects fit together

Unspoken Geometry owns the visual dictionary and the questions about dialogue. [Synaplicity](https://github.com/vlad-ko/synaplicity) is a separate project for storing evidence and the possibilities it supports. The browser app runs on its own. The later studies use local copies of example modules. A shared storage adapter remains proposed.

- [What the marks mean](docs/principles.md) explains the current screen and its limits.
- [Study guide](docs/studies.md) locates the visual dictionary, 3D porch light and negotiation on their research branches.
- [Research notebook](docs/research.md) connects the experiments to the literature.
- [Next comparison](docs/roadmap.md) uses a twelve-turn exchange. [Research chapters](docs/chapters/README.md) collect the related questions.
- [Contributing](CONTRIBUTING.md) covers builds, tests and writing. The [journal](docs/journal.md) keeps the history.

The code uses the [MIT license](LICENSE). External datasets and publications retain their own terms.
