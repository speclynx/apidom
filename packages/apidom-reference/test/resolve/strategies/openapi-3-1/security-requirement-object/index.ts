import path from 'node:path';
import { assert } from 'chai';
import { mediaTypes } from '@speclynx/apidom-ns-openapi-3-1';
import { fileURLToPath } from 'node:url';

import { resolve } from '../../../../../src/index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootFixturePath = path.join(__dirname, 'fixtures');

describe('resolve', function () {
  context('strategies', function () {
    context('openapi-3-1', function () {
      context('Security Requirement Object', function () {
        context('given URI to another document in OpenAPI 3.2', function () {
          const fixturePath = path.join(rootFixturePath, 'uri-external');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should resolve', async function () {
            const refSet = await resolve(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.strictEqual(refSet.size, 2);
          });

          specify('should not resolve with external resolution disabled', async function () {
            const refSet = await resolve(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
              resolve: { external: false },
            });

            assert.strictEqual(refSet.size, 1);
          });
        });
      });
    });
  });
});
