# Contributing to Unspoken Geometry

Start with the interaction a reader can explore. For each new visual mark, name its source, when it becomes available, what it encodes and one inference it cannot justify. Provide a text equivalent. Check unknown history, explicit first meeting and hidden context separately.

Keep scene interpretation and rendering separate. For a reader upgrade, compare source IDs and answers before comparing pixels. Keep general query behavior in [Synaplicity](https://github.com/vlad-ko/synaplicity).

For Case 01, run `npm run check` and `python3 tools/check-case.py` with Chrome installed. Check an empty selection, the station clock, both the clock and broadcast, a shared link and reset. Verify the text still makes sense with motion paused. Keep the domain rules outside the renderer.

A useful first contribution is a short fictional exchange. Change one reply. Point to a line that could lead a second reader to disagree with you. If both explanations fit, keep them both.

## Check a change

Use a branch. From the repository root, use Node.js 24, npm and Python 3.9 or later.

```sh
npm ci
npm run check
python3 -B -m unittest discover -s tests
```

The npm check runs the model tests, checks TypeScript and builds the site in `dist/`. Run `npm run preview` and open the address Vite prints. Serve the build at the root of a static site. The Vercel configuration uses Vite defaults. Publishing is a separate step.

For an interface change, check keyboard navigation, reduced motion, a narrow screen and a browser without WebGL2. Seek past turn 5 and change endings. The first five logical states must agree. Compare source links separately from pixels. Devices can draw the same state differently.

Use `python3 tools/extract.py --help` for the optional local AnnoMI CSV and ConvoKit JSONL extractor. Check the license, row order and speaker labels against the original. Replacing names alone can leave a person identifiable. Keep transcripts, exports, credentials and participant notes outside version control. Use invented material in issues.

## Write for the next reader

Give a reader a reason to care about one turn. “Kit promised to leave the light on. Did Kit promise to be awake?” The question belongs in the introduction. The procedure can be quiet.

> At disclosure 5, choose **Last week**. Follow the line to the earlier promise. The note about being awake changes. The tea invitation remains available.

Name the view, use its control labels and describe the expected result. If an error is possible, tell the reader what to check. Keep an author’s interpretation in their own words. Avoid jokes in instructions, particularly when someone is retracing a difficult conversation.

The [FreeBSD 11.0 Handbook, section 17.2](https://docs-archive.freebsd.org/doc/11.0-RELEASE/usr/local/share/doc/freebsd/en_US.ISO8859-1/books/handbook/disks-adding.html) follows one example from the initial conditions through verification. Use the same discipline with a phrase. Chapter 14 of the [archived Documentation Project Primer](https://archive.freebsd.org/old-docs/en_US.ISO8859-1/books/fdp-primer/book.pdf) is a useful editing reference. State a software result directly. Attribute an uncertain reading to the person who offered it.

Use the [experiment record](docs/chapters/branch-record.md) for a research change. Give the revision and one way to reproduce the result. Say what would make you remove the change. Mark unimplemented behavior before giving instructions for a proposed study.
