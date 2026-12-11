import { expect } from 'chai';
import dedent from 'dedent';
import { parse } from '@speclynx/apidom-parser-adapter-yaml-1-2';
import { toValue } from '@speclynx/apidom-core';

import { refractOpenApi3_1, refractorPluginNormalizeOperationIds } from '../../../../src/index.ts';

describe('refractor', function () {
  context('plugins', function () {
    context('normalize-operation-ids', function () {
      context('given Operation Object with un-normalized operationId field', function () {
        context('and Link.operationId is pointing to that Operation', function () {
          specify('should correct the Link.operationId field', async function () {
            const yamlDefinition = dedent`
              openapi: 3.1.0
              components:
                links:
                  link1:
                    operationId: get operation ^
              paths:
                /:
                  get:
                    operationId: get operation ^
            `;
            const apiDOM = await parse(yamlDefinition);
            const openApiElement = refractOpenApi3_1(apiDOM.result, {
              plugins: [refractorPluginNormalizeOperationIds()],
            });

            expect(openApiElement).toMatchSnapshot();
          });
        });

        specify('should normalize operationId', async function () {
          const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  get:
                    operationId: get operation ^
            `;
          const apiDOM = await parse(yamlDefinition);
          const openApiElement = refractOpenApi3_1(apiDOM.result, {
            plugins: [refractorPluginNormalizeOperationIds()],
          });

          expect(openApiElement).toMatchSnapshot();
        });
      });

      // https://github.com/speclynx/apidom/issues/631
      context('given Operation Object with empty operationId field', function () {
        specify('should normalize it like an empty string', async function () {
          const normalize = async (operationId: string) => {
            const apiDOM = await parse(
              `openapi: 3.1.0\npaths:\n  /a:\n    get:\n      operationId:${operationId}\n`,
            );
            const openApiElement = refractOpenApi3_1(apiDOM.result, {
              plugins: [refractorPluginNormalizeOperationIds()],
            });
            // @ts-ignore
            return toValue(openApiElement).paths['/a'].get.operationId;
          };

          expect(await normalize('')).to.equal(await normalize(' ""'));
        });
      });

      context('given Operation Object with normalized operationId field', function () {
        specify('should not normalize operationId', async function () {
          const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  get:
                    operationId: getOperation
            `;
          const apiDOM = await parse(yamlDefinition);
          const openApiElement = refractOpenApi3_1(apiDOM.result, {
            plugins: [refractorPluginNormalizeOperationIds()],
          });

          expect(openApiElement).toMatchSnapshot();
        });
      });

      context('given Operation Object with missing operationId field', function () {
        specify('should not normalize operationId', async function () {
          const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  get: {}
            `;
          const apiDOM = await parse(yamlDefinition);
          const openApiElement = refractOpenApi3_1(apiDOM.result, {
            plugins: [refractorPluginNormalizeOperationIds()],
          });

          expect(openApiElement).toMatchSnapshot();
        });
      });

      context(
        'given Operation Object with operationId field containing only special characters',
        function () {
          specify('should normalize operationId', async function () {
            const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /path/to/resource:
                  get:
                    operationId: ^%~ *@#
            `;
            const apiDOM = await parse(yamlDefinition);
            const openApiElement = refractOpenApi3_1(apiDOM.result, {
              plugins: [refractorPluginNormalizeOperationIds()],
            });

            expect(openApiElement).toMatchSnapshot();
          });
        },
      );

      context(
        'given Operation Object with operationId field containing only empty spaces',
        function () {
          specify(
            'should construct normalized operationId from path and method',
            async function () {
              const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /path/to/resource:
                  get:
                    operationId: "   "
            `;
              const apiDOM = await parse(yamlDefinition);
              const openApiElement = refractOpenApi3_1(apiDOM.result, {
                plugins: [refractorPluginNormalizeOperationIds()],
              });

              expect(openApiElement).toMatchSnapshot();
            },
          );
        },
      );

      context('given Operation Objects with identical operationId fields', function () {
        specify('should normalize operationId and append numeric suffix', async function () {
          const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  get:
                    operationId: get user
                  post:
                    operationId: get user
            `;
          const apiDOM = await parse(yamlDefinition);
          const openApiElement = refractOpenApi3_1(apiDOM.result, {
            plugins: [refractorPluginNormalizeOperationIds()],
          });

          expect(openApiElement).toMatchSnapshot();
        });
      });

      context('given Operation Objects under query and additionalOperations', function () {
        specify('should normalize operationId using their HTTP methods', async function () {
          const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /a:
                  query:
                    operationId: ''
                  additionalOperations:
                    COPY:
                      operationId: ''
                    purge:
                      operationId: ''
            `;
          const apiDOM = await parse(yamlDefinition);
          const openApiElement = refractOpenApi3_1(apiDOM.result, {
            plugins: [refractorPluginNormalizeOperationIds()],
          });
          // @ts-ignore
          const pathItem = toValue(openApiElement).paths['/a'];

          expect(pathItem.query.operationId).to.equal('query_a');
          expect(pathItem.additionalOperations.COPY.operationId).to.equal('copy_a');
          expect(pathItem.additionalOperations.purge.operationId).to.equal('purge_a');
        });
      });
    });
  });
});
