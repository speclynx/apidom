import { expect } from 'chai';
import { includesClasses } from '@speclynx/apidom-datamodel';
import { sexprs } from '@speclynx/apidom-core';

import {
  refractRequestBody,
  isMediaTypeElement,
  isReferenceElement,
} from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('RequestBodyElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const requestBodyElement = refractRequestBody({
          description: 'request-body-description',
          content: {
            mediaType: {},
            'application/xml': { $ref: '#/components/mediaTypes/MediaType1' },
          },
          required: true,
        });

        expect(sexprs(requestBodyElement)).toMatchSnapshot();
      });

      specify('should refract content Reference Objects to ReferenceElement', function () {
        const contentElement = refractRequestBody({
          content: {
            'application/json': {},
            'application/xml': { $ref: '#/components/mediaTypes/MediaType1' },
          },
        }).contentField!;

        expect(includesClasses(contentElement, ['request-body-content', 'content'])).to.be.true;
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
