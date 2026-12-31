# tree-sitter-yaml.wasm

`tree-sitter-yaml.wasm` is built from [tree-sitter-yaml](https://github.com/tree-sitter-grammars/tree-sitter-yaml)
`master` (`aac6d68`) with the patches in [`patches/`](./patches) applied, in order:

| Patch | Source | Fixes |
|---|---|---|
| `0001-block-scalar-top-level-indicator.patch` | [speclynx/apidom#641](https://github.com/speclynx/apidom/issues/641) | a comment after a top-level block scalar with an indentation indicator ending up in its value: the indicator is counted from column -1 |
| `0002-plain-scalar-tab-indentation.patch` | [speclynx/apidom#670](https://github.com/speclynx/apidom/issues/670) | a plain scalar continuing on a line that starts with a tab instead of indentation |
| `0003-error-recovery.patch` | - | a syntax error discarding the entries after it, the documents before it or the whole result, and a misplaced key (of one word) or the lines nested below it ending up in the entry above |
| `0004-byte-order-mark.patch` | - | a byte order mark within a plain or block scalar, or in front of a document after the first one, being a syntax error (it still is with a comment between it and `---`, unless `...` precedes it) |
| `0005-missing-value-indicator.patch` | [speclynx/apidom#711](https://github.com/speclynx/apidom/issues/711) | a key without its `:` becoming the value of the entry above, and the entries next to or below it being discarded |
| `0006-missing-flow-separator.patch` | [speclynx/apidom#711](https://github.com/speclynx/apidom/issues/711) | a flow collection being discarded when a `,` is missing between lines, or a `,` or `:` in front of a quoted scalar or a collection |
| `0007-missing-quote.patch` | [speclynx/apidom#711](https://github.com/speclynx/apidom/issues/711) | a quoted scalar without a closing quote being discarded; it ends with its first line, unless that is empty and nested lines follow |
| `0008-reserved-indicator.patch` | [speclynx/apidom#711](https://github.com/speclynx/apidom/issues/711) | a plain scalar that starts with `@`, `` ` `` or `%` being discarded |
| `0009-invalid-indentation.patch` | [speclynx/apidom#711](https://github.com/speclynx/apidom/issues/711) | an entry that is indented by tabs, or deeper than the one above, being discarded together with the entries nested below it |
| `0010-incomplete-keys.patch` | [speclynx/apidom#711](https://github.com/speclynx/apidom/issues/711) | several keys without their `:` (also at the start of a document), or such a key and the text or sequence below it, becoming a single key; a key without its `:` being discarded above a comment, or when text follows its closing quote |
| `0011-flow-entries.patch` | [speclynx/apidom#711](https://github.com/speclynx/apidom/issues/711) | a flow collection being discarded when a `,` is missing in front of a plain scalar on the same line, or a key follows another one, as in `{a: b: c}` |
| `0012-smaller-and-tab-indentation.patch` | [speclynx/apidom#711](https://github.com/speclynx/apidom/issues/711) | an entry that is indented less than the one above, but more than their parent, being discarded; the same for sequences and multi-line content indented by tabs |
| `0013-misplaced-sequence-item.patch` | [speclynx/apidom#711](https://github.com/speclynx/apidom/issues/711) | the entries after a sequence item that is in the place of a mapping entry being discarded; the item itself still is |
| `0014-sequence-item-indentation.patch` | [speclynx/apidom#711](https://github.com/speclynx/apidom/issues/711) | a sequence item that is indented differently than the previous one being discarded, unless entries of the previous one follow |

Patches 0005 to 0014 don't produce `ERROR` nodes for these syntax errors, and `Node#hasError` doesn't tell about
them. The tree holds nodes of their own types instead: `missing_value_indicator`, `missing_flow_separator`,
`missing_quote`, `reserved_scalar`, `invalid_indentation` and `misplaced_item`. The syntactic analysis turns them into error
annotations.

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
