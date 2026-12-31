# @speclynx/apidom-parser-adapter-yaml-1-2

`@speclynx/apidom-parser-adapter-yaml-1-2` is a parser adapter for the [YAML 1.2 format](https://yaml.org/spec/1.2/spec.html).

[CST](https://tree-sitter.github.io/tree-sitter/using-parsers#syntax-nodes) produced by lexical analysis is [syntactically analyzed](https://github.com/speclynx/apidom/blob/main/packages/apidom-parser-adapter-yaml-1-2/src/syntactic-analysis) and
ApiDOM structure using [base ApiDOM namespace](https://github.com/speclynx/apidom/tree/main/packages/apidom#base-namespace) is produced.

## Installation

You can install `@speclynx/apidom-parser-adapter-yaml-1-2` via [npm CLI](https://docs.npmjs.com/cli) by running the following command:

```sh
 $ npm install @speclynx/apidom-parser-adapter-yaml-1-2
```

## Parse phases

The parse stage takes YAML string and produces ApiDOM structure using [base ApiDOM namespace](https://github.com/speclynx/apidom/tree/main/packages/apidom#base-namespace).
There are two phases of parsing: **Lexical Analysis** and **Syntactic Analysis**.

### Lexical Analysis

Lexical Analysis will take a YAML string and turn it into a stream of tokens.
[tree-sitter](https://www.npmjs.com/package/tree-sitter) / [web-tree-sitter](https://www.npmjs.com/package/web-tree-sitter) is used as an underlying lexical analyzer.

### Syntactic Analysis

Syntactic Analysis will take a stream of tokens and turn it into an ApiDOM representation.
[CST](https://tree-sitter.github.io/tree-sitter/using-parsers#syntax-nodes) produced by lexical analysis is [syntactically analyzed](https://github.com/speclynx/apidom/blob/main/packages/apidom-parser-adapter-yaml-1-2/src/syntactic-analysis)
and ApiDOM structure using [base ApiDOM namespace](https://github.com/speclynx/apidom/tree/main/packages/apidom#base-namespace) is produced.

## Parser adapter API

This parser adapter is fully compatible with parser adapter interface required by [@speclynx/apidom-parser](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser#mounting-parser-adapters)
and implements all required properties.

### mediaTypes

Defines list of media types that this parser adapter recognizes.

```js
['text/yaml', 'application/yaml']
```

### detect

Detection indicates whether the provided source string is valid YAML.

Option | Type | Default | Description
--- | --- | --- | ---
<a name="detect-strict"></a>`strict` | `Boolean` | `false` | Use strict detection mode ([yaml](https://www.npmjs.com/package/yaml) library).
<a name="detect-root-field"></a>`rootField` | `{ key: String, pattern: RegExp }` | `undefined` | Detect only YAML whose root mapping holds a string value under the `key`, with the `pattern` matching the field serialized as compact JSON (e.g. `{"openapi":"3.1.0"}`). Fields nested below the root mapping, text within scalars and documents after the first one are not considered. The `pattern` must not be global or sticky. In default mode, YAML with syntax errors is also detected if its root mapping doesn't hold the field, unless a syntax error precedes the mapping, its first key has an error or lacks a `:`, or the error is within it in flow style.

In default mode, detection uses tree-sitter for parsing with error recovery. Text with syntax errors is detected only if it recovers to a mapping or a sequence without a syntax error before it, in its first key or in place of the `:` after that key (or within it, in flow style), or if the `rootField` matches.
In strict mode, detection uses the [yaml](https://www.npmjs.com/package/yaml) library which is faster.

### namespace

This adapter exposes an instance of [base ApiDOM namespace](https://github.com/speclynx/apidom/tree/main/packages/apidom#base-namespace).

### parse

`parse` function consumes various options as a second argument. Here is a list of these options:

Option | Type | Default | Description
--- | --- | --- | ---
<a name="sourceMap"></a>`sourceMap` | `Boolean` | `false` | Indicate whether to generate source maps.
<a name="style"></a>`style` | `Boolean` | `false` | Indicate whether to capture format-specific style information for round-trip preservation.
<a name="strict"></a>`strict` | `Boolean` | `false` | Use strict parsing mode ([yaml](https://www.npmjs.com/package/yaml) library). When `true`, parsing is faster but doesn't support source maps or style preservation.

All unrecognized arbitrary options will be ignored.

#### Parsing modes

This adapter supports two parsing modes:

**Tree-sitter mode** (default, `strict: false`):
- Uses [web-tree-sitter](https://www.npmjs.com/package/web-tree-sitter) for parsing
- Provides error recovery for malformed YAML: keeps the entries around a missing `:`, `,` or closing quote, a value starting with a reserved character, or, in most cases, a wrong indentation
- Supports source map generation
- Supports style preservation (quoting styles, flow/block, comments, indentation)
- Reads plain scalars with the [JSON schema](https://yaml.org/spec/1.2.2/#102-json-schema) of YAML 1.2
- Keeps the value of a node with an unrecognized tag as written
- Keeps an alias as text (`*name`) instead of replacing it with the value of its anchor
- Reports syntax errors as `error` annotations, and unrecognized tags, duplicate keys and aliases without an anchor as `warning` annotations

**Strict mode** (`strict: true`):
- Uses [yaml](https://www.npmjs.com/package/yaml) library for parsing
- Faster performance
- Does not support source maps (throws error if both `strict` and `sourceMap` are `true`)
- Does not support style preservation (throws error if both `strict` and `style` are `true`)
- Reads plain scalars with the [core schema](https://yaml.org/spec/1.2.2/#103-core-schema) of YAML 1.2
- Replaces an alias with the value of its anchor

The two schemas read some plain scalars differently:

Plain scalar | `strict: false` | `strict: true`
--- | --- | ---
`True`, `TRUE` | string | `true`
`False`, `FALSE` | string | `false`
`Null`, `NULL`, `~` | string | `null`
`0o14`, `0x1A` | string | `12`, `26`
`+1`, `.5`, `007` | string | `1`, `0.5`, `7`
`.inf`, `.nan` | string | `Infinity`, `NaN`

## Usage

This parser adapter can be used directly or indirectly via [@speclynx/apidom-parser](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser).

### Direct usage

During direct usage you don't need to provide `mediaType` as the `parse` function is already pre-bound
with [supported media types](#mediatypes).

```js
import { parse, detect } from '@speclynx/apidom-parser-adapter-yaml-1-2';

// detecting (tree-sitter mode - default)
await detect('prop: value'); // => true
await detect('{invalid:'); // => false

// detecting (strict mode)
await detect('prop: value', { strict: true }); // => true

// detecting by a field of the root mapping
const rootField = { key: 'openapi', pattern: /"openapi"\s*:\s*"3\.1\.\d+"/ };
await detect('openapi: 3.1.0', { rootField }); // => true
await detect('example:\n  openapi: 3.1.0', { rootField }); // => false

// parsing (tree-sitter mode - default, with source maps)
const parseResult = await parse('prop: value', { sourceMap: true });

// parsing (tree-sitter mode, with style preservation)
const parseResultStyled = await parse('prop: value', { style: true });

// parsing (strict mode - faster, no source maps or style)
const parseResultStrict = await parse('prop: value', { strict: true });
```

### Indirect usage

```js
import ApiDOMParser from '@speclynx/apidom-parser';
import * as yamlParserAdapter from '@speclynx/apidom-parser-adapter-yaml-1-2';

const parser = new ApiDOMParser();

parser.use(yamlParserAdapter);

const parseResult = await parser.parse('prop: value', { mediaType: yamlParserAdapter.mediaTypes.latest('yaml') });
```
