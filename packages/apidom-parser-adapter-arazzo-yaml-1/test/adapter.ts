import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assert, expect } from 'chai';
import dedent from 'dedent';
import { isParseResultElement, hasElementSourceMap } from '@speclynx/apidom-datamodel';
import { sexprs, toValue } from '@speclynx/apidom-core';
import { isArazzoSpecification1Element } from '@speclynx/apidom-ns-arazzo-1';

import * as adapter from '../src/adapter.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const jsonSpec = fs
  .readFileSync(path.join(__dirname, 'fixtures', 'sample-workflow.json'))
  .toString();
const yamlSpec = fs
  .readFileSync(path.join(__dirname, 'fixtures', 'sample-workflow.yaml'))
  .toString();

describe('adapter', function () {
  context('given definition in YAML 1.2 format', function () {
    specify('should detect proper media type', async function () {
      assert.isTrue(await adapter.detect(yamlSpec));
    });

    specify('should detect minor version bump', async function () {
      assert.isTrue(await adapter.detect('arazzo: "1.1.0"'));
    });

    specify('should detect patch version bump', async function () {
      assert.isTrue(await adapter.detect('arazzo: "1.0.1"'));
    });

    specify('should detect minor and patch version bump', async function () {
      assert.isTrue(await adapter.detect('arazzo: "1.1.1"'));
    });
  });

  context('given definition in JSON format', function () {
    specify('should detect proper media type', async function () {
      assert.isTrue(await adapter.detect(jsonSpec));
    });
  });

  context('given version field outside of the root mapping', function () {
    const withinScalar = 'arazzo: "2.0.0"\ndescription: |\n  "arazzo": "1.0.0"\n';
    const nested = '{"arazzo": "2.0.0", "x": {"arazzo": "1.0.0"}}';
    const secondDocument = 'arazzo: "2.0.0"\n---\narazzo: "1.0.0"\n';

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
      assert.isTrue(await adapter.detect('arazzo: "1.0.0"\n', { strict: true }));
      assert.isTrue(await adapter.detect('{"arazzo": "1.0.0"}', { strict: true }));
    });
  });

  context('given definition of unknown type', function () {
    specify('should detect proper media type', async function () {
      assert.isFalse(await adapter.detect('"openapi": "3.1.0"'));
    });
  });

  it('should parse', async function () {
    const parseResult = await adapter.parse(yamlSpec, { sourceMap: true });

    assert.isTrue(isParseResultElement(parseResult));
    assert.isTrue(isArazzoSpecification1Element(parseResult.api));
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
        ar
        arazzo: 1.0.1
      `;
      const parseResult = await adapter.parse(yamlSource);

      assert.isTrue(isArazzoSpecification1Element(parseResult.result));
      assert.match(toValue(parseResult.errors.get(0)) as string, /^\(Error YAML syntax error\)/);
    });

    specify('should keep the entries below', async function () {
      const parseResult = await adapter.parse('ar\narazzo: 1.0.1\ninfo: {}\n');

      assert.isTrue(isArazzoSpecification1Element(parseResult.result));
      assert.deepEqual(toValue(parseResult.result), { ar: null, arazzo: '1.0.1', info: {} });
      assert.match(toValue(parseResult.errors.get(0)) as string, /^\(Error YAML syntax error\)/);
    });
  });

  context('given YAML with empty key', function () {
    specify('should parse', async function () {
      const parseResult = await adapter.parse(': 1.0.1\n');

      assert.isTrue(isArazzoSpecification1Element(parseResult.result));
      assert.lengthOf(parseResult.errors, 0);
    });
  });

  context('given YAML with empty node', function () {
    specify('should generate source maps', async function () {
      const yamlSource = dedent`
          arazzo: 1.0.0
          info:
        `;

      const { result } = await adapter.parse(yamlSource, { sourceMap: true });
      // @ts-ignore
      const infoValue = result.get('info');

      assert.isTrue(hasElementSourceMap(infoValue));
      assert.equal(infoValue.startLine, 1);
      assert.equal(infoValue.startCharacter, 5);
      assert.equal(infoValue.startOffset, 19);
      assert.equal(infoValue.endLine, 1);
      assert.equal(infoValue.endCharacter, 5);
      assert.equal(infoValue.endOffset, 19);
    });
  });

  context('detectionRegExp', function () {
    specify('should detect version ranges in forward compatible way', function () {
      assert.isTrue(adapter.detectionRegExp.test('"arazzo": "1.0.0"'));
      assert.isTrue(adapter.detectionRegExp.test('"arazzo": "1.0.1"'));
      assert.isTrue(adapter.detectionRegExp.test('"arazzo": "1.0.145"'));
      assert.isTrue(adapter.detectionRegExp.test('"arazzo": "1.1.0"'));
    });

    specify('should reject invalid version ranges', function () {
      assert.isFalse(adapter.detectionRegExp.test('arazzo: 1.01.0'));
      assert.isFalse(adapter.detectionRegExp.test('arazzo: 1.0.x'));
      assert.isFalse(adapter.detectionRegExp.test('arazzo: 3.1.0'));
    });
  });
});
