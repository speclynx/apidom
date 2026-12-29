import { expect } from 'chai';
import dedent from 'dedent';
import { sexprs, toValue } from '@speclynx/apidom-core';
import { parse } from '@speclynx/apidom-parser-adapter-yaml-1-2';

import { refractOpenApi3_1, refractorPluginNormalizeServers } from '../../../../src/index.ts';

describe('refractor', function () {
  context('plugins', function () {
    context('normalize-servers', function () {
      context('given OpenAPI.servers defined', function () {
        specify(
          'should duplicate Server Objects in PathItem.servers and Operation.servers',
          async function () {
            const yamlDefinition = dedent`
              openapi: 3.1.0
              servers:
               - url: https://example.com/
                 description: production server
              paths:
                /:
                  get: {}
            `;
            const apiDOM = await parse(yamlDefinition);
            const openApiElement = refractOpenApi3_1(apiDOM.result, {
              plugins: [refractorPluginNormalizeServers()],
            });

            expect(sexprs(openApiElement)).toMatchSnapshot();
          },
        );
      });

      context('given PathItem.servers defined', function () {
        specify('should duplicate Server Objects in Operation.servers', async function () {
          const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  servers:
                   - url: https://example.com/
                     description: production server
                  get: {}
            `;
          const apiDOM = await parse(yamlDefinition);
          const openApiElement = refractOpenApi3_1(apiDOM.result, {
            plugins: [refractorPluginNormalizeServers()],
          });

          expect(sexprs(openApiElement)).toMatchSnapshot();
        });
      });

      context('given OpenAPI.servers defined and PathItem.servers defined', function () {
        specify('should duplicate Server Objects from PathItem.servers', async function () {
          const yamlDefinition = dedent`
              openapi: 3.1.0
              servers:
               - url: https://example.com/top
                 description: top production server
              paths:
                /:
                  servers:
                    - url: https://example.com/inner
                      description: inner production server
                  get: {}
            `;
          const apiDOM = await parse(yamlDefinition);
          const openApiElement = refractOpenApi3_1(apiDOM.result, {
            plugins: [refractorPluginNormalizeServers()],
          });

          expect(openApiElement).toMatchSnapshot();
        });
      });

      context('given Operation.servers defined', function () {
        specify('should keep Server Objects of Operation.servers', async function () {
          const yamlDefinition = dedent`
              openapi: 3.1.0
              servers:
                - url: https://example.com/top
              paths:
                /root:
                  get:
                    servers:
                      - url: https://example.com/operation
                /path-item:
                  servers:
                    - url: https://example.com/inner
                  get:
                    servers:
                      - url: https://example.com/operation
            `;
          const apiDOM = await parse(yamlDefinition);
          const openApiElement = refractOpenApi3_1(apiDOM.result, {
            plugins: [refractorPluginNormalizeServers()],
          });
          // @ts-ignore
          const { paths } = toValue(openApiElement);
          const expected = [{ url: 'https://example.com/operation' }];

          expect(paths['/root'].get.servers).to.deep.equal(expected);
          expect(paths['/path-item'].get.servers).to.deep.equal(expected);
        });
      });

      context('given no servers field is defined', function () {
        specify('should create default Server Object and duplicate', async function () {
          const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  get: {}
            `;
          const apiDOM = await parse(yamlDefinition);
          const openApiElement = refractOpenApi3_1(apiDOM.result, {
            plugins: [refractorPluginNormalizeServers()],
          });

          expect(sexprs(openApiElement)).toMatchSnapshot();
        });
      });

      context('given Operation Objects under query and additionalOperations', function () {
        specify('should duplicate Server Objects from PathItem.servers', async function () {
          const yamlDefinition = dedent`
              openapi: 3.1.0
              paths:
                /:
                  servers:
                    - url: https://example.com/inner
                  query: {}
                  additionalOperations:
                    COPY: {}
            `;
          const apiDOM = await parse(yamlDefinition);
          const openApiElement = refractOpenApi3_1(apiDOM.result, {
            plugins: [refractorPluginNormalizeServers()],
          });
          // @ts-ignore
          const pathItem = toValue(openApiElement).paths['/'];
          const expected = [{ url: 'https://example.com/inner' }];

          expect(pathItem.query.servers).to.deep.equal(expected);
          expect(pathItem.additionalOperations.COPY.servers).to.deep.equal(expected);
        });
      });
    });
  });
});
