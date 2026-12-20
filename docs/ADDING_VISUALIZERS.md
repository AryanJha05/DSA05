# Add a visual trace

A renderer consumes a snapshot. It must never decide the algorithm's result. Read the [event contract](PHASE_21_ARCHITECTURE.md) and compare the original matrix producers in `src/algorithms/exercises.ts` with `Grid` and `Auxiliary` in `src/features/Structures.tsx`.

## Work a rectangular case

Open [transpose](https://dsa05.vercel.app/lab/walk?exercise=transpose) and enter `1 2 3 4 5 6:3`. The source has two rows. Reading [0, 2] returns 3. The next write goes to [2, 0]. A rewind to the read should remove that write without changing the source. A rotation instead writes it to [2, 1].

For a new embedded exercise, register the ID, parent, module, example, complexity, lines, explanation and practice ID in `src/data/exercises.ts`. Bind the producer and validation to `exerciseTrace`, provide a Java method in `src/data/exerciseCode.ts`, add independent cases to `scripts/check_examples.py` and test the new input and renderer. Preserve the parent canonical. Review the discovery count tests and production script. Use the [full algorithm path](ADDING_ALGORITHMS.md) for independently indexed lessons.

## State and interaction checklist

- Record the operation and actual preconditions, changed values, stable IDs and nullable references in the trace. Clone through Trace.step before later mutations. Use line zero for the outcome. Explain index origin and tie-breaking.
- Render in Diagram or Structures with scrollable inner regions. Show meaning with a label or shape as well as color. Represent a missing pointer explicitly. Do not draw an edge that was never present.
- Use the Lab playback cursor and existing motion hook. Scope GSAP work to the stage and revert it on cleanup. Skip interpolation on nonadjacent seeks and under reduced motion. Code, explanation and diagrams must reference the same ordinal.
- Verify with independent expected results and deep-equal repeat runs. Check keyboard stepping, replay after End, quick edits while playing, narrow screens, both themes and the actual production build. Keep the homepage independent of the new renderer.
