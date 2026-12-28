# tree-sitter-yaml.wasm

`tree-sitter-yaml.wasm` is built from [tree-sitter-yaml](https://github.com/tree-sitter-grammars/tree-sitter-yaml)
`master` (`aac6d68`) with the patches in [`patches/`](./patches) applied, in order:

| Patch | Source | Fixes |
|---|---|---|
| `0001-block-scalar-top-level-indicator.patch` | [speclynx/apidom#641](https://github.com/speclynx/apidom/issues/641) | a comment after a top-level block scalar with an indentation indicator ending up in its value: the indicator is counted from column -1 |
| `0002-plain-scalar-tab-indentation.patch` | [speclynx/apidom#670](https://github.com/speclynx/apidom/issues/670) | a plain scalar continuing on a line that starts with a tab instead of indentation |
| `0003-error-recovery.patch` | - | a syntax error discarding the entries after it, the documents before it or the whole result, and a misplaced key (of one word) or the lines nested below it ending up in the entry above |
| `0004-byte-order-mark.patch` | - | a byte order mark within a plain or block scalar, or in front of a document after the first one, being a syntax error (it still is with a comment between it and `---`, unless `...` precedes it) |

A patch taken from an upstream pull request is that pull request's commit on top of `aac6d68`, exported with
`git format-patch` so it keeps its author and commit message. Once it's merged
upstream, move the base commit past it and delete the patch.

Build it with the `tree-sitter-cli` version that matches the pinned `web-tree-sitter` version. Patches may change
`grammar.js`, so the parser is generated before it's built:

```sh
 $ git clone https://github.com/tree-sitter-grammars/tree-sitter-yaml && cd tree-sitter-yaml
 $ git checkout aac6d68
 $ git apply <apidom>/packages/apidom-parser-adapter-yaml-1-2/src/tree-sitter/lexical-analysis/patches/*.patch
 $ npx tree-sitter-cli@0.27.1 generate
 $ npx tree-sitter-cli@0.27.1 test
 $ npx tree-sitter-cli@0.27.1 build --wasm
 $ cp tree-sitter-yaml.wasm <apidom>/packages/apidom-parser-adapter-yaml-1-2/src/tree-sitter/lexical-analysis/
```

`tree-sitter-cli` downloads the [wasi-sdk](https://github.com/WebAssembly/wasi-sdk) toolchain on first use, so neither Emscripten nor Docker is required.
