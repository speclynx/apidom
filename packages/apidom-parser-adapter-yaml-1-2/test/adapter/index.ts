import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assert, expect } from 'chai';
import { parse as parseYAML } from 'yaml';
import {
  ObjectElement,
  ArrayElement,
  MemberElement,
  StringElement,
  NullElement,
  isArrayElement,
  isObjectElement,
  isNullElement,
  includesClasses,
  isParseResultElement,
  isStringElement,
} from '@speclynx/apidom-datamodel';

import { toValue, toYAML, sexprs } from '@speclynx/apidom-core';

import * as adapter from '../../src/adapter.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const spec = fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'sample-data.yaml')).toString();

describe('adapter', function () {
  context('given valid YAML 1.2', function () {
    specify('should detect proper media type', async function () {
      assert.isTrue(await adapter.detect(spec));
    });
  });

  context('given rootField option', function () {
    const rootField = { key: 'openapi', pattern: /"openapi"\s*:\s*"3\.1\.\d+"/ };

    for (const strict of [false, true]) {
      context(`given strict=${strict}`, function () {
        specify('should detect matching field of the root mapping', async function () {
          for (const source of [
            'info: {}\nopenapi: 3.1.0\n',
            '"openapi": \'3.1.0\'\n',
            'openapi: "3.1.\\x30"\n',
            '# comment\n---\n&a openapi: !!str 3.1.0\n',
            '{openapi: 3.1.0}',
            '{"info": {}, "openapi": "3.1.0"}',
            '{"openapi": "3.1.0"}\n# comment\n...\n',
            '%YAML 1.2\n--- !!map &a # comment\nopenapi: 3.1.0 # comment\n# comment\n...\n',
          ]) {
            assert.isTrue(await adapter.detect(source, { strict, rootField }), source);
          }
        });

        specify('should not detect field with a value not matching', async function () {
          assert.isFalse(await adapter.detect('openapi: 3.0.0\n', { strict, rootField }));
          assert.isFalse(await adapter.detect('openapi: 3.1\n', { strict, rootField }));
          assert.isFalse(await adapter.detect('openapi: [3.1.0]\n', { strict, rootField }));
        });

        specify('should not detect matching field within a scalar', async function () {
          const source = 'openapi: 3.0.0\ndescription: |\n  "openapi": "3.1.0"\n  openapi: 3.1.0\n';

          assert.isFalse(await adapter.detect(source, { strict, rootField }));
        });

        specify('should not detect matching field of a nested mapping', async function () {
          for (const source of [
            'openapi: 3.0.0\nexample:\n  openapi: 3.1.0\n',
            'openapi: 3.0.0\nexample: {"openapi": "3.1.0"}\n',
            '{"openapi": "3.0.0", "example": {"openapi": "3.1.0"}}',
          ]) {
            assert.isFalse(await adapter.detect(source, { strict, rootField }), source);
          }
        });

        specify('should not detect when the root is not a mapping', async function () {
          assert.isFalse(await adapter.detect('- openapi: 3.1.0\n', { strict, rootField }));
          assert.isFalse(await adapter.detect('openapi\n', { strict, rootField }));
          assert.isFalse(await adapter.detect('[openapi: 3.1.0]', { strict, rootField }));
        });

        specify('should consider the first document only', async function () {
          const source = 'openapi: 3.0.0\n---\nopenapi: 3.1.0\n';

          assert.isFalse(await adapter.detect(source, { strict, rootField }));
        });
      });
    }

    specify(
      'should not detect YAML with syntax errors and a value not matching',
      async function () {
        const source = 'openapi: 3.0.0\n  bad: [\n';

        assert.isTrue(await adapter.detect(source));
        assert.isFalse(await adapter.detect(source, { rootField }));
      },
    );

    specify(
      'should not detect matching field within a scalar after a syntax error',
      async function () {
        const source = 'openapi: 3.0.0\ntitle: "x" y\ndescription: |\n  "openapi": "3.1.0"\n';

        assert.isFalse(await adapter.detect(source, { rootField }));
      },
    );

    specify('should detect YAML with the field lost to a syntax error', async function () {
      assert.isTrue(await adapter.detect('info: {}\nopenapi 3.1.0\npaths: {}\n', { rootField }));
    });

    specify('should not detect text with a mapping after a syntax error', async function () {
      for (const source of [
        'import a from "a";\n\ntype: b\nname: c\n',
        '---\n]\ntype: b\n',
        '&a ,\ntype: b\n',
      ]) {
        const { errors } = await adapter.parse(source);

        assert.isAbove(errors.length, 0, source);
        assert.isFalse(await adapter.detect(source), source);
        assert.isFalse(await adapter.detect(source, { rootField }), source);
      }
    });

    specify(
      'should detect sequence with a syntax error only without root field',
      async function () {
        const source = '- a: 1\n  b 2\n- c\n';

        assert.isTrue(await adapter.detect(source));
        assert.isFalse(await adapter.detect(source, { rootField }));
      },
    );

    specify(
      'should not detect YAML with syntax errors and a value not a string',
      async function () {
        assert.isFalse(await adapter.detect('openapi: [1]\nbad: [\n', { rootField }));
      },
    );

    specify('should detect matching field after a syntax error', async function () {
      assert.isTrue(await adapter.detect('%YAML 1.2\nopenapi: 3.1.0\n', { rootField }));
    });
  });

  context('given non YAML 1.2', function () {
    specify('should detect proper media type', async function () {
      for (const source of [
        '{invalid:',
        '\ufffdPNG\r\n\u001a\n\0\0\0\rIHDR\0\0',
        "import a from 'a';\n\nexport default {\n  b: 1,\n};\n",
      ]) {
        assert.isFalse(await adapter.detect(source), source);
      }
    });
  });

  context('given YAML 1.2 with many syntax errors', function () {
    specify('should detect proper media type', async function () {
      assert.isTrue(
        await adapter.detect(`
      !!Invalid yaml:
         "some: key" :
        - "no quotes here: value"
        - list without separator
        another_key: "value" other_key: value
      [no_key]
      :another_invalid_struct!
      `),
      );
    });
  });

  context('given invalid(1) YAML 1.2', function () {
    specify('should detect proper media type', async function () {
      assert.isTrue(
        await adapter.detect(`
        openapi: 3.1.0
        info:
          summary: Update an existing pet
          desc
          title: test title
      `),
      );
    });
  });

  context('given invalid(2) YAML 1.2', function () {
    specify('should detect proper media type', async function () {
      assert.isTrue(
        await adapter.detect(`
        asyncapi: 2.4.0
        info:
          version: '1.0.0'
           title: Something # Badly indented
      `),
      );
    });
  });

  it('should parse', async function () {
    const parseResult = await adapter.parse(spec, {
      sourceMap: true,
    });

    assert.isTrue(isParseResultElement(parseResult));
    assert.isTrue(isObjectElement(parseResult.result));
    expect(sexprs(parseResult)).toMatchSnapshot();
  });

  context('given zero byte empty file', function () {
    specify('should return empty parse result', async function () {
      const parseResult = await adapter.parse('', { sourceMap: true });

      assert.isTrue(parseResult.isEmpty);
    });
  });

  context('given non-zero byte empty file', function () {
    specify('should return empty parser result', async function () {
      const parseResult = await adapter.parse('  ', { sourceMap: true });

      assert.isTrue(parseResult.isEmpty);
    });
  });

  context('given invalid yaml file', function () {
    specify('should return empty parser result', async function () {
      const parseResult = await adapter.parse(' %YAML x ', { sourceMap: true });

      assert.isTrue(parseResult.isEmpty);
    });
  });

  context('given valid YAML 1.2 with very long mapping key', function () {
    specify('should parse', async function () {
      const parseResult = await adapter.parse(`/${'a'.repeat(256)}: test`);

      assert.isFalse(parseResult.isEmpty);
      expect(toValue(parseResult)).toMatchSnapshot();
    });
  });

  context('given invalid YAML 1.2 with indentation syntax error', function () {
    specify('should produce syntax error annotation', async function () {
      const syntaxErrorSpec = `
        asyncapi: 2.4.0
        info:
          version: '1.0.0'
           title: Something # Badly indented
      `;
      const parseResult = await adapter.parse(syntaxErrorSpec, { sourceMap: true });

      assert.isFalse(parseResult.isEmpty);
      assert.match(toValue(parseResult.errors.get(0)) as string, /^\(Error YAML syntax error\)/);
    });
  });

  context('given invalid YAML 1.2 with missing mapping syntax error', function () {
    specify('should produce syntax error annotation', async function () {
      const syntaxErrorSpec = `
        asyncapi: 2.4.0
        info:
          version: '1.0.0'
          title Something # Missing mapping
      `;
      const parseResult = await adapter.parse(syntaxErrorSpec, { sourceMap: true });

      assert.deepEqual(toValue(parseResult.result), {
        asyncapi: '2.4.0',
        info: { version: '1.0.0', 'title Something': null },
      });
      assert.lengthOf(parseResult.errors, 1);
      assert.match(toValue(parseResult.errors.get(0)) as string, /^\(Error YAML syntax error\)/);
    });
  });

  context('given YAML 1.2 with syntax error', function () {
    specify('should parse entries after the error', async function () {
      const source = 'openapi: 3.1.0\ninfo:\n  title: "x" y\n  version: 1.0.0\npaths: {}\n';
      const parseResult = await adapter.parse(source);

      assert.deepEqual(toValue(parseResult.result), {
        openapi: '3.1.0',
        info: { title: 'x', version: '1.0.0' },
        paths: {},
      });
      assert.match(toValue(parseResult.errors.get(0)) as string, /^\(Error YAML syntax error\)/);
    });
  });

  context('given YAML 1.2 with a key being typed between entries', function () {
    specify('should parse all entries', async function () {
      const parseResult = await adapter.parse('openapi: 3.1.0\nin\npaths: {}\n');

      assert.deepEqual(toValue(parseResult.result), { openapi: '3.1.0', in: null, paths: {} });
      assert.lengthOf(parseResult.errors, 1);
    });
  });

  context('given YAML 1.2 with a line indented too deep or too little', function () {
    for (const [name, source, expected] of [
      [
        'below a quoted scalar',
        "a: 1\nb:\n  c: '1'\n   d: 2\ne: 3\n",
        { a: 1, b: { c: '1', d: 2 }, e: 3 },
      ],
      [
        'above nested lines',
        'a:\n  b:\n    c: 1\n   d:\n    c: 2\n  e: 3\n',
        { a: { b: { c: 1 }, d: { c: 2 }, e: 3 } },
      ],
      [
        'at the column of sequence items',
        'a:\n  - b: 1\n  c: 2\n  - d\ne: 3\n',
        { a: [{ b: 1 }, 'd'], e: 3 },
      ],
      [
        'at the column of sequence items and starts with a colon',
        'a:\n  - b: 1\n  : c\n  - d\ne: 3\n',
        { a: [{ b: 1 }, 'd'], e: 3 },
      ],
      [
        'below a plain scalar',
        '$ref: ./b.yaml\n  type: string\nx: 1\n',
        { $ref: './b.yaml', type: 'string', x: 1 },
      ],
      ['in a block scalar', 'a: 1\nb: |\n    x\n  y\nc: 2\n', { a: 1, b: 'x\n', c: 2 }],
    ] as [string, string, unknown][]) {
      specify(`should parse the other entries given it is ${name}`, async function () {
        const parseResult = await adapter.parse(source);

        assert.deepEqual(toValue(parseResult.result), expected);
        assert.lengthOf(parseResult.errors, 1);
      });
    }
  });

  context('given YAML 1.2 with a key being typed above the first entry', function () {
    specify('should parse the entries', async function () {
      const parseResult = await adapter.parse('op\ninfo:\n  title: a\nopenapi: 3.1.0\n');

      assert.deepEqual(toValue(parseResult.result), {
        op: null,
        info: { title: 'a' },
        openapi: '3.1.0',
      });
      assert.lengthOf(parseResult.errors, 1);
    });
  });

  context(
    'given YAML 1.2 with syntax error at the end and without a final line break',
    function () {
      const source = 'openapi: 3.1.0\ninfo:\n  title: a\npat';

      specify('should parse all entries', async function () {
        const parseResult = await adapter.parse(source);

        assert.deepEqual(toValue(parseResult.result), {
          openapi: '3.1.0',
          info: { title: 'a' },
          pat: null,
        });
        assert.lengthOf(parseResult.errors, 1);
      });

      specify('should generate source maps within the source', async function () {
        const { result } = await adapter.parse(source, { sourceMap: true });

        assert.strictEqual(result?.endOffset, source.length);
        assert.strictEqual(result?.endLine, 3);
        assert.strictEqual(result?.endCharacter, 3);
      });

      specify('should detect it', async function () {
        const rootField = { key: 'openapi', pattern: /"openapi":"3\.1\.\d+"/ };

        assert.isTrue(await adapter.detect(source));
        assert.isTrue(await adapter.detect(source, { rootField }));
      });
    },
  );

  context('given YAML 1.2 with byte order mark not in front of a document', function () {
    specify('should report syntax error', async function () {
      for (const [source, expected] of [
        ['a: 1\n\ufeff  ---\nb: 2\n', { a: 1, b: 2 }],
        ['a: |\n  x\n\ufeffb: 2\nc: 3\n', { a: 'x\n', c: 3 }],
      ] as [string, unknown][]) {
        const parseResult = await adapter.parse(source);

        assert.deepEqual(toValue(parseResult.result), expected, source);
        assert.lengthOf(parseResult.errors, 1, source);
      }
    });
  });

  context('given YAML 1.2 with syntax error at the start of the second document', function () {
    specify('should parse the first document', async function () {
      for (const source of ['a: 1\n---\n@b\n', 'a: 1\n...\n}\n', 'a: 1\n---\n\ufeffb: 2\n']) {
        const parseResult = await adapter.parse(source);

        assert.deepEqual(toValue(parseResult.result), { a: 1 }, source);
        assert.lengthOf(parseResult.errors, 1, source);
        assert.isTrue(await adapter.detect(source), source);
      }
    });
  });

  context('given YAML 1.2 with syntax error parsed with style', function () {
    specify('should keep comment above the first entry', async function () {
      const parseResult = await adapter.parse('---\n]\n# before a\na: 1\n', { style: true });

      assert.strictEqual(
        toYAML(parseResult.result as ObjectElement, { preserveStyle: true }),
        '# before a\na: 1\n',
      );
    });

    specify('should keep comments at their entries', async function () {
      const source = 'a: "x" y\nb: 1\n# before c\nc: 2\nd: 3\n';
      const parseResult = await adapter.parse(source, { style: true });

      assert.strictEqual(
        toYAML(parseResult.result as ObjectElement, { preserveStyle: true }),
        'a: "x"\nb: 1\n# before c\nc: 2\nd: 3\n',
      );
    });
  });

  context('given YAML 1.2 with syntax error within a scalar', function () {
    for (const [name, source, count] of [
      ['unclosed double quote', 'a:\n  "b\n  c: 1\n', 2],
      ['unclosed single quote', "a:\n  'b\n  c: 1\n", 2],
      ['tab in block scalar indentation', 'a:\n  - b: |\n    \t text\n  - c\n', 1],
    ] as [string, string, number][]) {
      specify(`should produce syntax error annotation for ${name}`, async function () {
        const parseResult = await adapter.parse(source, { sourceMap: true });

        assert.lengthOf(parseResult.errors, count);
        assert.match(toValue(parseResult.errors.get(0)) as string, /^\(Error YAML syntax error\)/);
      });
    }
  });

  context('given YAML 1.2 with syntax error outside of key-value pairs and scalars', function () {
    for (const [name, source, offset] of [
      ['unclosed flow sequence', 'a: [1, 2\n', 8],
      ['unclosed flow mapping', 'a: {b: 1\n', 8],
      ['second document', 'a: 1\n---\nb: [c\n', 14],
      ['node properties', 'a: &x ,\n  !!str\nb: 2\n', 5],
    ] as [string, string, number][]) {
      specify(`should produce syntax error annotation for ${name}`, async function () {
        const parseResult = await adapter.parse(source, { sourceMap: true });
        const error = parseResult.errors.get(0)!;

        assert.lengthOf(parseResult.errors, 1);
        assert.match(toValue(error) as string, /^\(Error YAML syntax error\)/);
        assert.strictEqual(error.startOffset, offset);
      });
    }
  });

  context('given YAML 1.2 with an annotated problem', function () {
    const hint = 'Content around it may be missing from the result.';

    // position is a start and an end, both as line, character and offset
    for (const [name, source, message, position] of [
      [
        'syntax error',
        "a: 1\nb: 'x\ny'\n",
        '(Error YAML syntax error) Expected a closing quote.',
        [1, 5, 10, 1, 5, 10],
      ],
      [
        'unexpected bracket',
        '{"a": 1}\n}\n',
        `(Error YAML syntax error) ${hint}`,
        [0, 8, 8, 0, 8, 8],
      ],
      ['surplus bracket', '[1, 2]]\n', `(Error YAML syntax error) ${hint}`, [0, 6, 6, 0, 7, 7]],
      [
        'missing "]"',
        'a: [1, 2\n',
        `(Error YAML syntax error) Expected "]". ${hint}`,
        [0, 8, 8, 0, 8, 8],
      ],
      [
        'missing "}"',
        'a: {b: 1\n',
        `(Error YAML syntax error) Expected "}". ${hint}`,
        [0, 8, 8, 0, 8, 8],
      ],
      [
        'missing ":"',
        'a: 1\ncc:[d]\n',
        '(Error YAML syntax error) Expected ":".',
        [1, 6, 11, 1, 6, 11],
      ],
      [
        'root-level syntax error',
        "---: {# c\n%'- ",
        `(Error YAML syntax error) ${hint}`,
        [0, 0, 0, 1, 4, 14],
      ],
      [
        'syntax error in the second document',
        'a: 1\n---\nb: [c\n',
        `(Error YAML syntax error) ${hint}`,
        [2, 5, 14, 2, 5, 14],
      ],
    ] as [string, string, string, number[]][]) {
      for (const sourceMap of [true, false]) {
        specify(
          `should describe and locate ${name} given sourceMap=${sourceMap}`,
          async function () {
            const { errors } = await adapter.parse(source, { sourceMap });
            const error = errors.get(0)!;

            assert.strictEqual(toValue(error), message);
            assert.deepEqual(
              [
                error.startLine,
                error.startCharacter,
                error.startOffset,
                error.endLine,
                error.endCharacter,
                error.endOffset,
              ],
              position,
            );
          },
        );
      }
    }

    specify('should locate discarded documents without source maps', async function () {
      const { result, warnings } = await adapter.parse('a: 1\n---\nb: 2\n');

      assert.strictEqual(warnings.get(0)!.startLine, 1);
      assert.isUndefined(result!.startLine);
    });
  });

  context('given YAML 1.2 with a recoverable syntax error', function () {
    const colon = '(Error YAML syntax error) Expected ":".';
    const comma = '(Error YAML syntax error) Expected ",".';
    const quote = '(Error YAML syntax error) Expected a closing quote.';
    const indentation = '(Error YAML syntax error) Unexpected indentation.';
    const item =
      '(Error YAML syntax error) Unexpected sequence item. It is missing from the result.';
    const content = '(Error YAML syntax error) Content around it may be missing from the result.';
    const reserved = (character: string) =>
      `(Error YAML syntax error) A value can't start with "${character}" without quotes.`;

    // errors are a message with the line and the character where it starts
    for (const [name, source, expected, errors] of [
      [
        'first key being typed',
        'openapi: 3.1.0\ninfo:\n  tit\n  version: b\npaths: {}\n',
        { openapi: '3.1.0', info: { tit: null, version: 'b' }, paths: {} },
        [[colon, 2, 5]],
      ],
      [
        'first key being typed above long values',
        "info:\n  tit\n  version: b\n  description: 'some text\n    continues'\n  summary: x\n",
        { info: { tit: null, version: 'b', description: 'some text continues', summary: 'x' } },
        [[colon, 1, 5]],
      ],
      [
        'two keys being typed',
        'info:\n  tit\n  ver\n  description: x\n',
        { info: { tit: null, ver: null, description: 'x' } },
        [
          [colon, 1, 5],
          [colon, 2, 5],
        ],
      ],
      [
        'two keys being typed in a sequence item',
        '- na\n  in\n  required: true\n',
        [{ na: null, in: null, required: true }],
        [
          [colon, 0, 4],
          [colon, 1, 4],
        ],
      ],
      [
        'key being typed above a sequence',
        'get:\n  tag\n    - x\n  operationId: y\n',
        { get: { tag: ['x'], operationId: 'y' } },
        [[colon, 1, 5]],
      ],
      [
        'key being typed above a sequence with the same indentation',
        'get:\n  tag\n  - x\n  operationId: y\n',
        { get: { tag: ['x'], operationId: 'y' } },
        [[colon, 1, 5]],
      ],
      [
        'key being typed above text',
        'info:\n  description\n    some long\n    text\n  version: b\n',
        { info: { description: 'some long text', version: 'b' } },
        [[colon, 1, 13]],
      ],
      [
        'key being typed above lines of comments',
        'a:\n  b\n  # c\n    # d: e\n  f: 1\ng\n# h\ni: 2\n',
        { a: { b: null, f: 1 }, g: null, i: 2 },
        [
          [colon, 1, 3],
          [colon, 5, 1],
        ],
      ],
      [
        'text after a quoted key',
        "info:\n  'title' a\n  version: b\n",
        { info: { title: 'a', version: 'b' } },
        [[colon, 1, 9]],
      ],
      [
        'key being typed in a sequence item',
        'tags:\n  - nam\n    description: d\n  - name: e\n',
        { tags: [{ nam: null, description: 'd' }, { name: 'e' }] },
        [[colon, 1, 7]],
      ],
      [
        'missing space after ":"',
        'info:\n  title:a\n  version: b\n',
        { info: { 'title:a': null, version: 'b' } },
        [[colon, 1, 9]],
      ],
      [
        'quoted key without ":"',
        "responses:\n  '200'\n    description: x\nother: 1\n",
        { responses: { 200: { description: 'x' } }, other: 1 },
        [[colon, 1, 7]],
      ],
      [
        'quoted key without ":" between entries',
        'a: 1\n"b"\n  c: 2\nd: 3\n',
        { a: 1, b: { c: 2 }, d: 3 },
        [[colon, 1, 3]],
      ],
      [
        'key without ":" above its nested entries',
        'schemas:\n  Pet\n    type: object\n  User:\n    type: object\n',
        { schemas: { Pet: { type: 'object' }, User: { type: 'object' } } },
        [[colon, 1, 5]],
      ],
      [
        'key without ":" between entries above its nested entries',
        'openapi: 3.1.0\ninfo\n  title: a\n  version: b\npaths: {}\n',
        { openapi: '3.1.0', info: { title: 'a', version: 'b' }, paths: {} },
        [[colon, 1, 4]],
      ],
      [
        'first key of the document without ":"',
        'openapi 3.1.0\ninfo:\n  title: a\npaths: {}\n',
        { 'openapi 3.1.0': null, info: { title: 'a' }, paths: {} },
        [[colon, 0, 13]],
      ],
      [
        'first key of the document without a space after ":"',
        'openapi:3.1.0\ninfo: {}\n',
        { 'openapi:3.1.0': null, info: {} },
        [[colon, 0, 13]],
      ],
      [
        'first key without ":" after a document start marker',
        '---\nopenapi 3.1.0\ninfo: {}\n',
        { 'openapi 3.1.0': null, info: {} },
        [[colon, 1, 13]],
      ],
      [
        'last key being typed',
        'a: 1\nb:\n  c: 2\n  d\n',
        { a: 1, b: { c: 2, d: null } },
        [[colon, 3, 3]],
      ],
      [
        'last key being typed above a document end marker',
        'a: 1\nb\n...\n',
        { a: 1, b: null },
        [[colon, 1, 1]],
      ],
      [
        'last quoted key being typed',
        'a: 1\n"b',
        { a: 1, b: null },
        [
          [quote, 1, 2],
          [colon, 1, 2],
        ],
      ],
      [
        'key being typed above a comment',
        'a:\n  b # c\n  d: 1\n',
        { a: { b: null, d: 1 } },
        [[colon, 1, 3]],
      ],
      [
        'too deeply indented entry',
        'info:\n  title: a\n   version: b\n',
        { info: { title: 'a', version: 'b' } },
        [[indentation, 2, 3]],
      ],
      [
        'too deeply indented entry with nested entries',
        'a:\n  b: c\n   d:\n     e: f\n  g: h\n',
        { a: { b: 'c', d: { e: 'f' }, g: 'h' } },
        [[indentation, 2, 3]],
      ],
      [
        'tab in the indentation',
        'schemas:\n  User:\n\t  type: object\n  Pet:\n    type: object\n',
        { schemas: { User: { type: 'object' }, Pet: { type: 'object' } } },
        [[indentation, 2, 3]],
      ],
      [
        'tab in the indentation of a deeply nested entry',
        'a:\n  schemas:\n    User:\n\t  type: object\n    Pet:\n      type: object\n',
        { a: { schemas: { User: { type: 'object' }, Pet: { type: 'object' } } } },
        [[indentation, 3, 3]],
      ],
      [
        'indentation by tabs only',
        'a:\n\tb:\n\t\tc: 1\n\td: 2\ne: 3\n',
        { a: { b: { c: 1 }, d: 2 }, e: 3 },
        [[indentation, 1, 1]],
      ],
      [
        'indentation by tabs only in front of multi-line content',
        'a:\n\tb: "c\n\t\td"\n\te: f\n\t\tg\n\th:\n\t\t- 1\n\ti: {\n\t\tj: 1\n\t}\nk: 2\n',
        { a: { b: 'c d', e: 'f g', h: [1], i: { j: 1 } }, k: 2 },
        [[indentation, 1, 1]],
      ],
      [
        'sequence indented by tabs',
        'a:\n\t- b: 1\n\t  c: 2\n\t- d\n\t- e: 3\n\t    f: 4\ng: 5\n',
        { a: [{ b: 1, c: 2 }, 'd', { e: 3, f: 4 }], g: 5 },
        [
          [indentation, 1, 1],
          [indentation, 5, 5],
        ],
      ],
      [
        'one entry indented by a tab',
        's:\n  a:\n    b: 1\n\tc:\n      d: 2\n    e: 3\n  f: 4\n',
        { s: { a: { b: 1, c: { d: 2 }, e: 3 }, f: 4 } },
        [[indentation, 3, 1]],
      ],
      [
        'first entry indented by a tab',
        's:\n\ta:\n    b: 1\n  c: 2\nd: 3\n',
        { s: { a: { b: 1 }, c: 2 }, d: 3 },
        [
          [indentation, 1, 1],
          [indentation, 3, 2],
        ],
      ],
      [
        'entry indented by one space too much below nested entries',
        'a:\n  b:\n    c: 1\n   d: 2\n  e: 3\n',
        { a: { b: { c: 1 }, d: 2, e: 3 } },
        [[indentation, 3, 3]],
      ],
      [
        'entry indented by one space too little',
        'a:\n  b: 1\n c: 2\n  d: 3\ne: 4\n',
        { a: { b: 1, c: 2, d: 3 }, e: 4 },
        [
          [indentation, 2, 1],
          [indentation, 3, 2],
        ],
      ],
      [
        'less indented entry',
        'a:\n    b: 1\n  c:\n    d: 2\n  e: 3\nf: 4\n',
        { a: { b: 1, c: { d: 2 }, e: 3 }, f: 4 },
        [[indentation, 2, 2]],
      ],
      [
        'flow mapping without ","',
        'info:\n  license: {\n    name: x\n    url: y\n  }\nother: 1\n',
        { info: { license: { name: 'x', url: 'y' } }, other: 1 },
        [[comma, 2, 11]],
      ],
      [
        'flow mapping without "," on the same line',
        'a: {b: c d: 1, e: "f" g: 2}\nh: 3\n',
        { a: { b: 'c', d: 1, e: 'f', g: 2 }, h: 3 },
        [
          [comma, 0, 8],
          [comma, 0, 21],
        ],
      ],
      [
        'reserved character in a flow mapping',
        '{"a": 1,\n@b\n"c": 2}\n',
        { a: 1, '@b': null, c: 2 },
        [
          [reserved('@'), 1, 0],
          [comma, 1, 2],
        ],
      ],
      [
        'JSON without "," and ":"',
        '{"a": 1\n "b": ["c"\n "d" "e"],\n "f" "g"}\n',
        { a: 1, b: ['c', 'd', 'e'], f: 'g' },
        [
          [comma, 0, 7],
          [comma, 1, 10],
          [comma, 2, 4],
          [colon, 3, 4],
        ],
      ],
      [
        'unclosed double quote',
        'info:\n  title: "abc\n  version: "1.0"\n',
        { info: { title: 'abc', version: '1.0' } },
        [[quote, 1, 13]],
      ],
      [
        'unclosed single quote',
        "tags:\n  - name: 'it''s\n    x: y\n",
        { tags: [{ name: "it's", x: 'y' }] },
        [[quote, 1, 16]],
      ],
      ['opening quote only', 'a: "\nb: 1\n', { a: '', b: 1 }, [[quote, 0, 4]]],
      ['unclosed quote at the end', 'a: "b', { a: 'b' }, [[quote, 0, 5]]],
      [
        'unclosed quote in front of the document',
        '"a: 1\nb: 2\n',
        { 'a: 1': null, b: 2 },
        [
          [quote, 0, 5],
          [colon, 0, 5],
        ],
      ],
      [
        'values starting with reserved characters',
        'a: @abc\nb: `d e\nc: %f\n',
        { a: '@abc', b: '`d e', c: '%f' },
        [
          [reserved('@'), 0, 3],
          [reserved('`'), 1, 3],
          [reserved('%'), 2, 3],
        ],
      ],
      [
        'reserved character at the start of the document',
        '@a: 1\nb: 2\n',
        { '@a': 1, b: 2 },
        [[reserved('@'), 0, 0]],
      ],
      [
        'sequence below a value being typed',
        'servers: "\n- url: a\n- url: b\npaths: {}\n',
        { servers: '', paths: {} },
        [
          [quote, 0, 10],
          [item, 1, 0],
          [item, 2, 0],
        ],
      ],
      [
        'too deeply indented sequence item',
        'tags:\n- name: a\n  - name: b\n    x: y\npaths: {}\n',
        { tags: [{ name: 'a' }, { name: 'b', x: 'y' }], paths: {} },
        [[indentation, 2, 2]],
      ],
      [
        'too deeply indented entries of a sequence item',
        'tags:\n- name: a\n    x: y\n  - name: b\npaths: {}\n',
        { tags: [{ name: 'a', x: 'y' }, { name: 'b' }], paths: {} },
        [
          [indentation, 2, 4],
          [indentation, 3, 2],
        ],
      ],
      [
        'sequence item indented by one space too little',
        'a:\n  - b: 1\n - c: 2\n   d: 3\ne: 4\n',
        { a: [{ b: 1 }, { c: 2, d: 3 }], e: 4 },
        [[indentation, 2, 1]],
      ],
      [
        'sequence item indented by a tab',
        'a:\n  - b: 1\n\t- c: 2\n  - d\ne: 3\n',
        { a: [{ b: 1 }, { c: 2 }, 'd'], e: 3 },
        [[indentation, 2, 1]],
      ],
      [
        'first entry indented by two tabs',
        'schemas:\n  User:\n\t\ttype: object\n  Pet: 1\n',
        { schemas: { User: { type: 'object' }, Pet: 1 } },
        [[indentation, 2, 2]],
      ],
      [
        'sequence items indented by two tabs',
        'a:\n  b:\n\t\t- c\n\t\t- d\n  e: 1\n',
        { a: { b: ['c', 'd'], e: 1 } },
        [
          [indentation, 2, 2],
          [indentation, 3, 2],
        ],
      ],
      [
        'block scalars indented by tabs',
        'a:\n\tb: >\n\t\tc\n\t\td\n\te: |\n\t\tf\n\t\t\tg\nh: 1\n',
        { a: { b: 'c d\n', e: 'f\n\tg\n' }, h: 1 },
        [[indentation, 1, 1]],
      ],
      [
        'block scalar with tabs below an entry indented by a tab',
        'a:\n\tb: 1\nc:\n  d: |\n    \te\n    f:\n  g: 1\n',
        { a: { b: 1 }, c: { d: '\te\nf:\n', g: 1 } },
        [[indentation, 1, 1]],
      ],
      [
        'comment in a misplaced sequence item',
        'a: 1\n- b: 2\n# c\n  a: 3\nd: 4\n',
        { a: 1, d: 4 },
        [[item, 1, 0]],
      ],
      [
        'too deep sequence item between the entries of another one',
        'a:\n  - b: 1\n    c: []\n        - d: 2\n    e: 3\n',
        { a: [{ b: 1, c: [], e: 3 }] },
        [[item, 3, 8]],
      ],
      [
        'sequence item between the entries of another one',
        'a:\n  - b: 1\n    - c\n    d: 2\n  - e\n',
        { a: [{ b: 1, d: 2 }, 'e'] },
        [[item, 2, 4]],
      ],
      [
        'unclosed empty quote in a flow mapping',
        '{\n  "a": 1,\n  "b": {\n    "c": "\n  }\n}\n',
        { a: 1, b: { c: '' } },
        [[quote, 3, 10]],
      ],
      [
        'unclosed quote after an escape',
        'a:\n  b: "c \\"d\\"\n    e\n  f: 1\n',
        { a: { b: 'c "d', f: 1 } },
        [
          [quote, 1, 13],
          [content, 2, 4],
        ],
      ],
      [
        'sequence item level with its other entries',
        'a:\n  - b: 1\n    c: 2\n    - b: 3\n    c: 4\n  - b: 5\n',
        { a: [{ b: 1, c: 2 }, { b: 3, c: 4 }, { b: 5 }] },
        [
          [indentation, 3, 4],
          [indentation, 4, 4],
        ],
      ],
      [
        'sequence items indented by both tabs and spaces',
        'a:\n\t- b: 1\n\t\tc: 2\n  - b: 3\n\t\tc: 4\n\t- b: 5\n',
        { a: [{ b: 1, c: 2 }, { b: 3, c: 4 }, { b: 5 }] },
        [
          [indentation, 1, 1],
          [indentation, 2, 2],
          [indentation, 3, 2],
          [indentation, 4, 2],
        ],
      ],
      [
        'entries after a sequence indented by tabs',
        'a:\n  b:\n\t\t- c\n\td: 2\n  e: 3\nf: 1\n',
        { a: { b: ['c'], d: 2, e: 3 }, f: 1 },
        [
          [indentation, 2, 2],
          [indentation, 3, 1],
        ],
      ],
      [
        'entries after an error and a comment',
        'a:\n  b: [1,\n 2]\n# c\n  d: 3\n  e: 4\nf: 5\n',
        { a: { b: null, d: 3, e: 4 }, f: 5 },
        [[content, 1, 5]],
      ],
      [
        'key being typed above a long sequence',
        `a:\n  b\n${'    - c\n'.repeat(200)}  d: 1\n`,
        { a: { b: Array(200).fill('c'), d: 1 } },
        [[colon, 1, 3]],
      ],
      [
        'sequence item between entries below an unrelated tab',
        'x:\n\ty: 1\na:\n  - b: 1\n    - c\n    d: 2\n  - e\n',
        { x: { y: 1 }, a: [{ b: 1, d: 2 }, 'e'] },
        [
          [indentation, 1, 1],
          [item, 4, 4],
        ],
      ],
      [
        'sequence item indented by spaces and tabs',
        'a:\n  - b:\n  \t\t- c\n  - d: 1\n',
        { a: [{ b: ['c'] }, { d: 1 }] },
        [[indentation, 2, 4]],
      ],
      [
        'entries that fit into none of the sequence items above',
        'a:\n  - b: 1\n    - c: 2\n      - d\n    e: 3\n    f: 4\ng: 5\n',
        { a: [{ b: 1 }, { c: 2 }, 'd'], g: 5 },
        [
          [indentation, 2, 4],
          [indentation, 3, 6],
          [content, 4, 4],
        ],
      ],
      [
        'sequence item with a sequence, level with the entries of another one',
        'a:\n  - b: 1\n    c: 2\n    - b: 3\n      d:\n      - x\n    c: 4\n  - e\n',
        { a: [{ b: 1, c: 2 }, { b: 3, d: ['x'], c: 4 }, 'e'] },
        [
          [indentation, 3, 4],
          [indentation, 6, 4],
        ],
      ],
      [
        'entry with a tab after its indentation below a sequence item',
        'a:\n  - b: 1\n    - c\n    \td: 2\n    e: 3\n  - f\n',
        { a: [{ b: 1, d: 2, e: 3 }, 'f'] },
        [
          [item, 2, 4],
          [indentation, 3, 5],
        ],
      ],
      [
        'quoted key being typed above a long sequence',
        `a:\n  "b"\n${'    - c\n'.repeat(40)}  d: 1\n`,
        { a: { b: Array(40).fill('c'), d: 1 } },
        [[colon, 1, 5]],
      ],
      [
        'lines indented deeper than a sequence item with a tab, which continue its scalar',
        'a:\n  \t- b\n    - c\n    - d\ne: 1\n',
        { a: ['b - c - d'], e: 1 },
        [[indentation, 1, 3]],
      ],
      [
        'sequence nested in an item with a tab in its indentation',
        'a:\n  \t\t- b:\n      - c: 1\n    - d: 2\ne: 3\n',
        { a: [{ b: [{ c: 1 }] }, { d: 2 }], e: 3 },
        [[indentation, 1, 4]],
      ],
      [
        'quoted key being typed above long text',
        `"a"\n  - ${'x'.repeat(5000)}\nb: 1\n`,
        { a: ['x'.repeat(5000)], b: 1 },
        [[colon, 0, 3]],
      ],
      [
        'block scalar with dashes in an item with a tab in its indentation',
        'a:\n  \t- |\n    - text\n    - more\ne: 1\n',
        { a: ['- text\n- more\n'], e: 1 },
        [[indentation, 1, 3]],
      ],
      [
        'sequence below a comment in an item with a tab in its indentation',
        'a:\n  \t- # c\n    - d\n    - e\nf: 1\n',
        { a: [['d', 'e']], f: 1 },
        [[indentation, 1, 3]],
      ],
      [
        'key being typed in an item with a tab in its indentation',
        'a:\n\t- tags\n    - x\n\t  other: 1\nf: 1\n',
        { a: [{ tags: ['x'], other: 1 }], f: 1 },
        [
          [indentation, 1, 1],
          [colon, 1, 7],
        ],
      ],
      [
        'nested entries below an unclosed quote',
        'a:\n  b: 1\n  c: "\n    b: 2\n  d: 3\n',
        { a: { b: 1, c: null, d: 3 } },
        [[content, 2, 5]],
      ],
      ['text after a document end marker', 'a: 1\n... b: 2\n', { a: 1 }, [[content, 1, 3]]],
      [
        'nested entries after a flow mapping without its closing bracket',
        'r:\n  p: {a: 1\n    q:\n      t: 1\n    u:\n      t: 2\n  c: 3\nd: 4\n',
        { r: { p: null, c: 3 }, d: 4 },
        [
          [content, 1, 5],
          [comma, 1, 10],
        ],
      ],
      [
        'sequence item on the line of a key',
        'a: - b\nc: d\n',
        { a: null, c: 'd' },
        [['(Error YAML syntax error) Content around it may be missing from the result.', 0, 2]],
      ],
      [
        'keys being typed at the start of the document',
        'ope\ninf\npaths: {}\n',
        { ope: null, inf: null, paths: {} },
        [
          [colon, 0, 3],
          [colon, 1, 3],
        ],
      ],
      [
        'key after another key in a flow mapping',
        'a: {b: c: 1, d: 2}\ne: 3\n',
        { a: { b: null, c: 1, d: 2 }, e: 3 },
        [[comma, 0, 6]],
      ],
    ] as [string, string, unknown, [string, number, number][]][]) {
      for (const [lineBreaks, content] of [
        ['LF', source],
        ['CRLF', source.replaceAll('\n', '\r\n')],
      ]) {
        specify(`should keep all entries given ${name} with ${lineBreaks}`, async function () {
          const parseResult = await adapter.parse(content, { sourceMap: true });

          assert.deepEqual(toValue(parseResult.result), expected);
          assert.lengthOf(parseResult.warnings, 0);
          assert.deepEqual(
            [...parseResult.errors].map((error) => [
              toValue(error),
              error.startLine,
              error.startCharacter,
            ]),
            errors,
          );
        });
      }
    }

    specify('should keep errors in the order of the source', async function () {
      const { errors } = await adapter.parse('a:\n  b\n  c: "x" y\n  d: "z\ne: [1\n');

      assert.deepEqual(
        [...errors].map(({ startLine }) => startLine),
        [1, 2, 3, 4],
      );
    });

    specify('should warn about documents after the first one', async function () {
      const { warnings, errors } = await adapter.parse('a\nb: 1\n---\nc: 2\n');

      assert.lengthOf(warnings, 1);
      assert.lengthOf(errors, 1);
    });

    specify('should serialize it back as valid YAML with preserveStyle', async function () {
      for (const source of [
        'a:\n  b\n  c: 1\n',
        'a: "b\nc: \'d\n',
        'a: @b\nc: `d\n',
        'a: {b: 1\n  c: "d"\n  "e": f}\n',
        'a:\n\tb: 1\n\tc:\n\t\td: 2\n',
      ]) {
        const { result } = await adapter.parse(source, { style: true });
        const written = toYAML(result as ObjectElement, { preserveStyle: true });
        const parseResult = await adapter.parse(written);

        assert.lengthOf(parseResult.errors, 0, written);
        assert.deepEqual(toValue(parseResult.result), toValue(result), written);
      }
    });

    specify('should detect it', async function () {
      const rootField = { key: 'openapi', pattern: /"openapi":"3\.1\.\d+"/ };

      for (const source of [
        'openapi: 3.1.0\ninfo:\n  tit\n  version: b\n',
        'openapi: 3.1.0\ninfo:\n\ttitle: a\n',
        'openapi: "3.1.0\ninfo: {}\n',
      ]) {
        assert.isTrue(await adapter.detect(source), source);
        assert.isTrue(await adapter.detect(source, { rootField }), source);
      }
      assert.isFalse(await adapter.detect('Some text.\nNote: this\n'));
      assert.isFalse(await adapter.detect('{"a" "b"}\n'));
      for (const source of ['@john note: this\n', '`npm i` installs:\n\ntext\n']) {
        assert.isFalse(await adapter.detect(source), source);
        assert.isFalse(await adapter.detect(source, { rootField }), source);
      }
    });
  });

  context('given valid YAML 1.2 similar to recoverable syntax errors', function () {
    for (const [name, source, expected] of [
      ['multi-line plain scalar', 'a:\n  b\n  c\nd: 1\n', { a: 'b c', d: 1 }],
      ['multi-line plain scalar with "-"', 'a:\n  b\n    - c\nd: 1\n', { a: 'b - c', d: 1 }],
      ['comment below a scalar', 'a:\n  b\n  # c: d\ne: 1\n', { a: 'b', e: 1 }],
      ['colons in flow collections', '{a: b:c http://d , e: 1}\n', { a: 'b:c http://d', e: 1 }],
      ['plain scalar with ":"', 'a:\n  b:c\n  http://d\ne: 1\n', { a: 'b:c http://d', e: 1 }],
      ['quoted scalar on its own line', 'a:\n  "b"\nc: 1\n', { a: 'b', c: 1 }],
      ['quoted scalar with a key in it', 'a: "b\n  c: d\n  e"\nf: 1\n', { a: 'b c: d e', f: 1 }],
      [
        'multi-line plain scalar with a line of dashes',
        'a:\n  b\n  - -\n  -\nc: 1\n',
        { a: 'b - - -', c: 1 },
      ],
      ['block scalar with only a tab', 'a:\n  b: |\n\t', { a: { b: '\t\n' } }],
      ['two byte order marks', '\ufeff\ufeffa\n', 'a'],
      ['multi-line plain document', 'a\nb\n', 'a b'],
      ['key that starts with a dash', 'a:\n- b: 1\n  -c: 2\n', { a: [{ b: 1, '-c': 2 }] }],
      ['plain document', 'openapi\n', 'openapi'],
      ['plain document without a final line break', 'openapi', 'openapi'],
      ['plain document after a start marker', '---\na', 'a'],
      ['plain document with a comment', 'a # b\n', 'a'],
      ['quoted document without a final line break', '"a"', 'a'],
      ['value on its own line at the end', 'a:\n  b', { a: 'b' }],
      ['sequence of scalars', '- a\n- "b"\n- c', ['a', 'b', 'c']],
      ['quoted document', '"a"\n---\nb: 1\n', 'a'],
      ['anchor above a mapping', 'a: &x\n  b: 1\n', { a: { b: 1 } }],
      ['tag above a mapping', 'a: !!map\n  b: 1\n', { a: { b: 1 } }],
      ['explicit key', '? "a"\n: b\n? c\n: d\n', { a: 'b', c: 'd' }],
      ['tab after the indentation', 'a:\n  \tb\nc:\n  \t"d: e"\n', { a: 'b', c: 'd: e' }],
      [
        'multi-line scalars in flow collections',
        '{a: b\n  c, d: e\n  f, "g"\n  : [h\n  i, "j"\n  ]}\n',
        { a: 'b c', d: 'e f', g: ['h i', 'j'] },
      ],
      ['multi-line key in a flow mapping', '{a\n  b: c}\n', { 'a b': 'c' }],
      ['comments', 'a:\n  "b"\n  # c: d\ne: [1 # f\n  , 2]\n', { a: 'b', e: [1, 2] }],
    ] as [string, string, unknown][]) {
      specify(`should parse ${name} without an error`, async function () {
        const parseResult = await adapter.parse(source);

        assert.deepEqual(toValue(parseResult.result), expected);
        assert.lengthOf(parseResult.errors, 0);
      });
    }
  });

  context('given YAML 1.2 with syntax error and unrecognized tag', function () {
    specify('should produce syntax error annotation', async function () {
      const parseResult = await adapter.parse('a: "x" y\nb: !custom 1\n');

      assert.deepEqual(toValue(parseResult.result), { a: 'x', b: '1' });
      assert.lengthOf(parseResult.warnings, 1);
      assert.lengthOf(parseResult.errors, 1);
      assert.match(toValue(parseResult.errors.get(0)) as string, /^\(Error YAML syntax error\)/);
    });
  });

  context('given plain scalar with Unicode space characters around it', function () {
    for (const [name, space] of [
      ['non-breaking space', '\u00a0'],
      ['ideographic space', '\u3000'],
      ['line separator', '\u2028'],
    ]) {
      specify(`should keep ${name}`, async function () {
        const source = `a: b${space}\n${space}c: ${space}d # comment\ne: 5${space}\n`;
        const parseResult = await adapter.parse(source);

        assert.deepEqual(toValue(parseResult.result), {
          a: `b${space}`,
          [`${space}c`]: `${space}d`,
          e: `5${space}`,
        });
        assert.deepEqual(
          toValue(parseResult.result),
          toValue((await adapter.parse(source, { strict: true })).result),
        );
      });
    }

    for (const [name, source, expected] of [
      [
        'a multi-line scalar',
        'a: \u00a0b\u00a0\n  \u00a0c\u00a0\n',
        { a: '\u00a0b\u00a0 \u00a0c\u00a0' },
      ],
      ['a flow sequence', '[\u00a0a\u00a0, b\u00a0]\n', ['\u00a0a\u00a0', 'b\u00a0']],
      ['a flow mapping', '{a\u00a0: \u00a0b\u00a0}\n', { 'a\u00a0': '\u00a0b\u00a0' }],
      ['a scalar of nothing else', 'a: \u00a0\n', { a: '\u00a0' }],
    ] as const) {
      specify(`should keep non-breaking spaces in ${name}`, async function () {
        const parseResult = await adapter.parse(source);

        assert.deepEqual(toValue(parseResult.result), expected);
      });
    }

    specify('should drop spaces and tabs', async function () {
      const parseResult = await adapter.parse('a:  b \t\r\nc: \td\t # comment\r\n');

      assert.deepEqual(toValue(parseResult.result), { a: 'b', c: 'd' });
    });

    for (const [name, source, expected] of [
      ['a multi-line scalar', 'a: \t b \t\n \t c \t\n\n', { a: 'b c' }],
      ['a flow sequence', '[ \ta\t , b \t\n ]\n', ['a', 'b']],
      ['a flow mapping', '{ a \t: \tb\t }\n', { a: 'b' }],
    ] as const) {
      specify(`should drop spaces and tabs around ${name}`, async function () {
        const parseResult = await adapter.parse(source);

        assert.deepEqual(toValue(parseResult.result), expected);
      });
    }
  });

  context('given YAML 1.2 with a tag that is not resolved', function () {
    for (const [source, expected, tag] of [
      ['a: !!binary aGk=\n', { a: 'aGk=' }, 'tag:yaml.org,2002:binary'],
      ['a: !!binary |\n  aGk=\n  aGk=\n', { a: 'aGk=\naGk=\n' }, 'tag:yaml.org,2002:binary'],
      ['a: !!timestamp 2024-01-01\n', { a: '2024-01-01' }, 'tag:yaml.org,2002:timestamp'],
      ['a: !!set {x, y}\n', { a: { x: null, y: null } }, 'tag:yaml.org,2002:set'],
      ['a: !!omap [x: 1]\n', { a: [{ x: 1 }] }, 'tag:yaml.org,2002:omap'],
      ['a: !mine "5"\n', { a: '5' }, '!mine'],
      ['a: !mine 5\n', { a: '5' }, '!mine'],
      ['a: !mine\n  b: 1\n', { a: { b: 1 } }, '!mine'],
      ['a: !!int foo\n', { a: 'foo' }, 'tag:yaml.org,2002:int'],
      ['a: !!int "foo"\n', { a: 'foo' }, 'tag:yaml.org,2002:int'],
      ['a: !!bool |\n  foo\n', { a: 'foo\n' }, 'tag:yaml.org,2002:bool'],
      ['a: !mine\n', { a: '' }, '!mine'],
    ] as [string, unknown, string][]) {
      specify(`should keep the value and warn given ${JSON.stringify(source)}`, async function () {
        const { result, annotations } = await adapter.parse(source);

        assert.deepEqual(toValue(result), expected);
        assert.lengthOf(annotations, 1);

        const warning = annotations.get(0)!;
        assert.isTrue(includesClasses(warning, ['warning']));
        assert.include(toValue(warning) as string, `"${tag}"`);
        assert.include(toValue(warning) as string, 'The value is kept as written.');
        assert.strictEqual(warning.startOffset, 3);
      });

      specify(
        `should keep the value in strict mode given ${JSON.stringify(source)}`,
        async function () {
          const { result } = await adapter.parse(source, { strict: true });

          assert.deepEqual(toValue(result), expected);
        },
      );
    }

    specify(
      'should keep strings that are only strings because of the tag in a round trip',
      async function () {
        const source = 'a: !mine 5\nb: !mine null\nc: !mine text\nd: !mine "\\x41"\n';
        const { result } = await adapter.parse(source, { style: true });
        const yaml = toYAML(result!, { preserveStyle: true }) as string;

        assert.strictEqual(yaml, 'a: "5"\nb: "null"\nc: text\nd: "\\x41"\n');
      },
    );

    specify('should not merge an explicit !!merge key in strict mode', async function () {
      const source = 'a: &a {x: 1}\nb:\n  !!merge <<: *a\n';
      const { result } = await adapter.parse(source, { strict: true });

      assert.deepEqual(toValue(result), { a: { x: 1 }, b: { '<<': { x: 1 } } });
    });

    specify('should detect what it parses in strict mode', async function () {
      assert.isTrue(await adapter.detect('a: !!timestamp foo\n', { strict: true }));
      assert.isTrue(await adapter.detect('a: !!set {x: 1}\n', { strict: true }));
    });

    specify('should not warn about tags of discarded documents', async function () {
      const { warnings } = await adapter.parse('a: 1\n---\nb: !mine 2\n');

      assert.lengthOf(warnings, 1);
    });

    specify('should resolve the tags of the JSON schema without warning', async function () {
      const source =
        'a: !!int 5\nb: !!str 5\nc: !!null null\nd: !!bool true\ne: ! 5\nf: !!null\ng: !!str\n';
      const { result, annotations } = await adapter.parse(source);

      assert.deepEqual(toValue(result), { a: 5, b: '5', c: null, d: true, e: '5', f: null, g: '' });
      assert.lengthOf(annotations, 0);
    });
  });

  // https://github.com/speclynx/apidom/issues/651
  context('given duplicate keys', function () {
    for (const [source, expected, name, offset] of [
      ['a: 1\na: 2\n', { a: 2 }, 'a', 5],
      ['{ a: 1, "a": 2 }\n', { a: 2 }, 'a', 8],
      ['{ a, a }\n', { a: null }, 'a', 5],
      ['a:\n  b: 1\n  b: 2\n', { a: { b: 2 } }, 'b', 12],
      ['200: a\n"200": b\n', { 200: 'b' }, '200', 7],
      ['- a: 1\n  a: 2\n', [{ a: 2 }], 'a', 9],
      ['null: 1\n"": 2\n', { '': 2 }, '', 8],
    ] as [string, unknown, string, number][]) {
      specify(
        `should keep the members and warn given ${JSON.stringify(source)}`,
        async function () {
          const { result, annotations } = await adapter.parse(source);

          assert.deepEqual(toValue(result), expected);
          assert.lengthOf(annotations, 1);

          const warning = annotations.get(0)!;
          assert.isTrue(includesClasses(warning, ['warning']));
          assert.strictEqual(toValue(warning), `Duplicate key "${name}".`);
          assert.strictEqual(warning.startOffset, offset);
        },
      );
    }

    specify('should warn about every repetition', async function () {
      const { result, warnings } = await adapter.parse('a: 1\na: 2\na: 3\n');

      assert.lengthOf(result as ObjectElement, 3);
      assert.lengthOf(warnings, 2);
    });

    specify('should locate the warning at the key only', async function () {
      const { annotations } = await adapter.parse('? a\n: 1\n? a\n: 2\n');

      assert.lengthOf(annotations, 1);
      assert.strictEqual(annotations.get(0)!.startOffset, 10);
      assert.strictEqual(annotations.get(0)!.endOffset, 11);
    });

    specify('should not compare keys that are sequences or mappings', async function () {
      const { annotations } = await adapter.parse('? [a]\n: 1\n? [b]\n: 2\n? {c: 1}\n: 3\n');

      assert.lengthOf(annotations, 0);
    });

    specify('should not warn about the same key in different mappings', async function () {
      const { annotations } = await adapter.parse('a: {b: 1}\nb: {b: 1}\nc: [b: 1, b: 2]\n');

      assert.lengthOf(annotations, 0);
    });
  });

  // https://github.com/speclynx/apidom/issues/652
  context('given an alias and its anchor', function () {
    for (const [source, expected, name, offset] of [
      ['b: *x\n', { b: '*x' }, 'x', 3],
      ['- *x\n', ['*x'], 'x', 2],
      ['{ *x }\n', { '*x': null }, 'x', 2],
      ['a: &y 1\nb: *x\n', { a: 1, b: '*x' }, 'x', 11],
      ['a: *x\nb: &x 1\n', { a: '*x', b: 1 }, 'x', 3],
    ] as [string, unknown, string, number][]) {
      specify(
        `should warn about a missing anchor given ${JSON.stringify(source)}`,
        async function () {
          const { result, annotations } = await adapter.parse(source);

          assert.deepEqual(toValue(result), expected);
          assert.lengthOf(annotations, 1);

          const warning = annotations.get(0)!;
          assert.isTrue(includesClasses(warning, ['warning']));
          assert.strictEqual(
            toValue(warning),
            `Alias "*${name}" has no anchor before it. It is kept as text.`,
          );
          assert.strictEqual(warning.startOffset, offset);
        },
      );
    }

    for (const source of [
      'a: &x 1\nb: *x\n',
      '&x a: 1\nb: *x\n',
      'a: &x\nb: *x\n',
      'a: &x\n  b: 1\nc: *x\n',
      'a: &x\n  b: *x\n',
      '[&x {a: 1}, *x]\n',
      'a: &x |\n  text\nb: *x\n',
      'a: "*x"\n',
    ]) {
      specify(`should not warn given ${JSON.stringify(source)}`, async function () {
        const { annotations } = await adapter.parse(source);

        assert.lengthOf(annotations, 0);
      });
    }
  });

  context('given double-quoted scalar continuing on an unindented line', function () {
    specify('should produce syntax error annotation', async function () {
      const parseResult = await adapter.parse('root: "a\nb"\n');

      assert.match(toValue(parseResult.errors.get(0)) as string, /^\(Error YAML syntax error\)/);
    });
  });

  context('given key starting with a dash after unindented sequence', function () {
    specify('should parse it as key', async function () {
      const parseResult = await adapter.parse('a:\n- x\n--flag: y\n');

      assert.lengthOf(parseResult.errors, 0);
      assert.deepEqual(toValue(parseResult.result), { a: ['x'], '--flag': 'y' });
    });
  });

  context('given non-specific tag before a flow indicator', function () {
    specify('should parse it as empty node', async function () {
      const parseResult = await adapter.parse('[!, a]\n');

      assert.lengthOf(parseResult.errors, 0);
      assert.lengthOf(parseResult.result as ArrayElement, 2);
    });
  });

  context('given valid YAML 1.2 with unrecognized tag', function () {
    specify('should keep the value and produce a warning annotation', async function () {
      const unknownTagSpec = 'prop: !!unknowntag value';
      const { result, warnings } = await adapter.parse(unknownTagSpec);
      const warning = warnings.get(0)!;

      assert.deepEqual(toValue(result), { prop: 'value' });
      assert.strictEqual(
        toValue(warning),
        'Tag "tag:yaml.org,2002:unknowntag" was not recognized. The value is kept as written.',
      );
      assert.deepEqual([warning.startLine, warning.startCharacter, warning.startOffset], [0, 6, 6]);
      assert.deepEqual([warning.endLine, warning.endCharacter, warning.endOffset], [0, 18, 18]);
    });
  });

  context('given valid YAML 1.2 with node content failing constraints imposed by tag', function () {
    specify('should keep the value and produce a warning annotation', async function () {
      const unknownTagSpec = 'prop: !!int value';
      const { result, warnings } = await adapter.parse(unknownTagSpec);
      const warning = warnings.get(0)!;

      assert.deepEqual(toValue(result), { prop: 'value' });
      assert.strictEqual(
        toValue(warning),
        'Node couldn\'t be resolved against the tag "tag:yaml.org,2002:int". The value is kept as written.',
      );
      assert.deepEqual([warning.startLine, warning.startCharacter, warning.startOffset], [0, 6, 6]);
      assert.deepEqual([warning.endLine, warning.endCharacter, warning.endOffset], [0, 11, 11]);
    });
  });

  // https://github.com/speclynx/apidom/issues/617
  context('given an alias', function () {
    specify('should analyze alias as string', async function () {
      const result = await adapter.parse('*alias');
      assert.isTrue(isStringElement(result.result));
      assert.strictEqual(toValue(result.result), '*alias');
    });

    specify('should analyze alias as mapping value', async function () {
      const result = await adapter.parse('d: &a x\ne: *a\n');
      assert.deepEqual(toValue(result.result), { d: 'x', e: '*a' });
    });

    specify('should analyze alias as sequence item', async function () {
      const result = await adapter.parse('- *a\n- 1\n');
      assert.deepEqual(toValue(result.result), ['*a', 1]);
    });

    specify('should analyze alias in flow mapping', async function () {
      const result = await adapter.parse('{a: *x}\n');
      assert.deepEqual(toValue(result.result), { a: '*x' });
    });

    specify('should generate source map for alias', async function () {
      const result = await adapter.parse('d: &a x\ne: *a\n', { sourceMap: true });
      const e = (result.result as ObjectElement).get('e') as StringElement;
      assert.strictEqual(e.startOffset, 11);
      assert.strictEqual(e.endOffset, 13);
    });
  });

  context('given single-quote scalar containing only space characters', function () {
    specify('should parse all space characters', async function () {
      const result = await adapter.parse("' '");
      const expected = toValue(result) as string[];
      assert.strictEqual(expected[0], ' ');
    });
  });

  // https://github.com/speclynx/apidom/issues/625
  context('given single-quote scalar with escaped single quotes', function () {
    specify('should unescape single quote', async function () {
      const result = await adapter.parse("title: 'The user''s phone number'\n");
      const { title } = toValue(result.result) as { title: string };
      assert.strictEqual(title, "The user's phone number");
    });

    specify('should unescape every escaped single quote', async function () {
      const result = await adapter.parse("a: '''x'''''\n");
      const { a } = toValue(result.result) as { a: string };
      assert.strictEqual(a, "'x''");
    });

    specify('should unescape single quote in multi-line scalar', async function () {
      const result = await adapter.parse("a: 'it''s\n  two lines'\n");
      const { a } = toValue(result.result) as { a: string };
      assert.strictEqual(a, "it's two lines");
    });

    specify('should unescape single quote in mapping key', async function () {
      const result = await adapter.parse("'it''s': v\n");
      assert.deepEqual(toValue(result.result), { "it's": 'v' });
    });

    specify('should serialize back without doubling escapes', async function () {
      const result = await adapter.parse("title: 'The user''s phone number'\n", { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, "title: 'The user''s phone number'\n");
    });
  });

  // https://github.com/speclynx/apidom/issues/643
  context('given flow mapping entry without ":"', function () {
    specify('should parse it as key with empty value', async function () {
      const result = await adapter.parse('{ a, b: 1, "c" }\n');
      assert.deepEqual(toValue(result.result), { a: null, b: 1, c: null });
    });

    specify('should parse it in nested flow mapping', async function () {
      const result = await adapter.parse('x: { a: { b } }\n');
      assert.deepEqual(toValue(result.result), { x: { a: { b: null } } });
    });

    specify('should parse tagged, anchored, aliased and commented keys', async function () {
      const result = await adapter.parse('{ !!str a, &x b, *x, c # comment\n, d, }\n');
      assert.deepEqual(toValue(result.result), { a: null, b: null, '*x': null, c: null, d: null });
    });

    specify('should parse collection key', async function () {
      const result = await adapter.parse('{ [a] }\n');
      const [member] = (result.result as ObjectElement).content as unknown as MemberElement[];

      assert.deepEqual(toValue(member.key), ['a']);
      assert.isNull(toValue(member.value));
    });

    specify('should mark the value as empty node', async function () {
      const result = await adapter.parse('{ a }\n', { sourceMap: true });
      const member = (result.result as ObjectElement).getMember('a') as MemberElement;
      const value = member.value as NullElement;

      assert.isTrue(isNullElement(value));
      assert.deepEqual([...value.classes].map(String), ['yaml-e-node', 'yaml-e-scalar']);
      assert.deepEqual([member.startOffset, member.endOffset], [2, 3]);
      assert.deepEqual([value.startOffset, value.endOffset], [3, 3]);
    });

    specify('should serialize it back with empty value', async function () {
      const result = await adapter.parse('{ a, b: 1 }\n', { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, '{ a:, b: 1 }\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/644
  context('given single pair in flow sequence', function () {
    specify('should parse it as mapping', async function () {
      const result = await adapter.parse('[a: 1, b, ? c : 2, ? d]\n');
      assert.deepEqual(toValue(result.result), [{ a: 1 }, 'b', { c: 2 }, { d: null }]);
    });

    specify('should parse it in nested flow collections', async function () {
      const result = await adapter.parse('x: [a: [b: 1], c: {d: 2}]\n');
      assert.deepEqual(toValue(result.result), { x: [{ a: [{ b: 1 }] }, { c: { d: 2 } }] });
    });

    specify('should serialize it back as single pair', async function () {
      const source = 'x: [a: 1, b, "c": 2]\ny: [ d: 3 ]\n';
      const result = await adapter.parse(source, { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, 'x: [a: 1, b, "c": 2]\ny: [d: 3]\n');
    });

    specify('should keep comment of single pair', async function () {
      const source = '[\n  a: 1, # c\n  b\n]\n';
      const result = await adapter.parse(source, { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, source);
    });
  });

  // https://github.com/speclynx/apidom/issues/568
  context('given block scalar serialized back with preserveStyle', function () {
    specify('should write folded lines back as written', async function () {
      const source =
        'description: >-\n  Information required to execute a payment transaction against this account.\n  If response contains `ACCOUNT_NUMBER` identifiers which are not masked this is sensitive data\n';
      const result = await adapter.parse(source, { style: true });
      assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), source);
    });

    specify('should write indentation indicator and leading empty line back', async function () {
      const source =
        'a:\n  description: |2-\n\n      A decision.\n\n      `approved` - text\n  b: 1\n';
      const result = await adapter.parse(source, { style: true });
      assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), source);
    });

    specify('should write keep chomping before next key back', async function () {
      const source = 'd: |+\n  a\n\n\nb: 1\n';
      const result = await adapter.parse(source, { style: true });
      assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), source);
    });

    specify(
      'should write block scalars in a sequence back with wider indentation',
      async function () {
        const source =
          'k:\n    - >-\n        long\n        text\n    - |2-\n          lead\n        x\n';
        const result = await adapter.parse(source, { style: true });
        assert.strictEqual(toYAML(result.result!, { preserveStyle: true, indent: 4 }), source);
        assert.strictEqual(
          toYAML(result.result!, { preserveStyle: true }),
          'k:\n  - >-\n      long\n      text\n  - |2-\n        lead\n      x\n',
        );
      },
    );

    // https://github.com/speclynx/apidom/issues/664
    specify(
      'should write indentation indicator of changed and tagged mapping values',
      async function () {
        const result = await adapter.parse('a:\n    k: x\n', { style: true });
        const a = (result.result as ObjectElement).get('a') as ObjectElement;
        a.get('k')!.content = '  lead\nx\n';
        const tagged = new StringElement('  lead\nx\n');
        tagged.style = { yaml: { tag: '!!str' } };
        a.set('t', tagged);
        assert.strictEqual(
          toYAML(result.result!, { preserveStyle: true }),
          'a:\n    k: |4\n          lead\n        x\n    t: !!str |4\n          lead\n        x\n',
        );
      },
    );

    specify('should write indentation indicator of mapping value back', async function () {
      const source =
        'a:\n    k: >4-\n          lead\n        x\n    s:\n        - |2\n            lead\n          x\n';
      const result = await adapter.parse(source, { style: true });
      assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), source);
    });

    specify('should write top-level block scalar moved under a key', async function () {
      const result = await adapter.parse('--- |\nfoo\nbar\n', { style: true });
      const yaml = toYAML(new ObjectElement({ a: result.result }), { preserveStyle: true });
      assert.strictEqual(yaml, 'a: |\n  foo\n  bar\n');
    });

    specify('should refold a changed value', async function () {
      const result = await adapter.parse('d: >-\n  short\n  text\n', { style: true });
      (result.result as ObjectElement).set('d', 'changed');
      (result.result as ObjectElement).get('d')!.style = { yaml: { scalarStyle: 'Folded' } };
      assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), 'd: >-\n  changed\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/681
  context(
    'given block scalar followed by empty lines serialized back with preserveStyle',
    function () {
      const roundTrip = async (source: string): Promise<string> => {
        const result = await adapter.parse(source, { style: true });
        const yaml = toYAML(result.result!, { preserveStyle: true });
        assert.deepEqual(parseYAML(yaml), parseYAML(source));
        return yaml;
      };

      specify('should not write empty lines after clip and strip blocks', async function () {
        for (const [source, expected] of [
          ['a:\n  b: |\n    x\n    y\n\n  c: 1\n', 'a:\n  b: |\n    x\n    y\n  c: 1\n'],
          ['a:\n  b: >-\n    x\n  \n\n  c: 1\n', 'a:\n  b: >-\n    x\n  c: 1\n'],
          ['a:\r\n  b: |\r\n    x\r\n\r\n  c: 1\r\n', 'a:\r\n  b: |\r\n    x\r\n  c: 1\r\n'],
          ['- |\n  x\n\n\n- 1\n', '- |\n  x\n- 1\n'],
          ['|\n  x\n\n\n', '|\n  x\n'],
          ['a: !!str |\n  x\n\nb: 1\n', 'a: !!str |\n  x\nb: 1\n'],
          ['a: |\n  x\n\n# c\nb: 1\n', 'a: |\n  x\n# c\nb: 1\n'],
          ['a: |\n\nb: 1\n', 'a: |\nb: 1\n'],
          ['a: |\n  x\n   \n\nb: 1\n', 'a: |\n  x\n   \nb: 1\n'],
        ]) {
          assert.strictEqual(await roundTrip(source), expected);
        }
      });

      specify('should write empty lines after keep blocks', async function () {
        for (const source of [
          'a:\n  b: |+\n    x\n\n  c: 1\n',
          'a: >+\n  x\n\n\nb: 1\n',
          'a: |+2\n   x\n\nb: 1\n',
          'a: |2+\n   x\n\nb: 1\n',
          'a: |+\r\n  x\r\n\r\nb: 1\r\n',
        ]) {
          assert.strictEqual(await roundTrip(source), source);
        }
      });
    },
  );

  // https://github.com/speclynx/apidom/issues/663
  context('given flow scalar serialized back with preserveStyle', function () {
    const long = 'word '.repeat(20).trim();

    specify('should write long flow scalars back as written', async function () {
      for (const source of [
        `a: ${long}\n`,
        `a: '${long} it''s'\n`,
        `a: "${long} \\t"\n`,
        `'${long}': 1\n`,
      ]) {
        const result = await adapter.parse(source, { style: true });
        assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), source);
      }
    });

    specify('should write line breaks back re-indented', async function () {
      const result = await adapter.parse('a: multi\n    line\n\n     more\n', { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, 'a: multi\n  line\n\n  more\n');
    });

    specify('should write text that has another value where written from value', async function () {
      const result = await adapter.parse('a: x, y\nb: [1]\n', { style: true });
      const root = result.result as ObjectElement;
      (root.get('b') as ArrayElement).push(root.get('a'));
      assert.strictEqual(toYAML(root, { preserveStyle: true }), 'a: x, y\nb: [1, "x, y"]\n');
    });

    specify('should write multi-line key from value', async function () {
      for (const [source, expected] of [
        ["? 'a\n  b'\n: v\n", "'a b': v\n"],
        ['- ? a\n    b\n  : c\n', '- a b: c\n'],
        ["[ ? 'x\n  y' : z ]\n", "[ 'x y': z ]\n"],
      ]) {
        const result = await adapter.parse(source, { style: true });
        assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), expected);
      }
    });

    specify('should refold a changed value', async function () {
      const result = await adapter.parse('d: a long text\n', { style: true });
      (result.result as ObjectElement).get('d')!.content = long;
      assert.strictEqual(
        toYAML(result.result!, { preserveStyle: true }),
        'd: word word word word word word word word word word word word word word word\n  word word word word word\n',
      );
    });
  });

  // https://github.com/speclynx/apidom/issues/662
  context('given compact block sequence serialized back with preserveStyle', function () {
    specify('should write sequences at their key column back', async function () {
      for (const source of [
        'servers:\n- url: a\n- url: b\n',
        'a:\n  b:\n  - 1\n',
        'a:\n- - 1\n  - 2\n',
        'a:\n  - 1\n',
      ]) {
        const result = await adapter.parse(source, { style: true });
        assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), source);
      }
    });

    specify('should prefer indentSeq option', async function () {
      const result = await adapter.parse('a:\n- 1\n', { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true, indentSeq: true });
      assert.strictEqual(yaml, 'a:\n  - 1\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/674
  context('given CRLF line breaks serialized back with preserveStyle', function () {
    specify('should write CRLF line breaks back', async function () {
      const source = '# c\r\na: "x\\ny" # d\r\nb: >-\r\n  long\r\n  text\r\nc:\r\n- 1\r\n';
      const result = await adapter.parse(source, { style: true });
      assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), source);
    });

    specify('should write line break of first line for mixed line breaks', async function () {
      const result = await adapter.parse('a: 1\r\nb: 2\n', { style: true });
      assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), 'a: 1\r\nb: 2\r\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/660
  context('given comment after nested collection serialized back with preserveStyle', function () {
    specify(
      'should write comments ending the document back as document comment',
      async function () {
        for (const [source, expected] of [
          ['a:\n  b: 1\n# c\n', 'a:\n  b: 1\n\n# c\n'],
          ['- a:\n    b: 1\n# c\n# d\n', '- a:\n    b: 1\n\n# c\n# d\n'],
          ['a:\n  b:\n    c: 1\n# d\n---\nz\n', 'a:\n  b:\n    c: 1\n\n# d\n'],
        ]) {
          const result = await adapter.parse(source, { style: true });
          assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), expected);
        }
      },
    );
  });

  // https://github.com/speclynx/apidom/issues/645
  context('given comment after root node serialized back with preserveStyle', function () {
    specify('should write comment on the same line back', async function () {
      for (const source of ['a # c\n', '"a" # c\n', '!!str # c\n', '[a] # c\n', '{a: 1} # c\n']) {
        const result = await adapter.parse(source, { style: true });
        assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), source);
      }
    });

    specify('should write comments before, on and after the root line back', async function () {
      const result = await adapter.parse('# top\n[a] # c\n# d\n# e\n', { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, '# top\n[a] # c\n\n# d\n# e\n');
    });

    specify('should write comments around explicit document markers back', async function () {
      const result = await adapter.parse('---\n# x\na # c\n...\n', { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, '# x\na # c\n');
    });

    specify('should write comment on a later line back as document comment', async function () {
      const result = await adapter.parse('a # c\n# after\n', { style: true });
      assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), 'a # c\n\n# after\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/668
  context('given alias serialized back with preserveStyle', function () {
    specify('should write aliases back', async function () {
      for (const source of [
        'a: &x y\nb: *x # c\nc: &m {k: 1}\nd: *m\n',
        '- &a x\n- [*a]\n',
        '&k a: 1\n*k : 2\n',
        'a: &x\nb: *x\n',
      ]) {
        const result = await adapter.parse(source, { style: true });
        assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), source);
      }
    });

    specify('should write alias text when its anchor is not written before it', async function () {
      for (const [source, expected] of [
        ['b: *x\na: &x y\n', 'b: "*x"\na: &x y\n'],
        ['a: &x 1\nb: &x 2\nc: *x\n', 'a: &x 1\nb: 2\nc: "*x"\n'],
      ]) {
        const result = await adapter.parse(source, { style: true });
        assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), expected);
      }
    });

    specify('should write changed value', async function () {
      const result = await adapter.parse('a: &x y\nb: *x\n', { style: true });
      (result.result as ObjectElement).get('b')!.content = 'z';
      assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), 'a: &x y\nb: z\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/639
  context('given anchor serialized back with preserveStyle', function () {
    specify('should write anchors back', async function () {
      const source = 'a: &x 1\n&k b: &m\n  c: &s [1]\nd: &q "q"\ne: &t |\n  t\n';
      const result = await adapter.parse(source, { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, source);
    });

    specify('should write anchors in flow collections and with tags back', async function () {
      const source = 'a: &m !!map {b: &x 1, c: &y [&z 2]}\n&k : v\n';
      const result = await adapter.parse(source, { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, source);
    });

    specify('should write anchors of empty nodes back', async function () {
      const source = 'a: &x\nb: &y !!str\nc:\n  - &z\n';
      const result = await adapter.parse(source, { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, source);
    });
  });

  // https://github.com/speclynx/apidom/issues/641
  context('given comment after block scalar', function () {
    specify('should not include less indented comment after CRLF line breaks', async function () {
      const result = await adapter.parse('a: |\r\n    a\r\n  # c\r\nb: 1\r\n');
      assert.deepEqual(toValue(result.result), { a: 'a\n', b: 1 });
    });

    specify('should not include less indented comment after leading empty line', async function () {
      const result = await adapter.parse('- |\n\n  y\n # t\n- z\n');
      assert.deepEqual(toValue(result.result), ['\ny\n', 'z']);
    });

    specify('should not include column 0 comment after top-level indicator', async function () {
      const result = await adapter.parse('|1\n  a\n# c\n');
      assert.strictEqual(toValue(result.result), ' a\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/626
  context('given block scalar with header comment and deeper content', function () {
    specify('should parse it at top level', async function () {
      const result = await adapter.parse('>- # c\n     y\n');

      assert.lengthOf(result.annotations, 0);
      assert.strictEqual(toValue(result.result), 'y');
    });

    specify('should parse it as sequence item and mapping value', async function () {
      const result = await adapter.parse('- > # c\n     y\n- d: | # c\n        z\n');

      assert.lengthOf(result.annotations, 0);
      assert.deepEqual(toValue(result.result), ['y\n', { d: 'z\n' }]);
    });
  });

  // https://github.com/speclynx/apidom/issues/648
  context('given explicit flow pair without value', function () {
    specify('should parse it as key with empty value', async function () {
      const result = await adapter.parse('{ ? a, b: 1, ? c }\n');

      assert.lengthOf(result.annotations, 0);
      assert.deepEqual(toValue(result.result), { a: null, b: 1, c: null });
    });

    specify('should parse it in flow sequence', async function () {
      const result = await adapter.parse('[ ? a ]\n');

      assert.lengthOf(result.annotations, 0);
      assert.isTrue(isArrayElement(result.result));
    });
  });

  // https://github.com/speclynx/apidom/issues/631
  context('given empty node', function () {
    const source = 'a:\nb: !!null\nc: !<tag:yaml.org,2002:null>\nd: !!str\ne: !\nf: !!int\ng: ""\n';

    specify('should serialize untagged and null-tagged ones to null', async function () {
      const result = await adapter.parse(source);
      assert.deepEqual(toValue(result.result), {
        a: null,
        b: null,
        c: null,
        d: '',
        e: '',
        f: '',
        g: '',
      });
    });

    specify('should mark only untagged and null-tagged ones as empty nodes', async function () {
      const result = await adapter.parse(source);
      const marked = (result.result as ObjectElement)
        .keys()
        .filter((key) =>
          includesClasses((result.result as ObjectElement).get(key as string)!, ['yaml-e-node']),
        );
      assert.deepEqual(marked, ['a', 'b', 'c']);
    });

    // https://github.com/speclynx/apidom/issues/694
    specify('should parse untagged and null-tagged ones as NullElement', async function () {
      const result = await adapter.parse(source);
      const nulls = (result.result as ObjectElement)
        .keys()
        .filter((key) => isNullElement((result.result as ObjectElement).get(key as string)));
      assert.deepEqual(nulls, ['a', 'b', 'c']);
    });

    // https://github.com/speclynx/apidom/issues/694
    specify('should parse it as NullElement in sequences and flow mappings', async function () {
      const sequence = await adapter.parse('- \n- a\n');
      const flowMapping = await adapter.parse('{ a: , b: 1 }\n');

      assert.isTrue(isNullElement((sequence.result as ArrayElement).get(0)));
      assert.isTrue(isNullElement((flowMapping.result as ObjectElement).get('a')));
    });

    specify('should keep tag and anchor of a NullElement', async function () {
      const result = await adapter.parse('a: !!null &x\n', { style: true });
      const value = (result.result as ObjectElement).get('a')!;

      assert.isTrue(isNullElement(value));
      assert.isTrue(includesClasses(value, ['yaml-e-node', 'yaml-e-scalar']));
      assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), 'a: &x !!null\n');
    });

    specify('should write it as null without preserveStyle', async function () {
      const result = await adapter.parse('a:\nb:\n  - \n');
      assert.strictEqual(toYAML(result.result!), 'a: null\nb:\n  - null\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/631
  context('given empty node serialized back with preserveStyle', function () {
    specify('should write it back empty', async function () {
      const result = await adapter.parse('a:\nb:   \nc:\n  - \n', { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, 'a:\nb:\nc:\n  - \n');
    });

    specify('should write it back empty after its tag', async function () {
      const source = 'a: !!null\nb: !!str\nc: !\nd:\n  - !!str\n';
      const result = await adapter.parse(source, { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, source);
    });
  });

  // https://github.com/speclynx/apidom/issues/694
  context('given empty node as mapping key', function () {
    const sources = [': a\n', '{ : a }\n', '? \n: a\n', ':\n'];

    specify('should mark it as empty key', async function () {
      for (const source of sources) {
        const result = await adapter.parse(source);
        const [member] = (result.result as ObjectElement).content as unknown as MemberElement[];
        assert.isTrue(
          includesClasses(member.key!, ['yaml-e-node', 'yaml-e-scalar', 'yaml-e-key']),
          source,
        );
      }
    });

    specify('should not mark empty value as empty key', async function () {
      const result = await adapter.parse(':\n');
      const [member] = (result.result as ObjectElement).content as unknown as MemberElement[];
      assert.isFalse(includesClasses(member.value!, ['yaml-e-key']));
      assert.isNull(toValue(member.value));
    });

    specify('should serialize it to the empty string', async function () {
      for (const source of sources) {
        const result = await adapter.parse(source);
        const [member] = (result.result as ObjectElement).content as unknown as MemberElement[];
        assert.strictEqual(toValue(member.key), '', source);
      }
    });

    specify('should write it back empty with preserveStyle', async function () {
      for (const source of [': a\n', '{ : a }\n', ':\n']) {
        const result = await adapter.parse(source, { style: true });
        assert.strictEqual(toYAML(result.result!, { preserveStyle: true }), source);
      }
    });

    specify('should write it as "" without preserveStyle', async function () {
      const result = await adapter.parse(': a\n');
      assert.strictEqual(toYAML(result.result!), '"": a\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/639
  context('given explicit tag serialized back with preserveStyle', function () {
    specify('should write tags of scalars and collections back', async function () {
      const source = 'a: !!int 1\nb: !!map {c: 1}\nd: !!seq\n  - 1\n';
      const result = await adapter.parse(source, { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, source);
    });

    specify('should write str tag back without quoting value', async function () {
      const source = 'a: !!str 1\nb: ! true\nc: !<tag:yaml.org,2002:str> null\n';
      const result = await adapter.parse(source, { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, source);
    });

    specify('should keep flow sequence with tagged first item unpadded', async function () {
      const source = 'a: [!!str 1, b]\nc: [!!str]\n';
      const result = await adapter.parse(source, { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, source);
    });

    specify('should keep flow sequence with tagged first item padded', async function () {
      const source = 'a: [ !!str 1, b ]\nc: [ !!str ]\n';
      const result = await adapter.parse(source, { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, source);
    });

    specify('should keep space between tag of empty key and colon', async function () {
      const source = '!!str : a\nb: {!!str : 1}\n';
      const result = await adapter.parse(source, { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, source);
    });

    specify('should not write non-specific tag of quoted scalar', async function () {
      const result = await adapter.parse('a: ! "1"\n', { style: true });
      const yaml = toYAML(result.result!, { preserveStyle: true });
      assert.strictEqual(yaml, 'a: "1"\n');
    });
  });

  context('given double-quote scalar containing only space characters', function () {
    specify('should parse all space characters', async function () {
      const result = await adapter.parse('" "');
      const expected = toValue(result) as string[];
      assert.strictEqual(expected[0], ' ');
    });
  });

  // https://github.com/speclynx/apidom/issues/628
  context('given multi-line flow scalar', function () {
    specify('should turn whitespace-only line into line break', async function () {
      const result = await adapter.parse('k: Line one.\n  \n  Line two.\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, 'Line one.\nLine two.');
    });

    specify('should drop trailing space before line break', async function () {
      const result = await adapter.parse('k: Line one. \n  Line two.\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, 'Line one. Line two.');
    });

    specify('should keep empty line after whitespace-only line', async function () {
      const result = await adapter.parse('k: Line one.\n  \n\n  Line two.\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, 'Line one.\n\nLine two.');
    });

    specify('should drop trailing tab in single-quoted style', async function () {
      const result = await adapter.parse("k: 'Line one.\t\n  Line two.'\n");
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, 'Line one. Line two.');
    });

    specify('should keep escaped space before line break', async function () {
      const result = await adapter.parse('k: "Line one.\\ \n  Line two."\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, 'Line one.  Line two.');
    });

    specify('should keep escaped tab after escaped line feed', async function () {
      const result = await adapter.parse('k: "\\n\\tLine one."\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, '\n\tLine one.');
    });

    specify('should join lines at escaped line break', async function () {
      const result = await adapter.parse('k: "Line one.\\\n    Line two."\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, 'Line one.Line two.');
    });

    specify('should fold empty line after escaped line break', async function () {
      const result = await adapter.parse('k: "Line one.\\\n\n  Line two."\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, 'Line one. Line two.');
    });

    specify('should not treat escaped backslash as escaped line break', async function () {
      const result = await adapter.parse('k: "Line one.\\\\\n  Line two."\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, 'Line one.\\ Line two.');
    });

    specify('should fold long white space run in linear time', async function () {
      const result = await adapter.parse(`k: "a${' '.repeat(200000)}b"\n`);
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k.length, 200002);
    });

    specify('should fold scalars in flow sequence', async function () {
      const result = await adapter.parse(
        'k: [Line one. \n  Line two., "Line three. \n  Line four."]\n',
      );
      assert.deepEqual(toValue(result.result), {
        k: ['Line one. Line two.', 'Line three. Line four.'],
      });
    });

    specify('should fold scalar in flow mapping', async function () {
      const result = await adapter.parse("{k: 'Line one.\n\n  Line two.'}\n");
      assert.deepEqual(toValue(result.result), { k: 'Line one.\nLine two.' });
    });

    specify('should fold explicit key', async function () {
      const result = await adapter.parse('? "Line one. \n  Line two."\n: v\n');
      assert.deepEqual(toValue(result.result), { 'Line one. Line two.': 'v' });
    });

    specify('should fold sequence item', async function () {
      const result = await adapter.parse('- Line one. \n  Line two.\n');
      assert.deepEqual(toValue(result.result), ['Line one. Line two.']);
    });

    specify('should fold with CRLF line breaks', async function () {
      const result = await adapter.parse('k: "Line one. \r\n  \r\n  Line two."\r\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, 'Line one.\nLine two.');
    });

    specify('should fold around hex and unicode escapes', async function () {
      const result = await adapter.parse('k: "\\x41 \n  \\u00e9"\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, 'A é');
    });
  });

  // https://github.com/speclynx/apidom/issues/635
  context('given double-quoted escape sequences', function () {
    specify('should decode YAML-only escapes', async function () {
      const result = await adapter.parse('k: "\\a\\e\\N\\_\\L\\P"\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, '\x07\x1b\u0085\u00a0\u2028\u2029');
    });

    specify('should decode 8-digit unicode escape', async function () {
      const result = await adapter.parse('k: "\\U0001F600"\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, '😀');
    });

    specify('should decode escapes shared with JavaScript', async function () {
      const result = await adapter.parse(
        'k: "\\0\\b\\t\\n\\v\\f\\r\\ \\"\\/\\\\\\x41\\u00e9\\uD83D\\uDE00"\n',
      );
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, '\0\b\t\n\v\f\r "/\\Aé😀');
    });

    specify('should decode escaped tab', async function () {
      const result = await adapter.parse('k: "a\\\tb"\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, 'a\tb');
    });

    specify('should decode null escape followed by digit', async function () {
      const result = await adapter.parse('k: "\\01"\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, '\x001');
    });

    specify('should not decode escape after escaped backslash', async function () {
      const result = await adapter.parse('k: "\\\\n\\\\U0001F600\\\\\\x41"\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, '\\n\\U0001F600\\A');
    });

    specify('should decode escapes next to folded and escaped line breaks', async function () {
      const result = await adapter.parse('k: "\\e\n  \\N\\\n  \\_\n\n  \\L"\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, '\x1b \u0085\u00a0\n\u2028');
    });

    specify('should keep out of range unicode escape', async function () {
      const result = await adapter.parse('k: "\\U00110000"\n');
      const { k } = toValue(result.result) as { k: string };
      assert.strictEqual(k, '\\U00110000');
    });
  });

  // https://github.com/speclynx/apidom/issues/610
  context('given block scalar with indentation indicator before chomping indicator', function () {
    specify('should apply both indicators to literal style', async function () {
      const result = await adapter.parse('d: |2-\n  Line one.\n  Line two.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\nLine two.');
    });

    specify('should apply both indicators with leading empty line', async function () {
      const result = await adapter.parse('d: |2-\n\n  Line one.\n\n  Line two.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\nLine one.\n\nLine two.');
    });

    specify('should apply both indicators to folded style', async function () {
      const result = await adapter.parse('d: >2-\n  Line one.\n  Line two.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one. Line two.');
    });

    specify('should apply keep chomping indicator', async function () {
      const result = await adapter.parse('d: >2+\n  Line one.\n  Line two.\n\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one. Line two.\n\n');
    });

    specify('should apply both indicators when followed by a comment', async function () {
      const result = await adapter.parse('d: |2- # comment\n  Line one.\n  Line two.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\nLine two.');
    });

    specify('should still apply indicators in chomping-first order', async function () {
      const result = await adapter.parse('d: |-2\n\n  Line one.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\nLine one.');
    });
  });

  context('given folded block scalar with leading empty lines', function () {
    specify('should preserve single leading empty line', async function () {
      const result = await adapter.parse('d: >2-\n\n  Line one.\n  Line two.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\nLine one. Line two.');
    });

    specify('should preserve multiple leading empty lines', async function () {
      const result = await adapter.parse('d: >2\n\n\n  Line one.\n  Line two.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\n\nLine one. Line two.\n');
    });

    specify('should fold content lines after leading empty line', async function () {
      const result = await adapter.parse('d: >2\n\n  Line one.\n\n  Line two.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\nLine one.\nLine two.\n');
    });

    specify('should not change keep chomping of empty-only content', async function () {
      const result = await adapter.parse('d: >2+\n\n\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\n\n');
    });
  });

  context('given block scalar without indentation indicator and leading empty lines', function () {
    specify('should detect indentation in literal style', async function () {
      const result = await adapter.parse('d: |\n\n\n  Line one.\n  Line two.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\n\nLine one.\nLine two.\n');
    });

    specify('should detect indentation in folded style', async function () {
      const result = await adapter.parse('d: >-\n\n  Line one.\n  Line two.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\nLine one. Line two.');
    });

    specify('should skip whitespace-only leading lines', async function () {
      const result = await adapter.parse('d: |\n \n  Line one.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\nLine one.\n');
    });

    specify('should skip leading empty lines with CRLF line breaks', async function () {
      const result = await adapter.parse('d: |\r\n\r\n  Line one.\r\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\nLine one.\n');
    });

    specify('should strip spaces of whitespace-only content', async function () {
      const result = await adapter.parse('d: >+\n   \n  \n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\n\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/613
  context('given empty block scalar', function () {
    specify('should parse literal style as empty string', async function () {
      const result = await adapter.parse('d: |\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '');
    });

    specify('should parse folded style with empty lines as empty string', async function () {
      const result = await adapter.parse('d: >\n\n\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '');
    });

    specify('should parse as empty string when followed by another key', async function () {
      const result = await adapter.parse('d: |-\nb: 1\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '');
    });

    specify('should parse as empty string at end of input', async function () {
      const result = await adapter.parse('d: |2-');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '');
    });

    specify('should parse as empty string when header has comment', async function () {
      const result = await adapter.parse('d: | # comment\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '');
    });

    specify('should parse clip as empty string when followed by another key', async function () {
      const result = await adapter.parse('d: |\nb: 1\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '');
    });

    specify('should parse whitespace-only content as empty string', async function () {
      const result = await adapter.parse('d: |\n  \n  \n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '');
    });

    specify('should parse sequence items as empty strings', async function () {
      const result = await adapter.parse('- |\n- >\n');
      assert.deepEqual(toValue(result.result), ['', '']);
    });
  });

  // https://github.com/speclynx/apidom/issues/612
  context('given block scalar with keep chomping at end of document', function () {
    specify('should keep single final line break in literal style', async function () {
      const result = await adapter.parse('d: |+\n  Line one.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n');
    });

    specify('should keep trailing empty lines in literal style', async function () {
      const result = await adapter.parse('d: |+\n  Line one.\n\n\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n\n\n');
    });

    specify('should keep trailing empty lines in folded style', async function () {
      const result = await adapter.parse('d: >+\n  Line one.\n  Line two.\n\n\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one. Line two.\n\n\n');
    });

    specify('should parse empty content as empty string', async function () {
      const result = await adapter.parse('d: |+\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '');
    });

    specify('should keep empty lines of empty-only content', async function () {
      const result = await adapter.parse('d: |+\n\n\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\n\n');
    });

    specify('should keep trailing empty lines with CRLF line breaks', async function () {
      const result = await adapter.parse('d: |+\r\n  Line one.\r\n\r\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n\n');
    });

    specify('should keep single final line break in folded style', async function () {
      const result = await adapter.parse('d: >+\n  Line one.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n');
    });

    specify('should fold around empty line in folded style', async function () {
      const result = await adapter.parse('d: >+\n  Line one.\n\n  Line two.\n\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\nLine two.\n\n');
    });

    specify('should keep trailing empty lines of sequence item', async function () {
      const result = await adapter.parse('- |+\n  Line one.\n\n');
      assert.deepEqual(toValue(result.result), ['Line one.\n\n']);
    });

    specify('should not change strip chomping in folded style', async function () {
      const result = await adapter.parse('d: >-\n  Line one.\n  Line two.\n\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one. Line two.');
    });

    specify('should not change clip chomping in folded style', async function () {
      const result = await adapter.parse('d: >\n  Line one.\n  Line two.\n\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one. Line two.\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/612
  context('given block scalar with keep chomping followed by another node', function () {
    specify('should keep trailing empty lines before next key', async function () {
      const result = await adapter.parse('d: |+\n  Line one.\n\n\nb: 1\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n\n\n');
    });

    specify('should keep trailing empty lines before next key in folded style', async function () {
      const result = await adapter.parse('d: >+\n  Line one.\n  Line two.\n\nb: 1\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one. Line two.\n\n');
    });

    specify('should keep trailing empty lines before next sequence item', async function () {
      const result = await adapter.parse('- |+\n  Line one.\n\n- 1\n');
      assert.deepEqual(toValue(result.result), ['Line one.\n\n', 1]);
    });

    specify('should keep trailing empty lines before comment', async function () {
      const result = await adapter.parse('d: |+\n  Line one.\n\n# comment\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n\n');
    });

    specify('should keep trailing empty lines with CRLF line breaks', async function () {
      const result = await adapter.parse('d: |+\r\n  Line one.\r\n\r\n\r\nb: 1\r\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n\n\n');
    });

    specify('should not keep line breaks without trailing empty lines', async function () {
      const result = await adapter.parse('d: |+\n  Line one.\nb: 1\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n');
    });

    specify('should not change clip chomping before next key', async function () {
      const result = await adapter.parse('d: |\n  Line one.\n\n\nb: 1\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n');
    });

    specify('should not change source map of block scalar', async function () {
      const result = await adapter.parse('d: |+\n  Line one.\n\nb: 1\n', { sourceMap: true });
      const d = (result.result as ObjectElement).get('d') as StringElement;
      assert.strictEqual(d.endOffset, 17);
    });

    specify('should keep trailing empty lines of last nested value', async function () {
      const result = await adapter.parse('a:\n  d: |+\n    Line one.\n\nb: 1\n');
      assert.deepEqual(toValue(result.result), { a: { d: 'Line one.\n\n' }, b: 1 });
    });

    specify('should keep trailing empty lines in sequence item mapping', async function () {
      const result = await adapter.parse('- a: |+\n    Line one.\n\n  b: 1\n- 2\n');
      assert.deepEqual(toValue(result.result), [{ a: 'Line one.\n\n', b: 1 }, 2]);
    });

    specify('should keep trailing empty lines before document end marker', async function () {
      const result = await adapter.parse('d: |+\n  Line one.\n\n...\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n\n');
    });

    specify('should not keep empty lines after comment', async function () {
      const result = await adapter.parse('d: |+\n  Line one.\n\n# comment\n\nb: 1\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/629
  context('given block scalar with trailing white space followed by another node', function () {
    specify('should keep trailing spaces of last line before next key', async function () {
      const result = await adapter.parse('d: |\n  a  \nz: 1\n');
      assert.deepEqual(toValue(result.result), { d: 'a  \n', z: 1 });
    });

    specify('should keep trailing spaces of last line with strip chomping', async function () {
      const result = await adapter.parse('d: |-\n  a  \nz: 1\n');
      assert.deepEqual(toValue(result.result), { d: 'a  ', z: 1 });
    });

    specify('should keep whitespace-only line indented deeper than block', async function () {
      const result = await adapter.parse('d: |\n  a\n   \nz: 1\n');
      assert.deepEqual(toValue(result.result), { d: 'a\n \n', z: 1 });
    });

    specify('should keep whitespace-only line with keep chomping', async function () {
      const result = await adapter.parse('d: |+\n  a\n   \nz: 1\n');
      assert.deepEqual(toValue(result.result), { d: 'a\n \n', z: 1 });
    });

    specify('should keep trailing spaces before next sequence item', async function () {
      const result = await adapter.parse('- |\n  a  \n- b\n');
      assert.deepEqual(toValue(result.result), ['a  \n', 'b']);
    });

    specify('should keep trailing spaces of nested value', async function () {
      const result = await adapter.parse('x:\n  d: |+\n    a  \n     \n  z: 1\n');
      assert.deepEqual(toValue(result.result), { x: { d: 'a  \n \n', z: 1 } });
    });

    specify('should keep trailing spaces with CRLF line breaks', async function () {
      const result = await adapter.parse('d: |\r\n  a  \r\nz: 1\r\n');
      assert.deepEqual(toValue(result.result), { d: 'a  \n', z: 1 });
    });
  });

  // https://github.com/speclynx/apidom/issues/567
  context('given block scalar with more-indented lines', function () {
    specify('should keep extra indentation in literal style', async function () {
      const result = await adapter.parse(
        'd: |\n  Literal block\n    * indented item\n  Last line.\n',
      );
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Literal block\n  * indented item\nLast line.\n');
    });

    specify('should keep extra indentation with explicit indentation indicator', async function () {
      const result = await adapter.parse('d: |4-\n    Line one.\n      Line two.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n  Line two.');
    });
  });

  // https://github.com/speclynx/apidom/issues/610
  context('given block scalar with explicit indentation indicator', function () {
    specify('should apply indicator relative to mapping key', async function () {
      const result = await adapter.parse('a:\n  d: |1\n     Line one.\n');
      assert.deepEqual(toValue(result.result), { a: { d: '  Line one.\n' } });
    });

    specify('should apply indicator relative to key followed by another key', async function () {
      const result = await adapter.parse('a:\n  d: |1\n     Line one.\n  e: 1\n');
      assert.deepEqual(toValue(result.result), { a: { d: '  Line one.\n', e: 1 } });
    });

    specify('should apply indicator relative to key with anchor and tag', async function () {
      const result = await adapter.parse('a:\n  d: &x !!str |2\n      Line one.\n');
      assert.deepEqual(toValue(result.result), { a: { d: '  Line one.\n' } });
    });

    specify('should apply indicator in folded style', async function () {
      const result = await adapter.parse('d: >1\n   Line one.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '  Line one.\n');
    });

    specify('should apply indicator relative to sequence item', async function () {
      const result = await adapter.parse('- |1\n   Line one.\n');
      assert.deepEqual(toValue(result.result), ['  Line one.\n']);
    });

    specify('should apply indicator relative to explicit key', async function () {
      const result = await adapter.parse('? |1\n   Line one.\n: v\n');
      assert.deepEqual(toValue(result.result), { '  Line one.\n': 'v' });
    });

    specify('should apply indicator at top level', async function () {
      const result = await adapter.parse('|1\n  Line one.\n');
      assert.strictEqual(toValue(result.result), ' Line one.\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/567
  context('given folded block scalar with more-indented lines', function () {
    specify('should not fold line breaks around more-indented lines', async function () {
      const result = await adapter.parse(
        'd: >-\n  Typically printed\n    * Routing number\n    * Account number\n  This is sensitive\n',
      );
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(
        d,
        'Typically printed\n  * Routing number\n  * Account number\nThis is sensitive',
      );
    });

    specify('should keep empty lines around more-indented line', async function () {
      const result = await adapter.parse(
        'd: >\n  Line one.\n\n    More indented.\n\n  Line two.\n',
      );
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n\n  More indented.\n\nLine two.\n');
    });

    specify('should fold lines before more-indented line', async function () {
      const result = await adapter.parse('d: >\n  Line one.\n  Line two.\n    More indented.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one. Line two.\n  More indented.\n');
    });

    specify('should keep more-indented first line', async function () {
      const result = await adapter.parse('d: >2\n   More indented.\n  Line one.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, ' More indented.\nLine one.\n');
    });

    specify('should turn empty lines between lines into line breaks', async function () {
      const result = await adapter.parse('d: >\n  Line one.\n  Line two.\n\n\n  Line three.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one. Line two.\n\nLine three.\n');
    });

    specify('should not fold line breaks around tab started line', async function () {
      const result = await adapter.parse('d: >\n  Line one.\n  \tTab started.\n  Line two.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n\tTab started.\nLine two.\n');
    });

    specify('should not fold line breaks between more-indented lines', async function () {
      const result = await adapter.parse(
        'd: >\n  Line one.\n    More one.\n    More two.\n  Line two.\n',
      );
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n  More one.\n  More two.\nLine two.\n');
    });

    specify('should keep all empty lines around more-indented line', async function () {
      const result = await adapter.parse(
        'd: >\n  Line one.\n\n\n    More indented.\n\n\n  Line two.\n',
      );
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n\n\n  More indented.\n\n\nLine two.\n');
    });

    specify('should keep more-indented last line with keep chomping', async function () {
      const result = await adapter.parse('d: >+\n  Line one.\n    More indented.\n\n\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n  More indented.\n\n\n');
    });

    specify('should keep more-indented last line with strip chomping', async function () {
      const result = await adapter.parse('d: >-\n  Line one.\n    More indented.\n\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n  More indented.');
    });

    specify('should not fold line breaks around more-indented line with CRLF', async function () {
      const result = await adapter.parse(
        'd: >\r\n  Line one.\r\n    More indented.\r\n  Line two.\r\n',
      );
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n  More indented.\nLine two.\n');
    });
  });

  // https://github.com/speclynx/apidom/issues/618
  context('given block scalar with trailing whitespace', function () {
    specify('should keep trailing spaces with clip chomping', async function () {
      const result = await adapter.parse('d: |\n  Line one.  \n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.  \n');
    });

    specify('should keep trailing tab with strip chomping', async function () {
      const result = await adapter.parse('d: |-\n  Line one.\t\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\t');
    });

    specify('should keep spaces of whitespace-only line beyond indentation', async function () {
      const result = await adapter.parse('d: |2\n    \n  Line one.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '  \nLine one.\n');
    });

    specify('should keep last whitespace-only line beyond indentation', async function () {
      const result = await adapter.parse('d: |\n  Line one.\n   \n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n \n');
    });

    specify('should empty whitespace-only lines of block without content', async function () {
      const result = await adapter.parse('d: |2+\n   \n  \n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\n\n');
    });

    specify('should not fold whitespace-only line beyond indentation', async function () {
      const result = await adapter.parse('d: >\n  Line one.\n   \n  Line two.\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n \nLine two.\n');
    });

    specify('should ignore unterminated whitespace-only last line', async function () {
      const result = await adapter.parse('d: |+\n  Line one.\n  ');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n');
    });

    specify('should keep unterminated last line beyond indentation', async function () {
      const result = await adapter.parse('d: |+\n  Line one.\n    ');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n  \n');
    });

    specify('should keep line break of keep chomped whitespace-only block', async function () {
      const result = await adapter.parse('d: |+\n  ');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '\n');
    });

    specify('should drop trailing line not indented deeper than content', async function () {
      const result = await adapter.parse('d: |2-\n    Line one.\n   \n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '  Line one.');
    });

    specify(
      'should drop unterminated trailing line not indented deeper than content',
      async function () {
        const result = await adapter.parse('d: >2\n    Line one.\n   ');
        const { d } = toValue(result.result) as { d: string };
        assert.strictEqual(d, '  Line one.\n');
      },
    );

    specify('should keep spaces of trailing line with keep chomping', async function () {
      const result = await adapter.parse('d: |2+\n    Line one.\n   \n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, '  Line one.\n \n');
    });

    specify(
      'should keep spaces of trailing lines before empty line with keep chomping',
      async function () {
        const result = await adapter.parse('d: |+\n  Line one.\n   \n\n');
        const { d } = toValue(result.result) as { d: string };
        assert.strictEqual(d, 'Line one.\n \n\n');
      },
    );

    specify('should keep whitespace-only line with CRLF line breaks', async function () {
      const result = await adapter.parse('d: |\r\n  Line one.\r\n   \r\n  Line two.\r\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.\n \nLine two.\n');
    });

    specify('should keep trailing spaces in folded style with strip chomping', async function () {
      const result = await adapter.parse('d: >-\n  Line one.  \n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.  ');
    });

    specify('should keep trailing spaces in folded style with keep chomping', async function () {
      const result = await adapter.parse('d: >+\n  Line one.  \n\n');
      const { d } = toValue(result.result) as { d: string };
      assert.strictEqual(d, 'Line one.  \n\n');
    });
  });

  // https://github.com/tree-sitter-grammars/tree-sitter-yaml/pull/53
  context('given YAML 1.2 with more than 32768 lines', function () {
    specify('should parse', async function () {
      this.timeout(10000);

      const lines = ['root:'];
      for (let i = 0; i < 33000; i += 1) {
        lines.push(`  key${i}: value${i}`);
      }
      const yaml = lines.join('\n');
      const parseResult = await adapter.parse(yaml);
      const root = (parseResult.result as ObjectElement).get('root') as ObjectElement;

      assert.isTrue(isParseResultElement(parseResult));
      assert.isTrue(isObjectElement(parseResult.result));
      assert.strictEqual(root.length, 33000);
    });
  });

  context('given YAML 1.2 with byte order mark within scalars', function () {
    specify('should parse', async function () {
      const parseResult = await adapter.parse('a: b\ufeffc\nd: |\n  \ufeffe\n  f\ng: 1\n');

      assert.deepEqual(toValue(parseResult.result), { a: 'b\ufeffc', d: '\ufeffe\nf\n', g: 1 });
      assert.lengthOf(parseResult.errors, 0);
    });
  });

  context('given YAML 1.2 with byte order mark in front of the second document', function () {
    specify('should not add it to a block scalar', async function () {
      const parseResult = await adapter.parse('a: |\n  x\n\n\ufeff\n---\nb: 2\n');

      assert.deepEqual(toValue(parseResult.result), { a: 'x\n' });
      assert.lengthOf(parseResult.errors, 0);
    });

    specify('should parse the first document', async function () {
      for (const source of [
        'a: 1\n...\n\ufeffb: 2\n',
        'a: 1\n...\n\ufeff# c\n',
        'a: 1\n...\n\ufeff',
        'a: 1\n\ufeff---\nb: 2\n',
      ]) {
        const parseResult = await adapter.parse(source);

        assert.deepEqual(toValue(parseResult.result), { a: 1 });
        assert.lengthOf(parseResult.errors, 0);
        assert.isTrue(await adapter.detect(source));
      }
    });
  });

  context('given deeply nested YAML 1.2', function () {
    const nested = (depth: number) =>
      Array.from({ length: depth }, (_, i) => `${'  '.repeat(i)}k:`).join('\n') + ' 1\n';

    specify('should have syntax error in CST beyond the scanner limit', async function () {
      const cst = await adapter.lexicalAnalysis(nested(1100));

      assert.isTrue(cst.rootNode.hasError);
      cst.delete();
    });

    specify('should parse 400 levels', async function () {
      const parseResult = await adapter.parse(nested(400));

      assert.isTrue(isObjectElement(parseResult.result));
      assert.lengthOf(parseResult.errors, 0);
    });

    specify('should report error when nested too deep to transform', async function () {
      for (const source of [nested(1000), `${'['.repeat(5000)}${']'.repeat(5000)}`]) {
        const parseResult = await adapter.parse(source, { sourceMap: true });

        assert.isUndefined(parseResult.result);
        assert.lengthOf(parseResult.errors, 1);
        assert.strictEqual(toValue(parseResult.errors.get(0)), '(Error YAML nested too deep)');
        assert.strictEqual(parseResult.errors.get(0)?.startLine, 0);
      }
    });

    specify('should keep parsing other documents', async function () {
      for (const depth of [100, 200, 250, 256, 260, 300, 336, 337, 400]) {
        await adapter.parse(nested(depth));
      }
      (await adapter.lexicalAnalysis(nested(1100))).delete();
      const parseResult = await adapter.parse('a: 1\n');

      assert.deepEqual(toValue(parseResult.result), { a: 1 });
    });
  });

  context('strict mode', function () {
    context('detect', function () {
      specify('should detect valid YAML', async function () {
        assert.isTrue(await adapter.detect('key: value', { strict: true }));
      });

      specify('should detect valid YAML object', async function () {
        assert.isTrue(await adapter.detect(spec, { strict: true }));
      });

      specify('should not detect invalid YAML', async function () {
        assert.isFalse(await adapter.detect('key: value: invalid', { strict: true }));
      });
    });

    context('parse', function () {
      specify('should parse valid YAML', async function () {
        const parseResult = await adapter.parse(spec, { strict: true });

        assert.isTrue(isParseResultElement(parseResult));
        assert.isTrue(isObjectElement(parseResult.result));
      });

      specify('should parse simple key-value', async function () {
        const parseResult = await adapter.parse('key: value', { strict: true });

        assert.isTrue(isParseResultElement(parseResult));
        assert.isTrue(isObjectElement(parseResult.result));
        assert.deepEqual(toValue(parseResult.result), { key: 'value' });
      });

      specify('should throw on invalid YAML', async function () {
        const invalidYaml = 'key: value: invalid';

        try {
          await adapter.parse(invalidYaml, { strict: true });
          assert.fail('Should have thrown an error');
        } catch (error) {
          assert.instanceOf(error, Error);
        }
      });

      specify('should throw when strict and sourceMap are both true', async function () {
        try {
          await adapter.parse(spec, { strict: true, sourceMap: true });
          assert.fail('Should have thrown an error');
        } catch (error) {
          assert.instanceOf(error, Error);
          assert.include((error as Error).message, 'Cannot use sourceMap with strict parsing');
        }
      });
    });
  });

  context('given flow scalar continuation line starting with a tab', function () {
    for (const [style, source] of [
      ['plain', 'a: tab\n\t  next\n'],
      ['double-quoted', 'a: "tab\n\t  next"\n'],
      ['single-quoted', "a: 'tab\n\t  next'\n"],
    ]) {
      specify(`should produce syntax error annotation for ${style} scalar`, async function () {
        const parseResult = await adapter.parse(source);

        assert.match(toValue(parseResult.errors.get(0)) as string, /^\(Error YAML syntax error\)/);
      });
    }

    specify('should accept a tab after the indentation', async function () {
      for (const source of ['a: tab\n \tnext\n', 'a: "tab\n \tnext"\n', 'tab\n\tnext\n']) {
        const parseResult = await adapter.parse(source);

        assert.lengthOf(parseResult.errors, 0);
        assert.lengthOf(parseResult.annotations, 0);
      }
    });
  });
});
