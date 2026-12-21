# Tower of Hanoi · Phase 23.10A

Open [the lab](https://dsa05.vercel.app/lab/hanoi). Start with three disks on A headed for C. Change the count from one through eight and choose two distinct rods. Choosing the opposite endpoint exchanges their roles. The helper is the remaining rod.

The maintainer's [DDS Lab Manual, Recipe 4](https://aryanjha05.github.io/DDS-Lab-Manual/#recipe4) informed the physical representation. Inspected the browser demonstration and the three reference files. DSA05 uses an independent SVG scene, event trace and GSAP implementation. No edits to the manual.

## What to observe

- For move(n, A, C, B), first move n−1 to B via C. Transfer n from A to C. Restore n−1 from B to C via A. For one disk only the transfer is needed. The Java inspector shows the recursive method with transfer as the primitive. The Code tab retains the worked example.
- The step timeline includes calls and returns. The move controls target transfers. The move total is 2ⁿ − 1. The counter and stacks advance together on landing. In the first transfer of the default puzzle the counter stays at zero until disk 1 lands on C.
- The call stack, highlighted line, recursive tree and prediction prompt use the same recorded frames. A disk keeps its SVG identity through all transfers. One timeline raises it clear, carries it horizontally and lowers it. Speed and pause act on that timeline. A seek or reset disposes it. Reduced motion snaps to the same recorded state.
- Try puzzle pauses playback. Pick a rod and a destination by touch, pointer, Enter or Space. Only the top disk may move and the target must be empty or have a larger disk on top. This separate board counts legal moves without writing recursive history.

## Evidence

[Desktop](phase23/after-1440-lab-hanoi.webp) · [Phone](phase23/after-390-lab-hanoi.webp) · [Eight disks, 320 px](phase23/after-320-lab-hanoi-light.webp) · [Expanded inspector](phase23/inspector.webp) · [Recorded Chromium playback](phase23/hanoi.mp4)

Checked the recording at quarter-second intervals. The first disk rises vertically, clears the middle rod and descends on C. The screenshot check caught a global 18 px icon height on the board. The board now uses its own aspect ratio. Playwright asserts real dimensions and samples the moving node, including a pause and reverse. The trace tests exercise 48 endpoint and count combinations with optimal counts of 1, 3, 7, 15, 31, 63, 127 and 255. See [engine tests](../tests/hanoi.test.ts) and [interaction tests](../tests/hanoi.spec.ts).

## Boundaries

The inspector shows a method fragment, the call stack and an expandable shared pseudocode and variables panel. Variables describe committed snapshots. A traveling disk does not increase the completed count. The demonstration uses integer disks and three rods. It does not execute arbitrary Java or save a manual board across dialog sessions. Touch checks use browser emulation.
