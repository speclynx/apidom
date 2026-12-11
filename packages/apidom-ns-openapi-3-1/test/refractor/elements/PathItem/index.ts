import { expect } from 'chai';
import { sexprs } from '@speclynx/apidom-core';

import { refractPathItem } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('PathItemElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const pathItemElement = refractPathItem({
          $ref: '#/components/pathsItems/PathItem1',
          summary: 'path item summary',
          description: 'path item description',
          get: {},
          put: {},
          post: {},
          delete: {},
          options: {},
          head: {},
          patch: {},
          trace: {},
          query: {},
          additionalOperations: {
            COPY: {},
            purge: {},
          },
          servers: [{}],
          parameters: [{}, { $ref: '#/components/parameters/Parameter1' }],
        });

        expect(sexprs(pathItemElement)).toMatchSnapshot();
      });

      specify('should decorate Operation elements with http-method metadata', function () {
        const pathItemElement = refractPathItem({
          get: {},
          query: {},
          additionalOperations: {
            COPY: {},
            purge: {},
          },
        });
        const additionalOperations = pathItemElement.additionalOperations!;

        expect(pathItemElement.getField!.meta.get('http-method')).to.equal('GET');
        expect(pathItemElement.query!.meta.get('http-method')).to.equal('QUERY');
        expect(additionalOperations.get('COPY')!.meta.get('http-method')).to.equal('COPY');
        expect(additionalOperations.get('purge')!.meta.get('http-method')).to.equal('purge');
      });
    });
  });
});
