import { assert } from 'chai';
import { ObjectElement, isElement } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { find } from '@speclynx/apidom-traverse';
import { parse } from '@speclynx/apidom-parser-adapter-json';

import {
  isRequestBodyElement,
  isResponseElement,
  isSchemaElement,
  JsonSchemaDialectElement,
  refractOpenApi3_1,
  refractSchema,
} from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('SchemaElement', function () {
      context('$schema keyword in embedded resources', function () {
        context('given Schema Object without $schema keyword', function () {
          specify('should annotate Schema Object with default dialect', function () {
            const genericObjectElement = new ObjectElement({
              openapi: '3.1.0',
              components: {
                schemas: {
                  user: {
                    $id: '1',
                    type: 'object',
                  },
                },
              },
            });
            const openApiElement = refractOpenApi3_1(genericObjectElement);
            const schemaElement = find(openApiElement, (path) => isSchemaElement(path.node))?.node;
            const actual = schemaElement?.meta.get('inheritedDialectIdentifier');
            const expected = toValue(JsonSchemaDialectElement.openApi3_1);

            assert.strictEqual(actual, expected);
          });
        });

        context('given OpenAPI 3.2 document', function () {
          const oas32Dialect = 'https://spec.openapis.org/oas/3.2/dialect/2025-09-17';

          context('given no jsonSchemaDialect field', function () {
            specify('should annotate Schema Object with OAS 3.2 dialect', function () {
              const genericObjectElement = new ObjectElement({
                openapi: '3.2.0',
                components: { schemas: { user: { type: 'object' } } },
              });
              const openApiElement = refractOpenApi3_1(genericObjectElement);
              const schemaElement = find(openApiElement, (path) =>
                isSchemaElement(path.node),
              )?.node;
              const actual = schemaElement?.meta.get('inheritedDialectIdentifier');

              assert.strictEqual(actual, oas32Dialect);
            });

            specify(
              'should annotate Schema Object in Request Body with OAS 3.2 dialect',
              function () {
                const genericObjectElement = new ObjectElement({
                  openapi: '3.2.0',
                  paths: {
                    '/a': {
                      get: {
                        requestBody: { content: { 'a/b': { schema: { type: 'string' } } } },
                      },
                    },
                  },
                });
                const openApiElement = refractOpenApi3_1(genericObjectElement);
                const schemaElement = find(openApiElement, (path) =>
                  isSchemaElement(path.node),
                )?.node;
                const actual = schemaElement?.meta.get('inheritedDialectIdentifier');

                assert.strictEqual(actual, oas32Dialect);
              },
            );
          });

          context('given jsonSchemaDialect field', function () {
            specify(
              'should annotate Schema Object with jsonSchemaDialect field value',
              function () {
                const genericObjectElement = new ObjectElement({
                  openapi: '3.2.0',
                  jsonSchemaDialect: 'https://arbitrary-schema-url.com/',
                  components: { schemas: { user: { type: 'object' } } },
                });
                const openApiElement = refractOpenApi3_1(genericObjectElement);
                const schemaElement = find(openApiElement, (path) =>
                  isSchemaElement(path.node),
                )?.node;
                const actual = schemaElement?.meta.get('inheritedDialectIdentifier');

                assert.strictEqual(actual, 'https://arbitrary-schema-url.com/');
              },
            );
          });
        });

        context('given sourceContext refract option', function () {
          specify('should annotate Schema Object with dialect of openapi version', function () {
            const schemaElement = refractSchema(
              { properties: { login: { type: 'string' } } },
              { sourceContext: { openapi: '3.2.0' } },
            );
            const loginElement = find(
              schemaElement,
              (path) => isSchemaElement(path.node) && path.node !== schemaElement,
            )?.node;

            assert.strictEqual(
              schemaElement.meta.get('inheritedDialectIdentifier'),
              'https://spec.openapis.org/oas/3.2/dialect/2025-09-17',
            );
            assert.strictEqual(
              loginElement?.meta.get('inheritedDialectIdentifier'),
              'https://spec.openapis.org/oas/3.2/dialect/2025-09-17',
            );
          });

          specify('should annotate Schema Object with OAS 3.1 dialect', function () {
            const schemaElement = refractSchema(
              { type: 'string' },
              { sourceContext: { openapi: '3.1.1' } },
            );

            assert.strictEqual(
              schemaElement.meta.get('inheritedDialectIdentifier'),
              toValue(JsonSchemaDialectElement.openApi3_1),
            );
          });

          specify('should annotate Schema Object with jsonSchemaDialect', function () {
            const schemaElement = refractSchema(
              { type: 'string' },
              {
                sourceContext: {
                  openapi: '3.2.0',
                  jsonSchemaDialect: 'https://example.com/dialect',
                },
              },
            );

            assert.strictEqual(
              schemaElement.meta.get('inheritedDialectIdentifier'),
              'https://example.com/dialect',
            );
          });
        });

        context('given OpenAPI 3.1 document without jsonSchemaDialect field', function () {
          specify('should annotate Schema Object with default dialect', function () {
            const genericObjectElement = new ObjectElement({
              openapi: '3.1.2',
              components: { schemas: { user: { type: 'object' } } },
            });
            const openApiElement = refractOpenApi3_1(genericObjectElement);
            const schemaElement = find(openApiElement, (path) => isSchemaElement(path.node))?.node;
            const actual = schemaElement?.meta.get('inheritedDialectIdentifier');
            const expected = toValue(JsonSchemaDialectElement.openApi3_1);

            assert.strictEqual(actual, expected);
          });
        });

        context(
          'given direct refracting to Schema Element from generic Object Element',
          function () {
            context('given no jsonSchemaDialect field', function () {
              specify('should annotate Schema Object with the latest dialect', function () {
                const schemaElement = refractSchema({ type: 'object' });
                const actual = schemaElement.meta.get('inheritedDialectIdentifier');

                assert.strictEqual(actual, toValue(JsonSchemaDialectElement.default));
              });
            });
          },
        );

        context('given Schema Objects are defined after jsonSchemaDialect field', function () {
          specify(
            'should annotate Schema Object with jsonSchemaDialect field value',
            async function () {
              const genericObjectElement = await parse(`{
              "openapi": "3.1",
              "jsonSchemaDialect": "https://arbitrary-schema-url.com/",
              "components": {
                "schemas": {
                  "user": {
                    "type": "object"
                  }
                }
              }
            }`);
              const openApiElement = refractOpenApi3_1(genericObjectElement.result);
              const schemaElement = find(openApiElement, (path) =>
                isSchemaElement(path.node),
              )?.node;
              const actual = schemaElement?.meta.get('inheritedDialectIdentifier');
              const expected = 'https://arbitrary-schema-url.com/';

              assert.strictEqual(actual, expected);
            },
          );
        });

        context('given Schema Objects are defined before jsonSchemaDialect field', function () {
          specify(
            'should annotate Schema Object with jsonSchemaDialect field value',
            async function () {
              const genericObjectElement = await parse(`{
              "openapi": "3.1",
              "components": {
                "schemas": {
                  "user": {
                    "type": "object"
                  }
                }
              },
              "jsonSchemaDialect": "https://arbitrary-schema-url.com/"
            }`);
              const openApiElement = refractOpenApi3_1(genericObjectElement.result);
              const schemaElement = find(openApiElement, (path) =>
                isSchemaElement(path.node),
              )?.node;
              const actual = schemaElement?.meta.get('inheritedDialectIdentifier');
              const expected = 'https://arbitrary-schema-url.com/';

              assert.strictEqual(actual, expected);
            },
          );
        });

        context(
          'given Operation Schema Objects are defined before jsonSchemaDialect field',
          function () {
            specify(
              'should annotate Request Body and Response Schema Objects with jsonSchemaDialect field value',
              function () {
                const genericObjectElement = new ObjectElement({
                  openapi: '3.1.0',
                  paths: {
                    '/a': {
                      get: {
                        requestBody: { content: { 'a/b': { schema: { type: 'string' } } } },
                        responses: {
                          200: {
                            description: 'ok',
                            content: { 'a/b': { schema: { type: 'string' } } },
                          },
                        },
                      },
                    },
                  },
                  jsonSchemaDialect: 'https://arbitrary-schema-url.com/',
                });
                const openApiElement = refractOpenApi3_1(genericObjectElement);
                const findSchema = (predicate: (element: unknown) => boolean) => {
                  const parent = find(openApiElement, (path) => predicate(path.node))!.node;
                  return find(parent, (path) => isSchemaElement(path.node))?.node;
                };
                const requestBodySchema = findSchema(isRequestBodyElement);
                const responseSchema = findSchema(isResponseElement);

                assert.strictEqual(
                  requestBodySchema?.meta.get('inheritedDialectIdentifier'),
                  'https://arbitrary-schema-url.com/',
                );
                assert.strictEqual(
                  responseSchema?.meta.get('inheritedDialectIdentifier'),
                  'https://arbitrary-schema-url.com/',
                );
              },
            );
          },
        );

        context('given Schema Object with inner Schemas', function () {
          let genericObjectElement: any;
          let openApiElement: any;

          beforeEach(function () {
            genericObjectElement = new ObjectElement({
              openapi: '3.1.0',
              components: {
                schemas: {
                  user: {
                    $id: '1',
                    type: 'object',
                    oneOf: [
                      {
                        $id: '2',
                        type: 'number',
                        $schema: '$schema1',
                        contains: { $id: '3', type: 'object' },
                      },
                    ],
                    contains: {
                      $id: '4',
                      type: 'string',
                    },
                  },
                },
              },
            });
            openApiElement = refractOpenApi3_1(genericObjectElement);
          });

          specify('should annotate Schema Object($id=1) with appropriate dialect', function () {
            const schemaElement = find(
              openApiElement,
              (path) =>
                isSchemaElement(path.node) && isElement(path.node.$id) && path.node.$id.equals('1'),
            )?.node;
            const actual = schemaElement?.meta.get('inheritedDialectIdentifier');
            const expected = toValue(JsonSchemaDialectElement.openApi3_1);

            assert.strictEqual(actual, expected);
          });

          specify('should not annotate Schema Object($id=2) with any dialect', function () {
            const schemaElement = find(
              openApiElement,
              (path) =>
                isSchemaElement(path.node) && isElement(path.node.$id) && path.node.$id.equals('2'),
            )?.node;
            // @ts-ignore
            const actual = toValue(schemaElement?.$schema);
            const expected = '$schema1';

            assert.strictEqual(actual, expected);
            assert.isFalse(schemaElement?.meta.hasKey('inheritedDialectIdentifier'));
          });

          specify('should annotate Schema Object($id=3) with appropriate dialect', function () {
            const schemaElement = find(
              openApiElement,
              (path) =>
                isSchemaElement(path.node) && isElement(path.node.$id) && path.node.$id.equals('3'),
            )?.node;
            const actual = schemaElement?.meta.get('inheritedDialectIdentifier');
            const expected = '$schema1';

            assert.strictEqual(actual, expected);
          });

          specify('should annotate Schema Object($id=4) with appropriate dialect', function () {
            const schemaElement = find(
              openApiElement,
              (path) =>
                isSchemaElement(path.node) && isElement(path.node.$id) && path.node.$id.equals('4'),
            )?.node;
            const actual = schemaElement?.meta.get('inheritedDialectIdentifier');
            const expected = toValue(JsonSchemaDialectElement.openApi3_1);

            assert.strictEqual(actual, expected);
          });
        });
      });
    });
  });
});
