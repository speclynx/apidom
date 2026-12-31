import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, assert } from 'chai';
import { isArrayElement, isObjectElement, isParseResultElement } from '@speclynx/apidom-datamodel';
import { sexprs, toJSON, toValue } from '@speclynx/apidom-core';

import * as adapter from '../src/adapter.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const spec = fs.readFileSync(path.join(__dirname, 'fixtures', 'sample-data.json')).toString();

describe('adapter', function () {
  context('given valid JSON', function () {
    specify('should detect proper media type', async function () {
      assert.isTrue(await adapter.detect('"string"'));
    });
  });

  context('given non JSON', function () {
    specify('should detect proper media type', async function () {
      assert.isFalse(await adapter.detect('^}'));
    });
  });

  context('given rootField option', function () {
    const rootField = { key: 'openapi', pattern: /"openapi"\s*:\s*"3\.1\.\d+"/ };

    for (const strict of [false, true]) {
      context(`given strict=${strict}`, function () {
        specify('should detect matching field of the root object', async function () {
          const source = '{"info": {}, "openapi": "3.1.0"}';

          assert.isTrue(await adapter.detect(source, { strict, rootField }));
        });

        specify('should not detect field with a value not matching', async function () {
          assert.isFalse(await adapter.detect('{"openapi": "3.0.0"}', { strict, rootField }));
          assert.isFalse(await adapter.detect('{"openapi": 3.1}', { strict, rootField }));
        });

        specify('should not detect matching field of a nested object', async function () {
          const source = '{"openapi": "3.0.0", "example": {"openapi": "3.1.0"}}';

          assert.isFalse(await adapter.detect(source, { strict, rootField }));
        });

        specify('should detect by the last of duplicate keys', async function () {
          const source = '{"openapi": "3.1.0", "openapi": "3.0.0"}';

          assert.isFalse(await adapter.detect(source, { strict, rootField }));
        });

        specify('should detect field written with escapes', async function () {
          const source = '{"\\u006fpenapi": "3.1.\\u0030"}';

          assert.isTrue(await adapter.detect(source, { strict, rootField }));
        });

        specify('should not detect when the root is not an object', async function () {
          const index = { key: '0', pattern: /"0":"3\.1\.0"/ };

          assert.isFalse(await adapter.detect('["3.1.0"]', { strict, rootField: index }));

          assert.isFalse(await adapter.detect('[{"openapi": "3.1.0"}]', { strict, rootField }));
          assert.isFalse(await adapter.detect('"openapi"', { strict, rootField }));
        });
      });
    }
  });

  context('given rootField option and JSON with syntax errors', function () {
    specify('should detect as without the option', async function () {
      const rootField = { key: 'openapi', pattern: /"openapi"\s*:\s*"3\.1\.\d+"/ };
      const source = '{"openapi": "3.1.0" "info": {}}';

      assert.isTrue(await adapter.detect(source, { rootField }));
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

  specify('should parse multi-line JSON string', async function () {
    const json = '"line1\\nline2"';
    const { result } = await adapter.parse(json);

    assert.strictEqual(toJSON(result!), json);
  });

  context('given zero byte empty file', function () {
    specify('should return empty parse result', async function () {
      const parseResult = await adapter.parse('', {
        sourceMap: true,
      });

      assert.isTrue(parseResult.isEmpty);
    });
  });

  context('given non-zero byte empty file', function () {
    specify('should return empty parser result', async function () {
      const parseResult = await adapter.parse('  ', {
        sourceMap: true,
      });

      assert.isTrue(parseResult.isEmpty);
    });
  });

  context('given invalid json string', function () {
    specify('should return empty parser result', async function () {
      const parseResult = await adapter.parse(' a ', {
        sourceMap: true,
      });

      assert.isTrue(parseResult.isEmpty);
    });
  });

  context('given malformed json string', function () {
    specify('should parse', async function () {
      const json = `
        {
          "openapi": "3.0.4",
          "info: {
            "title": "Swagger Petstore - OpenAPI 3.0",
          }
        }`;

      try {
        await adapter.parse(json);
      } catch {
        assert.fail('Parsing unexpectedly threw an error.');
      }
    });
  });

  context('given JSON with missing closing brackets', function () {
    const cases: [string, unknown, [string, number][]][] = [
      ['{"a": {"b": 1}', { a: { b: 1 } }, [['(Missing })', 14]]],
      ['[1, 2', [1, 2], [['(Missing ])', 5]]],
      ['{"a": [1, 2}', { a: [1, 2] }, [['(Missing ])', 11]]],
      [
        '{"a": [1, 2',
        { a: [1, 2] },
        [
          ['(Missing ])', 11],
          ['(Missing })', 11],
        ],
      ],
    ];

    for (const [source, value, errors] of cases) {
      specify(`should report errors for ${source}`, async function () {
        const parseResult = await adapter.parse(source, { sourceMap: true });

        assert.deepEqual(toValue(parseResult.result), value);
        assert.deepEqual(
          parseResult.errors.map((error) => [toValue(error), error.startOffset]),
          errors,
        );
        assert.lengthOf(parseResult.warnings, 0);
      });
    }
  });

  context('given deeply nested JSON', function () {
    specify('should report error when nested too deep to transform', async function () {
      for (const source of [
        `${'['.repeat(20000)}${']'.repeat(20000)}`,
        `${'{"a":'.repeat(20000)}1${'}'.repeat(20000)}`,
      ]) {
        const parseResult = await adapter.parse(source, { sourceMap: true });

        assert.isUndefined(parseResult.result);
        assert.lengthOf(parseResult.errors, 1);
        assert.strictEqual(toValue(parseResult.errors.get(0)), '(Error JSON nested too deep)');
        assert.strictEqual(parseResult.errors.get(0)?.startLine, 0);
        assert.strictEqual(parseResult.errors.get(0)?.endOffset, source.length);
      }
    });

    specify('should parse 400 levels', async function () {
      const parseResult = await adapter.parse(`${'['.repeat(400)}${']'.repeat(400)}`);

      assert.isTrue(isArrayElement(parseResult.result));
      assert.lengthOf(parseResult.errors, 0);
    });
  });

  context('strict mode', function () {
    context('detect', function () {
      specify('should detect valid JSON', async function () {
        assert.isTrue(await adapter.detect('{"key": "value"}', { strict: true }));
      });

      specify('should not detect invalid JSON', async function () {
        assert.isFalse(await adapter.detect('{key: value}', { strict: true }));
      });
    });

    context('parse', function () {
      specify('should parse valid JSON', async function () {
        const parseResult = await adapter.parse(spec, { strict: true });

        assert.isTrue(isParseResultElement(parseResult));
        assert.isTrue(isObjectElement(parseResult.result));
      });

      specify('should throw on invalid JSON', async function () {
        const invalidJson = '{key: value}';

        try {
          await adapter.parse(invalidJson, { strict: true });
          assert.fail('Should have thrown an error');
        } catch (error) {
          assert.instanceOf(error, SyntaxError);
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
});
