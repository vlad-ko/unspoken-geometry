# Unspoken Geometry

*What if one of them lied?*

A courier is dead. Five people had keys. Four have alibis. Can you reopen three by questioning a single source?

Unspoken Geometry is an interactive playground for [Synaplicity](https://github.com/vlad-ko/synaplicity). Change an assumption, watch the geometry respond and inspect the exact calculation behind the picture.

## Play Case 01

Run with Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the address Vite prints. Select a person to inspect an alibi. Set evidence aside, undo a change or copy a link to the comparison. Gold orbits show surviving routes of support. The case is fictional. An open alibi carries no judgment about guilt.

**How was this built?** opens a runnable query and its response. Change a dependency in [the case](public/platform/case.mjs) and see how the [field](public/platform/field.mjs) responds. The [engine guide](docs/synaplicity.md) explains the pinned reader.

## Which Friday?

Open `/friday.html` from Experiments. Two friends both said Friday. Compare one check with two, undo a choice and inspect which dates still fit. [The case](public/friday-case.mjs) uses Synaplicity to filter the four pairs and the [R8 research helper](https://github.com/vlad-ko/synaplicity/pull/77) to suggest a check. The calendar entries cannot establish intent.

Run `node --test tests/friday.test.mjs` to exercise all four endings.

## Every conversation has a shape and a soul

The Experiments menu keeps the conversation studies together. Start with [Shared history](https://unspoken-geometry.vercel.app/dictionary.html#history) or open `/?study=joke` for the original player. The ride runs independently. The negotiation and reading studies use the local engine.

## Guides

- [Try a study or bring a transcript](docs/start.md) · [Run locally](docs/start.md#run-it-locally)
- [Read independently](https://unspoken-geometry.vercel.app/independent.html) · [Compare notes with another reader](docs/independent.md)
- [See the annotated example](https://unspoken-geometry.vercel.app/readings.html?turn=6) · [Follow the citations](docs/readings.md)
- [Read the visual dictionary](docs/studies.md) · [What the marks can tell you](docs/principles.md)
- [Why the store is separate](docs/architecture.md) · [Trace a booking through the code](docs/synaplicity.md)
- [Research](docs/research.md) · [Project journal](docs/journal.md)
- [Roadmap](docs/roadmap.md) · [Contribute a conversation](CONTRIBUTING.md)

[MIT license](LICENSE)
