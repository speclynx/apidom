import { expect } from 'chai';
import { includesClasses } from '@speclynx/apidom-datamodel';
import { sexprs } from '@speclynx/apidom-core';

import { refractResponse, isMediaTypeElement, isReferenceElement } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('ResponseElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const responseElement = refractResponse({
          summary: 'response-summary',
          description: 'response-description',
          headers: {
            Header1: {},
            Header2: { $ref: '#/components/headers/Header1' },
          },
          content: {
            'application/json': {},
            'application/xml': { $ref: '#/components/mediaTypes/MediaType1' },
          },
          links: {
            Link1: {},
            Link2: { $ref: '#/components/links/Link1' },
          },
        });

        expect(sexprs(responseElement)).toMatchSnapshot();
      });

      specify('should refract content Reference Objects to ReferenceElement', function () {
        const contentElement = refractResponse({
          content: {
            'application/json': {},
            'application/xml': { $ref: '#/components/mediaTypes/MediaType1' },
          },
        }).contentField!;

        expect(includesClasses(contentElement, ['response-content', 'content'])).to.be.true;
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
