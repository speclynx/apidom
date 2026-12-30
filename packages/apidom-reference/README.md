# @speclynx/apidom-reference

`@speclynx/apidom-reference` package contains advanced algorithms for semantic ApiDOM manipulations.
This package is divided into three (3) main components:

- **[Parse component](#parse-component)**
- **[Resolve component](#resolve-component)**
- **[Dereference component](#dereference-component)**
- **[Bundle component](#bundle-component)**

## Installation

You can install `@speclynx/apidom-reference` via [npm CLI](https://docs.npmjs.com/cli) by running the following command:

```sh
 $ npm install @speclynx/apidom-reference
```

## Configurations

This package has two main exports suitable for different use-cases. **Empty** configuration and **saturated** configuration.

### Empty configuration

```js
import { parse } from '@speclynx/apidom-reference/configuration/empty';
import OpenAPIJSON3_1Parser from '@speclynx/apidom-reference/parse/parsers/openapi-json-3-1';

await parse('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
    parsers: [new OpenAPIJSON3_1Parser({ allowEmpty: true, sourceMap: false })]
  }
});
```

When using this approach, `options` object is not configured with parsers, resolvers or strategies.
This is suitable for creating **web bundles** and gives you total control of the contents of your bundles.

### Saturated configuration

```js
import { parse } from '@speclynx/apidom-reference';
```
or
```js
import { parse } from '@speclynx/apidom-reference/configuration/saturaged';
```

Both of above imports are equivalent. This approach is suitable for **Node.js** environments.
`options` object is pre-configured with all the parsers, resolvers and strategies.

## Parse component

Parse component consists of implementation of default [parser plugins](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers).
Defaults parser plugin is a specialized wrapper that wraps one of the ApiDOM parser adapter into specialized API.
Standard ApiDOM parser adapter can only parse strings. Parser plugins are capable of parsing local filesystem URIs and network URLs.

**Parsing a file localed on local filesystem:**

```js
import { parse } from '@speclynx/apidom-reference';

await parse('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  resolve: { resolverOpts: { fileAllowList: ['*.json'] } }
});
```

**Parsing an HTTP(S) URL located on internet:**

```js
import { parse } from '@speclynx/apidom-reference';

await parse('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' }
})
```

Notice how we explicitly pass a `mediaType` parse option. This option is actually **not required**,
but if not provided, the Parse component will try to identify appropriate parser plugin by file contents, and it's extension (`.json`).

When provided, the parser plugins listing the `mediaType` parse the file first, before the ones detecting it by its contents,
which are only used when the listing ones fail. A media type of a serialization format only (`application/json`, `application/yaml`,
`text/yaml`) names no specification, so for it the parser plugins keep their configured order, which puts the specific ones
(e.g. OpenAPI JSON) before the generic ones (JSON). Media types are compared as defined by [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110#section-8.3.1):
type, subtype and parameter names ignore case, whitespace around the media type and its parameters doesn't matter, and the given media type
may carry additional parameters, so a `Content-Type` value like `application/openapi+yaml; version=3.1.2; charset=utf-8`
selects the OpenAPI 3.1 YAML parser. Resolve, dereference and bundle strategies compare the `mediaType` with the media types
they list the same way.

What actually happens if you don't provide `mediaType` parse option?

```js
import { parse } from '@speclynx/apidom-reference';

await parse('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json');
```

The result of this operation is going to be generic ApiDOM structure. By analyzing the name of the file
we can identify the extension of the file as `.json`. At this point we only know
that this file is probably going to contain JSON string, though we have no idea what data (AsyncApi/OpenApi)
is encoded within that JSON string.

In the future, we will introduce smart algorithms for looking in the contents of a file and detecting the
`mediaType` automatically. Of course not explicitly providing `mediaType` has performance implications (running detection)
so providing it is always a better option.

### Parser plugins

Parse component comes with number of default parser plugins.

#### [apidom-json](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/apidom-json)

Parses dehydrated ApiDOM structure and hydrates it.
This parser plugin is uniquely identified by `apidom-json` name.

Supported media types are:

```js
[
  'application/vnd.apidom',
  'application/vnd.apidom+json',
]
```

#### [openapi-json-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/openapi-json-2)

Wraps [@speclynx/apidom-parser-adapter-openapi-json-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-openapi-json-2) package
and is uniquely  identified by `openapi-json-2` name.

Supported media types are:

```js
[
  'application/openapi;version=2.0',
  'application/vnd.oai.openapi;version=2.0',
  'application/openapi+json;version=2.0',
  'application/vnd.oai.openapi+json;version=2.0',
]
```

The `application/vnd.oai.openapi` media types are deprecated aliases of the `application/openapi` ones.

#### [openapi-json-3-0](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/openapi-json-3-0)

Wraps [@speclynx/apidom-parser-adapter-openapi-json-3-0](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-openapi-json-3-0) package
and is uniquely  identified by `openapi-json-3-0` name.

Supported media types are:

```js
[
  'application/openapi;version=3.0.0',
  'application/openapi+json;version=3.0.0',
  'application/openapi;version=3.0.1',
  'application/openapi+json;version=3.0.1',
  'application/openapi;version=3.0.2',
  'application/openapi+json;version=3.0.2',
  'application/openapi;version=3.0.3',
  'application/openapi+json;version=3.0.3',
  'application/openapi;version=3.0.4',
  'application/openapi+json;version=3.0.4',
]
```

#### [openapi-yaml-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/openapi-yaml-2)

Wraps [@speclynx/apidom-parser-adapter-openapi-yaml-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-openapi-yaml-2) package
and is uniquely  identified by `openapi-yaml-2` name.

Supported media types are:

```js
[
  'application/openapi;version=2.0',
  'application/vnd.oai.openapi;version=2.0',
  'application/openapi+yaml;version=2.0',
  'application/vnd.oai.openapi+yaml;version=2.0',
]
```

The `application/vnd.oai.openapi` media types are deprecated aliases of the `application/openapi` ones.

#### [openapi-yaml-3-0](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/openapi-yaml-3-0)

Wraps [@speclynx/apidom-parser-adapter-openapi-yaml-3-0](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-openapi-yaml-3-0) package
and is uniquely  identified by `openapi-yaml-3-0` name.

Supported media types are:

```js
[
  'application/openapi;version=3.0.0',
  'application/openapi+yaml;version=3.0.0',
  'application/openapi;version=3.0.1',
  'application/openapi+yaml;version=3.0.1',
  'application/openapi;version=3.0.2',
  'application/openapi+yaml;version=3.0.2',
  'application/openapi;version=3.0.3',
  'application/openapi+yaml;version=3.0.3',
  'application/openapi;version=3.0.4',
  'application/openapi+yaml;version=3.0.4',
]
```

#### [openapi-json-3-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/openapi-json-3-1)

Wraps [@speclynx/apidom-parser-adapter-openapi-json-3-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-openapi-json-3-1) package
and is uniquely  identified by `openapi-json-3-1` name.

Supported media types are:

```js
[
  'application/openapi;version=3.1.0',
  'application/openapi+json;version=3.1.0',
  'application/openapi;version=3.1.1',
  'application/openapi+json;version=3.1.1',
  'application/openapi;version=3.1.2',
  'application/openapi+json;version=3.1.2',
  'application/openapi;version=3.2.0',
  'application/openapi+json;version=3.2.0',
  'application/openapi;version=3.2.1',
  'application/openapi+json;version=3.2.1',
]
```

#### [openapi-yaml-3-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/openapi-yaml-3-1)

Wraps [@speclynx/apidom-parser-adapter-openapi-yaml-3-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-openapi-yaml-3-1) package
and is uniquely  identified by `openapi-yaml-3-1` name.

Supported media types are:

```js
[
  'application/openapi;version=3.1.0',
  'application/openapi+yaml;version=3.1.0',
  'application/openapi;version=3.1.1',
  'application/openapi+yaml;version=3.1.1',
  'application/openapi;version=3.1.2',
  'application/openapi+yaml;version=3.1.2',
  'application/openapi;version=3.2.0',
  'application/openapi+yaml;version=3.2.0',
  'application/openapi;version=3.2.1',
  'application/openapi+yaml;version=3.2.1'
]
```

#### [asyncapi-json-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/asyncapi-json-2)

Wraps [@speclynx/apidom-parser-adapter-asyncapi-json-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-asyncapi-json-2) package
and is uniquely identified by `asyncapi-json-2` name.

Supported media types are:

```js
[
  'application/vnd.aai.asyncapi;version=2.0.0',
  'application/vnd.aai.asyncapi;version=2.1.0',
  'application/vnd.aai.asyncapi;version=2.2.0',
  'application/vnd.aai.asyncapi;version=2.3.0',
  'application/vnd.aai.asyncapi;version=2.4.0',
  'application/vnd.aai.asyncapi;version=2.5.0',
  'application/vnd.aai.asyncapi;version=2.6.0',
  'application/vnd.aai.asyncapi+json;version=2.0.0',
  'application/vnd.aai.asyncapi+json;version=2.1.0',
  'application/vnd.aai.asyncapi+json;version=2.2.0',
  'application/vnd.aai.asyncapi+json;version=2.3.0',
  'application/vnd.aai.asyncapi+json;version=2.4.0',
  'application/vnd.aai.asyncapi+json;version=2.5.0',
  'application/vnd.aai.asyncapi+json;version=2.6.0',
]
```

#### [asyncapi-yaml-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/asyncapi-yaml-2)

Wraps [@speclynx/apidom-parser-adapter-asyncapi-yaml-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-asyncapi-yaml-2) package
and is uniquely  identified by `asyncapi-yaml-2` name.


Supported media types are:

```js
[
  'application/vnd.aai.asyncapi;version=2.0.0',
  'application/vnd.aai.asyncapi;version=2.1.0',
  'application/vnd.aai.asyncapi;version=2.2.0',
  'application/vnd.aai.asyncapi;version=2.3.0',
  'application/vnd.aai.asyncapi;version=2.3.0',
  'application/vnd.aai.asyncapi;version=2.4.0',
  'application/vnd.aai.asyncapi;version=2.5.0',
  'application/vnd.aai.asyncapi;version=2.6.0',
  'application/vnd.aai.asyncapi+yaml;version=2.0.0',
  'application/vnd.aai.asyncapi+yaml;version=2.1.0',
  'application/vnd.aai.asyncapi+yaml;version=2.2.0',
  'application/vnd.aai.asyncapi+yaml;version=2.3.0',
  'application/vnd.aai.asyncapi+yaml;version=2.4.0',
  'application/vnd.aai.asyncapi+yaml;version=2.5.0',
  'application/vnd.aai.asyncapi+yaml;version=2.6.0',
]
```

#### [arazzo-json-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/arazzo-json-1)

Wraps [@speclynx/apidom-parser-adapter-arazzo-json-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-arazzo-json-1) package
and is uniquely identified by `arazzo-json-1` name.

Supported media types are:

```js
[
  'application/vnd.oai.workflows;version=1.0.0',
  'application/vnd.oai.workflows+json;version=1.0.0',
  'application/vnd.oai.workflows;version=1.0.1',
  'application/vnd.oai.workflows+json;version=1.0.1',
  'application/vnd.oai.workflows;version=1.1.0',
  'application/vnd.oai.workflows+json;version=1.1.0',
]
```

##### Parser options

The following options can be passed via `parse.parserOpts` (globally) or `parse.parserOpts['arazzo-json-1']` (parser-specific).
Parser-specific options take precedence over global options.

- **sourceDescriptions** - Controls which external source descriptions are parsed and included in the `ParseResultElement`.
  - `true` - parse all source descriptions
  - `string[]` - parse only source descriptions with matching names (e.g., `['petStore', 'paymentApi']`)

  Each parsed source description is added with a `'source-description'` class and metadata (`name`, `type`, `retrievalURI`).
  Only OpenAPI 2.0, OpenAPI 3.0.x, OpenAPI 3.1.x, OpenAPI 3.2.x, and Arazzo 1.x documents are accepted as source descriptions.
  Source description URLs are resolved against the Arazzo document's base URI (its `$self` field when present in Arazzo 1.1.0 and later, otherwise its retrieval URI).
- **sourceDescriptionsMaxDepth** - Maximum recursion depth for parsing nested Arazzo source descriptions.
  Defaults to `+Infinity`. Circular references are automatically detected and skipped.

  A document referenced from more than one place (e.g., one OpenAPI description shared by several Arazzo documents)
  is parsed only once. Every later source description referencing it gets its own `ParseResultElement` with the usual
  metadata, an `'info'` annotation, and a `'parseResult'` meta pointing at the `ParseResultElement` where the document was parsed.
  The `SourceDescriptionElement`'s `'parseResult'` meta points at that same `ParseResultElement`, so the parsed
  document is reachable from every source description that references it.

##### Error handling

The source descriptions parsing uses annotations instead of throwing errors, allowing parsing to continue
even when individual source descriptions fail. Errors are reported as `AnnotationElement` instances
with an `'error'` class within the parse result:

- **Max depth exceeded** - When `sourceDescriptionsMaxDepth` is reached, an error annotation is returned
  instead of the nested source descriptions
- **Invalid `$self`** - When the Arazzo document's `$self` can't be resolved, an error annotation is returned
  instead of the source descriptions
- **Parse failures** - If a source description file cannot be parsed (e.g., file not found, invalid syntax),
  an error annotation is returned for that specific source description while other source descriptions
  continue to be processed
- **Validation warnings** - Warning annotations (with `'warning'` class) are returned when prerequisites
  for parsing are not met (e.g., API is not an Arazzo specification)

```js
import { toValue } from '@speclynx/apidom-core';
import { parse } from '@speclynx/apidom-reference';

// Parse all source descriptions
const parseResult = await parse('/path/to/arazzo.json', {
  parse: {
    parserOpts: {
      sourceDescriptions: true,
      sourceDescriptionsMaxDepth: 10,
    },
  },
});

// Parse only specific source descriptions by name
const parseResultFiltered = await parse('/path/to/arazzo.json', {
  parse: {
    parserOpts: {
      sourceDescriptions: ['petStore', 'paymentApi'],
    },
  },
});

// Access parsed source descriptions
for (const element of parseResult) {
  if (element.classes.includes('source-description')) {
    console.log(element.meta.get('name')); // e.g., 'petStore'
    console.log(element.meta.get('type')); // e.g., 'openapi'
    console.log(element.meta.get('retrievalURI')); // e.g., '/path/to/petstore.json'
  }
}
```

##### Accessing parsed documents via SourceDescriptionElement

When source descriptions parsing is enabled, a `ParseResultElement` is attached to each
`SourceDescriptionElement`'s meta as `'parseResult'`. This attachment always happens,
regardless of success or failure:

- **On success**: The parseResult contains the parsed API document
- **On failure**: The parseResult contains error/warning annotations explaining what went wrong

```js
import { toValue } from '@speclynx/apidom-core';
import { parse } from '@speclynx/apidom-reference';

const parseResult = await parse('/path/to/arazzo.json', {
  parse: { parserOpts: { sourceDescriptions: true } },
});

// Access parsed document from source description element
const api = parseResult.api;
const sourceDesc = api.sourceDescriptions.get(0);
const parsedDoc = sourceDesc.meta.get('parseResult');

// Check for errors before using
if (parsedDoc.errors.length > 0) {
  console.log('Parsing failed:', parsedDoc.errors);
} else {
  console.log(parsedDoc.api.element); // e.g., 'openApi3_1'
  console.log(parsedDoc.meta.get('retrievalURI')); // URI where it was fetched from
}
```

##### Low-level API

For advanced use cases where you need to parse source descriptions from an already-parsed Arazzo document
(e.g., when using naked parser adapters directly), the `parseSourceDescriptions` function is exported.

When called directly, this function always parses source descriptions (no need to pass `sourceDescriptions: true`).
Use an array to filter by name:

```js
import { parse } from '@speclynx/apidom-parser-adapter-arazzo-json-1';
import { parseSourceDescriptions } from '@speclynx/apidom-reference/parse/parsers/arazzo-json-1';
import { options, mergeOptions } from '@speclynx/apidom-reference';

// Parse using naked parser adapter
const parseResult = await parse(arazzoJsonString);

// Parse all source descriptions
const sourceDescriptions = await parseSourceDescriptions(
  parseResult,
  '/path/to/arazzo.json',
  options,
);

// Or filter by name
const filtered = await parseSourceDescriptions(
  parseResult,
  '/path/to/arazzo.json',
  mergeOptions(options, { parse: { parserOpts: { sourceDescriptions: ['petStore'] } } }),
);

// Access parsed document from source description element
const sourceDesc = parseResult.api.sourceDescriptions.get(0);
const parsedDoc = sourceDesc.meta.get('parseResult');
```

The function signature is:
```typescript
parseSourceDescriptions(
  parseResult: ParseResultElement,
  parseResultRetrievalURI: string,
  options: ReferenceOptions,
  parserName?: string, // defaults to 'arazzo-json-1'
): Promise<ParseResultElement[]>
```

#### [arazzo-yaml-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/arazzo-yaml-1)

Wraps [@speclynx/apidom-parser-adapter-arazzo-yaml-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-arazzo-yaml-1) package
and is uniquely identified by `arazzo-yaml-1` name.

Supported media types are:

```js
[
  'application/vnd.oai.workflows;version=1.0.0',
  'application/vnd.oai.workflows+yaml;version=1.0.0',
  'application/vnd.oai.workflows;version=1.0.1',
  'application/vnd.oai.workflows+yaml;version=1.0.1',
  'application/vnd.oai.workflows;version=1.1.0',
  'application/vnd.oai.workflows+yaml;version=1.1.0',
]
```

##### Parser options

The following options can be passed via `parse.parserOpts` (globally) or `parse.parserOpts['arazzo-yaml-1']` (parser-specific).
Parser-specific options take precedence over global options. See [arazzo-json-1](#arazzo-json-1) for usage examples.

- **sourceDescriptions** - Controls which external source descriptions are parsed and included in the `ParseResultElement`.
  - `true` - parse all source descriptions
  - `string[]` - parse only source descriptions with matching names (e.g., `['petStore', 'paymentApi']`)

  Each parsed source description is added with a `'source-description'` class and metadata (`name`, `type`, `retrievalURI`).
  Only OpenAPI 2.0, OpenAPI 3.0.x, OpenAPI 3.1.x, OpenAPI 3.2.x, and Arazzo 1.x documents are accepted as source descriptions.
  Source description URLs are resolved against the Arazzo document's base URI (its `$self` field when present in Arazzo 1.1.0 and later, otherwise its retrieval URI).
- **sourceDescriptionsMaxDepth** - Maximum recursion depth for parsing nested Arazzo source descriptions.
  Defaults to `+Infinity`. Circular references are automatically detected and skipped.

  A document referenced from more than one place (e.g., one OpenAPI description shared by several Arazzo documents)
  is parsed only once. Every later source description referencing it gets its own `ParseResultElement` with the usual
  metadata, an `'info'` annotation, and a `'parseResult'` meta pointing at the `ParseResultElement` where the document was parsed.
  The `SourceDescriptionElement`'s `'parseResult'` meta points at that same `ParseResultElement`, so the parsed
  document is reachable from every source description that references it.

##### Error handling

See [arazzo-json-1 Error handling](#error-handling) - the behavior is identical for both JSON and YAML parsers.

##### Accessing parsed documents via SourceDescriptionElement

See [arazzo-json-1 Accessing parsed documents](#accessing-parsed-documents-via-sourcedescriptionelement) - the behavior is identical for both JSON and YAML parsers.

##### Low-level API

For advanced use cases where you need to parse source descriptions from an already-parsed Arazzo document
(e.g., when using naked parser adapters directly), the `parseSourceDescriptions` function is exported.

When called directly, this function always parses source descriptions (no need to pass `sourceDescriptions: true`).
Use an array to filter by name:

```js
import { parse } from '@speclynx/apidom-parser-adapter-arazzo-yaml-1';
import { parseSourceDescriptions } from '@speclynx/apidom-reference/parse/parsers/arazzo-yaml-1';
import { options, mergeOptions } from '@speclynx/apidom-reference';

// Parse using naked parser adapter
const parseResult = await parse(arazzoYamlString);

// Parse all source descriptions
const sourceDescriptions = await parseSourceDescriptions(
  parseResult,
  '/path/to/arazzo.yaml',
  options,
);

// Or filter by name
const filtered = await parseSourceDescriptions(
  parseResult,
  '/path/to/arazzo.yaml',
  mergeOptions(options, { parse: { parserOpts: { sourceDescriptions: ['petStore'] } } }),
);

// Access parsed document from source description element
const sourceDesc = parseResult.api.sourceDescriptions.get(0);
const parsedDoc = sourceDesc.meta.get('parseResult');
```

The function signature is:
```typescript
parseSourceDescriptions(
  parseResult: ParseResultElement,
  parseResultRetrievalURI: string,
  options: ReferenceOptions,
  parserName?: string, // defaults to 'arazzo-yaml-1'
): Promise<ParseResultElement[]>
```

#### [overlay-json-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/overlay-json-1)

Wraps [@speclynx/apidom-parser-adapter-overlay-json-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-overlay-json-1) package
and is uniquely identified by `overlay-json-1` name.

Supported media types are:

```js
[
  'application/vnd.oai.overlay;version=1.0.0',
  'application/vnd.oai.overlay+json;version=1.0.0',
  'application/vnd.oai.overlay;version=1.1.0',
  'application/vnd.oai.overlay+json;version=1.1.0',
  'application/vnd.oai.overlay;version=1.2.0',
  'application/vnd.oai.overlay+json;version=1.2.0',
]
```

##### Parser options

The following options can be passed via `parse.parserOpts` (globally) or `parse.parserOpts['overlay-json-1']` (parser-specific).
Parser-specific options take precedence over global options.

- **extends** - Controls whether the `extends` target document is parsed and included in the `ParseResultElement`.
  - `true` - parse the extends target document

  The parsed extends document is added with an `'extends'` class and `retrievalURI` metadata.
  A `ParseResultElement` is also attached to the extends element's meta as `'parseResult'`.
  The `extends` URI is resolved against the Overlay document's base URI (its `$self` field when present, otherwise its retrieval URI).

##### Error handling

The extends parsing uses annotations instead of throwing errors, allowing parsing to continue
even when the target document cannot be resolved. Errors are reported as `AnnotationElement` instances
with an `'error'` class within the parse result.

```js
import { parse } from '@speclynx/apidom-reference';

// Parse with extends resolution
const parseResult = await parse('/path/to/overlay.json', {
  parse: {
    parserOpts: {
      'overlay-json-1': { extends: true },
    },
  },
});

// Access parsed extends document
for (const element of parseResult) {
  if (element.classes.includes('extends')) {
    console.log(element.meta.get('retrievalURI')); // e.g., '/path/to/openapi.json'
  }
}
```

##### Accessing parsed document via extends element

When extends parsing is enabled, a `ParseResultElement` is attached to the
extends `StringElement`'s meta as `'parseResult'`. This attachment always happens,
regardless of success or failure:

- **On success**: The parseResult contains the parsed API document
- **On failure**: The parseResult contains error annotations explaining what went wrong

```js
import { parse } from '@speclynx/apidom-reference';

const parseResult = await parse('/path/to/overlay.json', {
  parse: { parserOpts: { 'overlay-json-1': { extends: true } } },
});

// Access parsed document from extends element
const api = parseResult.api;
const extendsElement = api.get('extends');
const parsedDoc = extendsElement.meta.get('parseResult');

// Check for errors before using
if (parsedDoc.errors.length > 0) {
  console.log('Parsing failed:', parsedDoc.errors);
} else {
  console.log(parsedDoc.api.element); // e.g., 'openApi3_1'
  console.log(parsedDoc.meta.get('retrievalURI')); // URI where it was fetched from
}
```

##### Low-level API

For advanced use cases where you need to parse the extends target from an already-parsed Overlay document
(e.g., when using naked parser adapters directly), the `parseExtends` function is exported:

```js
import { parse } from '@speclynx/apidom-parser-adapter-overlay-json-1';
import { parseExtends } from '@speclynx/apidom-reference/parse/parsers/overlay-json-1';
import { options } from '@speclynx/apidom-reference';

// Parse using naked parser adapter
const parseResult = await parse(overlayJsonString);

// Parse the extends target
await parseExtends(parseResult, '/path/to/overlay.json', options);

// Access parsed document from extends element
const extendsElement = parseResult.api.get('extends');
const parsedDoc = extendsElement.meta.get('parseResult');
```

The function signature is:
```typescript
parseExtends(
  parseResult: ParseResultElement,
  parseResultRetrievalURI: string,
  options: ReferenceOptions,
): Promise<void>
```

#### [overlay-yaml-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/overlay-yaml-1)

Wraps [@speclynx/apidom-parser-adapter-overlay-yaml-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-overlay-yaml-1) package
and is uniquely identified by `overlay-yaml-1` name.

Supported media types are:

```js
[
  'application/vnd.oai.overlay;version=1.0.0',
  'application/vnd.oai.overlay+yaml;version=1.0.0',
  'application/vnd.oai.overlay;version=1.1.0',
  'application/vnd.oai.overlay+yaml;version=1.1.0',
  'application/vnd.oai.overlay;version=1.2.0',
  'application/vnd.oai.overlay+yaml;version=1.2.0',
]
```

##### Parser options

The following options can be passed via `parse.parserOpts` (globally) or `parse.parserOpts['overlay-yaml-1']` (parser-specific).
Parser-specific options take precedence over global options. See [overlay-json-1](#overlay-json-1) for usage examples.

- **extends** - Controls whether the `extends` target document is parsed and included in the `ParseResultElement`.
  - `true` - parse the extends target document

  The parsed extends document is added with an `'extends'` class and `retrievalURI` metadata.
  A `ParseResultElement` is also attached to the extends element's meta as `'parseResult'`.
  The `extends` URI is resolved against the Overlay document's base URI (its `$self` field when present, otherwise its retrieval URI).

##### Error handling

See [overlay-json-1 Error handling](#error-handling-2) - the behavior is identical for both JSON and YAML parsers.

##### Accessing parsed document via extends element

See [overlay-json-1 Accessing parsed document](#accessing-parsed-document-via-extends-element) - the behavior is identical for both JSON and YAML parsers.

##### Low-level API

For advanced use cases where you need to parse the extends target from an already-parsed Overlay document
(e.g., when using naked parser adapters directly), the `parseExtends` function is exported:

```js
import { parse } from '@speclynx/apidom-parser-adapter-overlay-yaml-1';
import { parseExtends } from '@speclynx/apidom-reference/parse/parsers/overlay-yaml-1';
import { options } from '@speclynx/apidom-reference';

// Parse using naked parser adapter
const parseResult = await parse(overlayYamlString);

// Parse the extends target
await parseExtends(parseResult, '/path/to/overlay.yaml', options);

// Access parsed document from extends element
const extendsElement = parseResult.api.get('extends');
const parsedDoc = extendsElement.meta.get('parseResult');
```

The function signature is:
```typescript
parseExtends(
  parseResult: ParseResultElement,
  parseResultRetrievalURI: string,
  options: ReferenceOptions,
): Promise<void>
```

#### [json](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/json)

Wraps [@speclynx/apidom-parser-adapter-json](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-json) package
and is uniquely  identified by `json` name.


Supported media types are:

```js
[
  'application/json'
]
```

#### [yaml-1-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/yaml-1-2)

Wraps [@speclynx/apidom-parser-adapter-yaml-1-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-yaml-1-2) package
and is uniquely  identified by `yaml-1-2` name.


Supported media types are:

```js
[
  'text/yaml',
  'application/yaml'
]
```

#### [binary](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/parse/parsers/binary)

Can parse any binary or non-binary file and return it's content as `base64` encoded string.
This parser is uniquely identified by `binary` name.


**All** media types are supported, except the ones that another parser plugin lists (`text/plain` doesn't count).

#### Parser plugins execution order

It's important to understand that default parser plugins are run in specific order. The order is determined
by the [options.parse.parsers](https://github.com/speclynx/apidom/blob/ba888d711a4292e8ed0b72e343c4902a4bf0d45a/packages/apidom-reference/src/configuration/saturated.ts#L22) option.
Every plugin is pulled from `options.parse.parsers` option, and it's `canParse` method is called to determine
whether the plugin can parse the URI. If `canParse` returns `true`, `parse` method of plugin is called
and when it succeeds, result from parsing is returned. No subsequent parser plugins are run. If `canParse` returns
`false`, next parser plugin is pulled and this process is repeated until one of the parser plugins `canParse` method
returns `true` or until entire list of parser plugins is exhausted (throws error).

```js
[
  new OpenAPIJSON2Parser({ allowEmpty: true, sourceMap: false }),
  new OpenAPIYAML2Parser({ allowEmpty: true, sourceMap: false }),
  new OpenAPIJSON3_0Parser({ allowEmpty: true, sourceMap: false }),
  new OpenAPIYAML3_0Parser({ allowEmpty: true, sourceMap: false }),
  new OpenAPIJSON3_1Parser({ allowEmpty: true, sourceMap: false }),
  new OpenAPIYAML3_1Parser({ allowEmpty: true, sourceMap: false }),
  new AsyncAPIJSON2Parser({ allowEmpty: true, sourceMap: false }),
  new AsyncAPIYAML2Parser({ allowEmpty: true, sourceMap: false }),
  new ArazzoJSON1Parser({ allowEmpty: true, sourceMap: false }),
  new ArazzoYAML1Parser({ allowEmpty: true, sourceMap: false }),
  new APIDesignSystemsJSONParser({ allowEmpty: true, sourceMap: false }),
  new APIDesignSystemsYAMLParser({ allowEmpty: true, sourceMap: false }),
  new APIDOMJSONParser({ allowEmpty: true, sourceMap: false }),
  new JSONParser({ allowEmpty: true, sourceMap: false }),
  new YAMLParser({ allowEmpty: true, sourceMap: false }),
  new BinaryParser({ allowEmpty: true }),
]
```

Most specific parser plugins are listed first, most generic are listed last.

If a plugin fails, the next one that can parse the file is used. The `binary` plugin accepts any file, except the ones with
a `mediaType` that another plugin lists, so list your custom plugins before it. When no plugin lists the `mediaType`,
the result holds a `warning` annotation with the reason of the failure.

It's possible to **change** the parser plugins **order globally** by mutating global `parse` options:

```js
import { options } from '@speclynx/apidom-reference';
import OpenAPIJSON2Parser from '@speclynx/apidom-reference/parse/parsers/openapi-json-2';
import OpenAPIYAML2Parser from '@speclynx/apidom-reference/parse/parsers/openapi-yaml-2';
import OpenAPIJSON3_0Parser from '@speclynx/apidom-reference/parse/parsers/openapi-json-3-0';
import OpenAPIYAML3_0Parser from '@speclynx/apidom-reference/parse/parsers/openapi-yaml-3-0'
import OpenAPIJSON3_1Parser from '@speclynx/apidom-reference/parse/parsers/openapi-json-3-1';
import OpenAPIYAML3_1Parser from '@speclynx/apidom-reference/parse/parsers/openapi-yaml-3-1'
import AsyncAPIJSON2Parser from '@speclynx/apidom-reference/parse/parsers/asyncapi-json-2';
import AsyncAPIYAML2Parser from '@speclynx/apidom-reference/parse/parsers/asyncapi-yaml-2';
import ArazzoJSON1Parser from '@speclynx/apidom-reference/parse/parsers/arazzo-json-1';
import ArazzoYAML1Parser from '@speclynx/apidom-reference/parse/parsers/arazzo-yaml-1';
import APIDOMJSONParser from '@speclynx/apidom-reference/parse/parsers/apidom-json';
import JSONParser from '@speclynx/apidom-reference/parse/parsers/json';
import YAMLParser from '@speclynx/apidom-reference/parse/parsers/yaml';
import BinaryParser from '@speclynx/apidom-reference/parse/parsers/binary';


options.parse.parsers = [
  new OpenAPIJSON2Parser({ allowEmpty: true, sourceMap: false }),
  new OpenAPIYAML2Parser({ allowEmpty: true, sourceMap: false }),
  new OpenAPIJSON3_0Parser({ allowEmpty: true, sourceMap: false }),
  new OpenAPIYAML3_0Parser({ allowEmpty: true, sourceMap: false }),
  new OpenAPIJSON3_1Parser({ allowEmpty: true, sourceMap: false }),
  new OpenAPIYAML3_1Parser({ allowEmpty: true, sourceMap: false }),
  new AsyncAPIJSON2Parser({ allowEmpty: true, sourceMap: false }),
  new AsyncAPIYAML2Parser({ allowEmpty: true, sourceMap: false }),
  new ArazzoJSON1Parser({ allowEmpty: true, sourceMap: false }),
  new ArazzoYAML1Parser({ allowEmpty: true, sourceMap: false }),
  new APIDesignSystemsJSONParser({ allowEmpty: true, sourceMap: false }),
  new APIDesignSystemsYAMLParser({ allowEmpty: true, sourceMap: false }),
  new APIDOMJSONParser({ allowEmpty: true, sourceMap: false }),
  new YAMLParser({ allowEmpty: true, sourceMap: false }),
  new JSONParser({ allowEmpty: true, sourceMap: false }),
  new BinaryParser({ allowEmpty: true }),
]
```

To **change** the parser plugins **order** on ad-hoc basis:

```js
import { parse } from '@speclynx/apidom-reference';
import OpenAPIJSON2Parser from '@speclynx/apidom-reference/parse/parsers/openapi-json-2';
import OpenAPIYAML2Parser from '@speclynx/apidom-reference/parse/parsers/openapi-yaml-2';
import OpenAPIJSON3_0Parser from '@speclynx/apidom-reference/parse/parsers/openapi-json-3-0';
import OpenAPIYAML3_0Parser from '@speclynx/apidom-reference/parse/parsers/openapi-yaml-3-0'
import OpenAPIJSON3_1Parser from '@speclynx/apidom-reference/parse/parsers/openapi-json-3-1';
import OpenAPIYAML3_1Parser from '@speclynx/apidom-reference/parse/parsers/openapi-yaml-3-1'
import AsyncAPIJSON2Parser from '@speclynx/apidom-reference/parse/parsers/asyncapi-json-2';
import AsyncAPIYAML2Parser from '@speclynx/apidom-reference/parse/parsers/asyncapi-yaml-2';
import ArazzoJSON1Parser from '@speclynx/apidom-reference/parse/parsers/arazzo-json-1';
import ArazzoYAML1Parser from '@speclynx/apidom-reference/parse/parsers/arazzo-yaml-1';
import APIDOMJSONParser from '@speclynx/apidom-reference/parse/parsers/apidom-json';
import JSONParser from '@speclynx/apidom-reference/parse/parsers/json';
import YAMLParser from '@speclynx/apidom-reference/parse/parsers/yaml';
import BinaryParser from '@speclynx/apidom-reference/parse/parsers/binary';

await parse('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
    parsers: [
      new OpenAPIJSON2Parser({ allowEmpty: true, sourceMap: false }),
      new OpenAPIYAML2Parser({ allowEmpty: true, sourceMap: false }),
      new OpenAPIJSON3_0Parser({ allowEmpty: true, sourceMap: false }),
      new OpenAPIYAML3_0Parser({ allowEmpty: true, sourceMap: false }),
      new OpenAPIJSON3_1Parser({ allowEmpty: true, sourceMap: false }),
      new OpenAPIYAML3_1Parser({ allowEmpty: true, sourceMap: false }),
      new AsyncAPIJSON2Parser({ allowEmpty: true, sourceMap: false }),
      new AsyncAPIYAML2Parser({ allowEmpty: true, sourceMap: false }),
      new ArazzoJSON1Parser({ allowEmpty: true, sourceMap: false }),
      new ArazzoYAML1Parser({ allowEmpty: true, sourceMap: false }),
      new APIDesignSystemsJSONParser({ allowEmpty: true, sourceMap: false }),
      new APIDesignSystemsYAMLParser({ allowEmpty: true, sourceMap: false }),
      new APIDOMJSONParser({ allowEmpty: true, sourceMap: false }),
      new JSONParser({ allowEmpty: true, sourceMap: false }),
      new YAMLParser({ allowEmpty: true, sourceMap: false }),
      new BinaryParser({ allowEmpty: true }),
    ],
  },
});
```

#### Parser plugin options

Parser plugins accept additional options:

Option | Type | Default | Description
--- | --- | --- | ---
`allowEmpty` | `Boolean` | `true` | Allow files with no content.
`sourceMap` | `Boolean` | `false` | Generate source maps. Requires `strict: false`.
`style` | `Boolean` | `false` | Capture format-specific style information for round-trip preservation. Requires `strict: false`.
`strict` | `Boolean` | `true` | Use `JSON.parse` or the [yaml](https://www.npmjs.com/package/yaml) library instead of tree-sitter. The default differs from the one of the parser adapters, which is `false`.

The `strict` option also decides which YAML schema plain scalars are read with, see
[Parsing modes](https://github.com/speclynx/apidom/tree/main/packages/apidom-parser-adapter-yaml-1-2#parsing-modes).

It's possible to **change** parser plugin
**options globally** by mutating global `parse` options:

```js
import { options, parse } from '@speclynx/apidom-reference';

options.parse.parserOpts = {
  allowEmpty: false,
  sourceMap: true,
  style: true,
  strict: false,
};

await parse('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' }
});
```

To **change** the parser plugins **options** on ad-hoc basis:

```js
import { parse } from '@speclynx/apidom-reference';

await parse('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
    parserOpts: { allowEmpty: false, sourceMap: true, style: true, strict: false },
  },
});
```

### Creating new parser plugin

Parse component can be extended by additional parser plugins. Every parser plugin is an object that
must conform to the following interface/shape:

```typescript
interface ParserPlugin {
  // uniquely identifies this parser plugin
  readonly name: string;
  allowEmpty: boolean;
  sourceMap: boolean;
  style: boolean;
  strict: boolean;
  fileExtensions: string[];
  mediaTypes: string[];

  // this method is called to determine whether the parser plugin can parse the file
  canParse(file: File): boolean | Promise<boolean>;

  // this method actually parses the file
  parse(file: File): ParseResultElement | Promise<ParseResultElement>;
}
```

New parser plugin is then provided as an option to a `parse` function:

```ts
import { parse, options, File, Parser, ParserOptions } from '@speclynx/apidom-reference';

interface MyCustomParserPluginOptions extends Omit<ParserOptions, 'name'> {}

class MyCustomParserPlugin extends Parser {
  constructor(options?: MyCustomParserPluginOptions) {
    super({ ...(options ?? {}), name: 'my-custom-parser' });
  }

  async canParse(file: File, options: typeof options) {
    return true;
  }

  async parse(file: File, options: typeof options) {
    // implementation of parsing
  }
}

await parse('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
    parsers: [...options.parse.parsers, new MyCustomParserPlugin()],
  }
});
```

In this particular example we're adding our custom parser plugin as the last plugin
to the available default parser plugin list, so there's a good chance that one of the
default parser plugins detects that it can parse the `/home/user/oas.json` file,
parses it and returns.

If you want to force execution of your custom plugin, add it as a first parser plugin:

```ts
import { parse, options, File, Parser, ParserOptions } from '@speclynx/apidom-reference';

interface MyCustomParserPluginOptions extends Omit<ParserOptions, 'name'> {}

class MyCustomParserPlugin extends Parser {
  constructor(options?: MyCustomParserPluginOptions) {
    super({ ...(options ?? {}), name: 'my-custom-parser' });
  }

  async canParse(file: File, options: typeof options) {
    return true;
  }

  async parse(file: File, options: typeof options) {
    // implementation of parsing
  }
}


await parse('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
    parsers: [new MyCustomParserPlugin(), ...options.parse.parsers],
  }
});
```

To override the default parser plugins entirely, set `myCustomParserPlugin` plugin to be the only one available:

```ts
import { parse, options, File, Parser, ParserOptions } from '@speclynx/apidom-reference';

interface MyCustomParserPluginOptions extends Omit<ParserOptions, 'name'> {}

class MyCustomParserPlugin extends Parser {
  constructor(options?: MyCustomParserPluginOptions) {
    super({ ...(options ?? {}), name: 'my-custom-parser' });
  }

  async canParse(file: File, options: typeof options) {
    return true;
  }

  async parse(file: File, options: typeof options) {
    // implementation of parsing
  }
}

await parse('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
    parsers: [new MyCustomParserPlugin()],
  }
});
```

### Manipulating parser plugins

Parser plugins can be added, removed, replaced or reordered.

Here are two examples of removing one of the parser plugins called `asyncapi-json-2`.
We're using the fact that every parser plugin is uniquely identifiable by its name.

**Removing** parser plugin **globally** for all subsequence `parse` calls is achieved by mutating global options:

```js
import { parse, options, mergeOptions } from '@speclynx/apidom-reference';

options.parse.parsers = options.parse.parsers.filter(parserPlugin => parserPlugin !== 'asyncapi-json-2')

// here you can be sure `asyncapi-json-2` plugin was disabled
await parse('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
  }
});
```

**Removing** default parser plugin on **ad-hoc** basis:

```js
import { parse, options } from '@speclynx/apidom-reference';

await parse('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
    parsers: options.parse.parsers.filter(parserPlugin => parserPlugin.name !== 'asyncapi-json-2'),
  }
});
```
As you can see, these are all primitive JavaScript Array manipulation techniques.
These techniques can be applied to replacing (use [Array.prototype.map()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)) or reordering parser plugins as well.


## Resolve component

`Resolve component` consists of two (2) sub-components: **File resolution** and **External Resolution**.
`Resolve component` is used by [Parse component](#parse-component) under the hood. `Resolve component` provides a resolved
file contents for a Parse component to parse.

### File resolution

Contains implementation of default [resolver plugins](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/resolve/resolvers).
Defaults resolver plugin is an object which knows how to obtain contents of a file represented by URI or URL.

#### Resolver plugins

File resolution comes with two (2) default resolver plugins.

##### [FileResolver](https://github.com/speclynx/apidom/blob/main/packages/apidom-reference/src/resolve/resolvers/file)

This resolver plugin is responsible for resolving a local file.
It detects if the provided URI represents a filesystem path and if so,
reads the file and provides its content.

**WARNING**: use this plugin with caution, as it can read files from a local file system.
By default, this plugin will reject to read any files from the local file system, unless
explicitly provided by **fileAllowList** option.

###### Providing file allow list

File allow list can be provided **globally** as an option to `FileResolver` in form
of array of *glob patterns* or *regular expressions*.

```js
import { options } from '@speclynx/apidom-reference';
import FileResolver from '@speclynx/apidom-reference/resolve/resolvers/file';
import HTTPResolverAxios from '@speclynx/apidom-reference/resolve/resolvers/http-axios';

options.resolve.resolvers = [
  new FileResolver({
    fileAllowList: [
      '*.json',
      /\.json$/,
    ]
  }),
  new HTTPResolverAxios({ timeout: 5000, redirects: 5, withCredentials: false }),
]
```

File allow list can also be provided on ad-hoc basis:

```js
import { resolve } from '@speclynx/apidom-reference';

await resolve('/home/user/oas.json', {
  resolve: {
    resolverOpts: {
      fileAllowList: [
        '*.json',
        /\.json$/,
      ]
    },
  },
});
```

##### [HTTPResolverAxios](https://github.com/speclynx/apidom/blob/main/packages/apidom-reference/src/resolve/resolvers/http-axios)

This resolver plugin is responsible for resolving a remote file represented by HTTP(s) URL.
It detects if the provided URI represents an HTTP(s) URL and if so,
fetches the file and provides its content.

###### [Axios Request Config](https://axios-http.com/docs/req_config) support

HttpResolverAxios plugin supports all the options available in [Axios Request Config](https://axios-http.com/docs/req_config).
Config options can be provided in following way:

```js
import { resolve } from '@speclynx/apidom-reference';

await resolve('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  resolve: {
    resolverOpts: {
      axiosConfig: {
        timeout: 10000,
        withCredentials: false,
        responseType: 'json',
      },
    },
  },
});
```

###### [Axios Interceptors](https://axios-http.com/docs/interceptors) support

HttpResolverAxios plugin supports [Axios Interceptors](https://axios-http.com/docs/interceptors).
Interceptors can be provided in following way:

```js
import { resolve } from '@speclynx/apidom-reference';

const requestInterceptor = (config) => config;
const responseInterceptor = (response) => response;

await resolve('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  resolve: {
    resolverOpts: {
      axiosConfig: {
        interceptors: {
          request: requestInterceptor,
          response: responseInterceptor,
        },
      },
    },
  },
});
```

Multiple request and response interceptors can be provided in following way:

```js
import { resolve } from '@speclynx/apidom-reference';

const requestInterceptor1 = (config) => config;
const requestInterceptor2 = (config) => config;
const responseInterceptor1 = (response) => response;
const responseInterceptor2 = (response) => response;

await resolve('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  resolve: {
    resolverOpts: {
      axiosConfig: {
        interceptors: {
          request: [requestInterceptor1, requestInterceptor2],
          response: [responseInterceptor1, responseInterceptor2],
        },
      },
    },
  },
});
```

Every function in a list is registered as a separate interceptor that handles fulfilled
requests or responses. To also handle rejections, or to pass interceptor options, provide
the arguments of axios' `interceptors.request.use()` / `interceptors.response.use()` as a tuple:

```js
import { resolve } from '@speclynx/apidom-reference';

const requestInterceptor = (config) => config;
const responseInterceptor = (response) => response;
const errorInterceptor = async (error) => Promise.reject(error);

await resolve('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  resolve: {
    resolverOpts: {
      axiosConfig: {
        interceptors: {
          // [onFulfilled, onRejected, options]
          request: [[requestInterceptor, null, { synchronous: true }]],
          // [onFulfilled, onRejected]
          response: [[responseInterceptor, errorInterceptor]],
        },
      },
    },
  },
});
```

Note that `response: [responseInterceptor, errorInterceptor]` (without the inner brackets)
registers `errorInterceptor` as a second interceptor for fulfilled responses, not as
a rejection handler.

###### Response caching support

HTTPResolverAxios plugin supports in-memory response caching. When enabled, responses are cached
by URL, and subsequent requests for the same URL are served from cache instead of making
a new HTTP request. Caching is disabled by default.

Enabling cache with default options:

```js
import HTTPResolverAxios from '@speclynx/apidom-reference/resolve/resolvers/http-axios';

const resolver = new HTTPResolverAxios({
  cache: true,
});
```

Enabling cache with custom options:

```js
import HTTPResolverAxios from '@speclynx/apidom-reference/resolve/resolvers/http-axios';

const resolver = new HTTPResolverAxios({
  cache: {
    maxEntries: 512,      // maximum number of entries (default: 1024, false to disable)
    maxStaleAge: 600_000, // maximum age in ms before eviction (default: 3_600_000, false to disable)
  },
});
```

Caching can also be configured via `resolverOpts`:

```js
import { resolve } from '@speclynx/apidom-reference';

// enable with defaults
await resolve('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  resolve: {
    resolverOpts: {
      cache: true,
    },
  },
});

// enable with custom options
await resolve('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  resolve: {
    resolverOpts: {
      cache: {
        maxEntries: 512,
        maxStaleAge: 600_000,
      },
    },
  },
});
```

**File resolution on local filesystem path**:

```js
import { readFile } from '@speclynx/apidom-reference';

await readFile('/home/user/oas.json'); // Promise<Buffer>
```

**File resolution on HTTP(s) URL:**

```js
import { readFile } from '@speclynx/apidom-reference';

await readFile('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json'); // Promise<Buffer>
```
File resolution always returns a [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) containing a [Buffer](https://nodejs.org/api/buffer.html).
It is responsibility of the API consumer to transform `Buffer` into `String` or any other type.

```js
import { readFile } from '@speclynx/apidom-reference';

const buffer = await readFile('/home/user/oas.json');
const string = buffer.toString('utf-8');
```

##### Resolver plugins execution order

It's important to understand that default resolver plugins are run in specific order. The order is determined
by the [options.resolve.resolvers]https://github.com/speclynx/apidom/blob/ba888d711a4292e8ed0b72e343c4902a4bf0d45a/packages/apidom-reference/src/configuration/saturated.ts#L36) option.
Every plugin is pulled from `options.resolve.resolvers` option, and it's `canRead` method is called to determine
whether the plugin can resolve the URI. If `canRead` returns `true`, `read` method of plugin is called
and result from reading the file is returned. No subsequent resolver plugins are run.
If `canRead` returns `false`, next resolver plugin is pulled and this process is repeated until one
of the resolver plugins `canRead` method returns `true` or until entire list of resolver plugins is exhausted (throws error).

```js
[
  new FileResolver(),
  new HTTPResolverAxios({ timeout: 5000, redirects: 5, withCredentials: false }),
]
```

It's possible to **change** resolver plugins **order globally** by mutating global `resolve` option:

```js
import { options } from '@speclynx/apidom-reference';
import FileResolver from '@speclynx/apidom-reference/resolve/resolvers/file';
import HTTPResolverAxios from '@speclynx/apidom-reference/resolve/resolvers/http-axios';

options.resolve.resolvers = [
  new HTTPResolverAxios({ timeout: 5000, redirects: 5, withCredentials: false }),
  new FileResolver(),
]
```

To **change** resolver plugins **order** on ad-hoc basis:

```js
import { readFile } from '@speclynx/apidom-reference';
import FileResolver from '@speclynx/apidom-reference/resolve/resolvers/file';
import HTTPResolverAxios from '@speclynx/apidom-reference/resolve/resolvers/http-axios';

await readFile('/home/user/oas.json', {
  resolve: {
    resolvers: [
      new HTTPResolverAxios({ timeout: 5000, redirects: 5, withCredentials: false }),
      new FileResolver(),
    ],
  },
});
```

##### Resolver plugin options

Some resolver plugins accept additional options. It's possible to **change** resolver plugin
**options globally** by mutating global `resolve` options:

```js
import { options, readFile } from '@speclynx/apidom-reference';

options.resolve.resolverOpts = {
  axiosConfig: {
    timeout: 10000,
  },
};

await readFile('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json');
```

To **change** the resolver plugins **options** on ad-hoc basis:

```js
import { readFile } from '@speclynx/apidom-reference';

await readFile('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  resolve: {
    resolverOpts: {
      axiosConfig: {
        timeout: 10000,
      },
    },
  },
});
```

Both of above examples will be using [HttpResolverAxios](https://github.com/speclynx/apidom/blob/main/packages/apidom-reference/src/resolve/resolvers/http-axios) plugin
(as we're trying to resolve HTTP(s) URL) and the `timeout` of resolution will increase from **default 3 seconds**
to 10 seconds.

When a download fails, the plugin throws `ResolverError` with the Axios error as its `cause`.
To keep credentials out of logs, the plugin sets the Axios [redact](https://github.com/axios/axios#request-config) option
to a default list of keys: `authorization`, `proxy-authorization`, `cookie`, `auth`, `password`, `httpAgent`, `httpsAgent`.
In the error:

- the values of the listed keys are masked in `config`, which becomes a copy of the request config
  (its `headers` remain `AxiosHeaders`, and a masked value is a string whatever it was before)
  and is also what `response.config` refers to,
- the raw `request` object is removed from the error and from its `response`,
- the rest stays available for debugging: URL, method, timeout, other headers, and the response `status`, `headers` and `data`.

Only the listed keys are masked. Credentials carried elsewhere are **not** masked: in a custom header,
in `params`, in the URL (userinfo or query string), or in the response headers. A custom header or `params`
can be covered by adding its key to the list; the URL and the response headers cannot.

A `redact` list of your own **replaces** the default one, so spread `HTTPResolverAxios.defaultRedact` into it to keep the defaults.
Keys are matched case-insensitively and at any depth of the config, so `x-api-key` masks the `X-API-Key` header:

```js
import { readFile } from '@speclynx/apidom-reference';
import HTTPResolverAxios from '@speclynx/apidom-reference/resolve/resolvers/http-axios';

await readFile('https://example.com/openapi.json', {
  resolve: {
    resolverOpts: {
      axiosConfig: {
        // HTTP headers sent with every download request; here a custom header carrying an API key
        headers: { 'X-API-Key': 'secret' },
        // mask the value of that header in errors, in addition to the default keys
        redact: [...HTTPResolverAxios.defaultRedact, 'x-api-key'],
      },
    },
  },
});
```

An empty list (`redact: []`) turns the masking off and leaves the error as Axios produced it, raw `request` included.
Any other value that is not a list is ignored and the default list applies.

##### Resolver strategy plugin options

Some resolver strategy plugins accept additional options. It's possible to **change** strategy plugin
**options globally** by mutating global `resolve` options:

```js
import { options, resolve } from '@speclynx/apidom-reference';

options.resolve.strategyOpts = {
  apidom: { clone: true },
};

await resolve('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json');
```

To **change** the resolver strategy plugins **options** on ad-hoc basis:

```js
import { resolve } from '@speclynx/apidom-reference';

await resolve('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  resolve: {
    strategyOpts: {
      apidom: { clone: true },
    },
  },
});
```

##### Creating new resolver plugin

Resolve component can be extended by additional resolver plugins. Every resolver plugin is an object that
must conform to the following interface/shape:

```typescript
interface ResolverPlugin {
  // uniquely identifies this plugin
  readonly name: string;

  // this method is called to determine whether the resolver plugin can resolve the file
  canRead(file: File, options: ReferenceOptions): boolean;
  // this method actually resolves the file
  read(file: File, options: ReferenceOptions): Promise<Buffer>;
}
```

New resolver plugin is then provided as an option to a `readFile` function:

```ts
import { readFile, options, File, Resolver, ResolverOptions } from '@speclynx/apidom-reference';

interface MyCustomResolverOptions extends Omit<ResolverOptions, 'name'> {}

class MyCustomResolverPlugin extends Resolver {
  constructor(options?: MyCustomResolverOptions) {
    super({ ...(options ?? {}), name: 'my-custom-resolver' });
  }

  async canRead(file: File, options: typeof options) {
    return true;
  }

  async read(file: File, options: typeof options) {
    // implementation of file resolution
  }
}

await readFile('/home/user/oas.json', {
  resolve: {
    resolvers: [...options.resolve.resolvers, new MyCustomResolverPlugin()],
  }
});
```

In this particular example we're adding our custom resolver plugin as the last plugin
to the available default resolver plugin list, so there's a good chance that one of the
default resolver plugins detects that it can resolve the `/home/user/oas.json` file,
resolves it and returns its content.

If you want to force execution of your custom plugin, add it as a first resolver plugin:

```ts
import { readFile, options, File, Resolver, ResolverOptions } from '@speclynx/apidom-reference';

interface MyCustomResolverOptions extends Omit<ResolverOptions, 'name'> {}

class MyCustomResolverPlugin extends Resolver {
  constructor(options?: MyCustomResolverOptions) {
    super({ ...(options ?? {}), name: 'my-custom-resolver' });
  }

  async canRead(file: File, options: typeof options) {
    return true;
  }

  async read(file: File, options: typeof options) {
    // implementation of file resolution
  }
}

await readFile('/home/user/oas.json', {
  resolve: {
    resolvers: [new MyCustomResolverPlugin(), ...options.resolve.resolvers],
  }
});
```

To override the default resolver plugins entirely, set `myCustomResolverPlugin` plugin to be the only one available:

```ts
import { readFile, options, File, Resolver, ResolverOptions } from '@speclynx/apidom-reference';

interface MyCustomResolverOptions extends Omit<ResolverOptions, 'name'> {}

class MyCustomResolverPlugin extends Resolver {
  constructor(options?: MyCustomResolverOptions) {
    super({ ...(options ?? {}), name: 'my-custom-resolver' });
  }

  async canRead(file: File, options: typeof options) {
    return true;
  }

  async read(file: File, options: typeof options) {
    // implementation of file resolution
  }
}

await readFile('/home/user/oas.json', {
  resolve: {
    resolvers: [new MyCustomResolverPlugin()],
  }
});
```
New resolver plugins can be based on two predefined stamps: [Resolver](https://github.com/speclynx/apidom/blob/main/packages/apidom-reference/src/resolve/resolvers/Resolver.ts) and [HTTPResolver](https://github.com/speclynx/apidom/blob/main/packages/apidom-reference/src/resolve/resolvers/HttpResolver.ts).

##### Manipulating resolver plugins

Resolver plugins can be added, removed, replaced or reordered. We've already covered these techniques in [Manipulating parser plugins section](#manipulating-parser-plugins).

### External resolution

External resolution is a process of resolving all external dependencies of a particular
document using a specific [external resolution strategy](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/resolve/strategies). External resolution strategy is determined by
asserting on `mediaType` option. [File Resolution](#file-resolution) (file content is read/fetched)
and [Parse component](#parse-component) (file content is parsed) are used under the hood.

**Externally resolving a file localed on a local filesystem:**

```js
import { resolve } from '@speclynx/apidom-reference';

await resolve('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
}); // Promise<ReferenceSet>
```

**Externally resolving an HTTP(S) URL located on an internet:**

```js
import { resolve } from '@speclynx/apidom-reference';

await resolve('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  resolve: {
    resolverOpts: {
      axiosConfig: {
        timeout: 10
      },
    },
  },
}); // Promise<ReferenceSet>
```

**Externally resolving an ApiDOM fragment:**

When externally resolving an ApiDOM fragment, [baseURI](https://github.com/speclynx/apidom/blob/91763fa4ad876375a413e7049c28c2031c7bbe83/apidom/packages/apidom-reference/src/options/index.ts#L47)
resolve option needs to be provided to have a starting point for external dependency resolution.
`mediaType` parse option is unnecessary as we can directly assert the type of ApiDOM fragment.
A fragment in `baseURI` means the ApiDOM fragment is located at that fragment of the document,
e.g. `/home/user/root.json#/components/parameters/userId`. When passing a whole document,
give `baseURI` without a fragment.
`baseURI` must be absolute: a file system path, a `file://` URL or an HTTP(S) URL. It defaults
to the current working directory (the page URL in browsers). The same applies to the file passed
to `resolve`, `dereference` or `bundle`; resolve a relative path first, e.g. with `path.resolve`.

```js
import { OpenApi3_1Element } from '@speclynx/apidom-ns-openapi-3-1';
import { resolveApiDOM } from '@speclynx/apidom-reference';

const apidom = OpenApi3_1Element.refract({
  openapi: '3.1.2',
  components: {
    parameters: {
      externalRef: {
        $ref: './ex.json#/externalParameter', // file is located at /home/user/ex.json
      }
    }
  }
});

const refSet = await resolveApiDOM(apidom, {
  resolve: { baseURI: '/home/user/' },
});

for (const ref of refSet) {
  console.log(ref.uri);
}
// /home/user
// /home/user/ex.json
```

[ReferenceSet](https://github.com/speclynx/apidom/blob/main/packages/apidom-reference/src/ReferenceSet.ts) is a [Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)
like structure containing list of [Reference](https://github.com/speclynx/apidom/blob/main/packages/apidom-reference/src/Reference.ts) objects.
Every Reference object represents single external dependency.

#### [External resolution strategies](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/resolve/strategies)

External resolution strategy determines how a document is externally resolved. Depending on document `mediaType`
every strategy differs significantly. Resolve component comes with two (2) default external resolution strategies.

##### [apidom](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/resolve/strategies/apidom)

External resolution strategy for understanding and resolving remote elements referenced with [Ref Element](https://apielements.org/en/latest/element-definitions.html?highlight=referencing#ref-element).

Supported media types:

```js
[
  'application/vnd.apidom',
  'application/vnd.apidom+json'
]
```

##### [asyncapi-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/resolve/strategies/asyncapi-2)

External resolution strategy for understanding and resolving external dependencies of [AsyncApi 2.x.y](https://github.com/asyncapi/spec/blob/master/spec/asyncapi.md) definitions.

Supported media types:

```js
[
  'application/vnd.aai.asyncapi;version=2.0.0',
  'application/vnd.aai.asyncapi+json;version=2.0.0',
  'application/vnd.aai.asyncapi+yaml;version=2.0.0',
  'application/vnd.aai.asyncapi;version=2.1.0',
  'application/vnd.aai.asyncapi+json;version=2.1.0',
  'application/vnd.aai.asyncapi+yaml;version=2.1.0',
  'application/vnd.aai.asyncapi;version=2.2.0',
  'application/vnd.aai.asyncapi+json;version=2.2.0',
  'application/vnd.aai.asyncapi+yaml;version=2.2.0',
  'application/vnd.aai.asyncapi;version=2.3.0',
  'application/vnd.aai.asyncapi+json;version=2.3.0',
  'application/vnd.aai.asyncapi+yaml;version=2.3.0',
  'application/vnd.aai.asyncapi;version=2.4.0',
  'application/vnd.aai.asyncapi+json;version=2.4.0',
  'application/vnd.aai.asyncapi+yaml;version=2.4.0',
  'application/vnd.aai.asyncapi;version=2.5.0',
  'application/vnd.aai.asyncapi+json;version=2.5.0',
  'application/vnd.aai.asyncapi+yaml;version=2.5.0',
  'application/vnd.aai.asyncapi;version=2.6.0',
  'application/vnd.aai.asyncapi+json;version=2.6.0',
  'application/vnd.aai.asyncapi+yaml;version=2.6.0',
]
```

##### [arazzo-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/resolve/strategies/arazzo-1)

External resolution strategy for understanding and resolving external dependencies of [Arazzo 1.x](https://spec.openapis.org/arazzo/latest.html) definitions.

Supported media types:

```js
[
  'application/vnd.oai.workflows;version=1.0.0',
  'application/vnd.oai.workflows+json;version=1.0.0',
  'application/vnd.oai.workflows+yaml;version=1.0.0',
  'application/vnd.oai.workflows;version=1.0.1',
  'application/vnd.oai.workflows+json;version=1.0.1',
  'application/vnd.oai.workflows+yaml;version=1.0.1',
  'application/vnd.oai.workflows;version=1.1.0',
  'application/vnd.oai.workflows+json;version=1.1.0',
  'application/vnd.oai.workflows+yaml;version=1.1.0',
]
```

##### [overlay-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/resolve/strategies/overlay-1)

External resolution strategy for understanding and resolving external dependencies of [Overlay 1.x](https://spec.openapis.org/overlay/v1.1.0.html) definitions.

Supported media types:

```js
[
  'application/vnd.oai.overlay;version=1.0.0',
  'application/vnd.oai.overlay+json;version=1.0.0',
  'application/vnd.oai.overlay+yaml;version=1.0.0',
  'application/vnd.oai.overlay;version=1.1.0',
  'application/vnd.oai.overlay+json;version=1.1.0',
  'application/vnd.oai.overlay+yaml;version=1.1.0',
  'application/vnd.oai.overlay;version=1.2.0',
  'application/vnd.oai.overlay+json;version=1.2.0',
  'application/vnd.oai.overlay+yaml;version=1.2.0',
]
```

##### [openapi-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/resolve/strategies/openapi-2)

External resolution strategy for understanding and resolving external dependencies of [OpenApi 2.0](https://github.com/OAI/OpenAPI-Specification/blob/main/versions/2.0.md) definitions.

Supported media types:

```js
[
  'application/openapi;version=2.0',
  'application/openapi+json;version=2.0',
  'application/openapi+yaml;version=2.0',
  'application/vnd.oai.openapi;version=2.0',
  'application/vnd.oai.openapi+json;version=2.0',
  'application/vnd.oai.openapi+yaml;version=2.0',
]
```

The `application/vnd.oai.openapi` media types are deprecated aliases of the `application/openapi` ones.

##### [openapi-3-0](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/resolve/strategies/openapi-3-0)

External resolution strategy for understanding and resolving external dependencies of [OpenApi 3.0.x](https://spec.openapis.org/oas/v3.0.4.html) definitions.

Supported media types:

```js
[
  'application/openapi;version=3.0.0',
  'application/openapi+json;version=3.0.0',
  'application/openapi+yaml;version=3.0.0',
  'application/openapi;version=3.0.1',
  'application/openapi+json;version=3.0.1',
  'application/openapi+yaml;version=3.0.1',
  'application/openapi;version=3.0.2',
  'application/openapi+json;version=3.0.2',
  'application/openapi+yaml;version=3.0.2',
  'application/openapi;version=3.0.3',
  'application/openapi+json;version=3.0.3',
  'application/openapi+yaml;version=3.0.3',
  'application/openapi;version=3.0.4',
  'application/openapi+json;version=3.0.4',
  'application/openapi+yaml;version=3.0.4',
]
```

##### [openapi-3-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/resolve/strategies/openapi-3-1)

External resolution strategy for understanding and resolving external dependencies of [OpenAPI 3.2.x](https://spec.openapis.org/oas/v3.2.1.html) and [OpenAPI 3.1.x](https://spec.openapis.org/oas/v3.1.2.html) definitions.
It resolves references as the `openapi-3-1` dereference strategy does: in OpenAPI 3.2.x documents,
relative references resolve against the OpenAPI Object's `$self` field when present.

Supported media types:

```js
[
  'application/openapi;version=3.1.0',
  'application/openapi+json;version=3.1.0',
  'application/openapi+yaml;version=3.1.0',
  'application/openapi;version=3.1.1',
  'application/openapi+json;version=3.1.1',
  'application/openapi+yaml;version=3.1.1',
  'application/openapi;version=3.1.2',
  'application/openapi+json;version=3.1.2',
  'application/openapi+yaml;version=3.1.2',
  'application/openapi;version=3.2.0',
  'application/openapi+json;version=3.2.0',
  'application/openapi+yaml;version=3.2.0',
  'application/openapi;version=3.2.1',
  'application/openapi+json;version=3.2.1',
  'application/openapi+yaml;version=3.2.1'
]
```

##### External resolution strategies execution order

It's important to understand that default external resolution strategies are run in specific order. The order is determined
by the [options.resolve.strategies](https://github.com/speclynx/apidom/blob/ba888d711a4292e8ed0b72e343c4902a4bf0d45a/packages/apidom-reference/src/configuration/saturated.ts#L41) option.
Every strategy is pulled from `options.resolve.strategies` option and its `canResolve` method is called to determine
whether the strategy can externally resolve the URI. If `canResolve` returns `true`, `resolve` method of strategy is called
and result from external resolution is returned. No subsequent strategies  are run. If `canResolve` returns
`false`, next strategy is pulled and this process is repeated until one of the strategy's `canResolve` method
returns `true` or until entire list of strategies is exhausted (throws error).

```js
[
  new OpenAPI2ResolveStrategy(),
  new OpenAPI3_0ResolveStrategy(),
  new OpenAPI3_1ResolveStrategy(),
  new AsyncAPI2ResolveStrategy(),
]
```
Most specific strategies are listed first, most generic are listed last.

It's possible to **change** strategies **order globally** by mutating global `resolve` option:

```js
import { options } from '@speclynx/apidom-reference';
import AsyncAPI2ResolveStrategy from '@speclynx/apidom-reference/resolve/strategies/asyncapi-2';
import OpenAPI2ResolveStrategy from '@speclynx/apidom-reference/resolve/strategies/openapi-2';
import OpenAPI3_0ResolveStrategy from '@speclynx/apidom-reference/resolve/strategies/openapi-3-0';
import OpenAPI3_1ResolveStrategy from '@speclynx/apidom-reference/resolve/strategies/openapi-3-1';

options.resolve.strategies = [
  new OpenAPI2ResolveStrategy(),
  new OpenAPI3_0ResolveStrategy(),
  new OpenAPI3_1ResolveStrategy(),
  new AsyncAPI2ResolveStrategy(),
];
```

To **change** the strategies **order** on ad-hoc basis:

```js
import { resolve } from '@speclynx/apidom-reference';
import AsyncAPI2ResolveStrategy from '@speclynx/apidom-reference/resolve/strategies/asyncapi-2';
import OpenAPI2ResolveStrategy from '@speclynx/apidom-reference/resolve/strategies/openapi-2';
import OpenAPI3_0ResolveStrategy from '@speclynx/apidom-reference/resolve/strategies/openapi-3-0';
import OpenAPI3_1ResolveStrategy from '@speclynx/apidom-reference/resolve/strategies/openapi-3-1';


await resolve('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
  },
  resolve: {
    strategies: [
      new AsyncAPI2ResolveStrategy(),
      new OpenAPI2ResolveStrategy(),
      new OpenAPI3_0ResolveStrategy(),
      new OpenAPI3_1ResolveStrategy(),
    ]
  }
});
```
##### Creating new external resolution strategy

Resolve component can be extended by additional strategies. Every strategy is an object that
must conform to the following interface/shape:

```typescript
interface ResolveStrategy {
  // uniquely identifies this plugin
  readonly name: string;

  // this method is called to determine whether the strategy can externally resolve the file
  canResolve(file: File, options: ReferenceOptions): boolean;
  // this method actually externally resolves the file
  resolve(file: File, options: ReferenceOptions): Promise<ReferenceSet>;
}
```

New strategy is then provided as an option to a `resolve` function:

```ts
import { resolve, options, File, ResolveStrategy, ResolveStrategyOptions } from '@speclynx/apidom-reference';

interface MyCustomResolverStrategyOptions extends Omit<ResolveStrategyOptions, 'name'> {}

class MyCustomResolverStrategy extends ResolveStrategy {
  constructor(options?: MyCustomResolverStrategyOptions) {
    super({ ...(options ?? {}), name: 'my-custom-resolver-strategy' });
  }

  canResolve(file: File, options: typeof options) {
    return true;
  }

  async resolve(file: File, options: typeof options) {
    // implementation of external resolution
  }
}

await resolve('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
  },
  resolve: {
    strategies: [...options.resolve.strategies, new MyCustomResolverStrategy()],
  }
});
```

In this particular example we're adding our custom strategy as the last strategy
to the available default external resolution strategy list, so there's a good chance that one of the
default strategies detects that it can externally resolve the `/home/user/oas.json` file,
resolves it and returns `ReferenceSet` object.

If you want to force execution of your strategy, add it as a first one:

```ts
import { resolve, options, File, ResolveStrategy, ResolveStrategyOptions } from '@speclynx/apidom-reference';

interface MyCustomResolverStrategyOptions extends Omit<ResolveStrategyOptions, 'name'> {}

class MyCustomResolverStrategy extends ResolveStrategy {
  constructor(options?: MyCustomResolverStrategyOptions) {
    super({ ...(options ?? {}), name: 'my-custom-resolver-strategy' });
  }

  canResolve(file: File, options: typeof options) {
    return true;
  }

  async resolve(file: File, options: typeof options) {
    // implementation of external resolution
  }
}

await resolve('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
  },
  resolve: {
    strategies: [new MyCustomResolverStrategy(), ...options.resolve.strategies],
  }
});
```

To override the default strategies entirely, set `MyCustomResolverStrategy` strategy to be the only one available:

```ts
import { resolve, options, File, ResolveStrategy, ResolveStrategyOptions } from '@speclynx/apidom-reference';

interface MyCustomResolverStrategyOptions extends Omit<ResolveStrategyOptions, 'name'> {}

class MyCustomResolverStrategy extends ResolveStrategy {
  constructor(options?: MyCustomResolverStrategyOptions) {
    super({ ...(options ?? {}), name: 'my-custom-resolver-strategy' });
  }

  canResolve(file: File, options: typeof options) {
    return true;
  }

  async resolve(file: File, options: typeof options) {
    // implementation of external resolution
  }
}

await resolve('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
  },
  resolve: {
    strategies: [new MyCustomResolverPlugin()],
  }
});
```
New strategies can be based on a predefined stamp called [ResolveStrategy](https://github.com/speclynx/apidom/blob/main/packages/apidom-reference/src/resolve/strategies/ResolveStrategy.ts).

##### Manipulating external resolution strategies

External resolution strategies can be added, removed, replaced or reordered. We've already covered these techniques in [Manipulating parser plugins section](#manipulating-parser-plugins).

## Dereference component

Dereferencing is a process of transcluding referencing element (internal or external) with a referenced element
using a specific [dereference strategy](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/dereference/strategies). Simply put, dereferencing is a process of reference removal.
Dereferencing strategy is determined by asserting on `mediaType` option. [File Resolution](#file-resolution) (file content is read/fetched)
and [Parse component](#parse-component) (file content is parsed) are used under the hood.

**Dereferencing a file localed on a local filesystem:**

```js
import { dereference } from '@speclynx/apidom-reference';

await dereference('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
}); // Promise<ParseResultElement>
```

**Dereferencing an HTTP(S) URL located on an internet:**

```js
import { dereference } from '@speclynx/apidom-reference';

await dereference('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  resolve: {
    resolverOpts: {
      axiosConfig: {
        timeout: 10
      },
    },
  },
}); // Promise<ParseResultElement>
```

**Dereferencing an ApiDOM fragment:**

When dereferencing an ApiDOM fragment, [baseURI](https://github.com/speclynx/apidom/blob/91763fa4ad876375a413e7049c28c2031c7bbe83/apidom/packages/apidom-reference/src/options/index.ts#L47)
resolve option needs to be provided to have a starting point for external dependency resolution.
`mediaType` parse option is unnecessary as we can directly assert the type of ApiDOM fragment.
A fragment in `baseURI` means the ApiDOM fragment is located at that fragment of the document,
e.g. `/home/user/root.json#/components/parameters/userId`. When passing a whole document,
give `baseURI` without a fragment.
References within the document the fragment belongs to are resolved against the document at `baseURI`
without the fragment, which is read unless `dereference.refSet` already contains it. To resolve them
against a document you hold in memory, pass a `dereference.refSet` whose first reference is the ApiDOM
fragment wrapped in a `ParseResultElement` under `baseURI`, followed by the document under `baseURI`
without the fragment. The first reference of a `ReferenceSet` is the one that gets dereferenced.
`baseURI` must be absolute: a file system path, a `file://` URL or an HTTP(S) URL. It defaults
to the current working directory (the page URL in browsers). The same applies to the file passed
to `resolve`, `dereference` or `bundle`; resolve a relative path first, e.g. with `path.resolve`.

**ex.json**

```json
{
  "externalParameter": {
    "name": "param1",
    "in": "query"
  }
}
```

```js
import { OpenApi3_1Element } from '@speclynx/apidom-ns-openapi-3-1';
import { dereferenceApiDOM } from '@speclynx/apidom-reference';

const apidom = OpenApi3_1Element.refract({
  openapi: '3.1.2',
  components: {
    parameters: {
      externalRef: {
        $ref: './ex.json#/externalParameter', // file is located at /home/user/ex.json
      }
    }
  }
});

const dereferenced = await dereferenceApiDOM(apidom, {
  resolve: { baseURI: '/home/user/' },
});
/**
 * OpenApi3_1Element {
 *   openapi: '3.1.2',
 *   components: {
 *     parameters: {
 *       externalRef: {
 *         name: param1,
 *         in: query
 *       }
 *     }
 *   }
 * }
 */
```

#### [Dereference strategies](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/dereference/strategies)

Dereference strategy determines how a document is internally or externally dereferenced. Depending on document `mediaType` option,
every strategy differs significantly. `Dereference component` comes with six (6) default dereference strategies.

The `arazzo-1`, `asyncapi-2`, `openapi-2`, `openapi-3-0` and `openapi-3-1` strategies read a referenced structure
as the type its reference expects (a structure referenced as a Parameter Object and as a Header Object is read as both),
and dereference it once per type. Elements transcluded in place of references carry the `ref-type` meta.
They also carry the `ref-origin` meta, the URI of the document they're defined in, and the `ref-origin-pointer` meta,
the JSON Pointer to them within that document. For a chain of references, both describe the end of the chain: where
the transcluded content is written, not the document the first reference points into (`ref-fields` keeps the reference as written).
Elements whose circular reference never reaches a value carry `ref-origin` only, and so may schemas referenced
through `$id` when a single element of a document is dereferenced.
Fields defined next to a `$ref` and merged into the transcluded element are written in the referencing document.
The Operation Object attached to a Link Object (`operationRef`, `operationId`) and the value attached to an Example Object
(`externalValue`) carry both metas as well; an external value is the whole document, so its pointer is empty.
A Security Requirement Object key gets the Security Scheme Object it names attached as `securityScheme` meta, with both
metas: a component name (Security Definitions name in OpenAPI 2.0) of the entry document or, in OpenAPI 3.2, a URI.
In OpenAPI 3.2, a key that names no component of the entry document is resolved as a URI and fails like an unresolvable reference.
Frozen elements aren't edited: when the dereferenced element, a document of the `dereference.refSet` or its parsed
result is frozen, `dereference.immutable: false` dereferences as `dereference.immutable: true` does, for the whole run.
Only these are checked: a frozen element within an unfrozen document is dereferenced in place.

#### [apidom](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/dereference/strategies/apidom)

Dereference strategy for dereferencing ApiDOM using [Ref Element](https://apielements.org/en/latest/element-definitions.html?highlight=referencing#ref-element).
Ref Element MAY be used to reference elements in remote documents or elements in the local document.
The ref element transcludes the contents of the element into the document in which it is referenced.

Supported media types:

```js
[
  'application/vnd.apidom',
  'application/vnd.apidom+json',
]
```

##### [asyncapi-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/dereference/strategies/asyncapi-2)

Dereference strategy for dereferencing [AsyncApi 2.x.y](https://github.com/asyncapi/spec/blob/master/spec/asyncapi.md) definitions.

Supported media types:

```js
[
  'application/vnd.aai.asyncapi;version=2.0.0',
  'application/vnd.aai.asyncapi+json;version=2.0.0',
  'application/vnd.aai.asyncapi+yaml;version=2.0.0',
  'application/vnd.aai.asyncapi;version=2.1.0',
  'application/vnd.aai.asyncapi+json;version=2.1.0',
  'application/vnd.aai.asyncapi+yaml;version=2.1.0',
  'application/vnd.aai.asyncapi;version=2.2.0',
  'application/vnd.aai.asyncapi+json;version=2.2.0',
  'application/vnd.aai.asyncapi+yaml;version=2.2.0',
  'application/vnd.aai.asyncapi;version=2.3.0',
  'application/vnd.aai.asyncapi+json;version=2.3.0',
  'application/vnd.aai.asyncapi+yaml;version=2.3.0',
  'application/vnd.aai.asyncapi;version=2.4.0',
  'application/vnd.aai.asyncapi+json;version=2.4.0',
  'application/vnd.aai.asyncapi+yaml;version=2.4.0',
  'application/vnd.aai.asyncapi;version=2.5.0',
  'application/vnd.aai.asyncapi+json;version=2.5.0',
  'application/vnd.aai.asyncapi+yaml;version=2.5.0',
  'application/vnd.aai.asyncapi;version=2.6.0',
  'application/vnd.aai.asyncapi+json;version=2.6.0',
  'application/vnd.aai.asyncapi+yaml;version=2.6.0',
]
```

##### [arazzo-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/dereference/strategies/arazzo-1)

Dereference strategy for dereferencing [Arazzo 1.x](https://spec.openapis.org/arazzo/latest.html) definitions.

Relative references (JSON Schema `$ref` keywords and Source Description URLs) are resolved against the document's
base URI: from Arazzo 1.1.0 on, the Arazzo Object's `$self` field when present (itself resolved
against the retrieval URI when relative), otherwise the retrieval URI. A reference whose URI matches the `$self`
of an already loaded Arazzo document resolves to that document by identity, without fetching it again.
A loaded document is trusted to identify itself through `$self`, so descriptions that include documents from
untrusted sources can have references to other URIs redirected to those documents.
A `$self` that can't be resolved makes the document invalid.

With `dereference.immutable` (the default) the dereferenced documents aren't edited: the result is a new tree.
With `dereference.immutable: false` the documents are dereferenced in place and the dereferenced
ParseResultElement itself is returned. Elements transcluded in place of references carry the `ref-type` meta
and aren't traversed again, so dereferencing a document dereferenced in place earlier leaves those parts as they are.

The **reference decides the type of what it points at**. A Reusable Object (`reference` field holding
a `$components.*` runtime expression) reads its target as the type it expects in its position: a Parameter in
`parameters`, a Success Action in `onSuccess` / `successActions`, a Failure Action in `onFailure` / `failureActions`.
A JSON Schema `$ref` reads its target as a JSON Schema, whatever object it is otherwise (e.g. a Parameter
component), keeping the keywords next to the `$ref`. A target of a different type is refracted to the expected type
from the target dereferenced as its own type, so the result doesn't depend on which reference reaches it first;
the component itself keeps its own type. Reusable Objects and `$ref`s nested within the target are dereferenced too
(e.g. Parameter references in the `parameters` of a component Success or Failure Action), and the `value` field
of a Reusable Object overrides the `value` of the Parameter it references.

Keywords next to a `$ref` apply along with the referenced schema: `{ "$ref": "...", "required": ["id"] }` dereferences
to `{ "required": ["id"], "allOf": [<referenced schema>] }`. When they're only annotations (e.g. `description`,
`default`), core keywords (e.g. `$defs`) or extensions, they're merged into the referenced schema instead and take
precedence, unless it's a boolean schema.

Every referenced structure is dereferenced once per type and shared by all the references reading it as that type,
and each unresolvable reference is reported once. `dereference.maxDepth` limits the number of references followed
in a row, Reusable Objects and `$ref`s alike. A reference leading back to a structure that's still being
dereferenced is a circular reference and is handled per the `dereference.circular` option: `ignore` creates
a cyclic structure, `error` fails with an `UnresolvableReferenceError` and `replace` substitutes a `RefElement`
processed by the `circularReplacer` (`dereference.strategyOpts['arazzo-1'].circularReplacer` takes precedence over
`dereference.circularReplacer`). The replacer gets the element with the reference as `referencingElement` in its second
argument, e.g. to keep the keywords next to a `$ref`. Parsed Arazzo documents form circular references through JSON Schema `$ref`s;
Reusable Objects, read as their expected types, don't lead back to the components holding them, but are handled
the same way when they do.

Source Descriptions parsed into the document (`parse.parserOpts.sourceDescriptions`) are never dereferenced in
the context of the document referencing them: they're left as parsed, or dereferenced in their own context when
the `sourceDescriptions` strategy option is set.

Supported media types:

```js
[
  'application/vnd.oai.workflows;version=1.0.0',
  'application/vnd.oai.workflows+json;version=1.0.0',
  'application/vnd.oai.workflows+yaml;version=1.0.0',
  'application/vnd.oai.workflows;version=1.0.1',
  'application/vnd.oai.workflows+json;version=1.0.1',
  'application/vnd.oai.workflows+yaml;version=1.0.1',
  'application/vnd.oai.workflows;version=1.1.0',
  'application/vnd.oai.workflows+json;version=1.1.0',
  'application/vnd.oai.workflows+yaml;version=1.1.0',
]
```

###### Strategy options

The following options can be passed via `dereference.strategyOpts` (globally) or `dereference.strategyOpts['arazzo-1']` (strategy-specific).
Strategy-specific options take precedence over global options.

- **sourceDescriptions** - Controls which external source descriptions are dereferenced and included in the result.
  - `true` - dereference all source descriptions
  - `string[]` - dereference only source descriptions with matching names (e.g., `['petStore', 'paymentApi']`)

  Each dereferenced source description is added with a `'source-description'` class and metadata (`name`, `type`, `retrievalURI`).
  Only OpenAPI 2.0, OpenAPI 3.0.x, OpenAPI 3.1.x, OpenAPI 3.2.x, and Arazzo 1.x documents are accepted as source descriptions.
  Source description URLs are resolved against the Arazzo document's base URI (its `$self` field when present in Arazzo 1.1.0 and later, otherwise its retrieval URI).
- **sourceDescriptionsMaxDepth** - Maximum recursion depth for dereferencing nested Arazzo source descriptions.
  Defaults to `+Infinity`. Circular references are automatically detected and skipped.

  A document referenced from more than one place (e.g., one OpenAPI description shared by several Arazzo documents)
  is dereferenced only once. Every later source description referencing it gets its own `ParseResultElement` with the usual
  metadata, an `'info'` annotation, and a `'parseResult'` meta pointing at the `ParseResultElement` where the document was dereferenced.
  The `SourceDescriptionElement`'s `'parseResult'` meta points at that same `ParseResultElement`, so the dereferenced
  document is reachable from every source description that references it.

  When `dereference.refSet` is provided, source descriptions reuse the documents it already contains,
  and every document reached through a source description is added to it.
  This is also how resolving with `sourceDescriptions` enabled reports the documents behind source descriptions.

###### Error handling

The source descriptions dereferencing uses annotations instead of throwing errors, allowing dereferencing to continue
even when individual source descriptions fail. Errors are reported as `AnnotationElement` instances
with an `'error'` class within the result:

- **Max depth exceeded** - When `sourceDescriptionsMaxDepth` is reached, an error annotation is returned
  instead of the nested source descriptions
- **Invalid `$self`** - When the Arazzo document's `$self` can't be resolved, an error annotation is returned
  instead of the source descriptions
- **Dereference failures** - If a source description file cannot be dereferenced (e.g., file not found, invalid syntax),
  an error annotation is returned for that specific source description while other source descriptions
  continue to be processed
- **Validation warnings** - Warning annotations (with `'warning'` class) are returned when the dereferenced document
  is not an OpenAPI or Arazzo specification

```js
import { dereference } from '@speclynx/apidom-reference';

// Dereference all source descriptions
const result = await dereference('/path/to/arazzo.json', {
  dereference: {
    strategyOpts: {
      sourceDescriptions: true,
      sourceDescriptionsMaxDepth: 10,
    },
  },
});

// Dereference only specific source descriptions by name
const resultFiltered = await dereference('/path/to/arazzo.json', {
  dereference: {
    strategyOpts: {
      'arazzo-1': {
        sourceDescriptions: ['petStore', 'paymentApi'],
      },
    },
  },
});
```

###### Accessing dereferenced documents via SourceDescriptionElement

When source descriptions dereferencing is enabled, a `ParseResultElement` is attached to each
`SourceDescriptionElement`'s meta as `'parseResult'`. This attachment always happens,
regardless of success or failure:

- **On success**: The parseResult contains the dereferenced API document
- **On failure**: The parseResult contains error/warning annotations explaining what went wrong

```js
import { toValue } from '@speclynx/apidom-core';
import { dereference } from '@speclynx/apidom-reference';

const parseResult = await dereference('/path/to/arazzo.json', {
  dereference: { strategyOpts: { sourceDescriptions: true } },
});

// Access dereferenced document from source description element
const api = parseResult.api;
const sourceDesc = api.sourceDescriptions.get(0);
const dereferencedDoc = sourceDesc.meta.get('parseResult');

// Check for errors before using
if (dereferencedDoc.errors.length > 0) {
  console.log('Dereferencing failed:', dereferencedDoc.errors);
} else {
  console.log(dereferencedDoc.api.element); // e.g., 'openApi3_1'
  console.log(dereferencedDoc.meta.get('retrievalURI')); // URI where it was fetched from
}
```

###### Low-level API

For advanced use cases where you need to dereference source descriptions from an already-parsed (optionally dereferenced)
Arazzo document (e.g., when using naked parser adapters directly), the `dereferenceSourceDescriptions` function is exported.

When called directly, this function always dereferences source descriptions (no need to pass `sourceDescriptions: true`).
Use an array to filter by name:

```js
import { parse } from '@speclynx/apidom-parser-adapter-arazzo-json-1';
import { dereferenceSourceDescriptions } from '@speclynx/apidom-reference/dereference/strategies/arazzo-1';
import { options, mergeOptions } from '@speclynx/apidom-reference';

// Parse using naked parser adapter
const parseResult = await parse(arazzoJsonString);

// Dereference all source descriptions
const sourceDescriptions = await dereferenceSourceDescriptions(
  parseResult,
  '/path/to/arazzo.json',
  options,
);

// Or filter by name
const filtered = await dereferenceSourceDescriptions(
  parseResult,
  '/path/to/arazzo.json',
  mergeOptions(options, { dereference: { strategyOpts: { sourceDescriptions: ['petStore'] } } }),
);

// Access dereferenced document from source description element
const sourceDesc = parseResult.api.sourceDescriptions.get(0);
const dereferencedDoc = sourceDesc.meta.get('parseResult');
```

The function signature is:
```typescript
dereferenceSourceDescriptions(
  parseResult: ParseResultElement,
  parseResultRetrievalURI: string,
  options: ReferenceOptions,
  strategyName?: string, // defaults to 'arazzo-1'
): Promise<ParseResultElement[]>
```

##### [overlay-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/dereference/strategies/overlay-1)

Dereference strategy for dereferencing [Overlay 1.x](https://spec.openapis.org/overlay/v1.2.0.html) definitions.

[Reusable Action References](https://spec.openapis.org/overlay/v1.2.0.html#reusable-action-reference-object) (Overlay 1.2.0)
in `actions` are replaced with the Action Objects they resolve to in `components.actions`. The reference provides `target`,
and its `description` takes precedence over the one from the reusable action's `fields`. Every resolved Action Object
carries `ref-fields`, `ref-origin`, `ref-origin-pointer` and `ref-type` meta. Reusable Action References are same-document references,
so they are only dereferenced when `resolve.internal` is `true` (the default). As the specification requires,
external references (relative or absolute URLs in `$ref`) are not supported and are reported as unresolvable. Unresolvable references
raise `UnresolvableReferenceError`, honoring the `dereference.continueOnError` option; when errors are continued on,
the reference is left in place.

Supported media types:

```js
[
  'application/vnd.oai.overlay;version=1.0.0',
  'application/vnd.oai.overlay+json;version=1.0.0',
  'application/vnd.oai.overlay+yaml;version=1.0.0',
  'application/vnd.oai.overlay;version=1.1.0',
  'application/vnd.oai.overlay+json;version=1.1.0',
  'application/vnd.oai.overlay+yaml;version=1.1.0',
  'application/vnd.oai.overlay;version=1.2.0',
  'application/vnd.oai.overlay+json;version=1.2.0',
  'application/vnd.oai.overlay+yaml;version=1.2.0',
]
```

###### Strategy options

The following options can be passed via `dereference.strategyOpts` (globally) or `dereference.strategyOpts['overlay-1']` (strategy-specific).
Strategy-specific options take precedence over global options.

- **extends** - Controls whether the `extends` target document is dereferenced and included in the result.
  - `true` - dereference the extends target document

  The dereferenced extends document is added with an `'extends'` class and `retrievalURI` metadata.
  If the extends target was already parsed during the parse phase, it will be dereferenced in place
  without re-fetching.
  The `extends` URI is resolved against the Overlay document's base URI (its `$self` field when present, otherwise its retrieval URI).

###### Error handling

The extends dereferencing uses annotations instead of throwing errors, allowing dereferencing to continue
even when the target document fails. Errors are reported as `AnnotationElement` instances
with an `'error'` class within the result.

```js
import { dereference } from '@speclynx/apidom-reference';

// Dereference with extends resolution
const result = await dereference('/path/to/overlay.json', {
  dereference: {
    strategyOpts: {
      'overlay-1': { extends: true },
    },
  },
});

// Access dereferenced extends document
for (const element of result) {
  if (element.classes.includes('extends')) {
    console.log(element.meta.get('retrievalURI')); // e.g., '/path/to/openapi.json'
  }
}
```

###### Accessing dereferenced document via extends element

When extends dereferencing is enabled, a `ParseResultElement` is attached to the
extends `StringElement`'s meta as `'parseResult'`, overriding any existing parse result
from the parse phase. This attachment always happens, regardless of success or failure:

- **On success**: The parseResult contains the dereferenced API document
- **On failure**: The parseResult contains error annotations explaining what went wrong

```js
import { dereference } from '@speclynx/apidom-reference';

const result = await dereference('/path/to/overlay.json', {
  dereference: { strategyOpts: { 'overlay-1': { extends: true } } },
});

// Access dereferenced document from extends element
const api = result.api;
const extendsElement = api.get('extends');
const dereferencedDoc = extendsElement.meta.get('parseResult');

// Check for errors before using
if (dereferencedDoc.errors.length > 0) {
  console.log('Dereferencing failed:', dereferencedDoc.errors);
} else {
  console.log(dereferencedDoc.api.element); // e.g., 'openApi3_1'
  console.log(dereferencedDoc.meta.get('retrievalURI')); // URI where it was fetched from
}
```

###### Low-level API

For advanced use cases where you need to dereference the extends target from an already-parsed Overlay document
(e.g., when using naked parser adapters directly), the `dereferenceExtends` function is exported:

```js
import { parse } from '@speclynx/apidom-parser-adapter-overlay-json-1';
import { dereferenceExtends } from '@speclynx/apidom-reference/dereference/strategies/overlay-1';
import { options } from '@speclynx/apidom-reference';

// Parse using naked parser adapter
const parseResult = await parse(overlayJsonString);

// Dereference the extends target
await dereferenceExtends(parseResult, '/path/to/overlay.json', options);

// Access dereferenced document from extends element
const extendsElement = parseResult.api.get('extends');
const dereferencedDoc = extendsElement.meta.get('parseResult');
```

The function signature is:
```typescript
dereferenceExtends(
  parseResult: ParseResultElement,
  parseResultRetrievalURI: string,
  options: ReferenceOptions,
): Promise<void>
```

##### [openapi-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/dereference/strategies/openapi-2)

Dereference strategy for dereferencing [OpenApi 2.0](https://github.com/OAI/OpenAPI-Specification/blob/main/versions/2.0.md) definitions.

Supported media types:

```js
[
  'application/openapi;version=2.0',
  'application/openapi+json;version=2.0',
  'application/openapi+yaml;version=2.0',
  'application/vnd.oai.openapi;version=2.0',
  'application/vnd.oai.openapi+json;version=2.0',
  'application/vnd.oai.openapi+yaml;version=2.0',
]
```

The `application/vnd.oai.openapi` media types are deprecated aliases of the `application/openapi` ones.

##### [openapi-3-0](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/dereference/strategies/openapi-3-0)

Dereference strategy for dereferencing [OpenApi 3.0.x](https://spec.openapis.org/oas/v3.0.4.html) definitions.

Supported media types:

```js
[
  'application/openapi;version=3.0.0',
  'application/openapi+json;version=3.0.0',
  'application/openapi+yaml;version=3.0.0',
  'application/openapi;version=3.0.1',
  'application/openapi+json;version=3.0.1',
  'application/openapi+yaml;version=3.0.1',
  'application/openapi;version=3.0.2',
  'application/openapi+json;version=3.0.2',
  'application/openapi+yaml;version=3.0.2',
  'application/openapi;version=3.0.3',
  'application/openapi+json;version=3.0.3',
  'application/openapi+yaml;version=3.0.3',
  'application/openapi;version=3.0.4',
  'application/openapi+json;version=3.0.4',
  'application/openapi+yaml;version=3.0.4',
]
```

##### [openapi-3-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/dereference/strategies/openapi-3-1)

Dereference strategy for dereferencing [OpenAPI 3.2.x](https://spec.openapis.org/oas/v3.2.1.html) and [OpenAPI 3.1.x](https://spec.openapis.org/oas/v3.1.2.html) definitions.

Relative references are resolved against the document's base URI: in OpenAPI 3.2.x, the OpenAPI Object's `$self`
field when present, otherwise the retrieval URI. A reference matching the `$self` of a loaded document resolves to
that document without fetching it, so an untrusted document can redirect references to itself. A `$self` that can't
be resolved makes the document invalid.

Keywords next to a `$ref` apply along with the referenced schema: `{ "$ref": "...", "required": ["id"] }` dereferences
to `{ "required": ["id"], "allOf": [<referenced schema>] }`. When they're only annotations (e.g. `description`,
`default`), core keywords (e.g. `$defs`) or extensions, they're merged into the referenced schema instead and take
precedence, unless it's a boolean schema.

Supported media types:

```js
[
  'application/openapi;version=3.1.0',
  'application/openapi+json;version=3.1.0',
  'application/openapi+yaml;version=3.1.0',
  'application/openapi;version=3.1.1',
  'application/openapi+json;version=3.1.1',
  'application/openapi+yaml;version=3.1.1',
  'application/openapi;version=3.1.2',
  'application/openapi+json;version=3.1.2',
  'application/openapi+yaml;version=3.1.2',
  'application/openapi;version=3.2.0',
  'application/openapi+json;version=3.2.0',
  'application/openapi+yaml;version=3.2.0',
  'application/openapi;version=3.2.1',
  'application/openapi+json;version=3.2.1',
  'application/openapi+yaml;version=3.2.1'
]
```

##### Dereference strategies execution order

It's important to understand that default dereference strategies are run in specific order. The order is determined
by the [options.dereference.strategies](https://github.com/speclynx/apidom/blob/b3a391481360004d3d4a56c1467cece557442ec8/apidom/packages/apidom-reference/src/options/index.ts#L88) option.
Every strategy is pulled from `options.dereference.strategies` option and it's `canDereference` method is called to determine
whether the strategy can dereference the URI. If `canDereference` returns `true`, `dereference` method of strategy is called
and result from dereferencing is returned. No subsequent strategies  are run. If `canDereference` returns
`false`, next strategy is pulled and this process is repeated until one of the strategy's `canDereference` method
returns `true` or until entire list of strategies is exhausted (throws error).

```js
[
  new OpenAPI2DereferenceStrategy(),
  new OpenAPI3_0DereferenceStrategy(),
  new OpenAPI3_1DereferenceStrategy(),
  new AsyncAPI2DereferenceStrategy(),
  new Arazzo1DereferenceStrategy(),
  new ApiDOMDereferenceStrategy(),
]
```
Most specific strategies are listed first, most generic are listed last.

It's possible to **change** strategies **order globally** by mutating global `dereference` option:

```js
import { options } from '@speclynx/apidom-reference';
import AsyncAPI2DereferenceStrategy from '@speclynx/apidom-reference/dereference/strategies/asyncapi-2';
import Arazzo1DereferenceStrategy from '@speclynx/apidom-reference/dereference/strategies/arazzo-1';
import OpenAPI2DereferenceStrategy from '@speclynx/apidom-reference/dereference/strategies/openapi-2';
import OpenAPI3_0DereferenceStrategy from '@speclynx/apidom-reference/dereference/strategies/openapi-3-0';
import OpenAPI3_1DereferenceStrategy from '@speclynx/apidom-reference/dereference/strategies/openapi-3-1';
import ApiDOMDereferenceStrategy from '@speclynx/apidom-reference/dereference/strategies/apidom';

options.dereference.strategies = [
  new OpenAPI2DereferenceStrategy(),
  new OpenAPI3_0DereferenceStrategy(),
  new OpenAPI3_1DereferenceStrategy(),
  new AsyncAPI2DereferenceStrategy(),
  new Arazzo1DereferenceStrategy(),
  new ApiDOMDereferenceStrategy(),
];
```

To **change** the strategies **order** on ad-hoc basis:

```js
import { dereference } from '@speclynx/apidom-reference';
import AsyncAPI2DereferenceStrategy from '@speclynx/apidom-reference/dereference/strategies/asyncapi-2';
import Arazzo1DereferenceStrategy from '@speclynx/apidom-reference/dereference/strategies/arazzo-1';
import OpenAPI2DereferenceStrategy from '@speclynx/apidom-reference/dereference/strategies/openapi-2';
import OpenAPI3_0DereferenceStrategy from '@speclynx/apidom-reference/dereference/strategies/openapi-3-0';
import OpenAPI3_1DereferenceStrategy from '@speclynx/apidom-reference/dereference/strategies/openapi-3-1';
import ApiDOMDereferenceStrategy from '@speclynx/apidom-reference/dereference/strategies/apidom';


await dereference('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
  },
  dereference: {
    strategies: [
      new AsyncAPI2DereferenceStrategy(),
      new Arazzo1DereferenceStrategy(),
      new OpenAPI2DereferenceStrategy(),
      new OpenAPI3_0DereferenceStrategy(),
      new OpenAPI3_1DereferenceStrategy(),
      new ApiDOMDereferenceStrategy(),
    ]
  }
});
```

##### Dereference strategy plugin options

Some dereference strategy plugins accept additional options. It's possible to **change** strategy plugin
**options globally** by mutating global `dereference` options:

```js
import { options, dereference } from '@speclynx/apidom-reference';

options.dereference.strategyOpts = {
  apidom: { clone: true },
};

await dereference('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json');
```

To **change** the dereference strategy plugins **options** on ad-hoc basis:

```js
import { dereference } from '@speclynx/apidom-reference';

await dereference('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  dereference: {
    strategyOpts: {
      apidom: { clone: true },
    },
  },
});
```

##### Continue on error

By default, dereferencing fails fast on the first unresolvable reference. The `continueOnError` option
allows dereferencing to continue past broken references, collecting errors instead of throwing.

**Type:** `false | true | ((error: UnresolvableReferenceError) => void)`

**Default:** `false`

| Value | Behavior |
|---|---|
| `false` | Fail fast — throws `UnresolvableReferenceError` on first broken reference |
| `true` | Skip unresolvable references silently |
| callback | Called for each unresolvable reference with structured error context |

**Collecting errors with a callback:**

```js
import { dereference, UnresolvableReferenceError } from '@speclynx/apidom-reference';

const errors = [];

await dereference('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  dereference: {
    continueOnError: (error) => {
      errors.push(error);
    },
  },
});

// errors is an array of UnresolvableReferenceError instances
```

Each `UnresolvableReferenceError` (extends `ResolveError`) carries structured context:

| Property | Type | Description |
|---|---|---|
| `message` | `string` | Contextual description (e.g., "Error while dereferencing Reference Object. Cannot resolve $ref ...") |
| `type` | `string` | Element type that failed (e.g., `"reference"`, `"pathItem"`, `"schema"`, `"link"`, `"example"`, `"reusable"`) |
| `uri` | `string` | Document URI where the error occurred |
| `location` | `string` | JSON Pointer to the element within the document |
| `codeFrame` | `string` | YAML snippet of the referencing element |
| `refFieldName` | `string` | Reference field name (e.g., `"$ref"`, `"operationRef"`, `"externalValue"`, `"reference"`) |
| `refFieldValue` | `string` | Reference field value |
| `trace` | `Array` | Chain of reference hops from entry document to the failure |
| `cause` | `Error` | The underlying error |

Each entry in the `trace` array has the shape `{ uri, type, refFieldName, refFieldValue, location, codeFrame }`,
representing one hop in the reference chain that led to the failure. The trace is ordered from outermost (entry document)
to innermost (closest to the failing reference). For direct failures in the entry document, the trace is empty.

**Example output for a 3-hop chain** (`root.yaml → inventory.yaml → items.yaml → missing.yaml`):

```
error.uri        = "items.yaml"
error.location   = "/ItemList/items"
error.refFieldValue = "./missing.yaml#/Item"
error.trace = [
  { uri: "root.yaml", location: "/paths/~1inventory/get/.../schema", refFieldValue: "./inventory.yaml#/InventorySchema" },
  { uri: "inventory.yaml", location: "/InventorySchema/properties/items", refFieldValue: "./items.yaml#/ItemList" },
]
```

If the callback **throws**, dereferencing stops immediately. This can be used to abort after a threshold:

```js
await dereference('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  dereference: {
    continueOnError: (error) => {
      errors.push(error);
      if (errors.length >= 10) throw new Error('Too many errors');
    },
  },
});
```

The structured error context enables rich, user-friendly error reporting with full traceability:

```
[1] schemas/items.yaml at #/ItemList/items                           ← where the broken $ref is (file + JSON Pointer)

  Error while reading file "schemas/no-such-item.yaml"              ← what went wrong (the cause)

    | $ref: ./no-such-item.yaml#/Item                                ← code frame of the failing element

  referenced from root.yaml at #/paths/.../schema                   ← trace: the entry document entry point
    | $ref: ./schemas/inventory.yaml#/InventorySchema                ← code frame of the root reference
  referenced from schemas/inventory.yaml at #/.../properties/items   ← trace: intermediate hop
    | $ref: ./items.yaml#/ItemList                                   ← code frame of the intermediate reference
```

Reading top to bottom: the `$ref` at `/ItemList/items` in `schemas/items.yaml` cannot resolve `no-such-item.yaml`.
We arrived there via: `root.yaml` referenced `inventory.yaml#/InventorySchema`, which referenced `items.yaml#/ItemList`,
which contains the broken `$ref`.

##### Creating new dereference strategy

Dereference component can be extended by additional strategies. Every strategy is an object that
must conform to the following interface/shape:

```ts
interface DereferenceStrategy {
  // uniquely identifies this plugin
  readonly name: string,

  // this method is called to determine whether the strategy can dereference the file
  canDereference(file: File, options: ReferenceOptions): boolean;
  // this method actually dereferences the file
  dereference(file: File, options: ReferenceOptions): Promise<Element>;
}
```

New strategy is then provided as an option to the `dereference` function:

```ts
import { dereference, options, File, DereferenceStrategy, DereferenceStrategyOptions } from '@speclynx/apidom-reference';

export interface MyCustomDereferenceStrategyOptions
  extends Omit<DereferenceStrategyOptions, 'name'> {}

class MyCustomDereferenceStrategy extends DereferenceStrategy {
  constructor(options?: MyCustomDereferenceStrategyOptions) {
    super({ ...(options ?? {}), name: 'my-custom-dereference' });
  }

  canDereference(file: File, options: typeof options) {
    return true;
  }

  async dereference(file: File, options: typeof options) {
     // implementation of dereferenceing
  }
}

await dereference('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  dereference: {
    strategies: [...options.dereference.strategies, new MyCustomDereferenceStrategy()],
  }
});
```

In this particular example we're adding our custom strategy as the last strategy
to the available default dereference strategy list, so there's a good chance that one of the
default strategies detects that it can dereference the `/home/user/oas.json` file,
dereferences it and returns a dereferenced element.

If you want to force execution of your strategy, add it as a first one:

```ts
import { dereference, options, File, DereferenceStrategy, DereferenceStrategyOptions } from '@speclynx/apidom-reference';

export interface MyCustomDereferenceStrategyOptions
extends Omit<DereferenceStrategyOptions, 'name'> {}

class MyCustomDereferenceStrategy extends DereferenceStrategy {
  constructor(options?: MyCustomDereferenceStrategyOptions) {
    super({ ...(options ?? {}), name: 'my-custom-dereference' });
  }

  canDereference(file: File, options: typeof options) {
    return true;
  }

  async dereference(file: File, options: typeof options) {
    // implementation of dereferenceing
  }
}

await dereference('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  dereference: {
    strategies: [new MyCustomDereferenceStrategy(), ...options.dereference.strategies],
  }
});
```

To override the default strategies entirely, set `MyCustomDereferenceStrategy` strategy to be the only one available:

```ts
import { dereference, options, File, DereferenceStrategy, DereferenceStrategyOptions } from '@speclynx/apidom-reference';

export interface MyCustomDereferenceStrategyOptions
extends Omit<DereferenceStrategyOptions, 'name'> {}

class MyCustomDereferenceStrategy extends DereferenceStrategy {
  constructor(options?: MyCustomDereferenceStrategyOptions) {
    super({ ...(options ?? {}), name: 'my-custom-dereference' });
  }

  canDereference(file: File, options: typeof options) {
    return true;
  }

  async dereference(file: File, options: typeof options) {
    // implementation of dereferenceing
  }
}


await dereference('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  dereference: {
    strategies: [new MyCustomDereferenceStrategy()],
  }
});
```

New strategies can be based on a predefined stamp called [DereferenceStrategy](https://github.com/speclynx/apidom/blob/main/packages/apidom-reference/src/dereference/strategies/DereferenceStrategy.ts).

##### Manipulating dereference strategies

Dereference strategies can be added, removed, replaced or reordered. We've already covered these techniques in [Manipulating parser plugins section](#manipulating-parser-plugins).

##### Increasing speed of dereference

Our default dereference strategies are built on asynchronous sequential traversing of ApiDOM.
The total time of dereferencing is the sum of `traversing` + sum of `external resolution per file`.
By having a huge number of external dependencies in your definition file, dereferencing can get quite slow.
Fortunately there is solution for this by running an `external resolution` first,
and passing its result to dereferencing via an option. External resolution ignores internal references
of the entry document, so it's theoretically always faster than the dereferencing.

```js
import { resolve, dereference } from '@speclynx/apidom-reference';

const refSet = await resolve('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
});

const dereferenced = await dereference('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  dereference: { refSet },
});
```

## Bundle component

Bundling is a convenient way to package up resources spread across multiple files in a single file
(**Compound Document**) using a specific [bundle strategy](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/bundle/strategies).

The bundling process for creating a Compound Document is defined as taking references (such as "$ref")
to an external Resource and embedding the referenced Resources within the referring document.
Bundling SHOULD be done in such a way that all URIs (used for referencing) in the base document
and any referenced/embedded documents do not require altering.

Bundling strategy is determined by asserting on `mediaType` option. [File Resolution](#file-resolution) (file content is read/fetched)
and [Parse component](#parse-component) (file content is parsed) are used under the hood.

**Bundling a file localed on a local filesystem:**

```js
import { bundle } from '@speclynx/apidom-reference';

await bundle('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
}); // Promise<ParseResultElement>
```

**Bundling an HTTP(S) URL located on an internet:**

```js
import { bundle } from '@speclynx/apidom-reference';

await bundle('https://raw.githubusercontent.com/OAI/OpenAPI-Specification/main/examples/v3.1/webhook-example.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  resolve: {
    resolverOpts: {
      axiosConfig: {
        timeout: 10
      },
    },
  },
}); // Promise<ParseResultElement>
```

#### [Bundle strategies](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/bundle/strategies)

Bundle strategy determines how a document is bundled into a Compound Document. Depending on document `mediaType` option,
every strategy differs significantly. `Bundle component` comes with five (5) default bundle strategies.

##### [openapi-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/bundle/strategies/openapi-2)

Bundle strategy for bundling [OpenAPI 2.0](https://spec.openapis.org/oas/v2.0.html) (Swagger) definitions.

It produces a self-contained, transferable Compound Document: every external reference is resolved and lifted
into the matching top-level definition field, and the referencing `$ref` is rewritten to an internal JSON
Pointer. Unlike OpenAPI 3.x, OpenAPI 2.0 has no single Components Object — reusable definitions live directly
under the document root, so the three hoist targets are:

- external Schema Objects (JSON References) → `definitions`
- external Parameter Objects → `parameters`
- external Response Objects → `responses`

External Path Item Objects have no definition field to hold them, so they are inlined in place (after bundling
their own external references); a circular external Path Item retains its cycle-breaking `$ref` rather than
collapsing to an empty object. Multiple references to the **same** external target (same document URI and JSON
Pointer) are collapsed into a single component; distinct targets each get their own component, even when their
content happens to be identical. Internal references are preserved untouched; only a self-file reference (e.g.
`./root.json#/definitions/Pet`) is normalized to a bare fragment (`#/definitions/Pet`) so the bundled document
remains transferable.

Supported media types:

```js
[
  'application/openapi;version=2.0',
  'application/openapi+json;version=2.0',
  'application/openapi+yaml;version=2.0',
  'application/vnd.oai.openapi;version=2.0',
  'application/vnd.oai.openapi+json;version=2.0',
  'application/vnd.oai.openapi+yaml;version=2.0'
]
```

The `application/vnd.oai.openapi` media types are deprecated aliases of the `application/openapi` ones.

This strategy's behavior is controlled by the same `bundle` options as the `openapi-3-0` strategy
(`componentNamesStrategy`, `onComponentNameCollision`, `immutable`, `maxDepth`, `continueOnError`, `refSet`),
documented below. Per-strategy overrides use the `openapi-2` key in `bundle.strategyOpts`:

```js
import { bundle } from '@speclynx/apidom-reference';

await bundle('/home/user/swagger.json', {
  parse: {
    mediaType: 'application/openapi+json;version=2.0',
  },
  bundle: {
    strategyOpts: {
      'openapi-2': {
        onComponentNameCollision: 'error',
      },
    },
  },
});
```

##### [openapi-3-0](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/bundle/strategies/openapi-3-0)

Bundle strategy for bundling [OpenApi 3.0.x](https://spec.openapis.org/oas/v3.0.4.html) definitions.

It produces a self-contained, transferable Compound Document: every external reference is resolved and lifted
into the appropriate `components` field, and the referencing `$ref` is rewritten to an internal JSON Pointer.
External references that have no Components Object field in OpenAPI 3.0 are handled differently — external
Path Item Objects and Example Object `externalValue` content are inlined in place, and an external Link Object
`operationRef` is rewritten to an absolute URI so the link stays resolvable. Multiple references to the
**same** external target (same document URI and JSON Pointer) are collapsed into a single component; distinct
targets each get their own component, even when their content happens to be identical. Internal references are
preserved untouched; only a self-file reference (e.g. `./root.json#/components/schemas/Pet`) is normalized to a
bare fragment (`#/components/schemas/Pet`) so the bundled document remains transferable.

Supported media types:

```js
[
  'application/openapi;version=3.0.0',
  'application/openapi+json;version=3.0.0',
  'application/openapi+yaml;version=3.0.0',
  'application/openapi;version=3.0.1',
  'application/openapi+json;version=3.0.1',
  'application/openapi+yaml;version=3.0.1',
  'application/openapi;version=3.0.2',
  'application/openapi+json;version=3.0.2',
  'application/openapi+yaml;version=3.0.2',
  'application/openapi;version=3.0.3',
  'application/openapi+json;version=3.0.3',
  'application/openapi+yaml;version=3.0.3',
  'application/openapi;version=3.0.4',
  'application/openapi+json;version=3.0.4',
  'application/openapi+yaml;version=3.0.4'
]
```

This strategy accepts the following options:

This strategy's behavior is controlled by the following `bundle` options:

```js
import { bundle } from '@speclynx/apidom-reference';

await bundle('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.0.4',
  },
  bundle: {
    // how hoisted components are named
    componentNamesStrategy: 'basename',
    // how a collision-forced rename is reported
    onComponentNameCollision: 'warn',
  },
});
```

`componentNamesStrategy` determines how hoisted components are named:

- `'basename'` (default) — derive the name from the referenced JSON Pointer (its last token),
  falling back to the referenced file's basename.
- `'title'` — derive Schema Object names from their `title` field (PascalCased and sanitized),
  falling back to `'basename'` when no usable title is present.
- a resolver function `({ element, field, jsonPointer, baseURI }) => string` — returns the base name;
  collision suffixing is still applied on top of the returned value.

`onComponentNameCollision` determines how a rename forced by two distinct targets resolving to the same
component name is reported:

- `'warn'` (default) — append a `warning` annotation to the returned `ParseResultElement`.
- `'off'` — rename silently.
- `'error'` — throw a `BundleError` instead of renaming.

Both options are top-level `bundle` fields that apply to every bundle strategy. To override them for a
specific strategy only, use `bundle.strategyOpts` keyed by strategy name (strategy specific options take
precedence over the top-level ones):

```js
await bundle('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.0.4',
  },
  bundle: {
    strategyOpts: {
      'openapi-3-0': {
        onComponentNameCollision: 'error',
      },
    },
  },
});
```

Hoisted components are annotated with a `ref-origin` meta field pointing at their source document.

The bundling process is **immutable** by default (`bundle.immutable: true`) — the original ApiDOM and any
pre-computed `bundle.refSet` are deep cloned before bundling, so they are never mutated. Set
`bundle.immutable` to `false` to bundle in place (faster, no deep cloning) when you don't need to retain
the original.

##### [openapi-3-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/bundle/strategies/openapi-3-1)

Bundle strategy for bundling [OpenAPI 3.2.x](https://spec.openapis.org/oas/v3.2.1.html) and [OpenAPI 3.1.x](https://spec.openapis.org/oas/v3.1.2.html) definitions.

It produces a self-contained, transferable Compound Document. **Reference Objects** are bundled exactly as
in the `openapi-3-0` strategy: every external reference is resolved and lifted into the appropriate
`components` field, and the referencing `$ref` is rewritten to an internal JSON Pointer. The one upgrade
over 3.0 is **Path Item Objects** — OpenAPI 3.1 adds a `components.pathItems` field, so an external Path
Item is hoisted there (and its `$ref` rewritten to `#/components/pathItems/<name>`) instead of being
inlined in place. Example Object `externalValue` content is inlined, and an external Link Object
`operationRef` is rewritten to an absolute URI so the link stays resolvable. In OpenAPI 3.2, an external
Security Requirement Object URI key is hoisted into `components.securitySchemes` and renamed to the component name.

**Schema Objects** are a [JSON Schema 2020-12](https://json-schema.org/draft/2020-12) dialect and are
bundled per the [JSON Schema Compound Document](https://json-schema.org/blog/posts/bundling-json-schema-compound-documents)
rules: the external schema **resource** is embedded verbatim into `components.schemas` carrying its `$id`.
A resource without a `$id` of its own gets one assigned as a URI-reference relative to the entry document's
base URI (e.g. `schemas/ex.json`), so the bundle carries no absolute filesystem paths and stays self-contained
when moved as a directory tree. The referencing `$ref` is **rebased** onto the embedded
resource's `$id` (keeping any `$anchor` or JSON Pointer fragment) whenever it resolves to a different URI —
e.g. `./ex.json#/$defs/Pet` becomes `https://example.com/schemas/pets#/$defs/Pet` — since once embedded the
resource is reachable only by its `$id`; a `$ref` that already resolves to that `$id` is left unchanged. The
whole external resource is embedded once, keyed by its `$id`; `$anchor`, `$dynamicRef`, and `$dynamicAnchor`
inside the embedded resource are preserved verbatim. Nested external `$ref`s inside an embedded resource are
bundled the same way — the nested resource is embedded flat into the top-level `components.schemas`,
deduplicated by resource URI, and the nested `$ref` is rebased onto its `$id` when needed. Internal Schema
Object references are preserved untouched.

In OpenAPI 3.2.x, relative references resolve against the OpenAPI Object's `$self` when present, as in the
`openapi-3-1` dereference strategy. The bundle keeps `$self`, so assigned `$id`s are relative to it.

A Schema Object carried inside a hoisted component (a Response, Parameter, Request Body, Path Item, ...) changes
its base URI on relocation — from the hoisted document's to the entry document's — so a location-based `$ref`
in it is rewritten to address the embedded resource from the entry document: by the resource's declared `$id`,
or, when the `$id` was assigned from the retrieval URI, by a URI reference relative to the entry document
(e.g. `./pet.json` inside `responses/ok.json` becomes `responses/pet.json`), keeping any fragment. A `$ref`
that resolves to the same URI from the entry document — under an absolute `$id`, or from a hoisted document
sitting next to the entry document — is left as written.

Multiple references to the **same** external target are collapsed into a single component; distinct targets
each get their own component, even when their content happens to be identical. Internal Reference Objects are
preserved untouched; only a self-file reference (e.g. `./root.json#/components/parameters/userId`) is
normalized to a bare fragment (`#/components/parameters/userId`) so the bundled document remains transferable.

Supported media types:

```js
[
  'application/openapi;version=3.1.0',
  'application/openapi+json;version=3.1.0',
  'application/openapi+yaml;version=3.1.0',
  'application/openapi;version=3.1.1',
  'application/openapi+json;version=3.1.1',
  'application/openapi+yaml;version=3.1.1',
  'application/openapi;version=3.1.2',
  'application/openapi+json;version=3.1.2',
  'application/openapi+yaml;version=3.1.2',
  'application/openapi;version=3.2.0',
  'application/openapi+json;version=3.2.0',
  'application/openapi+yaml;version=3.2.0',
  'application/openapi;version=3.2.1',
  'application/openapi+json;version=3.2.1',
  'application/openapi+yaml;version=3.2.1'
]
```

This strategy's behavior is controlled by the same `bundle` options as the `openapi-3-0` strategy
(`componentNamesStrategy`, `onComponentNameCollision`, `immutable`, `maxDepth`, `continueOnError`, `refSet`),
documented above. Per-strategy overrides use the `openapi-3-1` key in `bundle.strategyOpts`:

```js
import { bundle } from '@speclynx/apidom-reference';

await bundle('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.0',
  },
  bundle: {
    strategyOpts: {
      'openapi-3-1': {
        onComponentNameCollision: 'error',
      },
    },
  },
});
```

Hoisted components and embedded schema resources are annotated with a `ref-origin` meta field pointing at
their source document. The bundling process is **immutable** by default (`bundle.immutable: true`).

##### [arazzo-1](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/bundle/strategies/arazzo-1)

Bundle strategy for bundling [Arazzo 1.x](https://spec.openapis.org/arazzo/latest.html) definitions.

The only external references Arazzo defines are **JSON Schema Objects** — a
[JSON Schema 2020-12](https://json-schema.org/draft/2020-12) dialect used by Input Objects and inline schemas.
(Reusable Objects are internal-only runtime-expression references, and Source Descriptions point at whole
external documents that are intentionally kept external — neither is bundled.) Schema Objects are therefore
bundled per the [JSON Schema Compound Document](https://json-schema.org/blog/posts/bundling-json-schema-compound-documents)
rules, exactly as in the `openapi-3-1` strategy: the external schema **resource** is embedded verbatim into
`components.inputs` carrying its `$id`. A resource without a `$id` of its own is assigned one relative to the
entry document's base URI (its `$self` when present), e.g. `schemas/ex.json`. The referencing
`$ref` is **rebased** onto the embedded resource's `$id` (keeping any `$anchor` or JSON Pointer fragment)
whenever it resolves to a different URI — e.g. `./ex.json#/$defs/Pet` becomes
`https://example.com/schemas/pets#/$defs/Pet` — since once embedded the resource is reachable only by its `$id`;
a `$ref` that already resolves to that `$id` is left unchanged. The whole external resource is embedded once,
keyed by its `$id`; `$anchor`, `$dynamicRef`, and `$dynamicAnchor` inside the embedded resource are preserved
verbatim. Nested external `$ref`s inside an embedded resource are bundled the same way — the nested resource is
embedded flat into the top-level `components.inputs`, deduplicated by resource URI, and the nested `$ref` is
rebased onto its `$id` when needed. Internal Schema Object references are preserved untouched.
Schema Object `$ref`s are resolved against the document's base URI — the Arazzo Object's `$self` field when
present (Arazzo 1.1.0), otherwise the retrieval URI — and references resolving into the entry document
(including by its `$self` identity) are treated as internal.

Supported media types:

```js
[
  'application/vnd.oai.workflows;version=1.0.0',
  'application/vnd.oai.workflows+json;version=1.0.0',
  'application/vnd.oai.workflows+yaml;version=1.0.0',
  'application/vnd.oai.workflows;version=1.0.1',
  'application/vnd.oai.workflows+json;version=1.0.1',
  'application/vnd.oai.workflows+yaml;version=1.0.1',
  'application/vnd.oai.workflows;version=1.1.0',
  'application/vnd.oai.workflows+json;version=1.1.0',
  'application/vnd.oai.workflows+yaml;version=1.1.0',
]
```

This strategy's behavior is controlled by the same `bundle` options as the `openapi-3-1` strategy
(`componentNamesStrategy`, `onComponentNameCollision`, `immutable`, `maxDepth`, `continueOnError`, `refSet`),
documented above. Per-strategy overrides use the `arazzo-1` key in `bundle.strategyOpts`:

```js
import { bundle } from '@speclynx/apidom-reference';

await bundle('/home/user/arazzo.json', {
  parse: {
    mediaType: 'application/vnd.oai.workflows+json;version=1.1.0',
  },
  bundle: {
    strategyOpts: {
      'arazzo-1': {
        onComponentNameCollision: 'error',
      },
    },
  },
});
```

Embedded schema resources are annotated with a `ref-origin` meta field pointing at their source document.
The bundling process is **immutable** by default (`bundle.immutable: true`).

##### [asyncapi-2](https://github.com/speclynx/apidom/tree/main/packages/apidom-reference/src/bundle/strategies/asyncapi-2)

Bundle strategy for bundling [AsyncAPI 2.x](https://www.asyncapi.com/docs/reference/specification/v2.6.0) definitions.

It produces a self-contained, transferable Compound Document: every external reference is resolved and lifted
into the appropriate `components` field, and the referencing `$ref` is rewritten to an internal JSON Pointer.
**Reference Objects** are bundled exactly as in the `openapi-3-0` strategy, hoisted into the `components`
field that matches their referencing context (Schema Objects → `components.schemas`, Message Objects →
`components.messages`, Parameter Objects → `components.parameters`, and likewise for `servers`,
`serverVariables`, `securitySchemes`, `correlationIds`, `operationTraits`, `messageTraits`, and the binding
fields). Unlike OpenAPI, **Schema Objects** in AsyncAPI 2.0 are an [extended JSON Schema Draft 7](https://www.asyncapi.com/docs/reference/specification/v2.6.0#schemaObject)
dialect that does **not** use `$id`-based resolution — a schema `$ref` is a plain Reference Object resolved by
JSON Pointer, so schemas are hoisted into `components.schemas` like any other Reference Object rather than
embedded as JSON Schema compound resources.

**Channel Item Objects** have a `components.channels` field in AsyncAPI 2.0, so an external Channel Item is
hoisted there (and its `$ref` rewritten to `#/components/channels/<name>`); sibling fields next to the `$ref`
(e.g. `description`) are kept on the referencing element.

Multiple references to the **same** external target (same document URI and JSON Pointer) are collapsed into a
single component; distinct targets each get their own component, even when their content happens to be
identical. Internal references are preserved untouched; only a self-file reference (e.g.
`./root.json#/components/messages/UserSignedUp`) is normalized to a bare fragment
(`#/components/messages/UserSignedUp`) so the bundled document remains transferable.

Supported media types:

```js
[
  'application/vnd.aai.asyncapi;version=2.0.0',
  'application/vnd.aai.asyncapi+json;version=2.0.0',
  'application/vnd.aai.asyncapi+yaml;version=2.0.0',
  'application/vnd.aai.asyncapi;version=2.1.0',
  'application/vnd.aai.asyncapi+json;version=2.1.0',
  'application/vnd.aai.asyncapi+yaml;version=2.1.0',
  'application/vnd.aai.asyncapi;version=2.2.0',
  'application/vnd.aai.asyncapi+json;version=2.2.0',
  'application/vnd.aai.asyncapi+yaml;version=2.2.0',
  'application/vnd.aai.asyncapi;version=2.3.0',
  'application/vnd.aai.asyncapi+json;version=2.3.0',
  'application/vnd.aai.asyncapi+yaml;version=2.3.0',
  'application/vnd.aai.asyncapi;version=2.4.0',
  'application/vnd.aai.asyncapi+json;version=2.4.0',
  'application/vnd.aai.asyncapi+yaml;version=2.4.0',
  'application/vnd.aai.asyncapi;version=2.5.0',
  'application/vnd.aai.asyncapi+json;version=2.5.0',
  'application/vnd.aai.asyncapi+yaml;version=2.5.0',
  'application/vnd.aai.asyncapi;version=2.6.0',
  'application/vnd.aai.asyncapi+json;version=2.6.0',
  'application/vnd.aai.asyncapi+yaml;version=2.6.0'
]
```

This strategy's behavior is controlled by the same `bundle` options as the `openapi-3-0` strategy
(`componentNamesStrategy`, `onComponentNameCollision`, `immutable`, `maxDepth`, `continueOnError`, `refSet`),
documented above. Per-strategy overrides use the `asyncapi-2` key in `bundle.strategyOpts`:

```js
import { bundle } from '@speclynx/apidom-reference';

await bundle('/home/user/asyncapi.json', {
  parse: {
    mediaType: 'application/vnd.aai.asyncapi+json;version=2.6.0',
  },
  bundle: {
    strategyOpts: {
      'asyncapi-2': {
        onComponentNameCollision: 'error',
      },
    },
  },
});
```

Hoisted components are annotated with a `ref-origin` meta field pointing at their source document.
The bundling process is **immutable** by default (`bundle.immutable: true`).

##### Bundle strategies execution order

It's important to understand that default bundle strategies are run in specific order. The order is determined
by the `options.bundle.strategies` option.
Every strategy is pulled from `options.bundle.strategies` option, and it's `canBundle` method is called to determine
whether the strategy can bundle the URI. If `canBundle` returns `true`, `bundle` method of strategy is called
and result from bundling is returned. No subsequent strategies are run. If `canBundle` returns
`false`, next strategy is pulled and this process is repeated until one of the strategy's `canBundle` method
returns `true` or until entire list of strategies is exhausted (throws error).

```js
[
  new OpenAPI2BundleStrategy(),
  new OpenAPI3_0BundleStrategy(),
  new OpenAPI3_1BundleStrategy(),
  new AsyncAPI2BundleStrategy(),
  new Arazzo1BundleStrategy(),
]
```
Most specific strategies are listed first, most generic are listed last.

It's possible to **change** strategies **order globally** by mutating global `bundle` option:

```js
import { options } from '@speclynx/apidom-reference';
import OpenAPI3_0BundleStrategy from '@speclynx/apidom-reference/bundle/strategies/openapi-3-0'
import OpenAPI3_1BundleStrategy from '@speclynx/apidom-reference/bundle/strategies/openapi-3-1'

options.bundle.strategies = [
  new OpenAPI3_1BundleStrategy(),
  new OpenAPI3_0BundleStrategy(),
];
```

To **change** the strategies **order** on ad-hoc basis:

```js
import { bundle } from '@speclynx/apidom-reference';
import OpenAPI3_0BundleStrategy from '@speclynx/apidom-reference/bundle/strategies/openapi-3-0'
import OpenAPI3_1BundleStrategy from '@speclynx/apidom-reference/bundle/strategies/openapi-3-1'

await bundle('/home/user/oas.json', {
  parse: {
    mediaType: 'application/openapi+json;version=3.1.2',
  },
  bundle: {
    strategies: [
      new OpenAPI3_1BundleStrategy(),
      new OpenAPI3_0BundleStrategy(),
    ]
  }
});
```

##### Bundle strategy plugin options

Some bundle strategy plugins accept additional options. These can be set globally as top-level
`bundle` options (applying to every strategy), or per-strategy via `bundle.strategyOpts` keyed by
strategy name (strategy specific options take precedence over the top-level ones).

To **change** strategy plugin **options globally** by mutating global `bundle` options:

```js
import { options } from '@speclynx/apidom-reference';

options.bundle.componentNamesStrategy = 'title';
options.bundle.onComponentNameCollision = 'error';
```

To **change** the bundle strategy plugin **options** on ad-hoc basis:

```js
import { bundle } from '@speclynx/apidom-reference';

await bundle('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.0.4' },
  bundle: {
    componentNamesStrategy: 'title',
    onComponentNameCollision: 'error',
  },
});
```

To **override** options for a **single strategy** via `strategyOpts`:

```js
import { bundle } from '@speclynx/apidom-reference';

await bundle('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.0.4' },
  bundle: {
    strategyOpts: {
      'openapi-3-0': {
        componentNamesStrategy: 'title',
        onComponentNameCollision: 'error',
      },
    },
  },
});
```

##### Increasing speed of bundle

Just like dereference, bundling time is the sum of `traversing` + sum of `external resolution per file`.
By having a huge number of external dependencies in your definition file, bundling can get quite slow.
The same optimization applies: run an `external resolution` first and pass its result to bundling via the
`refSet` option. External resolution ignores internal references of the entry document, so it's theoretically
always faster than the bundling.

```js
import { resolve, bundle } from '@speclynx/apidom-reference';

const refSet = await resolve('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.0.4' },
});

const bundled = await bundle('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.0.4' },
  bundle: { refSet },
});
```

##### Continue on error

By default, bundling fails fast on the first unresolvable reference. The `continueOnError` option
allows bundling to continue past broken references, collecting errors instead of throwing.

**Type:** `false | true | ((error: Error) => void)`

**Default:** `false`

| Value | Behavior |
|---|---|
| `false` | Fail fast — throws `UnresolvableReferenceError` on first broken reference |
| `true` | Skip unresolvable references silently |
| callback | Called for each unresolvable reference with structured error context |

Unlike dereferencing, a skipped reference is **left in place** — so the bundled document may still
contain unresolved external references when `continueOnError` is not `false`. Bundling cannot inline or
hoist a reference it could not resolve, so the resulting document is not guaranteed to be self-contained.

```js
import { bundle, UnresolvableReferenceError } from '@speclynx/apidom-reference';

const errors = [];

await bundle('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.0.4' },
  bundle: {
    continueOnError: (error) => {
      errors.push(error);
    },
  },
});

// errors is an array of UnresolvableReferenceError instances
```

##### Creating new bundle strategy

Bundle component can be extended by additional strategies. Every strategy is an object that
must conform to the following interface/shape:

```typescript
interface BundleStrategy {
  // uniquely identifies this plugin
  readonly name: string;

  // this method is called to determine whether the strategy can bundle the file
  canBundle(file: File, options: ReferenceOptions): boolean;
  // this method actually bundles the file
  bundle(file: File, options: ReferenceOptions): Promise<ParseResultElement>;
}
```

New strategy is then provided as an option to the `bundle` function:

```ts
import { bundle, options, File, BundleStrategy } from '@speclynx/apidom-reference';

interface MyCustomBundleStrategyOptions extends Omit<BundleStrategyOptions, 'name'> {}

class MyCustomBundleStrategy extends BundleStrategy {
  constructor(options?: MyCustomBundleStrategyOptions) {
    super({ ...(options ?? {}), name: 'my-custom-bundle-strategy' });
  }

  canBundle(file: File, options: typeof options) {
    return true;
  }
  async bundle(file: File, options: typeof options) {
     // implementation of bundling
  }
}

await bundle('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  bundle: {
    strategies: [...options.bundle.strategies, new MyCustomBundleStrategy()],
  }
});
```

In this particular example we're adding our custom strategy as the last strategy
to the available default bundle strategy list, so there's a good chance that one of the
default strategies detects that it can bundle the `/home/user/oas.json` file,
bundles it and returns a bundled element.

If you want to force execution of your strategy, add it as a first one:

```ts
import { bundle, options, File, BundleStrategy } from '@speclynx/apidom-reference';

interface MyCustomBundleStrategyOptions extends Omit<BundleStrategyOptions, 'name'> {}

class MyCustomBundleStrategy extends BundleStrategy {
  constructor(options?: MyCustomBundleStrategyOptions) {
    super({ ...(options ?? {}), name: 'my-custom-bundle-strategy' });
  }

  canBundle(file: File, options: typeof options) {
    return true;
  }
  async bundle(file: File, options: typeof options) {
    // implementation of bundling
  }
}

await bundle('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  bundle: {
    strategies: [new MyCustomBundleStrategy(), ...options.bundle.strategies],
  }
});
```

To override the default strategies entirely, set `MyCustomBundleStrategy` strategy to be the only one available:

```ts
import { bundle, options, File, BundleStrategy } from '@speclynx/apidom-reference';

interface MyCustomBundleStrategyOptions extends Omit<BundleStrategyOptions, 'name'> {}

class MyCustomBundleStrategy extends BundleStrategy {
  constructor(options?: MyCustomBundleStrategyOptions) {
    super({ ...(options ?? {}), name: 'my-custom-bundle-strategy' });
  }

  canBundle(file: File, options: typeof options) {
    return true;
  }
  async bundle(file: File, options: typeof options) {
    // implementation of bundling
  }
}

await bundle('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  bundle: {
    strategies: [new MyCustomBundleStrategy()],
  }
});
```

New strategies can be based on a predefined stamp called [BundleStrategy](https://github.com/speclynx/apidom/blob/main/packages/apidom-reference/src/bundle/strategies/BundleStrategy.ts).

##### Manipulating bundle strategies

Bundle strategies can be added, removed, replaced or reordered. We've already covered these techniques in [Manipulating parser plugins section](#manipulating-parser-plugins).

##### Increasing speed of bundling

Our default bundling strategies are built on asynchronous sequential traversing of ApiDOM.
The total time of bundling is the sum of `traversing` + sum of `external resolution per referencing element`.
By having a huge number of external dependencies in your definition file, bundling can get quite slow.
Fortunately there is solution for this by running an `external resolution` first,
and passing its result to bundling via an option. External resolution is built on asynchronous parallel traversal (on single file),
so it's theoretically always faster on huge amount of external dependencies than the bundling.

```js
import { resolve, bundle } from '@speclynx/apidom-reference';

const refSet = await resolve('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
});

const bundled = await bundle('/home/user/oas.json', {
  parse: { mediaType: 'application/openapi+json;version=3.1.2' },
  bundle: { refSet },
});
```

Total time of bundling is now the sum of `external resolution traversing` + `bundle traversing` + sum of `max external resolution per file`.
