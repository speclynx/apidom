import { expect } from 'chai';
import { sexprs } from '@speclynx/apidom-core';

import { refractOpenApi3_1, isPathItemElement, isReferenceElement } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('OpenApi3_1Element', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const openApiElement = refractOpenApi3_1({
          openapi: '3.1.0',
          $self: 'https://example.com/openapi',
          info: {},
          jsonSchemaDialect: 'https://spec.openapis.org/oas/3.1/dialect/base',
          servers: [{}],
          paths: {},
          webhooks: {
            pathItem1: {},
            pathItem2: { $ref: '#/path/to/path-item' },
          },
          components: {},
          security: [{}],
          tags: [{}],
          externalDocs: {},
        });

        expect(sexprs(openApiElement)).toMatchSnapshot();
      });

      specify('should decorate webhooks with webhook name', function () {
        const openApiElement = refractOpenApi3_1({
          openapi: '3.1.0',
          webhooks: {
            pathItem1: {},
            pathItem2: { $ref: '#/webhooks/pathItem1' },
          },
        });
        const webhooksElement = openApiElement.webhooks!;

        expect(isPathItemElement(webhooksElement.get('pathItem1'))).to.be.true;
        expect(webhooksElement.get('pathItem1')!.meta.get('webhook-name')).to.equal('pathItem1');
        expect(isReferenceElement(webhooksElement.get('pathItem2'))).to.be.true;
        expect(webhooksElement.get('pathItem2')!.meta.get('webhook-name')).to.equal('pathItem2');
      });
    });
  });
});
