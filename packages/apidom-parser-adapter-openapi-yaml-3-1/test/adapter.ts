import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assert, expect } from 'chai';
import dedent from 'dedent';
import { isParseResultElement, hasElementSourceMap } from '@speclynx/apidom-datamodel';
import { sexprs, toValue } from '@speclynx/apidom-core';
import { isOpenApi3_1Element } from '@speclynx/apidom-ns-openapi-3-1';

import * as adapter from '../src/adapter.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const jsonSpec = fs.readFileSync(path.join(__dirname, 'fixtures', 'sample-api.json')).toString();
const yamlSpec = fs.readFileSync(path.join(__dirname, 'fixtures', 'sample-api.yaml')).toString();

describe('adapter', function () {
  context('given definition in YAML 1.2 format', function () {
    specify('should detect proper media type', async function () {
      assert.isTrue(await adapter.detect(yamlSpec));
    });

    specify('should detect OpenAPI 3.2.x', async function () {
      assert.isTrue(await adapter.detect('openapi: 3.2.0'));
      assert.isTrue(await adapter.detect('openapi: "3.2.1"'));
      assert.isTrue(await adapter.detect("'openapi': '3.2.10'"));
    });

    specify('should not detect minor version bump', async function () {
      assert.isFalse(await adapter.detect('openapi: "3.3.0"'));
    });

    specify('should detect patch version bump', async function () {
      assert.isTrue(await adapter.detect('openapi: "3.1.24"'));
    });

    specify('should not detect minor and patch version bump', async function () {
      assert.isFalse(await adapter.detect('openapi: "3.3.24"'));
    });
  });

  context('given definition in JSON format', function () {
    specify('should detect proper media type', async function () {
      assert.isTrue(await adapter.detect(jsonSpec));
    });

    specify('should detect OpenAPI 3.2.x', async function () {
      assert.isTrue(await adapter.detect('{"openapi": "3.2.0"}'));
      assert.isTrue(await adapter.detect('{"openapi": "3.2.1"}'));
      assert.isTrue(await adapter.detect('{"openapi": "3.2.10"}'));
    });
  });

  context('given version field outside of the root mapping', function () {
    const withinScalar = 'openapi: "3.0.0"\ndescription: |\n  "openapi": "3.1.0"\n';
    const nested = '{"openapi": "3.0.0", "x": {"openapi": "3.1.0"}}';
    const secondDocument = 'openapi: "3.0.0"\n---\nopenapi: "3.1.0"\n';

    for (const strict of [false, true]) {
      specify(`should not detect given strict=${strict}`, async function () {
        assert.isFalse(await adapter.detect(withinScalar, { strict }));
        assert.isFalse(await adapter.detect(nested, { strict }));
        assert.isFalse(await adapter.detect(secondDocument, { strict }));
      });
    }
  });

  context('given strict mode', function () {
    specify('should detect proper media type', async function () {
      assert.isTrue(await adapter.detect('openapi: "3.1.0"\n', { strict: true }));
      assert.isTrue(await adapter.detect('{"openapi": "3.1.0"}', { strict: true }));
    });
  });

  context('given definition of unknown type', function () {
    specify('should detect proper media type', async function () {
      assert.isFalse(await adapter.detect('"asyncapi": "2.6.0"'));
    });
  });

  it('should parse', async function () {
    const parseResult = await adapter.parse(yamlSpec, { sourceMap: true });

    assert.isTrue(isParseResultElement(parseResult));
    assert.isTrue(isOpenApi3_1Element(parseResult.api));
    expect(sexprs(parseResult)).toMatchSnapshot();
  });

  it('should mark the result element exactly once', async function () {
    const parseResult = await adapter.parse(yamlSpec, { sourceMap: false });

    assert.deepEqual(toValue(parseResult.result!.classes), ['api', 'result']);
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

  context('given YAML with a key being typed above an entry', function () {
    specify('should produce syntax error annotation', async function () {
      const yamlSource = dedent`
        openapi: 3.1.0
        paths:
          /pet:
            put:
              se
              summary: Update
      `;
      const parseResult = await adapter.parse(yamlSource);

      assert.isTrue(isOpenApi3_1Element(parseResult.result));
      assert.match(toValue(parseResult.errors.get(0)) as string, /^\(Error YAML syntax error\)/);
    });
  });

  context('given YAML with empty node', function () {
    specify('should generate source maps', async function () {
      const yamlSource = dedent`
        mapping:
          sub-mapping:
      `;

      const { result } = await adapter.parse(yamlSource, { sourceMap: true });
      // @ts-ignore
      const subMappingValue = result.get('mapping').get('sub-mapping');

      assert.isTrue(hasElementSourceMap(subMappingValue));
    });
  });

  context('detectionRegExp', function () {
    specify('should detect version ranges in forward compatible way', function () {
      assert.isTrue(adapter.detectionRegExp.test('openapi: 3.1.0'));
      assert.isTrue(adapter.detectionRegExp.test('openapi: 3.1.1'));
      assert.isTrue(adapter.detectionRegExp.test('openapi: 3.1.2'));
      assert.isTrue(adapter.detectionRegExp.test('openapi: 3.1.15'));
      assert.isTrue(adapter.detectionRegExp.test('openapi: 3.2.0'));
      assert.isTrue(adapter.detectionRegExp.test('openapi: 3.2.1'));
      assert.isTrue(adapter.detectionRegExp.test('openapi: 3.2.10'));
      assert.isTrue(adapter.detectionRegExp.test('"openapi": "3.2.1"'));
    });

    specify('should capture the version', function () {
      assert.strictEqual(
        adapter.detectionRegExp.exec('openapi: 3.2.1')?.groups?.version_yaml,
        '3.2.1',
      );
      assert.strictEqual(
        adapter.detectionRegExp.exec('{"openapi": "3.2.1"}')?.groups?.version_json,
        '3.2.1',
      );
    });

    specify('should reject invalid version ranges', function () {
      assert.isFalse(adapter.detectionRegExp.test('openapi: 3.0.0'));
      assert.isFalse(adapter.detectionRegExp.test('openapi: 3.0.1'));
      assert.isFalse(adapter.detectionRegExp.test('openapi: 3.01.0'));
      assert.isFalse(adapter.detectionRegExp.test('openapi: 3.1.01'));
      assert.isFalse(adapter.detectionRegExp.test('openapi: 3.2'));
      assert.isFalse(adapter.detectionRegExp.test('openapi: 3.20.0'));
      assert.isFalse(adapter.detectionRegExp.test('openapi: 3.3.0'));
      assert.isFalse(adapter.detectionRegExp.test('"openapi": "3.2"'));
      assert.isFalse(adapter.detectionRegExp.test('"openapi": "3.20.0"'));
    });
  });
});
