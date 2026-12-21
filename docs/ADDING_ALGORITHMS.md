# Add an algorithm

Use binary search as a small worked reference. Its stable ID is `binary`. It belongs to searching, accepts a sorted vector and target separated by a colon, and maps an inclusive range to one-based pseudocode lines.

1. Decide whether the change needs a whole lesson or a bounded [exercise](ADDING_VISUALIZERS.md). An input preset, equivalent translation or renamed URL is not another algorithm.
2. For a lesson, add one row to `src/data/catalog.ts` with a unique ID, module, title, time, space, default input, concept, semicolon-separated teaching lines and tip. Inspect `src/data/modules.json`, prerequisites, teaching content and paths. Keep prior IDs stable.
3. Route through `src/algorithms/index.ts`. Validate field count, sorting and size before allocating or recursing. Reuse `numbers`, `seq` and `check`. Implement the algorithm in the appropriate family file. Work on the parsed input. Avoid DOM, randomness and timers in the producer.
4. Map steps to `src/algorithms/events.ts` or supply a specific event kind at the producer. A binary search probe compares the middle key. A discard records the updated bounds. Empty ranges must terminate. Finish once on each exit. The frame cap is 1,600.
5. Follow `src/data/programs.ts` and its example files. Include Java, Python, C++ and JavaScript reference cases with JSON input and expected output. Use the existing solve convention and language order. See [content guidelines](CONTENT_GUIDELINES.md).
6. Test against a second method. Linear search supplies a membership oracle. For duplicate values verify the returned position contains the key unless the contract specifies a particular occurrence. Try empty, singleton, missing key, both endpoints, negatives and unsorted rejection.
7. Add a discoverable lesson, relevant practice reference and [renderer checks](ADDING_VISUALIZERS.md). Inspect the static output, breadcrumb and route aliases. Change fixed counts only with an explanation of genuine content growth. Run the [full test matrix](TESTING.md).
