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

          specify('should annotate the Media Type Object with its media type', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const mediaType = evaluate<Element>(
              actual,
              '/0/paths/~1a/get/responses/200/content/application~1json',
            );
            const component = evaluate<Element>(actual, '/0/components/mediaTypes/Json');

            assert.strictEqual(toValue(mediaType.meta.get('media-type')), 'application/json');
            assert.isFalse(component.meta.hasKey('media-type'));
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

          specify('should annotate the Media Type Object with its media type', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const mediaType = evaluate<Element>(
              actual,
              '/0/paths/~1a/get/responses/200/content/application~1json',
            );

            assert.strictEqual(toValue(mediaType.meta.get('media-type')), 'application/json');
          });
        });

        context('given references to one component under different content keys', function () {
          const fixturePath = path.join(rootFixturePath, 'content-keys');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should dereference', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });

          specify('should annotate each Media Type Object with its media type', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const content = '/0/paths/~1a/post/requestBody/content';
            const json = evaluate<Element>(actual, `${content}/application~1json`);
            const text = evaluate<Element>(actual, `${content}/text~1plain`);
            const xml = evaluate<Element>(actual, `${content}/application~1xml`);

            assert.strictEqual(toValue(json.meta.get('media-type')), 'application/json');
            assert.strictEqual(toValue(text.meta.get('media-type')), 'text/plain');
            assert.strictEqual(toValue(xml.meta.get('media-type')), 'application/xml');
          });

          specify('should not annotate Header Object content entries', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const mediaType = evaluate<Element>(
              actual,
              '/0/paths/~1a/post/responses/200/headers/X-Rate-Limit/content/text~1plain',
            );

            assert.isTrue(isMediaTypeElement(mediaType));
            assert.isFalse(mediaType.meta.hasKey('media-type'));
          });

          specify('should not annotate the referenced component', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const component = evaluate<Element>(actual, '/0/components/mediaTypes/M');

            assert.isFalse(component.meta.hasKey('media-type'));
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

          specify('should not annotate the Media Type Object with a media type', async function () {
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const mediaType = evaluate<Element>(actual, '/0/components/mediaTypes/JsonRef');

            assert.isFalse(mediaType.meta.hasKey('media-type'));
          });
        });
      });
    });
  });
});
