import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assert, expect } from 'chai';
import dedent from 'dedent';
import { isParseResultElement, hasElementSourceMap } from '@speclynx/apidom-datamodel';
import { sexprs, toValue } from '@speclynx/apidom-core';
import {
  isOverlay1Element,
  isReusableActionElement,
  isReusableActionReferenceElement,
  type Overlay1Element,
} from '@speclynx/apidom-ns-overlay-1';

import * as adapter from '../src/adapter.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const jsonSpec = fs
  .readFileSync(path.join(__dirname, 'fixtures', 'sample-overlay.json'))
  .toString();
const yamlSpec = fs
  .readFileSync(path.join(__dirname, 'fixtures', 'sample-overlay.yaml'))
  .toString();

describe('adapter', function () {
  context('given definition in YAML 1.2 format', function () {
    specify('should detect proper media type', async function () {
      assert.isTrue(await adapter.detect(yamlSpec));
    });

    specify('should detect minor version bump', async function () {
      assert.isTrue(await adapter.detect('overlay: "1.2.0"'));
    });

    specify('should detect patch version bump', async function () {
      assert.isTrue(await adapter.detect('overlay: "1.0.1"'));
    });

    specify('should detect minor and patch version bump', async function () {
      assert.isTrue(await adapter.detect('overlay: "1.1.1"'));
    });
  });

  context('given definition in JSON format', function () {
    specify('should detect proper media type', async function () {
      assert.isTrue(await adapter.detect(jsonSpec));
    });
  });

  context('given version field outside of the root mapping', function () {
    const withinScalar = 'overlay: "2.0.0"\ndescription: |\n  "overlay": "1.0.0"\n';
    const nested = '{"overlay": "2.0.0", "x": {"overlay": "1.0.0"}}';
    const secondDocument = 'overlay: "2.0.0"\n---\noverlay: "1.0.0"\n';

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
      assert.isTrue(await adapter.detect('overlay: "1.0.0"\n', { strict: true }));
      assert.isTrue(await adapter.detect('{"overlay": "1.0.0"}', { strict: true }));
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
    assert.isTrue(isOverlay1Element(parseResult.api));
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
        ov
        overlay: 1.0.0
      `;
      const parseResult = await adapter.parse(yamlSource);

      assert.isTrue(isOverlay1Element(parseResult.result));
      assert.match(toValue(parseResult.errors.get(0)) as string, /^\(Error YAML syntax error\)/);
    });

    specify('should keep the entries below', async function () {
      const parseResult = await adapter.parse('ov\noverlay: 1.0.0\ninfo: {}\n');

      assert.isTrue(isOverlay1Element(parseResult.result));
      assert.deepEqual(toValue(parseResult.result), { ov: null, overlay: '1.0.0', info: {} });
      assert.match(toValue(parseResult.errors.get(0)) as string, /^\(Error YAML syntax error\)/);
    });
  });

  context('given YAML with empty key', function () {
    specify('should parse', async function () {
      const parseResult = await adapter.parse(': 1.0.0\n');

      assert.isTrue(isOverlay1Element(parseResult.result));
      assert.lengthOf(parseResult.errors, 0);
    });
  });

  context('given YAML with empty node', function () {
    specify('should generate source maps', async function () {
      const yamlSource = dedent`
          overlay: 1.1.0
          info:
        `;

      const { result } = await adapter.parse(yamlSource, { sourceMap: true });
      // @ts-ignore
      const infoValue = result.get('info');

      assert.isTrue(hasElementSourceMap(infoValue));
      assert.equal(infoValue.startLine, 1);
      assert.equal(infoValue.startCharacter, 5);
      assert.equal(infoValue.startOffset, 20);
      assert.equal(infoValue.endLine, 1);
      assert.equal(infoValue.endCharacter, 5);
      assert.equal(infoValue.endOffset, 20);
    });
  });

  context('given Overlay 1.2.0 definition', function () {
    specify('should refract reusable actions and references', async function () {
      const yamlSource = dedent`
          overlay: 1.2.0
          $self: https://example.com/overlays/errors.overlay.yaml
          info:
            title: Error responses
            version: 1.0.0
          components:
            actions:
              errorResponse:
                fields:
                  update:
                    '404':
                      description: Not Found
          actions:
            - $ref: '#/components/actions/errorResponse'
              target: $.paths.*.get.responses
        `;
      const api = (await adapter.parse(yamlSource)).api as Overlay1Element;

      assert.isTrue(isOverlay1Element(api));
      assert.isTrue(isReusableActionReferenceElement(api.actions!.get(0)));
      assert.isTrue(isReusableActionElement(api.components!.actions!.get('errorResponse')));
      assert.strictEqual(toValue(api.$self), 'https://example.com/overlays/errors.overlay.yaml');
    });
  });

  context('detectionRegExp', function () {
    specify('should detect version ranges in forward compatible way', function () {
      assert.isTrue(adapter.detectionRegExp.test('"overlay": "1.0.0"'));
      assert.isTrue(adapter.detectionRegExp.test('"overlay": "1.1.0"'));
      assert.isTrue(adapter.detectionRegExp.test('"overlay": "1.0.145"'));
      assert.isTrue(adapter.detectionRegExp.test('"overlay": "1.2.0"'));
    });

    specify('should reject invalid version ranges', function () {
      assert.isFalse(adapter.detectionRegExp.test('overlay: 1.01.0'));
      assert.isFalse(adapter.detectionRegExp.test('overlay: 1.0.x'));
      assert.isFalse(adapter.detectionRegExp.test('overlay: 3.1.0'));
    });
  });
});
