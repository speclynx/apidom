import { expect } from 'chai';
import { includesClasses } from '@speclynx/apidom-datamodel';
import { sexprs } from '@speclynx/apidom-core';

import { refractParameter, isMediaTypeElement, isReferenceElement } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('ParameterElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const parameterElement = refractParameter({
          name: 'token',
          in: 'header',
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

        expect(sexprs(parameterElement)).toMatchSnapshot();
      });

      specify('should refract content Reference Objects to ReferenceElement', function () {
        const contentElement = refractParameter({
          content: {
            'application/json': {},
            'application/xml': { $ref: '#/components/mediaTypes/MediaType1' },
          },
        }).contentField!;

        expect(includesClasses(contentElement, ['parameter-content', 'content'])).to.be.true;
        expect(isMediaTypeElement(contentElement.get('application/json'))).to.be.true;
        expect(isReferenceElement(contentElement.get('application/xml'))).to.be.true;
        expect(contentElement.get('application/xml')!.meta.get('referenced-element')).to.equal(
          'mediaType',
        );
        expect(contentElement.get('application/xml')!.meta.get('media-type')).to.equal(
          'application/xml',
        );
      });
    });
  });
});
