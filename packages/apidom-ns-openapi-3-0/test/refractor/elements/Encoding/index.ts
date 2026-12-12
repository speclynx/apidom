import { expect } from 'chai';
import { sexprs } from '@speclynx/apidom-core';

import { refractEncoding, isReferenceElement } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('EncodingElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const encodingElement = refractEncoding({
          contentType: 'application/json',
          headers: {
            Header1: {},
            Header2: { $ref: '#/components/headers/Header1' },
          },
          style: 'multipart/form-data',
          explode: true,
          allowReserved: false,
        });

        expect(sexprs(encodingElement)).toMatchSnapshot();
      });

      specify('should decorate headers Reference Objects with header name', function () {
        const headersElement = refractEncoding({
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
