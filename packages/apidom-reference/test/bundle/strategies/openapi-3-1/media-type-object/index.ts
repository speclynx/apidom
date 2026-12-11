import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assert } from 'chai';
import { toValue } from '@speclynx/apidom-core';
import { Element } from '@speclynx/apidom-datamodel';
import { mediaTypes } from '@speclynx/apidom-ns-openapi-3-1';
import { evaluate } from '@speclynx/apidom-json-pointer';

import { bundle } from '../../../../../src/index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootFixturePath = path.join(__dirname, 'fixtures');

describe('bundle', function () {
  context('strategies', function () {
    context('openapi-3-1', function () {
      context('Media Type Object', function () {
        context('given an external reference in the components/mediaTypes field', function () {
          const fixturePath = path.join(rootFixturePath, 'external');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify(
            'should hoist the external fragment into components/mediaTypes',
            async function () {
              const bundled = await bundle(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });

              assert.property(
                toValue(evaluate(bundled.result as Element, '/components/mediaTypes')) as object,
                'External',
              );
            },
          );

          specify('should rewrite the reference to an internal pointer', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.strictEqual(
              toValue(evaluate(bundled.result as Element, '/components/mediaTypes/Local/$ref')),
              '#/components/mediaTypes/External',
            );
          });

          specify('should produce a document without external $refs', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const serialized = JSON.stringify(toValue(bundled.result as Element));

            assert.notInclude(serialized, 'mt.json');
          });
        });

        context('given an external reference in a Response content entry', function () {
          const fixturePath = path.join(rootFixturePath, 'external-content');
          const rootFilePath = path.join(fixturePath, 'root.json');
          const contentPointer = '/paths/~1a/get/responses/200/content/application~1json';

          specify(
            'should hoist the external fragment into components/mediaTypes',
            async function () {
              const bundled = await bundle(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });

              assert.deepEqual(
                toValue(evaluate(bundled.result as Element, '/components/mediaTypes/Mt')),
                { schema: { type: 'string' } },
              );
              assert.notProperty(
                toValue(evaluate(bundled.result as Element, '/components')) as object,
                'schemas',
              );
            },
          );

          specify('should rewrite the reference to an internal pointer', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.strictEqual(
              toValue(evaluate(bundled.result as Element, `${contentPointer}/$ref`)),
              '#/components/mediaTypes/Mt',
            );
          });

          specify('should produce a document without external $refs', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const serialized = JSON.stringify(toValue(bundled.result as Element));

            assert.notInclude(serialized, 'mt.json');
          });
        });
      });
    });
  });
});
