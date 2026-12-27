# Unspoken Geometry

*Every conversation has a shape.*

Can you spot the moment two people lose each other before you hear what they said? Unspoken Geometry is an open-source playground for exploring that question. It pairs a silent visual experiment with a transcript reader for examining the evidence behind a connection.

## Try it

Use Node.js 24 and npm. No cloud credentials, microphone or external AI service required.

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. For the production build, run `npm run check` and `npm run preview`. The output in `dist/` can be served at the root of a static site. The Vercel configuration uses Vite defaults. Connecting a hosting account is a separate step.

### Experiment 01 · The missed joke

1. Turn on **Hide words** and press **Play**. Mark a turn where you think something changed.
2. Reveal the dialogue and revisit your mark. Which words support your reading? Can you think of another explanation?
3. Switch from ending A to B. Both versions have the same first five turns. The selector returns you to the fork if you have passed it.
4. Try C, the repetition control. Does seeing a stronger visual connection change how you read a repeated phrase?

The examples are fictional. A light represents a spoken turn. A line connects turns that repeat a selected word. The folds are generated from the text and turn history. The colors, distance and movement are artistic. They cannot establish emotion, understanding, honesty or intent. Marks live in the current tab until reload.

### Bring a transcript

The **Transcript lab** lets you explore speaker-labeled text, link a later line to an earlier one, add competing interpretations and export a session. It accepts plain text and existing Resonance 0.1 JSON sessions. Both original prototypes in [public/prototypes](public/prototypes) also run as standalone HTML files.

Try a [fictional negotiation](scenes/negotiation.txt), [mock testimony](scenes/testimony.txt), a [simulated counseling session](scenes/session.txt) or a [repetition control](scenes/echo.txt). To paste your own example, use one line per turn.

```text
Lee: Can we still make Friday?
Ari: I thought Friday was the deadline for the signature.
```

Transcript processing stays in the browser. Exported JSON contains the text and notes. Keep personal material out of issues, screenshots and version control. Use fictional excerpts for public discussion.

## Research and development

- [Research chapters and controlled variations](docs/chapters/README.md)
- [Synaplicity](https://github.com/vlad-ko/synaplicity) · [Companion data store research](docs/chapters/synaplicity.md)
- [Project principles and architecture](docs/principles.md)
- [Research notebook and annotated bibliography](docs/research.md)
- [Roadmap and experiment design](docs/roadmap.md)
- [Contribution guide](CONTRIBUTING.md)

The React interface uses a deterministic TypeScript model and a Three.js renderer with a Canvas fallback. The renderer receives only the observed portion of the dialogue. The transcript lab can separately reveal later references.

```sh
npm test
npm run build
python3 -B -m unittest discover -s tests
```

The optional Python 3.9+ extractor converts one locally obtained AnnoMI CSV or ConvoKit JSONL conversation to speaker-labeled text. Run `python3 tools/extract.py --help`. Check the source data's terms, speaker labels and row order before using an excerpt. Replacing speaker labels alone cannot anonymize a conversation.

[MIT license](LICENSE) for the project code. External research and datasets retain their own terms.
