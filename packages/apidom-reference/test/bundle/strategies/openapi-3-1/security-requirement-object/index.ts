import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assert } from 'chai';
import { toValue } from '@speclynx/apidom-core';
import { Element } from '@speclynx/apidom-datamodel';
import { mediaTypes } from '@speclynx/apidom-ns-openapi-3-1';

import { bundle } from '../../../../../src/index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootFixturePath = path.join(__dirname, 'fixtures');

describe('bundle', function () {
  context('strategies', function () {
    context('openapi-3-1', function () {
      context('Security Requirement Object', function () {
        context('given URI to another document in OpenAPI 3.2', function () {
          const rootFilePath = path.join(rootFixturePath, 'uri-external', 'root.json');

          specify('should hoist Security Scheme Object and rename the keys', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.deepEqual(toValue(bundled.result as Element), {
              openapi: '3.2.0',
              security: [{ key: ['read'] }, { '#/x-schemes/key': [] }],
              paths: {
                '/a': { get: { security: [{ key: [] }] } },
              },
              'x-schemes': {
                key: { type: 'http', scheme: 'bearer' },
              },
              components: {
                securitySchemes: {
                  key: { type: 'http', scheme: 'bearer' },
                },
              },
            });
          });

          specify('should leave the keys with resolve.external disabled', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
              resolve: { external: false },
            });

            assert.deepEqual(
              toValue((bundled.result as Element & { security: Element }).security),
              [
                { 'other.json#/components/securitySchemes/key': ['read'] },
                { '#/x-schemes/key': [] },
              ],
            );
          });
        });

        context('given URI and Reference Object to the same Security Scheme Object', function () {
          const rootFilePath = path.join(rootFixturePath, 'shared-with-ref', 'root.json');

          specify('should hoist it once', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.deepEqual(toValue(bundled.result as Element), {
              openapi: '3.2.0',
              security: [{ key: [] }],
              components: {
                securitySchemes: {
                  viaRef: { $ref: '#/components/securitySchemes/key' },
                  key: { type: 'http', scheme: 'bearer' },
                },
              },
            });
          });
        });

        context('given URI whose component name is taken', function () {
          const rootFilePath = path.join(rootFixturePath, 'name-collision', 'root.json');

          specify('should hoist under a unique name', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const { security, components } = toValue(bundled.result as Element) as {
              security: Record<string, string[]>[];
              components: { securitySchemes: Record<string, unknown> };
            };
            const [componentName, hoistedName] = Object.keys(security[0]);

            assert.strictEqual(componentName, 'key');
            assert.notStrictEqual(hoistedName, 'key');
            assert.deepEqual(components.securitySchemes[hoistedName], {
              type: 'http',
              scheme: 'bearer',
            });
          });
        });

        context('given self-reference URI', function () {
          const rootFilePath = path.join(rootFixturePath, 'self-reference', 'root.json');

          specify('should normalize it to a bare fragment', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.deepEqual(
              toValue((bundled.result as Element & { security: Element }).security),
              [{ '#/x-schemes/key': [] }],
            );
          });
        });

        context('given OpenAPI 3.1', function () {
          const rootFilePath = path.join(rootFixturePath, 'openapi-3-1', 'root.json');

          specify('should leave the keys as they are', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.deepEqual(toValue(bundled.result as Element), {
              openapi: '3.1.0',
              security: [{ 'other.json#/components/securitySchemes/key': [] }],
            });
          });
        });
      });
    });
  });
});
