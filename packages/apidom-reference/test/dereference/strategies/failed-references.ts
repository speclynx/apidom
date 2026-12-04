import { assert } from 'chai';
import { Element, ParseResultElement } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { evaluate } from '@speclynx/apidom-json-pointer';
import { refractOpenApi3_0, mediaTypes as openApi30 } from '@speclynx/apidom-ns-openapi-3-0';
import { refractOpenApi3_1, mediaTypes as openApi31 } from '@speclynx/apidom-ns-openapi-3-1';
import { refractAsyncApi2, mediaTypes as asyncApi2 } from '@speclynx/apidom-ns-asyncapi-2';
import { refractArazzoSpecification1, mediaTypes as arazzo1 } from '@speclynx/apidom-ns-arazzo-1';

import { dereferenceApiDOM, Reference, ReferenceSet } from '../../../src/index.ts';
import UnresolvableReferenceError from '../../../src/errors/UnresolvableReferenceError.ts';

type Schemas = Record<string, object>;

const strategies: Record<
  string,
  { mediaType: string; pointer: string; toDocument: (schemas: Schemas) => Element }
> = {
  'openapi-3-0': {
    mediaType: openApi30.latest('json'),
    pointer: '#/components/schemas',
    toDocument: (schemas) => refractOpenApi3_0({ openapi: '3.0.4', components: { schemas } }),
  },
  'openapi-3-1': {
    mediaType: openApi31.latest('json'),
    pointer: '#/components/schemas',
    toDocument: (schemas) => refractOpenApi3_1({ openapi: '3.1.2', components: { schemas } }),
  },
  'asyncapi-2': {
    mediaType: asyncApi2.latest('json'),
    pointer: '#/components/schemas',
    toDocument: (schemas) => refractAsyncApi2({ asyncapi: '2.6.0', components: { schemas } }),
  },
  'arazzo-1': {
    mediaType: arazzo1.latest('json'),
    pointer: '#/components/inputs',
    toDocument: (inputs) =>
      refractArazzoSpecification1({ arazzo: '1.0.1', components: { inputs } }),
  },
};

const toRefSet = (...documents: Element[]) =>
  new ReferenceSet({
    refs: documents.map((document, index) => {
      document.classes.push('result');
      return new Reference({
        uri: `https://example.com/${'ab'[index]}.json`,
        value: new ParseResultElement([document]),
      });
    }),
  });

describe('dereference', function () {
  context('strategies', function () {
    context('given documents referring to each other and unresolvable reference', function () {
      for (const [name, { mediaType, pointer, toDocument }] of Object.entries(strategies)) {
        const $ref = `./b.json${pointer}/B`;

        for (const [kind, schema] of Object.entries({
          reference: { $ref },
          'nested reference': { type: 'object', properties: { b: { $ref } } },
        })) {
          specify(`should keep ${kind} as written: ${name}`, async function () {
            const document = toDocument({ A: schema });
            const expected = toValue(document);
            const external = toDocument({
              B: {
                type: 'object',
                properties: {
                  a: { $ref: `./a.json${pointer}/A` },
                  missing: { $ref: `${pointer}/Missing` },
                },
              },
            });
            const refSet = toRefSet(document, external);
            const errors: UnresolvableReferenceError[] = [];
            const dereferenced = await dereferenceApiDOM(
              refSet.rootRef!.value as ParseResultElement,
              {
                parse: { mediaType },
                resolve: { baseURI: 'https://example.com/a.json' },
                dereference: {
                  refSet,
                  continueOnError: (error: UnresolvableReferenceError) => errors.push(error),
                },
              },
            );

            assert.lengthOf(errors, 1);
            assert.deepEqual(toValue(dereferenced.result), expected);
          });
        }

        specify(`should dereference what the failed reference led to: ${name}`, async function () {
          const refSet = toRefSet(
            toDocument({
              Failed: { $ref: `./b.json${pointer}/Bad` },
              Z: { $ref: `./b.json${pointer}/Alias` },
            }),
            toDocument({
              Bad: {
                type: 'object',
                properties: {
                  alias: { $ref: `${pointer}/Alias` },
                  missing: { $ref: `${pointer}/Missing` },
                },
              },
              Alias: { $ref: `${pointer}/Tree` },
              Tree: { type: 'object', properties: { next: { $ref: `${pointer}/Alias` } } },
            }),
          );
          const dereferenced = await dereferenceApiDOM(
            refSet.rootRef!.value as ParseResultElement,
            {
              parse: { mediaType },
              resolve: { baseURI: 'https://example.com/a.json' },
              dereference: { refSet, continueOnError: true },
            },
          );
          const next = `${pointer.slice(1)}/Z/properties/next`;

          assert.strictEqual(
            evaluate(dereferenced.result!, next),
            evaluate(dereferenced.result!, `${next}/properties/next`),
          );
        });
      }
    });
  });
});
