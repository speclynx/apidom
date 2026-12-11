import path from 'node:path';
import { assert } from 'chai';
import { Element } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { isMediaTypeElement, mediaTypes } from '@speclynx/apidom-ns-openapi-3-1';
import { evaluate } from '@speclynx/apidom-json-pointer';
import { fileURLToPath } from 'node:url';

import { loadJsonFile } from '../../../../helpers.ts';
import { dereference } from '../../../../../src/index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootFixturePath = path.join(__dirname, 'fixtures');

describe('dereference', function () {
  context('strategies', function () {
    context('openapi-3-1', function () {
      context('Media Type Object', function () {
        context('given an internal reference in a Response content entry', function () {
          const fixturePath = path.join(rootFixturePath, 'content-internal');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should dereference', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });

          specify('should dereference to a Media Type Object', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const mediaType = evaluate<Element>(
              actual,
              '/0/paths/~1a/get/responses/200/content/application~1json',
            );

            assert.isTrue(isMediaTypeElement(mediaType));
          });
        });

        context('given an external reference in a Response content entry', function () {
          const fixturePath = path.join(rootFixturePath, 'content-external');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should dereference', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });

          specify('should dereference to a Media Type Object', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const mediaType = evaluate<Element>(
              actual,
              '/0/paths/~1a/get/responses/200/content/application~1json',
            );

            assert.isTrue(isMediaTypeElement(mediaType));
          });
        });

        context('given in components/mediaTypes field', function () {
          const fixturePath = path.join(rootFixturePath, 'components-media-types');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should dereference', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });

          specify('should dereference to a Media Type Object', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const mediaType = evaluate<Element>(actual, '/0/components/mediaTypes/JsonRef');

            assert.isTrue(isMediaTypeElement(mediaType));
          });
        });
      });
    });
  });
});
