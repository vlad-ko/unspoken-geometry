# Contributing

A good first contribution is a pair of short, invented exchanges. Keep their openings identical, then change one response. Describe what another reader might plausibly see differently.

1. Work in a branch. Use Node 24 and run `npm ci`.
2. Keep the conversation model independent of the renderer. Cover changes to the shared opening, evidence or replay with tests.
3. Run `npm run check` and `python3 -B -m unittest discover -s tests`.
4. For interface changes, check a narrow screen, keyboard controls, reduced motion and a browser without WebGL2.
5. In your pull request, explain what changed, how to reproduce it and what remains uncertain.

Keep credentials, private transcripts and local exports outside the repository. Do not attach recordings, private case materials or identifying details to issues. Use original or appropriately licensed examples.
