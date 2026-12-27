# tree-sitter-yaml.wasm

`tree-sitter-yaml.wasm` is built from [tree-sitter-yaml](https://github.com/tree-sitter-grammars/tree-sitter-yaml)
`master` (`a1c4812`) with the patches in [`patches/`](./patches) applied, in order:

| Patch | Source | Fixes |
|---|---|---|
| `0001-scanner-state-serialization.patch` | [tree-sitter-grammars/tree-sitter-yaml#53](https://github.com/tree-sitter-grammars/tree-sitter-yaml/pull/53) (`a2dfd3c`) by [@YoungiiJC](https://github.com/YoungiiJC); supersedes [#35](https://github.com/tree-sitter-grammars/tree-sitter-yaml/pull/35) by [@glowcloud](https://github.com/glowcloud) and [#47](https://github.com/tree-sitter-grammars/tree-sitter-yaml/pull/47) by [@Avazbek22](https://github.com/Avazbek22) | documents larger than 32,768 lines; out-of-bounds write when serializing the scanner state of deeply nested documents (up to 336 indentation levels are serialized) |
| `0002-flow-explicit-key-without-value.patch` | [speclynx/apidom#648](https://github.com/speclynx/apidom/issues/648) | explicit flow pair without a value (e.g. `{ ? a }`) being a syntax error |
| `0003-block-scalar-header-comment.patch` | [speclynx/apidom#626](https://github.com/speclynx/apidom/issues/626) | a header comment ending a block scalar whose content is indented past the comment (e.g. `>- # c` + deeper content) |
| `0004-block-scalar-indentation.patch` | [speclynx/apidom#641](https://github.com/speclynx/apidom/issues/641) | a comment after a block scalar ending up in its value: indentation detection stopping at a leading empty line (or the `\n` of a `\r\n` line break), and a top-level indentation indicator counted from column -1 |
| `0005-flow-scalar-tab-indentation.patch` | [speclynx/apidom#670](https://github.com/speclynx/apidom/issues/670) | a double-quoted or plain scalar continuing on a line that starts with a tab instead of indentation |

A patch taken from an upstream pull request is that pull request's commit on top of `a1c4812`, exported with
`git format-patch` so it keeps its author and commit message. Once it's merged
upstream, move the base commit past it and delete the patch.

Build it with the `tree-sitter-cli` version that matches the pinned `web-tree-sitter` version. Patches may change
`grammar.js`, so the parser is generated before it's built:

```sh
 $ git clone https://github.com/tree-sitter-grammars/tree-sitter-yaml && cd tree-sitter-yaml
 $ git checkout a1c4812
 $ git apply <apidom>/packages/apidom-parser-adapter-yaml-1-2/src/tree-sitter/lexical-analysis/patches/*.patch
 $ npx tree-sitter-cli@0.27.1 generate
 $ npx tree-sitter-cli@0.27.1 test
 $ npx tree-sitter-cli@0.27.1 build --wasm
 $ cp tree-sitter-yaml.wasm <apidom>/packages/apidom-parser-adapter-yaml-1-2/src/tree-sitter/lexical-analysis/
```

`tree-sitter-cli` downloads the [wasi-sdk](https://github.com/WebAssembly/wasi-sdk) toolchain on first use, so neither Emscripten nor Docker is required.
