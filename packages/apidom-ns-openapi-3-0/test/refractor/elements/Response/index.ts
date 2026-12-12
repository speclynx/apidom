import { expect } from 'chai';
import { sexprs } from '@speclynx/apidom-core';

import { refractResponse, isReferenceElement } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('ResponseElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const responseElement = refractResponse({
          description: 'response-description',
          headers: {
            Header1: {},
            Header2: { $ref: '#/components/headers/Header1' },
          },
          content: {
            'application/json': {},
          },
          links: {
            Link1: {},
            Link2: { $ref: '#/components/links/Link1' },
          },
        });

        expect(sexprs(responseElement)).toMatchSnapshot();
      });

      specify('should decorate headers Reference Objects with header name', function () {
        const headersElement = refractResponse({
          headers: {
            Header1: { $ref: '#/components/headers/Header1' },
          },
        }).headers!;

        expect(isReferenceElement(headersElement.get('Header1'))).to.be.true;
        expect(headersElement.get('Header1')!.meta.get('header-name')).to.equal('Header1');
      });
    });
  });
});
