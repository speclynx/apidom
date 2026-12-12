import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assert } from 'chai';
import { toValue } from '@speclynx/apidom-core';
import {
  Element,
  ParseResultElement,
  includesClasses,
  isParseResultElement,
} from '@speclynx/apidom-datamodel';
import { mediaTypes, isSchemaElement } from '@speclynx/apidom-ns-openapi-3-1';
import { evaluate } from '@speclynx/apidom-json-pointer';

import {
  bundle,
  dereference,
  dereferenceApiDOM,
  parse,
  resolve,
} from '../../../../../src/index.ts';
import BundleError from '../../../../../src/errors/BundleError.ts';
import * as url from '../../../../../src/util/url.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootFixturePath = path.join(__dirname, 'fixtures');

describe('bundle', function () {
  context('strategies', function () {
    context('openapi-3-1', function () {
      context('Schema Object', function () {
        context('given external JSON Schema document', function () {
          const inheritedDialectOf = async (fixtureName: string) => {
            const bundled = await bundle(path.join(rootFixturePath, fixtureName, 'root.json'), {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const schema = evaluate<Element>(
              bundled.result as Element,
              '/components/schemas/schemas',
            );

            return toValue(schema.meta.get('inheritedDialectIdentifier'));
          };

          specify('should inherit the default dialect of the entry document', async function () {
            assert.strictEqual(
              await inheritedDialectOf('dialect-external'),
              'https://spec.openapis.org/oas/3.2/dialect/2025-09-17',
            );
          });

          specify('should inherit jsonSchemaDialect of the entry document', async function () {
            assert.strictEqual(
              await inheritedDialectOf('dialect-external-explicit'),
              'https://example.com/dialect',
            );
          });

          specify('should inherit the dialect through a chain of bare files', async function () {
            const bundled = await bundle(
              path.join(rootFixturePath, 'dialect-external-bare-chain', 'root.json'),
              {
                parse: { mediaType: mediaTypes.latest('json') },
              },
            );
            const schema = evaluate<Element>(
              bundled.result as Element,
              '/components/schemas/common',
            );

            assert.strictEqual(
              toValue(schema.meta.get('inheritedDialectIdentifier')),
              'https://example.com/dialect',
            );
          });

          specify('should inherit the dialect in an external Path Item', async function () {
            const bundled = await bundle(
              path.join(rootFixturePath, 'dialect-external-path-item', 'root.json'),
              {
                parse: { mediaType: mediaTypes.latest('json') },
              },
            );
            const schema = evaluate<Element>(
              bundled.result as Element,
              '/components/pathItems/users/get/responses/200/content/application~1json/schema',
            );

            assert.strictEqual(
              toValue(schema.meta.get('inheritedDialectIdentifier')),
              'https://spec.openapis.org/oas/3.2/dialect/2025-09-17',
            );
          });
        });

        context('given external OpenAPI 3.2 document with $self', function () {
          specify('should embed it under its $self', async function () {
            const bundled = await bundle(
              path.join(rootFixturePath, '$self-external-document', 'root.json'),
              {
                parse: { mediaType: mediaTypes.latest('json') },
              },
            );
            const schemas = evaluate(bundled.result as Element, '/components/schemas');

            assert.strictEqual(
              toValue(evaluate(schemas, '/User/$ref')),
              'other/other.json#/components/schemas/Pet',
            );
            assert.strictEqual(toValue(evaluate(schemas, '/other/$id')), 'other/other.json');
            assert.deepEqual(toValue(evaluate(schemas, '/tag')), {
              $id: 'other/tag.json',
              type: 'string',
            });
          });
        });

        context('given OpenAPI 3.2 document with $self', function () {
          const rootFilePath = path.join(rootFixturePath, '$self-base-uri', 'root.json');
          let bundled: ParseResultElement;

          beforeEach(async function () {
            bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
          });

          specify('should embed resource resolved against $self', function () {
            assert.deepEqual(toValue(evaluate(bundled.result as Element, '/components/schemas')), {
              User: {
                type: 'object',
                properties: {
                  profile: { $ref: './ex.json' },
                },
              },
              Avatar: { type: 'string', format: 'uri' },
              ex: {
                $id: 'ex.json',
                type: 'object',
                properties: {
                  avatar: { $ref: './root.json#/components/schemas/Avatar' },
                },
              },
            });
          });

          specify('should keep $self', function () {
            assert.strictEqual(
              toValue(evaluate(bundled.result as Element, '/$self')),
              './nested/root.json',
            );
          });
        });

        context('given OpenAPI 3.1 document with $self', function () {
          specify('should resolve against the retrieval URI', async function () {
            const bundled = await bundle(
              path.join(rootFixturePath, '$self-3-1-ignored', 'root.json'),
              {
                parse: { mediaType: mediaTypes.latest('json') },
              },
            );

            assert.deepEqual(toValue(evaluate(bundled.result as Element, '/components/schemas')), {
              User: { $ref: './ex.json' },
              ex: { $id: 'ex.json', type: 'string' },
            });
          });
        });

        context('given invalid $self', function () {
          specify('should fail', async function () {
            const rootFilePath = path.join(rootFixturePath, '$self-unresolvable', 'root.json');
            try {
              await bundle(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
                bundle: { continueOnError: true },
              });
              assert.fail('should throw BundleError');
            } catch (error: any) {
              assert.instanceOf(error, BundleError);
              assert.strictEqual(
                (error.cause as Error).message,
                `Invalid $self "http://[bad" of "${rootFilePath}"`,
              );
            }
          });
        });

        context('given external document with invalid $id', function () {
          specify('should identify it by its URL', async function () {
            const bundled = await bundle(path.join(rootFixturePath, 'id-invalid', 'root.json'), {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.deepEqual(toValue(evaluate(bundled.result as Element, '/components/schemas')), {
              A: { $ref: './ex.json#/$defs/B' },
              ex: {
                $id: 'ex.json',
                $defs: {
                  B: { type: 'boolean' },
                  C: { $ref: '#/$defs/B' },
                  D: { $ref: './ex.json#/$defs/B' },
                },
              },
            });
          });
        });

        context('given external boolean schema', function () {
          specify('should embed its equivalent object schema', async function () {
            const bundled = await bundle(
              path.join(rootFixturePath, 'boolean-schema', 'root.json'),
              {
                parse: { mediaType: mediaTypes.latest('json') },
              },
            );

            const components = evaluate(bundled.result as Element, '/components/schemas');

            assert.deepEqual(toValue(components), {
              A: { $ref: './ex.json' },
              B: { $ref: './ex-false.json' },
              C: { $ref: './ex-yaml.yaml' },
              ex: { $id: 'ex.json' },
              'ex-false': { $id: 'ex-false.json', not: {} },
              'ex-yaml': { $id: 'ex-yaml.yaml' },
            });
            assert.isTrue(isSchemaElement(evaluate(components, '/ex')));
            assert.isTrue(isSchemaElement(evaluate(components, '/ex-false')));
            assert.isTrue(isSchemaElement(evaluate(components, '/ex-false/not')));
            assert.isTrue(isSchemaElement(evaluate(components, '/ex-yaml')));
          });
        });

        context('given $id containing URN and $ref containing fragment only', function () {
          specify('should leave the document unchanged', async function () {
            const options = { parse: { mediaType: mediaTypes.latest('json') } };
            const rootFilePath = path.join(rootFixturePath, 'id-urn-fragment', 'root.json');
            const bundled = await bundle(rootFilePath, options);

            assert.deepEqual(toValue(bundled), toValue(await parse(rootFilePath, options)));
          });
        });

        context('given external Schema Object referenced by JSON Pointer', function () {
          const fixturePath = path.join(rootFixturePath, 'external-pointer');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should produce a ParseResultElement', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.isTrue(isParseResultElement(bundled));
          });

          specify('should bundle resolved documents without resolvers', async function () {
            const parseOptions = { mediaType: mediaTypes.latest('json') };
            const refSet = await resolve(rootFilePath, { parse: parseOptions });
            const actual = await bundle(rootFilePath, {
              parse: parseOptions,
              resolve: { resolvers: [] },
              bundle: { refSet },
            });
            const expected = await bundle(rootFilePath, { parse: parseOptions });

            assert.deepEqual(toValue(actual), toValue(expected));
          });

          specify('should embed the whole external schema resource', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const schemas = toValue(
              evaluate(bundled.result as Element, '/components/schemas'),
            ) as Record<string, object>;

            assert.lengthOf(Object.keys(schemas), 1);
            const [name] = Object.keys(schemas);
            assert.deepEqual(schemas[name], {
              $id: 'https://example.com/schemas/pets',
              $schema: 'https://json-schema.org/draft/2020-12/schema',
              $defs: {
                Pet: {
                  type: 'object',
                  properties: {
                    name: {
                      type: 'string',
                    },
                  },
                },
              },
            });
          });

          specify('should produce a components-schemas named-content element', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const schemas = evaluate<Element>(bundled.result as Element, '/components/schemas');

            assert.isTrue(includesClasses(schemas, ['components-schemas']));
          });

          specify('should rebase the referencing $ref onto the resource $id', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.strictEqual(
              toValue(
                evaluate(
                  bundled.result as Element,
                  '/paths/~1pets/get/responses/200/content/application~1json/schema/$ref',
                ),
              ),
              'https://example.com/schemas/pets#/$defs/Pet',
            );
          });

          specify('should annotate the embedded resource with its origin', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const embedded = evaluate<Element>(
              bundled.result as Element,
              '/components/schemas/pets',
            );

            assert.match(toValue(embedded.meta.get('ref-origin')) as string, /ex\.json$/);
          });
        });

        context('given external Schema Object referenced by absolute $id URI', function () {
          const fixturePath = path.join(rootFixturePath, 'external-id-uri');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should embed the resource and rebase the $ref onto its $id', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.strictEqual(
              toValue(evaluate(bundled.result as Element, '/components/schemas/pet/$id')),
              'https://example.com/schemas/pet',
            );
            assert.strictEqual(
              toValue(evaluate(bundled.result as Element, '/components/schemas/Pet/$ref')),
              'https://example.com/schemas/pet',
            );
          });
        });

        context('given external Schema Object referenced by $anchor', function () {
          const fixturePath = path.join(rootFixturePath, 'external-anchor');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should embed the resource carrying the anchor', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.strictEqual(
              toValue(
                evaluate(
                  bundled.result as Element,
                  '/components/schemas/user/$defs/UserProfile/$anchor',
                ),
              ),
              'user-profile',
            );
          });

          specify('should rebase the $anchor reference onto the resource $id', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.strictEqual(
              toValue(
                evaluate(
                  bundled.result as Element,
                  '/components/schemas/User/properties/profile/$ref',
                ),
              ),
              'https://example.com/schemas/user#user-profile',
            );
          });
        });

        context('given external Schema Object using $dynamicRef and $dynamicAnchor', function () {
          const fixturePath = path.join(rootFixturePath, 'dynamic-ref');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should preserve $dynamicRef and $dynamicAnchor verbatim', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.strictEqual(
              toValue(
                evaluate(bundled.result as Element, '/components/schemas/tree/$dynamicAnchor'),
              ),
              'node',
            );
            assert.strictEqual(
              toValue(
                evaluate(
                  bundled.result as Element,
                  '/components/schemas/tree/properties/children/items/$dynamicRef',
                ),
              ),
              '#node',
            );
          });

          specify('should rebase the referencing $ref onto the resource $id', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.strictEqual(
              toValue(evaluate(bundled.result as Element, '/components/schemas/Tree/$ref')),
              'https://example.com/schemas/tree',
            );
          });
        });

        context('given two references to the same external schema resource', function () {
          const fixturePath = path.join(rootFixturePath, 'shared-target');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should embed the resource only once', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const schemas = toValue(
              evaluate(bundled.result as Element, '/components/schemas'),
            ) as Record<string, object>;

            assert.hasAllKeys(schemas, ['Cat', 'Dog', 'pets']);
          });

          specify('should rebase both referencing $refs onto the resource $id', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.strictEqual(
              toValue(
                evaluate(
                  bundled.result as Element,
                  '/components/schemas/Cat/properties/friend/$ref',
                ),
              ),
              'https://example.com/schemas/pets#/$defs/Pet',
            );
            assert.strictEqual(
              toValue(
                evaluate(
                  bundled.result as Element,
                  '/components/schemas/Dog/properties/rival/$ref',
                ),
              ),
              'https://example.com/schemas/pets#/$defs/Pet',
            );
          });
        });

        context('given an external schema that references another external schema', function () {
          const fixturePath = path.join(rootFixturePath, 'nested-external');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should embed both resources flat into components.schemas', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const schemas = toValue(
              evaluate(bundled.result as Element, '/components/schemas'),
            ) as Record<string, object>;

            assert.hasAllKeys(schemas, ['Order', 'order', 'item']);
          });

          specify('should leave the nested $ref unchanged', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.strictEqual(
              toValue(
                evaluate(
                  bundled.result as Element,
                  '/components/schemas/order/properties/item/$ref',
                ),
              ),
              './item.json',
            );
          });
        });

        context('given external schema resources living in a subdirectory', function () {
          const fixturePath = path.join(rootFixturePath, 'subdirectory-resources');
          const rootFilePath = path.join(fixturePath, 'root.json');

          let bundled: ParseResultElement;

          beforeEach(async function () {
            bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
          });

          specify('should resolve nested $refs against the embedded resource', function () {
            // the embedded `order` resource is placed into the entry document's
            // components; the outer traversal must not re-bundle its `./item.json`
            // against the entry document's base URI
            const schemas = toValue(
              evaluate(bundled.result as Element, '/components/schemas'),
            ) as Record<string, object>;

            assert.hasAllKeys(schemas, ['order', 'item']);
          });

          specify('should embed each resource once with its subdirectory origin', function () {
            const item = evaluate<Element>(bundled.result as Element, '/components/schemas/item');

            assert.strictEqual(
              toValue(item.meta.get('ref-origin')),
              url.fromFileSystemPath(path.join(fixturePath, 'schemas', 'item.json')),
            );
          });

          specify('should assign $ids relative to the entry document', function () {
            assert.strictEqual(
              toValue(evaluate(bundled.result as Element, '/components/schemas/order/$id')),
              'schemas/order.json',
            );
            assert.strictEqual(
              toValue(evaluate(bundled.result as Element, '/components/schemas/item/$id')),
              'schemas/item.json',
            );
            assert.strictEqual(
              toValue(
                evaluate(
                  bundled.result as Element,
                  '/components/schemas/order/properties/item/$ref',
                ),
              ),
              './item.json',
            );
          });

          specify('should leave the referencing $ref unchanged', function () {
            assert.strictEqual(
              toValue(
                evaluate(
                  bundled.result as Element,
                  '/paths/~1orders/get/responses/200/content/application~1json/schema/$ref',
                ),
              ),
              './schemas/order.json',
            );
          });

          specify('should stay self-contained when moved elsewhere', async function () {
            const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'apidom-bundle-'));

            try {
              const movedFilePath = path.join(tmpDir, 'root.json');
              fs.writeFileSync(movedFilePath, JSON.stringify(toValue(bundled.result)));

              const dereferenced = await dereference(movedFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });

              assert.strictEqual(
                toValue(
                  evaluate(
                    dereferenced.result as Element,
                    '/paths/~1orders/get/responses/200/content/application~1json/schema/properties/item/properties/sku/type',
                  ),
                ),
                'string',
              );
            } finally {
              fs.rmSync(tmpDir, { recursive: true, force: true });
            }
          });
        });

        context('given circular external schema resources', function () {
          const fixturePath = path.join(rootFixturePath, 'circular-external');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should terminate and embed each resource once', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const schemas = toValue(
              evaluate(bundled.result as Element, '/components/schemas'),
            ) as Record<string, object>;

            assert.hasAllKeys(schemas, ['Person', 'person', 'pet']);
          });

          specify('should preserve the inner cross-resource $refs', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.strictEqual(
              toValue(
                evaluate(
                  bundled.result as Element,
                  '/components/schemas/person/properties/pet/$ref',
                ),
              ),
              './pet.json',
            );
            assert.strictEqual(
              toValue(
                evaluate(
                  bundled.result as Element,
                  '/components/schemas/pet/properties/owner/$ref',
                ),
              ),
              './person.json',
            );
          });
        });

        context('given an external Schema Object resource without a $id', function () {
          const fixturePath = path.join(rootFixturePath, 'id-assignment');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should assign a $id derived from the retrieval URI', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const schemas = toValue(
              evaluate(bundled.result as Element, '/components/schemas'),
            ) as Record<string, { $id?: string }>;
            const [name] = Object.keys(schemas);

            assert.strictEqual(schemas[name].$id, 'ex.json');
          });

          specify(
            'should leave the $ref unchanged as it already resolves to the assigned $id',
            async function () {
              const bundled = await bundle(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });

              assert.strictEqual(
                toValue(
                  evaluate(
                    bundled.result as Element,
                    '/paths/~1pets/get/responses/200/content/application~1json/schema/$ref',
                  ),
                ),
                './ex.json',
              );
            },
          );

          specify('should dereference the bundled document in place', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            // dereferencing the bundled ApiDOM without re-parsing it must resolve
            // the $ref against the embedded resource by its assigned $id
            const dereferenced = await dereferenceApiDOM(bundled, {
              parse: { mediaType: mediaTypes.latest('json') },
              resolve: { baseURI: rootFilePath },
              dereference: { immutable: false },
            });
            const schema = toValue(
              evaluate(
                dereferenced.result as Element,
                '/paths/~1pets/get/responses/200/content/application~1json/schema',
              ),
            ) as { $id?: string };

            assert.match(schema.$id as string, /ex\.json$/);
          });
        });

        context(
          'given an external Schema Object resource without a $id carrying a relative $ref',
          function () {
            const fixturePath = path.join(rootFixturePath, 'id-assignment-nested');
            const rootFilePath = path.join(fixturePath, 'root.json');

            specify('should assign $ids derived from the retrieval URIs', async function () {
              const bundled = await bundle(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const schemas = toValue(
                evaluate(bundled.result as Element, '/components/schemas'),
              ) as Record<string, { $id?: string }>;
              const $ids = Object.values(schemas).map((schema) => schema.$id);

              assert.sameMembers($ids, ['schemas/ex.json', 'schemas/tag.json']);
            });

            specify('should dereference the bundled document in place', async function () {
              const bundled = await bundle(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              // the $ref nested in the embedded resource must resolve against the $id the
              // bundler assigned after refraction, not against the entry document
              const dereferenced = await dereferenceApiDOM(bundled, {
                parse: { mediaType: mediaTypes.latest('json') },
                resolve: { baseURI: rootFilePath },
                dereference: { immutable: false },
              });
              const tag = toValue(
                evaluate(
                  dereferenced.result as Element,
                  '/paths/~1pets/get/responses/200/content/application~1json/schema/properties/tag',
                ),
              ) as { $id?: string; type?: string };

              assert.strictEqual(tag.type, 'string');
              assert.match(tag.$id as string, /schemas\/tag\.json$/);
            });
          },
        );

        context('given internal Schema Object references only', function () {
          const fixturePath = path.join(rootFixturePath, 'internal-only');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should leave internal $refs untouched and hoist nothing', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const schemas = toValue(
              evaluate(bundled.result as Element, '/components/schemas'),
            ) as Record<string, object>;

            assert.hasAllKeys(schemas, ['Pet', 'Person']);
            assert.strictEqual(
              toValue(
                evaluate(
                  bundled.result as Element,
                  '/components/schemas/Pet/properties/owner/$ref',
                ),
              ),
              '#/components/schemas/Person',
            );
          });
        });

        context('given an internal Schema Object reference by $id', function () {
          const fixturePath = path.join(rootFixturePath, 'internal-by-id');
          const rootFilePath = path.join(fixturePath, 'root.json');

          specify('should leave the $id reference untouched and hoist nothing', async function () {
            const bundled = await bundle(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const schemas = toValue(
              evaluate(bundled.result as Element, '/components/schemas'),
            ) as Record<string, object>;

            // a $ref to a $id/URN defined within the entry document is internal
            // even though its URI form is not a bare fragment — it must not embed
            // the entry document into itself
            assert.hasAllKeys(schemas, ['User', 'Pet']);
            assert.strictEqual(
              toValue(
                evaluate(bundled.result as Element, '/components/schemas/User/properties/pet/$ref'),
              ),
              'urn:example:pet',
            );
          });
        });

        context(
          'given an internal Schema Object reference inside a document at resolve.maxDepth',
          function () {
            const fixturePath = path.join(rootFixturePath, 'internal-ref-at-max-depth');
            const rootFilePath = path.join(fixturePath, 'root.json');

            specify(
              'should leave the internal $ref untouched without resolving',
              async function () {
                // the embedded resource is reached at depth 1; an internal $ref
                // within it needs no resolution and must not trip resolve.maxDepth
                const bundled = await bundle(rootFilePath, {
                  parse: { mediaType: mediaTypes.latest('json') },
                  resolve: { maxDepth: 1 },
                });

                assert.strictEqual(
                  toValue(
                    evaluate(
                      bundled.result as Element,
                      '/components/responses/Resp/content/application~1json/schema/properties/self/$ref',
                    ),
                  ),
                  '#/Resp',
                );
              },
            );
          },
        );
      });
    });
  });
});
