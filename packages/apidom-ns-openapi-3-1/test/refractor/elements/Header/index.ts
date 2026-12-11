import { expect } from 'chai';
import { includesClasses } from '@speclynx/apidom-datamodel';
import { sexprs } from '@speclynx/apidom-core';

import { refractHeader, isMediaTypeElement, isReferenceElement } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('HeaderElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const headerElement = refractHeader({
          description: 'token to be passed as a header',
          required: true,
          deprecated: false,
          allowEmptyValue: false,
          style: 'simple',
          explode: false,
          allowReserved: false,
          schema: {},
          example: '342398423948',
          examples: {
            example1: {},
            example2: { $ref: '#/components/examples/Example1' },
          },
          content: {
            'application/json': {},
            'application/xml': { $ref: '#/components/mediaTypes/MediaType1' },
          },
        });

        expect(sexprs(headerElement)).toMatchSnapshot();
      });

      specify('should refract content Reference Objects to ReferenceElement', function () {
        const contentElement = refractHeader({
          content: {
            'application/json': {},
            'application/xml': { $ref: '#/components/mediaTypes/MediaType1' },
          },
        }).contentField!;

        expect(includesClasses(contentElement, ['header-content', 'content'])).to.be.true;
        expect(isMediaTypeElement(contentElement.get('application/json'))).to.be.true;
        expect(isReferenceElement(contentElement.get('application/xml'))).to.be.true;
        expect(contentElement.get('application/xml')!.meta.get('referenced-element')).to.equal(
          'mediaType',
        );
      });
    });
  });
});
