# What depends on this line?

At turn 19 the vendor says neither lead can attend on Friday. If the buyer doubts that claim, does Monday come back?

Open [Room to move](../public/position.html) at `/position.html` in the running app. Clear **Use the vendor’s staffing report**. The buyer’s team may still be able to cover Friday. Monday remains closed. The scheduling desk released it at noon, ten turns before the staffing report.

Select **Hold Friday** to keep Monday available. The alternative reply changes what the desk does at noon. The rest of the script stays fixed.

## When did Monday close?

Select **Book Friday** and use the staffing report. Under **When did the options change?** compare turn 1 through turn 19. Each segment covers one turn. Select **09** on Monday’s line. The buyer said “Book” at turn 2, the vendor forwarded the request at 3 and the scheduler released the backup at 9. Select **Go to turn 09** to inspect the conversation at noon.

Change **Through** to 19 and **From** to 8. The opening position includes everything through turn 8. Only changes after that point get a numbered mark. Change **From** to 10. Monday starts closed. The vendor’s demand at 11 changes no plan. Now select **Hold Friday**. Monday stays open for the entire interval.

Expand **Inspect the time query and JSON**. For the original reply and turns 8 to 19 the study runs

```sql
CHANGES IN booking ON book BETWEEN 8 AND 19
```

Synaplicity returns new records and updates to claims on the selected path, including sources that affect no plan. [The study](../public/plan-history.mjs) checks the options at each rule disclosure using the same replay as the field. A disputed report still appears in the record. The study marks the buyer’s Friday plan unverified and counts it as possible. To see whether a particular phrase matters, use the separate evidence check below.

**Through** follows playback. Rewinding past **From** moves the start back to the current turn. Saved comparisons keep both endpoints. Older saves start at turn 1.

## Did the buyer say Monday was gone?

At turn 19 on the original booking path, the schedule shows Monday was released at turn 9. The vendor’s comment about Dana at turn 15 leaves the buyer’s understanding open. No buyer statement confirms that the date is gone.

In [the comparison](../public/position.html#recognition), select **Statement · 16**. This adds “Monday’s gone.” to the start of the buyer’s existing reply. The seven turns measure the distance between the calendar event and the statement. The buyer could have understood it earlier. Use **Statement · 10** to move the same sentence six turns earlier. With **Question · 16**, the buyer asks “Did we lose Monday?” The question supplies context without asserting an answer.

Now choose **Statement · 16** and **Try “Hold”**. The buyer says Monday is gone even though the schedule retained it. The discrepancy survives because the study checks two independent claims.

```sql
FIRST SUPPORT FOR monday IN booking ON hold-late AS OF 19
FIRST SUPPORT FOR stated IN booking ON hold-late AS OF 19
```

Run these queries through the panel. The first returns an empty proof and the second returns turn 16. For the schedule in this exercise, the visible hold and the scheduler’s rule establish retention. An empty proof alone cannot establish the opposite of a claim.

The study author marked the alternative sentences explicitly. No model classifies a speaker’s intent. The full transcript and evidence checks use the selected words. Before the edited turn the original prefix remains intact. The saved cursor stores the variation separately from the two original scripts. Older saves open on **Original**. Reopen with this edition to restore the optional sentence.

## Check one source

Under **What depends on this line?**, choose a turn. The field above stays where you left it. Each check starts with all the evidence available for that reply at the selected turn. Withholding a source asks which claims lose support. The original words stay in the transcript. Turn 11 is a useful control. The vendor presses for a decision, but removing that demand changes no plan.

At turn 19, select **Book Friday** and then **Follow “Book” · 02**. The buyer requested a booking at turn 2. At turn 9 the scheduler released Monday. By turn 19 the vendor appeared to be the only choice. Select **Monday released**. Its evidence stops at noon. Select **Only the vendor remains**. Now the two staffing lines matter as well. The crossed-out phrase is the one you set aside.

Try **Hold Friday** with the same evidence line selected. The scheduling rule never released Monday, so removing the hold costs the booking argument nothing. Try the demand at turn 11 on either path. It presses for approval without changing the schedule. The arrows connect conclusions that depend on one another under these fictional rules. They say nothing about how the buyer felt.

Open **Inspect the query and JSON**. The short reply includes the selected line and the consequences of setting it aside. For the original booking at turn 19, the query for turn 2 is

```sql
SELECT id, known, text, refs, change FROM booking ON book AS OF 19 WITHOUT t2 WHERE change <> 'unchanged'
```

An omitted row can still help explain a conclusion. The study follows each conclusion back to the complete record with REVIEW. Choose turn 19 in the menu, then **Show full impact** to include unaffected rows as well.

```sql
IMPACT t19 IN booking ON book AS OF 19
```

Find `friday` in the result. The claim that the buyer cannot staff Friday loses support. The claim that only the vendor remains (`sole`) falls with it. Select turn 2 and choose **Trace Monday** to see which other lines matter.

In [The porch light](../public/depth.html) at `/depth.html`, go to disclosure 5. Without the line about the timer, the interpretation of last night’s light needs review. The tea invitation still has its own evidence. At disclosure 6, try the same check again. The new information about the mug survives it.

## What runs where

[Synaplicity](https://github.com/vlad-ko/synaplicity/tree/66498c75ff6bcbfa564613007817b830d243a672/src) evaluates structured queries in the browser. Unspoken Geometry supplies fictional records and their rules. The reader has no knowledge of people, negotiations or drawing.

| Operation | Use in the studies |
| --- | --- |
| `READINGS FOR` | Compare [two accounts](readings.md) of the same phrase and inspect their sources. |
| `FIRST SUPPORT` | Trace a schedule change and a spoken assertion separately. |
| `CHANGES` | Find rule disclosures after the baseline through the current turn on one pinned path. |
| `SELECT` | Retrieve the records visible at this turn or disclosure. Evaluate the scheduling and staffing rules. |
| `REVIEW` | Follow a claim back to its sources. A phrase reached twice still counts once. |
| `IMPACT` | Temporarily withhold a record and return the before and after states. The staffing checkbox applies that comparison to the field. |

[study-reader.mjs](../public/study-reader.mjs) binds each request to one dataset, path and cutoff. The panel formats the request that produced the JSON. These datasets belong to the browser host. The separate Synaplicity command-line examples use their own fixtures.

[booking.mjs](../public/booking.mjs) registers the fictional rules and maps results to plans. [porch.mjs](../public/porch.mjs) maps disclosure order and the chosen interpretation settings to a path. For example, `week-none-notes` means last week’s timer, no simulated pitch and readings visible. An address such as `light.0` on the canvas becomes `light-0` in the query. A reading flagged for review remains a human interpretation.

## Save both replies

At turn 19 choose **Hold Friday**. Clear **Use the vendor’s staffing report** and choose turn 2 in the evidence check. Select **Save both paths**. Close the tab and reopen this same address, then select **Reopen**. The hold leaves Monday available. The buyer’s own crew still needs verification. Switch to **Book Friday** and only Monday closes.

The browser keeps one local save per site. **Replace local save** overwrites that slot. **Download JSON** keeps a separate copy, useful when the preview address changes. **Open file** reads the copy into the active view without replacing the local save. The two files you get from separate downloads can therefore coexist. Clearing site data removes the browser copy.

[comparison.mjs](../public/comparison.mjs) writes the first turn once. Book and Hold each supply the rest of the script, with the opening revision as their parent. Both replays hold later words fixed. The report checkbox controls which evidence to use when reading the paths. It never removes the source.

The exported file contains the complete fictional script, even if saved at an earlier turn. Its `history` field is a [Synaplicity history](https://github.com/vlad-ko/synaplicity/blob/4792a39693e8b9ca7285230265204b1d9cf5f96f/docs/history.md). The surrounding file carries this study’s edition and cursor, including the selected plan and evidence line. On import the study checks that the sources and rules match this edition before restoring the history. It cannot load arbitrary dialogues or edited records.

[bookmarks.mjs](../public/bookmarks.mjs) handles browser storage and file controls. The browser uses the portable history module and has no SQLite dependency. The porch light still resets on reload. This study has no server, private transcript storage or outcome prediction.

## The station clock

[Case 01](../public/platform/case.mjs) imports prepareClaims from the pinned reader. The case contains public fictional records. The inspector shows a runnable call and the resulting claim states. Withdrawing a source affects only this comparison. Clear the selection to get back to the original. The URL holds source IDs, an optional person and an optional branch. Never put private evidence in these links.

The [upstream example](https://github.com/vlad-ko/synaplicity/blob/66498c75ff6bcbfa564613007817b830d243a672/examples/platform/case.mjs) supplies the original records. Recheck both files when upgrading. The [case tests](../tests/platform.test.mjs) enumerate every subset of the seven sources in both histories.

### A separate clock

Set the station clock aside. Select Ben and try the separate timestamp. The ticket now has a second route. Withdraw the ticket and both routes fail. Undo twice to return to the original comparison.

Case 01 appends the original file to an in-memory Synaplicity history. A fork adds one assumed timestamp and a route that needs both the ticket and that timestamp. The assumption stays fixed within that fork. Each revision supplies both the comparison and minimum search. The interface selects a revision and displays surviving routes. Reloading reconstructs the two authored histories from the module and restores the selection from the link. Undo is local to the page.

A small script could hard-code this outcome. The reusable capability here is comparing the same withdrawals and finding every smallest additional challenge on either revision without coding answers per person. This example demonstrates semantics. Speed comparisons belong in the engine benchmarks.

### Read the evidence

Select Ben, open **Read the evidence**, then toggle the independent timestamp with the station clock set aside. The first route still shows the disputed clock. Only the second includes an assumption. Restoring the original removes that route.

The engine supplies the active route IDs and minimum withdrawals. The client retrieves each route and its premises with `store.get(pin,id)` on that same history. Only the selected person's records are retrieved for display. Preparing both comparisons still uses full views. These fictional records are public. Raw point reads bypass disclosure and policy filtering and must stay behind a trusted boundary in applications with restricted data.

### A late correction

Open [the studio update](https://unspoken-geometry.vercel.app/?without=clock&person=Dee&edition=late). Return to the original report. Restore the station clock and repeat. The same withdrawal reopens Dee’s alibi only when her other route has already failed.

Each authored path has two pinned editions. The later commit contains a source retracting the broadcast. Synaplicity resolves withdrawals and returns divergent commits. The app combines withdrawn IDs with temporary omissions for both support and minimum queries. The displayed change compares surviving route counts at both pins with identical user choices. Switching editions preserves those choices, even if the user already set aside the broadcast. Links restore the selected edition. This small fixture uses ordinary point reads. It does not need a prepared index.

## What would reopen this alibi?

Select Dee, then choose **What would reopen this alibi?** There are two equally small sets. Apply one, then undo. Both sources return together. Try the same question with the clock already set aside. The engine now finds only the broadcast.

The case adds a separate [minimum search module](https://github.com/vlad-ko/synaplicity/blob/1f95e790450349c52eeafd07e2bc6404d6e808ef/docs/minimum.md) to the upstream example. The inspector shows the minimum query and all its ties when a person is selected. The request asks about support in the supplied record. It cannot determine whether someone lied.

## Verify the dependency

The query reader and grammar share one revision. The history module has its own revision. Later additions to the store’s query language appear here only after a separate upgrade. To reproduce this snapshot from a sibling checkout, run these commands from the Unspoken Geometry root.

```sh
rev=66498c75ff6bcbfa564613007817b830d243a672
history_rev=4792a39693e8b9ca7285230265204b1d9cf5f96f
git -C ../synaplicity show "$history_rev:src/history.mjs" | cmp - public/vendor/synaplicity/history.mjs || exit 1
git -C ../synaplicity show "1f95e790450349c52eeafd07e2bc6404d6e808ef:src/minimum.mjs" | cmp - public/vendor/synaplicity/minimum.mjs || exit 1
for file in language.mjs query.mjs; do
  git -C ../synaplicity show "$rev:src/$file" | cmp - "public/vendor/synaplicity/$file" || exit 1
done
npm run check
```

For an upgrade, review the upstream diff, keep the grammar and reader together, then update the relevant revision here and the file digests in [the integration tests](../tests/synaplicity.test.mjs). Keep the replay expectations fixed unless the behavior deliberately changes.

To compare the data behind every view with the earlier study branch, use a separate checkout.

```sh
git worktree add --detach ../ug-baseline 02bd7ebbe17cfab791e1cdae23cff5b05d5be4cae1d2630beb1c128e42dfa357
node tools/compare-studies.mjs ../ug-baseline/public
```

The comparison covers 72 porch views and 76 negotiation views. It checks the inputs to the renderer, including phrase addresses and plan states. It does not compare pixels.

## Replay the evidence reader

The inspector groups reads into two ordered batches. First it fetches the routes, then their distinct premises. Ada’s gate and lift share one clock, which is fetched once. A person with no routes needs no payload reads. Within one inspection shared references point to the same detached record.

For a local storage experiment, import `createEvidenceReader` from [the case](../public/platform/case.mjs). Supply a function receiving the public history packet and returning a synchronous function `(pin, ids) => records`. Preserve ID order and return detached rows for exactly that pin. The returned inspector takes the same request and branch as `evidence`. The proof and withdrawal logic stay fixed. The website uses the portable Synaplicity reader. Never supply restricted history to this public experiment.

For a single retrieval call use `createRouteInspector(build)`. The builder receives the same detached public history. Its synchronous function takes a pin and ordered route IDs and returns those records followed by their distinct direct premises in first encounter order. Empty proofs skip retrieval. The inspector checks IDs and keeps support evaluation and presentation identical. The browser default still uses two portable reads.
