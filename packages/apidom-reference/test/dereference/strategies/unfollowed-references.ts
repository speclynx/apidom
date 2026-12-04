import { assert } from 'chai';
import { Element, ObjectElement } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { evaluate } from '@speclynx/apidom-json-pointer';
import { refractSwagger, mediaTypes as openApi2 } from '@speclynx/apidom-ns-openapi-2';
import { refractOpenApi3_0, mediaTypes as openApi30 } from '@speclynx/apidom-ns-openapi-3-0';
import { refractOpenApi3_1, mediaTypes as openApi31 } from '@speclynx/apidom-ns-openapi-3-1';
import { refractAsyncApi2, mediaTypes as asyncApi2 } from '@speclynx/apidom-ns-asyncapi-2';
import { refractArazzoSpecification1, mediaTypes as arazzo1 } from '@speclynx/apidom-ns-arazzo-1';

import { dereferenceApiDOM } from '../../../src/index.ts';

// the second item isn't followed, as it leads to another document
const toItems = (pointer: string) => ({
  '/a': { $ref: `#${pointer}/~1b`, description: 'a' },
  '/b': { $ref: './ex.json' },
});

const documents: Record<string, [document: Element, mediaType: string]> = {
  'openapi-2 Path Item': [
    refractSwagger({ swagger: '2.0', paths: toItems('/paths') }),
    openApi2.latest('json'),
  ],
  'openapi-3-0 Path Item': [
    refractOpenApi3_0({ openapi: '3.0.4', paths: toItems('/paths') }),
    openApi30.latest('json'),
  ],
  'openapi-3-1 Path Item': [
    refractOpenApi3_1({ openapi: '3.1.2', paths: toItems('/paths') }),
    openApi31.latest('json'),
  ],
  'openapi-3-1 Schema': [
    refractOpenApi3_1({
      openapi: '3.1.2',
      components: { schemas: toItems('/components/schemas') },
    }),
    openApi31.latest('json'),
  ],
  'asyncapi-2 Channel Item': [
    refractAsyncApi2({ asyncapi: '2.6.0', channels: toItems('/channels') }),
    asyncApi2.latest('json'),
  ],
  'arazzo-1 JSON Schema': [
    refractArazzoSpecification1({
      arazzo: '1.0.1',
      components: { inputs: toItems('/components/inputs') },
    }),
    arazzo1.latest('json'),
  ],
};

describe('dereference', function () {
  context('strategies', function () {
    context('given reference leading to a reference that is not followed', function () {
      for (const [name, [document, mediaType]] of Object.entries(documents)) {
        specify(`should keep both as written: ${name}`, async function () {
          const expected = toValue(document);
          const dereferenced = await dereferenceApiDOM(document, {
            parse: { mediaType },
            resolve: { baseURI: 'https://example.com/root.json', external: false },
          });

          assert.deepEqual(toValue(dereferenced), expected);
        });
      }

      specify('should not mistake what circularReplacer returns for one', async function () {
        const $ref = '#/components/schemas/Node';
        const document = refractOpenApi3_1({
          openapi: '3.1.2',
          components: {
            schemas: {
              Entry: { $ref },
              Node: { not: { $ref: '#/components/schemas/Next' } },
              Next: { $ref },
            },
          },
        });
        const dereferenced = await dereferenceApiDOM(document, {
          parse: { mediaType: openApi31.latest('json') },
          resolve: { baseURI: 'https://example.com/root.json' },
          dereference: {
            circular: 'replace',
            circularReplacer: () => new ObjectElement({ $ref: 'replaced' }),
          },
        });

        assert.deepEqual(toValue(evaluate(dereferenced, '/components/schemas/Node/not')), {
          $ref: 'replaced',
        });
      });
    });
  });
});
