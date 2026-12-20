# DSA05 third-party notices

The [project license](LICENSE) applies to original material only. The production build carries a combined notice at `/third-party-notices.txt`, the original [runner notices](public/runner-licenses.txt) and a copy of the project license. Keep these with distributions. The [lockfile](package-lock.json) records exact package versions and integrity.

|Component|Terms and handling|
|---|---|
|React, React DOM, React Router, Zustand, Zod, scheduler and supporting packages|MIT notices from the installed packages.|
|Monaco Editor|MIT plus the editor's ThirdPartyNotices.txt. DOMPurify offers MPL 2.0 or Apache 2.0. Both supplied texts are retained.|
|Lucide React|ISC with MIT terms for Feather-derived portions. Keep both credits.|
|Inter and JetBrains Mono via Fontsource|SIL Open Font License 1.1 for each font. Keep the license with redistributed fonts and check reserved font names before changes.|
|GSAP and CSSPlugin|Copyright GreenSock. Retain upstream notices and observe the [GSAP standard license](https://gsap.com/standard-license/). No MIT relicensing.|
|QuickJS, QuickJS Emscripten, JITL and Babel|MIT notices in the runner distribution. The runner is built from local packages and includes runtime components declared as build dependencies.|
|Problem references|External content and platform rights remain with their owners. See [source records](docs/SOURCES.md) and [licensing boundaries](docs/LICENSING.md).|
|Community policy|An adaptation of Contributor Covenant 2.1, CC BY 4.0. See [attribution](CODE_OF_CONDUCT.md).|

The generator reads installed licenses instead of copying a stale lockfile inventory by hand. Development tools are reviewed through the lockfile and the CI software bill of materials. A clean audit cannot establish ownership of user contributions.
