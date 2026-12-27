# What we are trying to see

A friend can disagree fiercely and understand every word. A buyer can say yes without ever feeling heard. We want to make those moments easier to revisit while giving people room to disagree about their meaning.

**Give the viewer a question.** A change in the field invites someone to look more closely. Any interpretation needs a path back to the original conversation.

**Preserve the order of discovery.** A revelation on Friday can change someone’s reading of Monday. Keep a record of both perspectives and when they became possible.

**Let the art earn its place.** Compare the visual experience with plain text and a list of references. Test whether a viewer can distinguish a meaningful link from a shuffled one.

## Architecture

- **Inputs.** The first study has a shared opening and three endings in `src/experiment.ts`. The two earlier standalone studies are preserved in `public/prototypes/`.
- **State.** The snapshot function takes an ending and a zero-based turn. It cuts off the future before tokenizing, linking repeated terms and deriving a phase. It has no time or network dependency.
- **Rendering.** `src/Field.tsx` manages the canvas lifetime and motion preference. `src/render.ts` draws four folded sheets in WebGL2 and a layer of turn markers and threads in Canvas. Canvas can also draw a complete scene on its own. A text-derived phase drives the folds. A seed is an artistic input, not evidence.
- **Interaction.** `src/main.tsx` controls playback, seeking, hiding the words and marking turns. Bookmarks remain separate for each ending. The lab stores reader-authored links apart from word matches.
- **Future question.** Can we switch between two readers’ interpretations while keeping the source positions stable? Start with paired local files and test the idea before adding any remote service.

Logical snapshots should reproduce exactly. Rendering can vary with device, graphics backend and screen size. When comparing two versions, use the same viewport and allow the animation to settle.
