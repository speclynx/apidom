import { expect } from 'chai';
import dedent from 'dedent';
import { sexprs, toValue } from '@speclynx/apidom-core';
import { parse } from '@speclynx/apidom-parser-adapter-yaml-1-2';

import { refractOpenApi3_1, refractorPluginNormalizeParameters } from '../../../../../src/index.ts';

describe('refractor', function () {
  context('plugins', function () {
    context('normalize-parameters', function () {
      context('given parameters are defined in Path Item Object', function () {
        context("and Operation Object doesn't define any parameters", function () {
          specify('should inherit all Path Item parameters', async function () {
            const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  parameters:
                    - name: param1
                      in: query
                    - name: param2
                      in: query
                  get: {}
            `;
            const apiDOM = await parse(yamlDefinition);
            const openApiElement = refractOpenApi3_1(apiDOM.result, {
              plugins: [refractorPluginNormalizeParameters()],
            });

            expect(sexprs(openApiElement)).toMatchSnapshot();
          });
        });

        context('and Operation Object defines empty parameters', function () {
          specify('should inherit all Path Item parameters', async function () {
            const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  parameters:
                    - name: param1
                      in: query
                    - name: param2
                      in: query
                  get:
                    parameters: []
            `;
            const apiDOM = await parse(yamlDefinition);
            const openApiElement = refractOpenApi3_1(apiDOM.result, {
              plugins: [refractorPluginNormalizeParameters()],
            });

            expect(sexprs(openApiElement)).toMatchSnapshot();
          });
        });

        context('and multiple empty Operations are present', function () {
          specify(
            'should inherit all Path Item parameters in each Operation Object',
            async function () {
              const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  parameters:
                    - name: param1
                      in: query
                    - name: param2
                      in: query
                  get: {}
                  post: {}
            `;
              const apiDOM = await parse(yamlDefinition);
              const openApiElement = refractOpenApi3_1(apiDOM.result, {
                plugins: [refractorPluginNormalizeParameters()],
              });

              expect(sexprs(openApiElement)).toMatchSnapshot();
            },
          );
        });

        context('and Operation Object defines additional parameter', function () {
          specify('should merge with all Path Item parameters', async function () {
            const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  parameters:
                    - name: param1
                      in: query
                    - name: param2
                      in: query
                  get:
                    parameters:
                      - name: param3
                        in: query
            `;
            const apiDOM = await parse(yamlDefinition);
            const openApiElement = refractOpenApi3_1(apiDOM.result, {
              plugins: [refractorPluginNormalizeParameters()],
            });

            expect(sexprs(openApiElement)).toMatchSnapshot();
          });
        });

        context('and Operation Object defines identical parameter', function () {
          specify('should replace Path Item parameter', async function () {
            const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  parameters:
                    - name: param1
                      in: query
                    - name: param2
                      in: query
                  get:
                    parameters:
                      - name: param1
                        in: query
                        description: operation parameter
            `;
            const apiDOM = await parse(yamlDefinition);
            const openApiElement = refractOpenApi3_1(apiDOM.result, {
              plugins: [refractorPluginNormalizeParameters()],
            });

            expect(openApiElement).toMatchSnapshot();
          });
        });

        context('and Operation Object defines identical parameters', function () {
          specify(
            'should remove Operation identical parameter and merge with all Path Item parameters',
            async function () {
              const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  parameters:
                    - name: param1
                      in: query
                    - name: param2
                      in: query
                  get:
                    parameters:
                      - name: param3
                        in: query
                      - name: param3
                        in: query
                      - name: param4
                        in: query

            `;
              const apiDOM = await parse(yamlDefinition);
              const openApiElement = refractOpenApi3_1(apiDOM.result, {
                plugins: [refractorPluginNormalizeParameters()],
              });

              expect(openApiElement).toMatchSnapshot();
            },
          );
        });

        context('and Operation Objects are under query and additionalOperations', function () {
          specify('should inherit all Path Item parameters', async function () {
            const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  parameters:
                    - name: param1
                      in: query
                  query: {}
                  additionalOperations:
                    COPY: {}
            `;
            const apiDOM = await parse(yamlDefinition);
            const openApiElement = refractOpenApi3_1(apiDOM.result, {
              plugins: [refractorPluginNormalizeParameters()],
            });
            // @ts-ignore
            const pathItem = toValue(openApiElement).paths['/'];
            const expected = [{ name: 'param1', in: 'query' }];

            expect(pathItem.query.parameters).to.deep.equal(expected);
            expect(pathItem.additionalOperations.COPY.parameters).to.deep.equal(expected);
          });
        });
      });
    });
  });
});
