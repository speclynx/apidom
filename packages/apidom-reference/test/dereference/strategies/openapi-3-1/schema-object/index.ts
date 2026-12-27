import path from 'node:path';
import util from 'node:util';
import { assert } from 'chai';
import { ArrayElement, Element, ObjectElement } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { isSchemaElement, mediaTypes, SchemaElement } from '@speclynx/apidom-ns-openapi-3-1';
import { evaluate } from '@speclynx/apidom-json-pointer';
import { fileURLToPath } from 'node:url';

import {
  dereference,
  dereferenceApiDOM,
  parse,
  Reference,
  ReferenceSet,
  resolve,
} from '../../../../../src/index.ts';
import File from '../../../../../src/File.ts';
import JSONParser from '../../../../../src/parse/parsers/json/index.ts';
import FileResolver from '../../../../../src/resolve/resolvers/file/index-node.ts';
import UnresolvableReferenceError from '../../../../../src/errors/UnresolvableReferenceError.ts';
import MaximumDereferenceDepthError from '../../../../../src/errors/MaximumDereferenceDepthError.ts';
import MaximumResolveDepthError from '../../../../../src/errors/MaximumResolveDepthError.ts';
import ResolveError from '../../../../../src/errors/ResolveError.ts';
import EvaluationJsonSchema$anchorError from '../../../../../src/errors/EvaluationJsonSchema$anchorError.ts';
import UnmatchedResolverError from '../../../../../src/errors/UnmatchedResolverError.ts';
import { loadFile, loadJsonFile } from '../../../../helpers.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootFixturePath = path.join(__dirname, 'fixtures');

describe('dereference', function () {
  context('strategies', function () {
    context('openapi-3-1', function () {
      context('Schema Object - $ref keyword from core vocabulary', function () {
        context('given Schema Objects pointing internally and externally', function () {
          const fixturePath = path.join(rootFixturePath, 'internal-external');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });

          specify('should dereference resolved documents without resolvers', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const parseOptions = { mediaType: mediaTypes.latest('json') };
            const refSet = await resolve(rootFilePath, { parse: parseOptions });
            const actual = await dereference(rootFilePath, {
              parse: parseOptions,
              resolve: { resolvers: [] },
              dereference: { refSet },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });

          specify(
            'should dereference given resolver configured by resolverOpts',
            async function () {
              class SuffixResolver extends FileResolver {
                public suffixes?: string[];

                canRead(file: File): boolean {
                  return this.suffixes!.some((suffix) => file.uri.endsWith(suffix));
                }
              }
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
                resolve: {
                  resolvers: [new SuffixResolver()],
                  resolverOpts: { suffixes: ['.json'] },
                },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            },
          );

          specify('should apply semantics to external fragment', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const fragment = evaluate(dereferenced, '/0/components/schemas/Order');

            assert.isTrue(isSchemaElement(fragment));
          });

          specify(
            'should annotate transcluded element with additional metadata',
            async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const dereferenced = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const fragment = evaluate<Element>(
                dereferenced,
                '/0/components/schemas/User/properties/profile',
              );

              assert.strictEqual(
                (fragment.meta.get('ref-fields') as Record<string, unknown>)['$ref'],
                '#/components/schemas/UserProfile',
              );
            },
          );
        });

        context('given Schema Objects pointing internally only', function () {
          const fixturePath = path.join(rootFixturePath, 'internal-only');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects with links keyword', function () {
          const fixturePath = path.join(rootFixturePath, 'links');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects pointing to internal indirections', function () {
          const fixturePath = path.join(rootFixturePath, 'indirect-internal');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects with internal cycles', function () {
          const fixturePath = path.join(rootFixturePath, 'cycle-internal');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const parent = evaluate(
              dereferenced,
              '/0/components/schemas/User/properties/parent/properties/parent',
            );
            const cyclicParent = evaluate(
              dereferenced,
              '/0/components/schemas/User/properties/parent/properties/parent/properties/parent/properties/parent',
            );

            assert.strictEqual(parent, cyclicParent);
          });
        });

        context('given Schema Objects leading back to a schema with $ref', function () {
          const fixturePath = path.join(rootFixturePath, 'cycle-alias');

          for (const name of ['Head', 'Alias', 'Node', 'Sibling', 'External']) {
            specify(`should dereference ${name}`, async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const dereferenced = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const next = `/0/components/schemas/${name}/properties/next`;

              assert.strictEqual(
                evaluate(dereferenced, next),
                evaluate(dereferenced, `${next}/properties/next`),
              );
            });
          }

          specify('should combine keywords next to $ref once', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const strict = '/0/components/schemas/Node/properties/strict';

            assert.lengthOf(evaluate<ArrayElement>(dereferenced, `${strict}/allOf`), 1);
            assert.lengthOf(evaluate<ArrayElement>(dereferenced, `${strict}/allOf/0/allOf`), 1);
          });

          specify('should dereference within allOf next to $ref', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const parent = '/0/components/schemas/Child/properties/parent';

            assert.strictEqual(
              evaluate(dereferenced, parent),
              evaluate(dereferenced, `${parent}/allOf/0/properties/parent`),
            );
          });
        });

        context('given Schema Objects with keywords next to circular $ref', function () {
          const fixturePath = path.join(rootFixturePath, 'cycle-siblings');

          for (const name of ['Tree/properties/child', 'Ring']) {
            specify(
              `should pass the referencing schema to circularReplacer: ${name}`,
              async function () {
                const rootFilePath = path.join(fixturePath, 'root.json');
                const dereferenced = await dereference(rootFilePath, {
                  parse: { mediaType: mediaTypes.latest('json') },
                  dereference: {
                    circular: 'replace',
                    circularReplacer: (
                      _ref: Element,
                      { referencingElement }: { referencingElement: ObjectElement },
                    ) => {
                      referencingElement.remove('$ref');
                      referencingElement.set('x-circular', true);
                      return referencingElement;
                    },
                  },
                });

                assert.deepEqual(toValue(evaluate(dereferenced, `/0/components/schemas/${name}`)), {
                  description: 'next to $ref',
                  'x-circular': true,
                });
              },
            );
          }
        });

        context('given Schema Objects with advanced internal cycles', function () {
          const fixturePath = path.join(rootFixturePath, 'cycle-internal-advanced');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const parent = evaluate(
              dereferenced,
              '/0/components/schemas/PlatformMenuTree/properties/children/items/properties/children/items',
            );
            const cyclicParent = evaluate(
              dereferenced,
              '/0/components/schemas/PlatformMenuTree/properties/children/items/properties/children/items/properties/children/items',
            );

            assert.strictEqual(parent, cyclicParent);
          });
        });

        context('given Schema Objects with internal cycles in array', function () {
          const fixturePath = path.join(rootFixturePath, 'cycle-internal-in-array');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const parent = evaluate(dereferenced, '/0/components/schemas/User/properties/parent');
            const cyclicParent = evaluate(
              dereferenced,
              '/0/components/schemas/User/properties/parent/oneOf/0/properties/parent',
            );

            assert.strictEqual(parent, cyclicParent);
          });
        });

        context('given Schema Objects with external cycles', function () {
          const fixturePath = path.join(rootFixturePath, 'cycle-external');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            const parent = evaluate(
              dereferenced,
              '/0/components/schemas/User/properties/profile/properties/parent/properties/parent',
            );
            const cyclicParent = evaluate(
              dereferenced,
              '/0/components/schemas/User/properties/profile/properties/parent/properties/parent/properties/parent',
            );

            assert.strictEqual(parent, cyclicParent);
          });
        });

        context('given Schema Objects with internal and external cycles', function () {
          const fixturePath = path.join(rootFixturePath, 'cycle-internal-external');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const user = evaluate(
              dereferenced,
              '/0/components/schemas/User/properties/profile/properties/user/properties/profile',
            );
            const cyclicUserInProfile = evaluate(
              dereferenced,
              '/0/components/schemas/User/properties/profile/properties/user/properties/profile/properties/user/properties/profile',
            );

            assert.strictEqual(user, cyclicUserInProfile);
          });
        });

        context('given Schema Objects with external circular dependency', function () {
          const fixturePath = path.join(rootFixturePath, 'external-circular-dependency');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects with external resolution disabled', function () {
          const fixturePath = path.join(rootFixturePath, 'ignore-external');

          specify('should not dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
              resolve: { external: false },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects with overlapping keywords', function () {
          const fixturePath = path.join(rootFixturePath, 'merging-keywords');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects referencing an $id in the same document', function () {
          specify('should dereference given external=false', async function () {
            const fixturePath = path.join(rootFixturePath, '$ref-urn');
            const actual = await dereference(path.join(fixturePath, 'root.json'), {
              parse: { mediaType: mediaTypes.latest('json') },
              resolve: { external: false },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });

          specify('should leave references as they are given internal=false', async function () {
            const rootFilePath = path.join(rootFixturePath, '$id-internal', 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
              resolve: { internal: false },
            });

            assert.deepEqual(toValue(actual), [loadJsonFile(rootFilePath)]);
          });
        });

        context(
          'given external schema being an internal reference and internal=false',
          function () {
            specify('should leave the reference leading to it as it is', async function () {
              const rootFilePath = path.join(rootFixturePath, 'external-alias', 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
                resolve: { internal: false },
              });

              assert.deepEqual(toValue(actual), [loadJsonFile(rootFilePath)]);
            });
          },
        );

        context('given document reached only from a schema with $id', function () {
          specify('should resolve the document', async function () {
            const rootFilePath = path.join(rootFixturePath, '$id-resolve', 'root.json');
            const refSet = await resolve(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.deepEqual(
              refSet.refs.map((ref) => path.basename(ref.uri)),
              ['root.json', 'ex.json'],
            );
          });
        });

        context(
          'given Schema Objects with $id containing URN and $ref containing fragment only',
          function () {
            const fixturePath = path.join(rootFixturePath, '$id-urn-fragment');

            specify('should dereference', async function () {
              const actual = await dereference(path.join(fixturePath, 'root.json'), {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context('given unrelated schema with invalid $id', function () {
          const fixturePath = path.join(rootFixturePath, '$id-invalid');

          specify('should dereference', async function () {
            const actual = await dereference(path.join(fixturePath, 'root.json'), {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects with keywords next to $ref', function () {
          const fixturePath = path.join(rootFixturePath, '$ref-siblings');

          specify(
            'should keep the referenced schema within allOf unless annotations',
            async function () {
              const actual = await dereference(path.join(fixturePath, 'root.json'), {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            },
          );

          specify('should locate the referenced schema', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: {
                mediaType: mediaTypes.latest('json'),
                parserOpts: { sourceMap: true, strict: false },
              },
            });
            const paging = evaluate<Element>(dereferenced, '/0/components/schemas/Paging');

            for (const pointer of ['AllOf', 'AllOf/allOf/1']) {
              const schema = evaluate<Element>(dereferenced, `/0/components/schemas/${pointer}`);

              assert.isNumber(schema.startLine);
              assert.strictEqual(schema.startLine, paging.startLine);
              assert.strictEqual(schema.meta.get('ref-origin'), rootFilePath);
              assert.strictEqual(
                schema.meta.get('ref-origin-pointer'),
                '/components/schemas/Paging',
              );
            }
          });
        });

        context('given Schema Objects pointing externally only', function () {
          const fixturePath = path.join(rootFixturePath, 'external-only');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects pointing to external indirections', function () {
          const fixturePath = path.join(rootFixturePath, 'external-indirections');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });

          specify('should apply semantics to eventual external fragment', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const fragment = evaluate(dereferenced, '/0/components/schemas/Indirection');

            assert.isTrue(isSchemaElement(fragment));
          });
        });

        context('given Schema Objects with $schema keyword defined', function () {
          const fixturePath = path.join(rootFixturePath, '$schema-defined');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context(
          'given Schema Objects with $schema keyword defined in enclosing Schema Object',
          function () {
            let dereferenced: any;
            let expected: any;

            beforeEach(async function () {
              const fixturePath = path.join(rootFixturePath, '$schema-enclosing');
              const rootFilePath = path.join(fixturePath, 'root.json');
              dereferenced = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));
            });

            specify('should dereference', async function () {
              assert.deepEqual(toValue(dereferenced), expected);
            });

            specify('should retain $schema before dereferencing', function () {
              const profile = evaluate<Element>(
                dereferenced,
                '/0/components/schemas/User/properties/profile',
              );

              assert.strictEqual(
                toValue(profile.meta.get('inheritedDialectIdentifier')),
                'https://spec.openapis.org/oas/3.1/dialect/base',
              );
            });
          },
        );

        context('given Schema Objects with mixed $schema keyword defined', function () {
          const fixturePath = path.join(rootFixturePath, '$schema-mixed');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects with undefined $schema keyword', function () {
          let dereferenced: any;
          let expected: any;

          beforeEach(async function () {
            const fixturePath = path.join(rootFixturePath, '$schema-undefined');
            const rootFilePath = path.join(fixturePath, 'root.json');
            dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));
          });

          specify('should dereference', async function () {
            assert.deepEqual(toValue(dereferenced), expected);
          });

          specify('should inherit default $schema dialect for User', function () {
            const user = evaluate<Element>(dereferenced, '/0/components/schemas/User');

            assert.strictEqual(
              toValue(user.meta.get('inheritedDialectIdentifier')),
              'https://spec.openapis.org/oas/3.1/dialect/base',
            );
          });

          specify('should inherit default $schema dialect for User.login', function () {
            const user = evaluate<Element>(
              dereferenced,
              '/0/components/schemas/User/properties/login',
            );

            assert.strictEqual(
              toValue(user.meta.get('inheritedDialectIdentifier')),
              'https://spec.openapis.org/oas/3.1/dialect/base',
            );
          });

          specify('should inherit default $schema dialect for UserProfile', function () {
            const user = evaluate<Element>(dereferenced, '/0/components/schemas/UserProfile');

            assert.strictEqual(
              toValue(user.meta.get('inheritedDialectIdentifier')),
              'https://spec.openapis.org/oas/3.1/dialect/base',
            );
          });

          specify('should inherit default $schema dialect for UserProfile.login', function () {
            const user = evaluate<Element>(
              dereferenced,
              '/0/components/schemas/UserProfile/properties/avatar',
            );

            assert.strictEqual(
              toValue(user.meta.get('inheritedDialectIdentifier')),
              'https://spec.openapis.org/oas/3.1/dialect/base',
            );
          });
        });

        context('given Schema Objects pointing to external documents', function () {
          const dereferenceFixture = (fixtureName: string) =>
            dereference(path.join(rootFixturePath, fixtureName, 'root.json'), {
              parse: { mediaType: mediaTypes.latest('json') },
            });
          const inheritedDialectOf = (dereferenced: Element, jsonPointer: string) =>
            toValue(
              evaluate<Element>(dereferenced, jsonPointer).meta.get('inheritedDialectIdentifier'),
            );

          specify('should inherit the default dialect of the entry document', async function () {
            const dereferenced = await dereferenceFixture('dialect-external');

            assert.strictEqual(
              inheritedDialectOf(dereferenced, '/0/components/schemas/User'),
              'https://spec.openapis.org/oas/3.2/dialect/2025-09-17',
            );
            assert.strictEqual(
              inheritedDialectOf(dereferenced, '/0/components/schemas/User/properties/login'),
              'https://spec.openapis.org/oas/3.2/dialect/2025-09-17',
            );
          });

          specify('should inherit jsonSchemaDialect of the entry document', async function () {
            const dereferenced = await dereferenceFixture('dialect-external-explicit');

            assert.strictEqual(
              inheritedDialectOf(dereferenced, '/0/components/schemas/User'),
              'https://example.com/dialect',
            );
          });

          specify('should inherit the dialect of the referencing document', async function () {
            const dereferenced = await dereferenceFixture('dialect-external-chain');

            assert.strictEqual(
              inheritedDialectOf(dereferenced, '/0/components/schemas/User'),
              'https://spec.openapis.org/oas/3.2/dialect/2025-09-17',
            );
          });

          specify('should inherit the dialect through a chain of bare files', async function () {
            const dereferenced = await dereferenceFixture('dialect-external-bare-chain');

            assert.strictEqual(
              inheritedDialectOf(dereferenced, '/0/components/schemas/User/properties/id'),
              'https://example.com/dialect',
            );
          });

          specify(
            'should inherit the dialect of the document of a single element',
            async function () {
              const rootFilePath = path.join(rootFixturePath, 'dialect-external', 'root.json');
              const parseResult = await parse(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const schemaElement = evaluate<SchemaElement>(
                parseResult.api!,
                '/components/schemas/User',
              );
              const dereferenced = await dereferenceApiDOM(schemaElement, {
                parse: { mediaType: mediaTypes.latest('json') },
                resolve: { baseURI: `${rootFilePath}#/components/schemas/User` },
              });

              assert.strictEqual(
                toValue(dereferenced.meta.get('inheritedDialectIdentifier')),
                'https://spec.openapis.org/oas/3.2/dialect/2025-09-17',
              );
            },
          );

          specify(
            'should inherit the dialect of the referenced OpenAPI document',
            async function () {
              const dereferenced = await dereferenceFixture('dialect-external-openapi');

              assert.strictEqual(
                inheritedDialectOf(dereferenced, '/0/components/schemas/User'),
                'https://spec.openapis.org/oas/3.2/dialect/2025-09-17',
              );
            },
          );
        });

        context('given Schema Objects with unrecognized $schema keyword defined', function () {
          const fixturePath = path.join(rootFixturePath, '$schema-unrecognized');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context(
          'given Schema Objects with $id keyword defined directly in referencing Schema Object',
          function () {
            const fixturePath = path.join(rootFixturePath, '$id-uri-direct');

            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context(
          'given Schema Objects with $id keyword defined in enclosing Schema Object',
          function () {
            const fixturePath = path.join(rootFixturePath, '$id-uri-enclosing');

            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context(
          'given Schema Objects with $id keyword defined in enclosing Schema Object of external file',
          function () {
            const fixturePath = path.join(rootFixturePath, '$id-uri-enclosing-external');

            // the referenced fragment sits under a $id it doesn't declare itself, so its
            // nested $ref must resolve against that enclosing $id, not the retrieval URI
            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context(
          'given Schema Objects referencing a fragment enclosed by a different $id chain',
          function () {
            const fixturePath = path.join(rootFixturePath, '$id-uri-enclosing-transplant');

            // the referencing schema is visited first and sits under no $id, while the
            // fragment sits under one (and references a schema that sits under none);
            // the $refs inside must resolve against the bases of their own locations
            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context('given OpenAPI 3.2 documents identified by $self', function () {
          // documents are provided with their retrieval URIs: nothing is fetched
          const dereferenceProvided = async (
            fixture: string,
            rootURI: string,
            sharedURI: string,
          ) => {
            const parseOptions = { mediaType: mediaTypes.latest('json') };
            const refSet = new ReferenceSet();
            for (const [uri, file] of [
              [rootURI, 'openapi.json'],
              [sharedURI, 'foo.json'],
            ]) {
              const parseResult = await parse(path.join(rootFixturePath, fixture, file), {
                parse: parseOptions,
              });
              refSet.add(new Reference({ uri, value: parseResult }));
            }
            const dereferenced = await dereference(rootURI, {
              parse: parseOptions,
              resolve: { resolvers: [] },
              dereference: { refSet },
            });
            return toValue(evaluate(dereferenced, '/0/paths/~1foo/get/requestBody'));
          };

          specify('should resolve references against absolute $self', async function () {
            const actual = await dereferenceProvided(
              '$self-identity',
              'file:///home/someone/src/api/openapi.json',
              'https://git.example.com/shared/blob/main/shared/foo.json',
            );

            assert.deepEqual(actual, {
              content: {
                'application/json': {
                  schema: {
                    $id: 'https://example.com/api/schemas/foo',
                    properties: {
                      bar: { $id: 'https://example.com/api/schemas/bar', type: 'string' },
                    },
                  },
                },
              },
            });
          });

          specify('should resolve relative $self and $id', async function () {
            const actual = await dereferenceProvided(
              '$self-$id',
              'https://staging.example.com/upload/openapi.json',
              'https://staging.example.com/upload/foo.json',
            );

            assert.deepEqual(actual, {
              content: {
                'application/json': {
                  schema: {
                    $id: '/api/schemas/foo',
                    properties: { bar: { $id: '/api/schemas/bar', type: 'string' } },
                  },
                },
              },
            });
          });

          specify(
            'should report failure behind $ref resolved against $id with opaque $self',
            async function () {
              const parseOptions = { mediaType: mediaTypes.latest('json') };
              const rootURI = 'https://example.com/api/openapi.json';
              const refSet = new ReferenceSet();
              for (const [uri, file] of [
                [rootURI, 'openapi.json'],
                ['https://example.com/schemas/ext.json', 'ext.json'],
              ]) {
                const parseResult = await parse(path.join(rootFixturePath, '$self-opaque', file), {
                  parse: parseOptions,
                });
                refSet.add(new Reference({ uri, value: parseResult }));
              }
              const errors: UnresolvableReferenceError[] = [];
              await dereference(rootURI, {
                parse: parseOptions,
                resolve: { resolvers: [] },
                dereference: {
                  refSet,
                  continueOnError: (error: UnresolvableReferenceError) => errors.push(error),
                },
              });

              assert.deepEqual(
                errors.map((error: any) => [
                  error.refFieldValue,
                  error.trace.map((hop: any) => hop.refFieldValue),
                ]),
                [['#/Missing', ['ext.json#/Bad']]],
              );
            },
          );

          specify(
            'should report the location of failure behind internal $ref in generic document with $self',
            async function () {
              const rootURI = 'https://example.com/api/root.json';
              const refSet = new ReferenceSet();
              refSet.add(
                new Reference({
                  uri: rootURI,
                  value: await parse(path.join(rootFixturePath, '$self-location', 'root.json'), {
                    parse: { mediaType: mediaTypes.latest('json') },
                  }),
                }),
              );
              // parsed generically: the document isn't refracted to OpenAPI
              const exURI = 'https://example.com/api/ex.json';
              const exData = loadFile(path.join(rootFixturePath, '$self-location', 'ex.json'));
              refSet.add(
                new Reference({
                  uri: exURI,
                  value: await new JSONParser().parse(new File({ uri: exURI, data: exData })),
                }),
              );
              const errors: UnresolvableReferenceError[] = [];
              await dereference(rootURI, {
                parse: { mediaType: mediaTypes.latest('json') },
                resolve: { resolvers: [] },
                dereference: {
                  refSet,
                  continueOnError: (error: UnresolvableReferenceError) => errors.push(error),
                },
              });

              assert.deepEqual(
                errors.map((error: any) => error.location),
                ['/components/schemas/T/properties/x'],
              );
            },
          );
        });

        context('given Schema Objects with $id keyword pointing to external files', function () {
          const fixturePath = path.join(rootFixturePath, '$id-uri-external');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context(
          'given Schema Objects with $id keyword pointing to external files and containing cycle',
          function () {
            const fixturePath = path.join(rootFixturePath, '$id-uri-external-circular-structures');

            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const actualAsString = util.inspect(toValue(actual), { depth: null });
              const expected = loadFile(path.join(fixturePath, 'dereferenced.txt')).trimEnd();

              assert.strictEqual(actualAsString, expected);
            });
          },
        );

        context(
          'given Schema Objects with relative $id keyword and $ref sharing its basename',
          function () {
            const fixturePath = path.join(rootFixturePath, '$id-relative-sibling');

            specify(
              'should resolve the $ref against the document URI, not the $id',
              async function () {
                // a relative $id resolves against the document's retrieval URI; it
                // must not match a $ref only because the two share a basename
                const rootFilePath = path.join(fixturePath, 'root.json');
                const actual = await dereference(rootFilePath, {
                  parse: { mediaType: mediaTypes.latest('json') },
                });
                const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

                assert.deepEqual(toValue(actual), expected);
              },
            );
          },
        );

        context('given Schema Objects with $id keyword assigned after refraction', function () {
          const fixturePath = path.join(rootFixturePath, '$id-assigned-after-refraction');
          const uri = 'https://example.com/root.json';

          const parseWith$id = async ($id: string) => {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const parseResult = await parse(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            // the $id is set on the element, so refraction-time metadata knows nothing about it
            evaluate<SchemaElement>(parseResult.result as Element, '/components/schemas/Pet').set(
              '$id',
              $id,
            );
            return new ReferenceSet({ refs: [new Reference({ uri, value: parseResult })] });
          };

          specify('should dereference $ref matching the assigned $id', async function () {
            const refSet = await parseWith$id('urn:example:pet');
            const actual = await dereference(uri, { dereference: { refSet } });

            assert.deepEqual(
              toValue(
                evaluate(actual.result as Element, '/components/schemas/User/properties/pet'),
              ),
              {
                $id: 'urn:example:pet',
                type: 'object',
                properties: { name: { type: 'string' } },
              },
            );
          });

          specify('should not match $ref against a different assigned $id', async function () {
            const refSet = await parseWith$id('urn:example:other');

            try {
              await dereference(uri, { dereference: { refSet } });
              assert.fail('should throw DereferenceError');
            } catch (error: any) {
              assert.instanceOf(error, UnresolvableReferenceError);
              // @ts-ignore
              assert.instanceOf(error.cause, UnmatchedResolverError);
            }
          });
        });

        context('given Schema Objects with unresolvable $id values', function () {
          const fixturePath = path.join(rootFixturePath, '$id-unresolvable');

          specify('should throw error', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            try {
              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              assert.fail('should throw DereferenceError');
            } catch (error: any) {
              assert.instanceOf(error, UnresolvableReferenceError);
              // @ts-ignore
              assert.instanceOf(error.cause, ResolveError);
              // @ts-ignore
              assert.match(error.cause.message, /\/schemas\/nested\/ex\.json"$/);
            }
          });
        });

        context('given Schema Objects with $ref keyword containing URL', function () {
          const fixturePath = path.join(rootFixturePath, '$ref-url');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context(
          'given Schema Objects with $ref keyword containing relative references',
          function () {
            const fixturePath = path.join(rootFixturePath, '$ref-url-relative-reference');

            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context(
          'given Schema Objects with $ref keyword containing URL and JSON Pointer fragment',
          function () {
            const fixturePath = path.join(rootFixturePath, '$ref-url-pointer');

            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context('given Schema Objects with $ref keyword containing URL and $anchor', function () {
          const fixturePath = path.join(rootFixturePath, '$ref-url-$anchor');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects with $ref keyword containing URL path override', function () {
          const fixturePath = path.join(rootFixturePath, '$ref-url-path-override');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const parseResult = await parse(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const uri = 'https://example.com/';
            const reference = new Reference({ uri, value: parseResult });
            const refSet = new ReferenceSet({ refs: [reference] });

            const actual = await dereference(uri, {
              dereference: { refSet },
              parse: { mediaType: mediaTypes.latest('json') },
            });

            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects with $ref keyword containing resolvable URL', function () {
          const fixturePath = path.join(rootFixturePath, '$ref-url-resolvable');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects with $ref keyword containing unresolvable URL', function () {
          const fixturePath = path.join(rootFixturePath, '$ref-url-unresolvable');

          specify('should throw error', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            try {
              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              assert.fail('should throw DereferenceError');
            } catch (error: any) {
              assert.instanceOf(error, UnresolvableReferenceError);
              // @ts-ignore
              assert.instanceOf(error.cause, ResolveError);
            }
          });
        });

        context(
          'given Schema Objects with $ref keyword containing Uniform Resource Name',
          function () {
            const fixturePath = path.join(rootFixturePath, '$ref-urn');

            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context(
          'given Schema Objects with $ref keyword containing Uniform Resource Name and JSON Pointer fragment',
          function () {
            const fixturePath = path.join(rootFixturePath, '$ref-urn-pointer');

            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context(
          'given Schema Objects with $ref keyword containing Uniform Resource Name and $anchor',
          function () {
            const fixturePath = path.join(rootFixturePath, '$ref-urn-$anchor');

            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context(
          'given Schema Objects with $ref keyword containing unresolvable Uniform Resource Name',
          function () {
            const fixturePath = path.join(rootFixturePath, '$ref-urn-unresolvable');

            specify('should throw error', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              try {
                await dereference(rootFilePath, {
                  parse: { mediaType: mediaTypes.latest('json') },
                });
                assert.fail('should throw DereferenceError');
              } catch (error: any) {
                assert.instanceOf(error, UnresolvableReferenceError);
                // @ts-ignore
                assert.instanceOf(error.cause, UnmatchedResolverError);
              }
            });
          },
        );

        context(
          'given Schema Objects with $anchor keyword pointing to internal schema',
          function () {
            const fixturePath = path.join(rootFixturePath, '$anchor-internal');

            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context(
          'given Schema Objects with $anchor keyword after $id pointing to internal schema',
          function () {
            const fixturePath = path.join(rootFixturePath, '$anchor-internal-no-embedding');

            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const parseResult = await parse(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const uri = 'https://example.com/';
              const reference = new Reference({ uri, value: parseResult });
              const refSet = new ReferenceSet({ refs: [reference] });

              const actual = await dereference(uri, {
                dereference: { refSet },
                parse: { mediaType: mediaTypes.latest('json') },
              });

              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context(
          'given Schema Objects with $anchor keyword pointing to external schema',
          function () {
            const fixturePath = path.join(rootFixturePath, '$anchor-external');

            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context('given Schema Objects with various document boundaries', function () {
          const fixturePath = path.join(rootFixturePath, 'document-boundaries');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.yml');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('yaml') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context(
          'given Schema Objects with the same $anchor in a schema with its own $id',
          function () {
            const fixturePath = path.join(rootFixturePath, '$anchor-embedded');

            specify('should dereference', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            });
          },
        );

        context('given Schema Objects with the same $anchor in a transcluded schema', function () {
          const fixturePath = path.join(rootFixturePath, '$anchor-transcluded');

          specify('should find the one within the document', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const schema = evaluate<Element>(dereferenced, '/0/components/schemas/Reference');

            assert.deepEqual(toValue(schema), { $anchor: 'name', type: 'string' });
            assert.strictEqual(
              schema.meta.get('ref-origin-pointer'),
              '/components/schemas/Name/$defs/Name',
            );
          });
        });

        context('given Schema Objects with not found $anchor', function () {
          const fixturePath = path.join(rootFixturePath, '$anchor-not-found');

          specify('should throw error', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            try {
              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              assert.fail('should throw DereferenceError');
            } catch (error: any) {
              assert.instanceOf(error, UnresolvableReferenceError);
              // @ts-ignore
              assert.instanceOf(error.cause, EvaluationJsonSchema$anchorError);
            }
          });
        });

        context('given Boolean JSON Schemas', function () {
          const fixturePath = path.join(rootFixturePath, 'boolean-json-schema');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects and maxDepth of dereference', function () {
          const fixturePath = path.join(rootFixturePath, 'max-depth');

          specify('should throw error', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');

            try {
              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
                dereference: { maxDepth: 2 },
              });
              assert.fail('should throw MaximumDereferenceDepthError');
            } catch (error: any) {
              assert.instanceOf(error, UnresolvableReferenceError);
              // @ts-ignore
              assert.instanceOf(error.cause, MaximumDereferenceDepthError);
              // @ts-ignore
              assert.match(error.cause.message, /fixtures\/max-depth\/ex2.json"$/);
            }
          });
        });

        context('given Schema Objects and maxDepth of resolution', function () {
          const fixturePath = path.join(rootFixturePath, 'max-depth');

          specify('should throw error', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');

            try {
              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
                resolve: { maxDepth: 2 },
              });
              assert.fail('should throw MaximumResolveDepthError');
            } catch (error: any) {
              assert.instanceOf(error, UnresolvableReferenceError);
              // @ts-ignore
              assert.instanceOf(error.cause, MaximumResolveDepthError);
              // @ts-ignore
              assert.match(error.cause.message, /fixtures\/max-depth\/ex2.json"$/);
            }
          });
        });

        context('given Schema Objects with unresolvable reference', function () {
          const fixturePath = path.join(rootFixturePath, 'unresolvable-reference');

          specify('should throw error', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            try {
              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              assert.fail('should throw DereferenceError');
            } catch (e) {
              assert.instanceOf(e, UnresolvableReferenceError);
            }
          });
        });

        context('given Schema Objects with invalid JSON Pointer', function () {
          const fixturePath = path.join(rootFixturePath, 'invalid-pointer');

          specify('should throw error', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            try {
              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              assert.fail('should throw DereferenceError');
            } catch (e) {
              assert.instanceOf(e, UnresolvableReferenceError);
            }
          });
        });

        context('given Schema Objects with infinite recursion', function () {
          const fixturePath = path.join(rootFixturePath, 'infinite-recursion');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects with direct circular external reference', function () {
          const fixturePath = path.join(rootFixturePath, 'direct-external-circular');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects with direct circular internal reference', function () {
          const fixturePath = path.join(rootFixturePath, 'direct-internal-circular');

          specify('should throw error', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            try {
              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              assert.fail('should throw DereferenceError');
            } catch (e) {
              assert.instanceOf(e, UnresolvableReferenceError);
            }
          });
        });

        context('given Schema Objects with indirect circular external reference', function () {
          const fixturePath = path.join(rootFixturePath, 'indirect-external-circular');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Schema Objects with indirect circular internal reference', function () {
          const fixturePath = path.join(rootFixturePath, 'indirect-internal-circular');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });
      });
    });
  });
});
