# Browser execution and tracing

## Supported programs

Choose JavaScript or TypeScript in the playground. A program defines synchronous `solve(input)`. The input is one JSON value and the displayed result is JSON, or the word `undefined`. A TypeScript starter shares the JavaScript implementation. Supported TypeScript consists of ordinary JavaScript with erasable type annotations on local variables, parameters and results. It is not a type checker. Keep the separate sample input, expected output and live run distinct.

```ts
function solve(a: number[]): number[] {
  for (let i = 1; i < a.length; i++) {
    let j = i
    while (j > 0 && a[j] < a[j - 1]) {
      trace("compare", a, [j - 1, j], {i, j})
      const old = a[j]
      a[j] = a[j - 1]
      a[j - 1] = old
      j--
    }
  }
  console.log("Sorted", a)
  return a
}
```

The trace view is a replay of this invocation. The lab linked above the editor is an independent built-in example. Switching language or editing input clears stale output. Use plain JSON data. The inspector may observe getters, custom serialization or proxies. Unsupported module syntax, asynchronous functions, generators, enums, interfaces and other TypeScript transformations are rejected. The prefix `__yk` is reserved.

## Event format v1

Babel parses the original source inside a disposable worker before any guest execution. The transformer inserts record calls only at supported AST boundaries and preserves original one-based source line numbers. Functions, explicit block statements, assignments, selected loops, returns and manual trace calls provide samples. It does not capture every expression or act as a breakpoint debugger. A return marker denotes arrival at the statement. A terminal event reports the result or error at the last sampled source location when capacity allows.

Each event has version, line, operation, a list of scalar variable pairs, indices and a structure snapshot. The first tracked array provides the automatic snapshot. `trace(label, array, indices, variables)` chooses one explicitly. The validated response also carries output, error, console lines and a truncation flag. With 400 events or about 300,000 serialized event characters the recorder stops, while the computation may still complete. Each event displays up to 32 scalar cells, eight indices and ten locals. Nested values are summarized. At most 20 log lines of 256 characters and 10,000 output characters are accepted.

## Isolation

The build bundles the compiler, QuickJS WASM and trusted worker into the local runner. The browser only requests the runner for an executable language. The iframe has `sandbox="allow-scripts"`, no same-origin capability and an explicit hash for its trusted script. Network connections are denied by its CSP. Only a blob worker is allowed. The worker embeds the VM and exposes no browser bindings to guest code. The app never evaluates edited code. It verifies the iframe window, opaque origin, message version, request ID, size and strict Zod schema. Only the current worker can reply. Stop, edits, route exit and the outer timer terminate execution.

Source is capped at 60,000 characters and JSON input at 8,000. Parser depth and node-count checks, a 16 MiB VM heap, 512 KiB VM stack, an internal interrupt and a two-second outer deadline limit cost. This does not bound the whole browser process. Parsing, the WASM allocation, rendering and structured cloning also consume memory. Use the runner for short algorithms. Isolation tests are not proof against every browser or engine vulnerability.

## Language feasibility

- **JavaScript and TypeScript** use the locally bundled QuickJS 0.32.0 binding. All 87 JavaScript samples are checked in this engine. TypeScript has an independent annotation and trace test.
- **Python** remains edit, save and download. The inspected Pyodide 314.0.8 distribution alone was 13,876,577 bytes unpacked before integration. A separate offline package, interpreter startup budget and controlled Python-to-JS bridge would need independent validation. No Pyodide runtime is requested at startup.
- **Java** remains the default editor language. A narrow syntax translation cannot preserve JVM integer, overload, library, exception and object semantics across these 87 lessons. A compiler and class library with separately bounded execution would need their own reviewed runtime. Java is compiled only in the repository checks.
- **C++** remains an editor and download mode. Supporting the examples requires a compiler, headers including the GNU convenience header, a linker and a constrained WASM runtime. The build uses g++ only in development checks. No remote compiler, API token or unverified compilation status is presented.

The generated runner uses MIT-licensed QuickJS and Babel components. See the bundled notices at /runner-licenses.txt. GSAP 3.15.1 is used under its [standard no-charge license](https://gsap.com/standard-license/).


## DSA05 verification

The Java, Python and C++ checks run against trusted repository examples during QA. Student code in those languages stays in the browser editor and can be downloaded. Run `npm test` for the 87 QuickJS starter checks, edited TypeScript, event caps, oversized input, memory rejection and response validation. `npm run e2e` also exercises iframe identity, timeout, cancellation, unsupported syntax, errors, source replay and DOM, storage and network isolation.

The worker caps automatic instrumentation at 1,000,000 inserted characters in addition to source, node and depth limits. The page disables Zod runtime code generation to keep the strict script policy. The runner permits only the trusted hash and WASM compilation in its own restricted context. Bounds on the VM and messages do not impose a hard cap on total tab memory. Never paste private information into exercises or exported drafts.
