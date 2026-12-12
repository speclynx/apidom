import path from 'node:path';
import { assert } from 'chai';
import { ParseResultElement, Element } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { isParameterElement, mediaTypes, refract } from '@speclynx/apidom-ns-openapi-3-1';
import { evaluate } from '@speclynx/apidom-json-pointer';
import { fileURLToPath } from 'node:url';

import { loadJsonFile } from '../../../../helpers.ts';
import { dereference, dereferenceApiDOM, resolve, parse } from '../../../../../src/index.ts';
import DereferenceError from '../../../../../src/errors/DereferenceError.ts';
import UnresolvableReferenceError from '../../../../../src/errors/UnresolvableReferenceError.ts';
import MaximumDereferenceDepthError from '../../../../../src/errors/MaximumDereferenceDepthError.ts';
import MaximumResolveDepthError from '../../../../../src/errors/MaximumResolveDepthError.ts';
import Reference from '../../../../../src/Reference.ts';
import ReferenceSet from '../../../../../src/ReferenceSet.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootFixturePath = path.join(__dirname, 'fixtures');

describe('dereference', function () {
  context('strategies', function () {
    context('openapi-3-1', function () {
      context('Reference Object', function () {
        context('given Reference Objects pointing internally and externally', function () {
          const fixturePath = path.join(rootFixturePath, 'internal-external');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });

          specify('should apply semantics to external fragment', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const fragment = evaluate(dereferenced, '/0/components/parameters/externalRef');

            assert.isTrue(isParameterElement(fragment));
          });

          specify(
            'should annotate transcluded element with additional metadata',
            async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const dereferenced = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const fragment = evaluate<Element>(dereferenced, '/0/components/parameters/userId');

              assert.strictEqual(
                (fragment.meta.get('ref-fields') as Record<string, unknown>)['$ref'],
                '#/components/parameters/indirection1',
              );
              assert.strictEqual(
                (fragment.meta.get('ref-fields') as Record<string, unknown>)['description'],
                'override',
              );
            },
          );
        });

        context('given Reference Objects pointing internally only', function () {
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

        context('given Reference Objects pointing externally only', function () {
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

        context('given Reference Objects pointing to external cycles', function () {
          const fixturePath = path.join(rootFixturePath, 'external-cycle');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const parent = evaluate<Element>(
              dereferenced,
              '/0/components/schemas/externalSchema/properties',
            );

            const cyclicParent = evaluate<Element>(
              dereferenced,
              '/0/components/schemas/externalSchema/properties/parent/properties',
            );

            assert.strictEqual(parent, cyclicParent);
          });
        });

        context('given Reference Objects pointing to external indirections', function () {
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
            const fragment = evaluate<Element>(
              dereferenced,
              '/0/components/parameters/externalRef',
            );

            assert.isTrue(isParameterElement(fragment));
          });
        });

        context('given Reference Objects with additional fields', function () {
          const fixturePath = path.join(rootFixturePath, 'additional-fields');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Reference Objects with additional ignored fields', function () {
          const fixturePath = path.join(rootFixturePath, 'additional-ignored-fields');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Reference Objects to Response Objects in OpenAPI 3.1', function () {
          const fixturePath = path.join(rootFixturePath, 'response-summary-3-1');

          specify('should not override summary of Response Objects', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Reference Objects to Response Objects in OpenAPI 3.2', function () {
          const fixturePath = path.join(rootFixturePath, 'response-summary-3-2');

          specify('should override summary of Response Objects', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Reference Objects under keys that annotate their elements', function () {
          const fixturePath = path.join(rootFixturePath, 'key-meta');
          const parseOptions = { mediaType: mediaTypes.latest('json') };

          const metaAt = async (pointer: string, name: string) => {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, { parse: parseOptions });
            return evaluate<Element>(actual.api!, pointer).meta.get(name);
          };

          specify('should annotate Response Objects with the status code', async function () {
            assert.strictEqual(
              await metaAt('/paths/~1a/get/responses/200', 'http-status-code'),
              '200',
            );
            assert.strictEqual(
              await metaAt('/paths/~1a/get/responses/default', 'http-status-code'),
              'default',
            );
          });

          specify('should annotate Header Objects with the header name', async function () {
            assert.strictEqual(
              await metaAt('/paths/~1a/get/responses/200/headers/X-Rate', 'header-name'),
              'X-Rate',
            );
            assert.strictEqual(
              await metaAt('/paths/~1a/get/responses/200/headers/X-Copy', 'header-name'),
              'X-Copy',
            );
          });

          specify('should annotate Media Type Objects with the media type', async function () {
            assert.strictEqual(
              await metaAt('/paths/~1a/get/responses/200/content/text~1plain', 'media-type'),
              'text/plain',
            );
            assert.strictEqual(
              await metaAt('/paths/~1a/get/responses/404/content/application~1xml', 'media-type'),
              'application/xml',
            );
          });

          specify('should not annotate elements under other keys', async function () {
            assert.isUndefined(await metaAt('/components/responses/Missing', 'http-status-code'));
          });

          specify('should annotate a single Reference Object with its key', async function () {
            const pointer = '/paths/~1a/get/responses/200';
            const uri = path.join(fixturePath, 'root.json');
            const parseResult = await parse(uri, { parse: parseOptions });
            const actual = await dereferenceApiDOM(evaluate<Element>(parseResult.api!, pointer), {
              parse: parseOptions,
              resolve: { baseURI: `${uri}#${pointer}` },
            });

            assert.strictEqual(actual.meta.get('http-status-code'), '200');
          });
        });

        context('given single Reference Object to Response Object', function () {
          const parseOptions = { mediaType: mediaTypes.latest('json') };
          const pointer = '/paths/~1a/get/responses/200';

          const dereferenceSingle = async (fixture: string) => {
            const uri = path.join(rootFixturePath, fixture, 'root.json');
            const parseResult = await parse(uri, { parse: parseOptions });
            return dereferenceApiDOM(evaluate<Element>(parseResult.api!, pointer), {
              parse: parseOptions,
              resolve: { baseURI: `${uri}#${pointer}` },
            });
          };

          specify('should not override summary in OpenAPI 3.1 document', async function () {
            const actual = await dereferenceSingle('response-summary-3-1');

            assert.deepEqual(toValue(actual), { description: 'ok' });
          });

          specify('should override summary in OpenAPI 3.2 document', async function () {
            const actual = await dereferenceSingle('response-summary-3-2');

            assert.deepEqual(toValue(actual), { description: 'ok', summary: 'ref summary' });
          });

          context('given its document cannot be read', function () {
            // Reference Object to an external Response, outside of any readable document
            const dereferenceDetached = (mediaType: string) => {
              const element = refract(
                { $ref: '../response-summary-external/ext.json#/Target', summary: 'ref summary' },
                { element: 'reference' },
              );
              element.meta.set('referenced-element', 'response');
              return dereferenceApiDOM(element, {
                parse: { mediaType },
                resolve: { baseURI: path.join(rootFixturePath, 'missing', 'root.json#/x') },
              });
            };

            specify('should not override summary in OpenAPI 3.1 media type', async function () {
              const actual = await dereferenceDetached(mediaTypes.findBy('3.1.1', 'json'));

              assert.deepEqual(toValue(actual), { description: 'ok' });
            });

            specify('should override summary in OpenAPI 3.2 media type', async function () {
              const actual = await dereferenceDetached(mediaTypes.findBy('3.2.1', 'json'));

              assert.deepEqual(toValue(actual), { description: 'ok', summary: 'ref summary' });
            });
          });
        });

        context('given OpenAPI document with non-string openapi field', function () {
          specify('should take the version from the media type', async function () {
            const rootFilePath = path.join(
              rootFixturePath,
              'response-summary-numeric',
              'root.json',
            );
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.findBy('3.1.1', 'json') },
            });

            assert.deepEqual(toValue(evaluate(actual, '/0/paths/~1a/get/responses/200')), {
              description: 'ok',
            });
          });
        });

        context('given external Reference Object to Response Object with summary', function () {
          const fixturePath = path.join(rootFixturePath, 'response-summary-external');

          specify('should override summary when entry document is OpenAPI 3.2', async function () {
            const rootFilePath = path.join(fixturePath, 'root-3-2.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.deepEqual(toValue(evaluate(actual, '/0/components/responses/R')), {
              description: 'ok',
              summary: 'ref summary',
            });
          });

          specify(
            'should not override summary when entry document is OpenAPI 3.1',
            async function () {
              const rootFilePath = path.join(fixturePath, 'root-3-1.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });

              assert.deepEqual(toValue(evaluate(actual, '/0/components/responses/R')), {
                description: 'ok',
              });
            },
          );
        });

        context('given OpenAPI 3.2 document with relative $self', function () {
          const fixturePath = path.join(rootFixturePath, '$self-base-uri');

          specify('should resolve relative $ref against $self', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });

          specify('should annotate transcluded element with retrieval URI', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const fragment = evaluate<Element>(dereferenced, '/0/components/parameters/external');

            assert.strictEqual(toValue(fragment.meta.get('ref-origin')), rootFilePath);
          });
        });

        context('given OpenAPI 3.1 document with $self', function () {
          const fixturePath = path.join(rootFixturePath, '$self-3-1-ignored');

          specify('should ignore $self', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given $self and $ref containing the retrieval URI of the document', function () {
          const rootFilePath = path.join(rootFixturePath, '$self-retrieval-uri', 'root.json');

          specify('should treat the reference as internal', async function () {
            const parseOptions = { mediaType: mediaTypes.latest('json') };
            const internalOnly = await dereference(rootFilePath, {
              parse: parseOptions,
              resolve: { external: false },
            });
            const externalOnly = await dereference(rootFilePath, {
              parse: parseOptions,
              resolve: { internal: false },
            });
            const tag = { name: 'tag', in: 'query' };

            assert.deepEqual(
              toValue(evaluate(internalOnly, '/0/components/parameters/ByFileName')),
              tag,
            );
            assert.deepEqual(
              toValue(evaluate(internalOnly, '/0/components/parameters/BySelf')),
              tag,
            );
            assert.deepEqual(
              toValue(evaluate(externalOnly, '/0/components/parameters/ByFileName')),
              { $ref: './root.json#/components/parameters/Tag' },
            );
            assert.deepEqual(toValue(evaluate(externalOnly, '/0/components/parameters/BySelf')), {
              $ref: './canonical.json#/components/parameters/Tag',
            });
          });
        });

        context('given external documents sharing the same $self', function () {
          const fixturePath = path.join(rootFixturePath, '$self-shared');

          specify(
            'should dereference internal references within their own document',
            async function () {
              const actual = await dereference(path.join(fixturePath, 'root.json'), {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

              assert.deepEqual(toValue(actual), expected);
            },
          );
        });

        context('given OpenAPI 3.2 document with absolute $self', function () {
          const fixturePath = path.join(rootFixturePath, '$self-absolute');
          const uri = path.join(fixturePath, 'root.json');
          const parseOptions = { mediaType: mediaTypes.latest('json') };

          // the external document is provided under the URI it resolves to against $self
          const toForeignReference = async () =>
            new Reference({
              uri: 'https://example.com/api/shared/foo.json',
              value: await parse(path.join(fixturePath, 'foo.json'), {
                parse: { mediaType: 'application/json' },
              }),
            });

          specify('should resolve $ref against $self', async function () {
            const refSet = new ReferenceSet();
            refSet
              .add(new Reference({ uri, value: await parse(uri, { parse: parseOptions }) }))
              .add(await toForeignReference());
            const actual = await dereference(uri, {
              parse: parseOptions,
              dereference: { refSet },
              resolve: { resolvers: [] },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });

          specify('should dereference a single element given its document', async function () {
            const parseResult = await parse(uri, { parse: parseOptions });
            const [{ components }] = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            for (const name of ['Internal', 'ByIdentity', 'Relative', 'External']) {
              const pointer = `/components/parameters/${name}`;
              const element = evaluate<Element>(parseResult.api!, pointer);
              const refSet = new ReferenceSet();
              // the single element is added first to create rootRef
              refSet
                .add(
                  new Reference({
                    uri: `${uri}#${pointer}`,
                    value: new ParseResultElement([element]),
                  }),
                )
                .add(new Reference({ uri, value: parseResult }))
                .add(await toForeignReference());
              const actual = await dereferenceApiDOM(element, {
                parse: parseOptions,
                resolve: { baseURI: `${uri}#${pointer}`, resolvers: [] },
                dereference: { refSet },
              });

              assert.deepEqual(toValue(actual), components.parameters[name]);
            }
          });

          specify(
            'should not read anything for a single element given its document',
            async function () {
              const parseResult = await parse(uri, { parse: parseOptions });
              const pointer = '/components/parameters/Internal';
              const element = evaluate<Element>(parseResult.api!, pointer);
              const refSet = new ReferenceSet();
              refSet
                .add(
                  new Reference({
                    uri: `${uri}#${pointer}`,
                    value: new ParseResultElement([element]),
                  }),
                )
                .add(new Reference({ uri, value: parseResult }));
              const reads: string[] = [];
              const recordingResolver = {
                name: 'recording',
                canRead: () => true,
                read: async (file: { uri: string }) => {
                  reads.push(file.uri);
                  throw new Error('not readable');
                },
              };
              await dereferenceApiDOM(element, {
                parse: parseOptions,
                resolve: { baseURI: `${uri}#${pointer}`, resolvers: [recordingResolver as any] },
                dereference: { refSet },
              });

              assert.deepEqual(reads, []);
            },
          );
        });

        context('given OpenAPI 3.2 document with invalid $self', function () {
          const fixturePath = path.join(rootFixturePath, '$self-unresolvable');
          const parseOptions = { mediaType: mediaTypes.latest('json') };
          const $selfs = ['http://', '%', 'http://[bad'];

          // the document with the given $self is provided as already parsed
          const toReferenceSet = async ($self: string, entry?: string) => {
            const uri = path.join(fixturePath, 'root.json');
            const parseResult = await parse(uri, { parse: parseOptions });
            (parseResult.api as any).set('$self', $self);
            const refSet = new ReferenceSet();
            if (entry !== undefined) {
              refSet.add(
                new Reference({ uri: entry, value: await parse(entry, { parse: parseOptions }) }),
              );
            }
            return refSet.add(new Reference({ uri, value: parseResult }));
          };

          specify('should fail single element of a document with invalid $self', async function () {
            const uri = path.join(fixturePath, 'root.json');
            const pointer = '/components/parameters/Internal';
            const parseResult = await parse(uri, { parse: parseOptions });
            try {
              await dereferenceApiDOM(evaluate<Element>(parseResult.api!, pointer), {
                parse: parseOptions,
                resolve: { baseURI: `${uri}#${pointer}` },
              });
              assert.fail('should throw DereferenceError');
            } catch (error: any) {
              assert.instanceOf(error, DereferenceError);
              assert.strictEqual(
                (error.cause as Error).message,
                `Invalid $self "http://[bad" of "${uri}"`,
              );
            }
          });

          $selfs.forEach(($self) => {
            specify(`should fail with invalid $self "${$self}"`, async function () {
              const uri = path.join(fixturePath, 'root.json');
              try {
                await dereference(uri, {
                  parse: parseOptions,
                  dereference: { refSet: await toReferenceSet($self), continueOnError: true },
                });
                assert.fail('should throw DereferenceError');
              } catch (error: any) {
                assert.instanceOf(error, DereferenceError);
                assert.strictEqual(
                  (error.cause as Error).message,
                  `Invalid $self "${$self}" of "${uri}"`,
                );
              }
            });

            specify(
              `should report reference to a document with invalid $self "${$self}"`,
              async function () {
                const uri = path.join(fixturePath, 'root.json');
                const entry = path.join(fixturePath, 'entry.json');
                const errors: UnresolvableReferenceError[] = [];
                const actual = await dereference(entry, {
                  parse: parseOptions,
                  dereference: {
                    refSet: await toReferenceSet($self, entry),
                    continueOnError: (error: UnresolvableReferenceError) => errors.push(error),
                  },
                });

                assert.deepEqual(
                  errors.map((error: any) => [error.refFieldValue, error.cause.message]),
                  [
                    [
                      './root.json#/components/parameters/Tag',
                      `Invalid $self "${$self}" of "${uri}"`,
                    ],
                  ],
                );
                assert.deepEqual(toValue((actual.api as any).components.parameters), {
                  Referenced: { $ref: './root.json#/components/parameters/Tag' },
                  External: { name: 'external', in: 'query' },
                });
              },
            );
          });
        });

        context('given OpenAPI 3.2 document with opaque $self', function () {
          const rootFilePath = path.join(rootFixturePath, '$self-opaque', 'root.json');

          specify(
            'should report relative $ref that cannot be resolved against $self',
            async function () {
              const errors: UnresolvableReferenceError[] = [];
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
                dereference: {
                  continueOnError: (error: UnresolvableReferenceError) => errors.push(error),
                },
              });

              assert.deepEqual(
                errors.map((error: any) => error.refFieldValue),
                ['./ex.json#/parameters/external'],
              );
              assert.deepEqual(toValue((actual.api as any).components.parameters), {
                Internal: { name: 'tag', in: 'query' },
                ByIdentity: { name: 'tag', in: 'query' },
                Relative: { $ref: './ex.json#/parameters/external' },
                Tag: { name: 'tag', in: 'query' },
              });
            },
          );
        });

        context(
          'given single element of OpenAPI 3.2 document not in the reference set',
          function () {
            const parseOptions = { mediaType: mediaTypes.latest('json') };
            const pointer = '/paths/~1p';

            specify('should resolve references by $self to the document', async function () {
              const uri = path.join(rootFixturePath, '$self-single-element', 'root.json');
              const parseResult = await parse(uri, { parse: parseOptions });
              const actual = await dereferenceApiDOM(evaluate<Element>(parseResult.api!, pointer), {
                parse: parseOptions,
                resolve: { baseURI: `${uri}#${pointer}` },
              });

              assert.deepEqual(toValue(actual), {
                parameters: [
                  { name: 'tag', in: 'query' },
                  { name: 'x', in: 'query', schema: { type: 'string' } },
                ],
              });
            });

            specify('should resolve all its references against $self', async function () {
              const uri = path.join(rootFixturePath, '$self-single-element-base', 'root.json');
              const parseResult = await parse(uri, { parse: parseOptions });
              const actual = await dereferenceApiDOM(evaluate<Element>(parseResult.api!, pointer), {
                parse: parseOptions,
                resolve: { baseURI: `${uri}#${pointer}` },
              });

              assert.deepEqual(toValue(actual), {
                parameters: [
                  { name: 'transitive-self', in: 'query' },
                  { name: 'direct-self', in: 'query' },
                  { name: 'x', in: 'query', schema: { type: 'string', title: 'self' } },
                ],
              });
            });

            specify(
              'should resolve its references against the retrieval URI when the document cannot be loaded',
              async function () {
                const uri = path.join(rootFixturePath, '$self-single-element-base', 'missing.json');
                const parseResult = await parse(
                  path.join(rootFixturePath, '$self-single-element-base', 'root.json'),
                  { parse: parseOptions },
                );
                const actual = await dereferenceApiDOM(
                  evaluate<Element>(parseResult.api!, `${pointer}/parameters/1`),
                  { parse: parseOptions, resolve: { baseURI: `${uri}#${pointer}/parameters/1` } },
                );

                assert.deepEqual(toValue(actual), { name: 'direct-retrieval', in: 'query' });
              },
            );
          },
        );

        context('given OpenAPI 3.2 document with $self and maxDepth of resolution', function () {
          const rootFilePath = path.join(rootFixturePath, '$self-max-depth', 'root.json');

          specify('should throw error for its internal references', async function () {
            try {
              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
                resolve: { maxDepth: 1 },
              });
              assert.fail('should throw MaximumResolveDepthError');
            } catch (error: any) {
              assert.instanceOf(error, UnresolvableReferenceError);
              assert.instanceOf(error.cause, MaximumResolveDepthError);
              // @ts-ignore
              assert.strictEqual(error.refFieldValue, '#/components/parameters/Q');
              assert.match(error.cause.message, /fixtures\/\$self-max-depth\/ex.json"$/);
            }
          });
        });

        context('given Reference Objects with internal cycles', function () {
          const fixturePath = path.join(rootFixturePath, 'cycle-internal');

          // the Example Object reference points at the Parameter Object holding it: the Parameter
          // Object is read as an Example Object, where its `examples` field is plain data
          specify('should read the target as the expected type', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const example = evaluate<Element>(
              dereferenced,
              '/0/components/parameters/param1/examples/example1',
            );

            assert.strictEqual(example.element, 'example');
            assert.deepEqual(toValue(example), {
              examples: {
                example1: { $ref: '#/components/parameters/param1', description: 'test' },
              },
              description: 'test',
            });
          });
        });

        context('given a fragment referenced as different types', function () {
          ['parameter-first.json', 'header-first.json'].forEach((fixture) => {
            specify(`should read it as each expected type (${fixture})`, async function () {
              const rootFilePath = path.join(rootFixturePath, 'type-by-reference', fixture);
              const dereferenced = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              const parameter = evaluate<Element>(dereferenced, '/0/paths/~1a/get/parameters/0');
              const header = evaluate<Element>(
                dereferenced,
                '/0/paths/~1a/get/responses/200/headers/H',
              );

              assert.strictEqual(parameter.element, 'parameter');
              assert.strictEqual(header.element, 'header');
            });
          });
        });

        context('given Reference Objects sharing components', function () {
          specify('should dereference each shared component once', async function () {
            const rootFilePath = path.join(rootFixturePath, 'shared-callbacks', 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            let callback = evaluate<Element>(dereferenced, '/0/paths/~1a/post/callbacks/x') as any;

            for (let depth = 0; depth < 20; depth += 1) {
              const operation = callback.get('{$request.body#/u}').get('post');
              assert.strictEqual(callback.element, 'callback');
              // both references transclude the same dereferenced callback
              assert.strictEqual(
                operation.callbacks.get('a').get('{$request.body#/u}'),
                operation.callbacks.get('b').get('{$request.body#/u}'),
              );
              callback = operation.callbacks.get('a');
            }
          });
        });

        context('given Reference Objects with external resolution disabled', function () {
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

        context('given Reference Objects with direct circular internal reference', function () {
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

        context('given $ref field with direct circular internal reference to itself', function () {
          const fixturePath = path.join(rootFixturePath, 'direct-self-circular');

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

        context('given Reference Objects with indirect circular internal reference', function () {
          const fixturePath = path.join(rootFixturePath, 'indirect-internal-circular');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = [loadJsonFile(rootFilePath)];

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Reference Objects with direct circular external reference', function () {
          const fixturePath = path.join(rootFixturePath, 'direct-external-circular');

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

        context('given Reference Objects with indirect circular external reference', function () {
          const fixturePath = path.join(rootFixturePath, 'indirect-external-circular');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = [loadJsonFile(rootFilePath)];

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Reference Objects with unresolvable reference', function () {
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

        context('given Reference Objects with invalid JSON Pointer', function () {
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

        context('given Reference Objects with arbitrary circular references', function () {
          const fixturePath = path.join(rootFixturePath, 'ignore-arbitrary-$refs');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Reference Objects with external circular dependency', function () {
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

        context('given Reference Objects and maxDepth of dereference', function () {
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

        context('given Reference Objects and maxDepth of resolution', function () {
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

        context('given refSet is provided as an option', function () {
          specify('should dereference without external resolution', async function () {
            const fixturePath = path.join(__dirname, 'fixtures', 'refset-as-option');
            const uri = path.join(fixturePath, 'root.json');
            const refSet = await resolve(uri, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const actual = await dereference(uri, {
              dereference: { refSet },
              resolve: { resolvers: [] },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });

          specify('should dereference single ApiDOM fragment', async function () {
            const fixturePath = path.join(__dirname, 'fixtures', 'refset-as-option');
            const uri = path.join(fixturePath, 'root.json');
            const parseResult = await parse(uri, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            // @ts-ignore
            const referenceElement = parseResult.api?.components.parameters.get('externalRef');
            const refSet = new ReferenceSet();
            const rootFileReference = new Reference({ uri, value: parseResult });
            const referenceElementReference = new Reference({
              uri: `${uri}#/single-reference-object`,
              value: new ParseResultElement([referenceElement]),
            });
            // referenceElementReference needs to be added as first to create rootRef
            refSet.add(referenceElementReference).add(rootFileReference);

            const actual = await dereferenceApiDOM(referenceElement, {
              parse: { mediaType: mediaTypes.latest('generic') },
              resolve: { baseURI: uri },
              dereference: { refSet },
            });

            const expected = {
              name: 'externalParameter',
              in: 'query',
              description: 'external ref',
              required: true,
            };

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given path with invalid URL characters - spaces', function () {
          const fixturePath = path.join(rootFixturePath, 'path-encoding', 'path with spaces');

          specify('should dereference', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const actual = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const expected = loadJsonFile(path.join(fixturePath, 'dereferenced.json'));

            assert.deepEqual(toValue(actual), expected);
          });
        });

        context('given Reference Object failing within an external document', function () {
          const rootFilePath = path.join(rootFixturePath, 'external-unresolvable', 'root.json');

          specify('should report the location within that document', async function () {
            const errors: UnresolvableReferenceError[] = [];

            await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
              dereference: {
                continueOnError: (error: UnresolvableReferenceError) => errors.push(error),
              },
            });

            assert.deepEqual(
              errors.map((error: any) => [error.location, error.trace[0].location]),
              [['/components/responses/r/headers/h', '/paths/~1p/get/responses/200']],
            );
          });
        });

        context('given Reference Object with malformed URI', function () {
          const rootFilePath = path.join(rootFixturePath, 'malformed-uri', 'root.json');

          specify('should throw error', async function () {
            try {
              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
              });
              assert.fail('should throw UnresolvableReferenceError');
            } catch (e) {
              assert.instanceOf(e, UnresolvableReferenceError);
            }
          });

          specify('should report error to continueOnError callback', async function () {
            const errors: Error[] = [];
            await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
              dereference: { continueOnError: (error: Error) => errors.push(error) },
            });

            assert.lengthOf(errors, 1);
            assert.instanceOf(errors[0], UnresolvableReferenceError);
          });
        });

        context('given Reference Objects with continueOnError option', function () {
          const fixturePath = path.join(rootFixturePath, 'continue-on-error');

          context('and continueOnError is false (default)', function () {
            specify('should throw on first unresolvable reference', async function () {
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

          context('and continueOnError is true', function () {
            specify('should skip unresolvable references silently', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const actual = await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
                dereference: { continueOnError: true },
              });

              // working internal $ref should still be dereferenced
              const workingParam = evaluate(actual, '/0/components/parameters/working');
              assert.deepEqual(toValue(workingParam), { type: 'string' });
            });
          });

          context('and continueOnError is a callback function', function () {
            specify('should collect errors via callback', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const errors: Error[] = [];

              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
                dereference: {
                  continueOnError: (error: Error) => {
                    errors.push(error);
                  },
                },
              });

              assert.lengthOf(errors, 2);
            });

            specify('should produce DereferenceError instances', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const errors: Error[] = [];

              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
                dereference: {
                  continueOnError: (error: Error) => {
                    errors.push(error);
                  },
                },
              });

              errors.forEach((error) => {
                assert.instanceOf(error, UnresolvableReferenceError);
              });
            });

            specify('should include structured context on errors', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const errors: Error[] = [];

              await dereference(rootFilePath, {
                parse: { mediaType: mediaTypes.latest('json') },
                dereference: {
                  continueOnError: (error: Error) => {
                    errors.push(error);
                  },
                },
              });

              const error = errors[0] as any;
              assert.isString(error.uri);
              assert.isString(error.type);
              assert.isString(error.codeFrame);
              assert.isString(error.refFieldName);
              assert.isString(error.refFieldValue);
              assert.isArray(error.trace);
              assert.isDefined(error.cause);
            });

            specify(
              'should still dereference valid references alongside broken ones',
              async function () {
                const rootFilePath = path.join(fixturePath, 'root.json');
                const errors: Error[] = [];

                const actual = await dereference(rootFilePath, {
                  parse: { mediaType: mediaTypes.latest('json') },
                  dereference: {
                    continueOnError: (error: Error) => {
                      errors.push(error);
                    },
                  },
                });

                // working internal $ref should be dereferenced
                const workingParam = evaluate(actual, '/0/components/parameters/working');
                assert.deepEqual(toValue(workingParam), { type: 'string' });

                // broken refs should have produced errors
                assert.lengthOf(errors, 2);
              },
            );
          });

          context('and continueOnError with low maxDepth', function () {
            specify(
              'should not leak indirections across consecutive unresolvable references',
              async function () {
                const rootFilePath = path.join(fixturePath, 'root.json');
                const errors: Error[] = [];

                const actual = await dereference(rootFilePath, {
                  parse: { mediaType: mediaTypes.latest('json') },
                  dereference: {
                    maxDepth: 1,
                    continueOnError: (error: Error) => {
                      errors.push(error);
                    },
                  },
                });

                // errors should be resolve failures, not MaximumDereferenceDepthError
                errors.forEach((error) => {
                  assert.notInstanceOf(error.cause, MaximumDereferenceDepthError);
                });

                // working internal $ref should still resolve despite low maxDepth
                const workingParam = evaluate(actual, '/0/components/parameters/working');
                assert.deepEqual(toValue(workingParam), { type: 'string' });

                assert.lengthOf(errors, 2);
              },
            );
          });

          context('and continueOnError callback throws', function () {
            specify('should stop dereferencing immediately', async function () {
              const rootFilePath = path.join(fixturePath, 'root.json');
              const errors: Error[] = [];

              try {
                await dereference(rootFilePath, {
                  parse: { mediaType: mediaTypes.latest('json') },
                  dereference: {
                    continueOnError: (error: Error) => {
                      errors.push(error);
                      throw new Error('abort');
                    },
                  },
                });
                assert.fail('should throw');
              } catch (e: any) {
                assert.instanceOf(e, DereferenceError);
                assert.strictEqual((e as any).cause.message, 'abort');
                assert.lengthOf(errors, 1);
              }
            });
          });
        });
      });
    });
  });
});
