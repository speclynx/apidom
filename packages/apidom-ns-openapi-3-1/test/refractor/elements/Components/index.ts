import { expect } from 'chai';
import { includesClasses } from '@speclynx/apidom-datamodel';
import { sexprs } from '@speclynx/apidom-core';

import {
  refractComponents,
  isMediaTypeElement,
  isReferenceElement,
} from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('ComponentsElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const componentsElement = refractComponents({
          schemas: {
            Schema1: {},
          },
          responses: {
            Response1: {},
            Response2: { $ref: '#/components/responses/Response1' },
          },
          parameters: {
            Parameter1: {},
            Parameter2: { $ref: '#/components/parameters/Parameter1' },
          },
          examples: {
            Example1: {},
            Example2: { $ref: '#/components/examples/Example1' },
          },
          requestBodies: {
            RequestBody1: {},
            RequestBody2: { $ref: '#/components/requestBodies/RequestBody1' },
          },
          headers: {
            Header1: {},
            Header2: { $ref: '#/components/headers/Header1' },
          },
          securitySchemes: {
            SecurityScheme1: {},
            SecurityScheme2: { $ref: '#/components/securitySchemes/SecurityScheme1' },
          },
          links: {
            Link1: {},
            Link2: { $ref: '#/components/links/Link1' },
          },
          callbacks: {
            Callback1: {},
            Callback2: { $ref: '#/components/callbacks/Callback1' },
          },
          pathItems: {
            PathItem1: {},
            PathItem2: { $ref: '#/components/pathsItems/PathItem1' },
            PathItem3: {
              $ref: '#/components/pathsItems/PathItem1',
              get: {},
            },
          },
          mediaTypes: {
            MediaType1: {},
            MediaType2: { $ref: '#/components/mediaTypes/MediaType1' },
          },
        });

        expect(sexprs(componentsElement)).toMatchSnapshot();
      });

      specify('should decorate mediaTypes ReferenceElement with metadata', function () {
        const mediaTypesElement = refractComponents({
          mediaTypes: {
            MediaType1: {},
            MediaType2: { $ref: '#/components/mediaTypes/MediaType1' },
          },
        }).mediaTypes!;

        expect(includesClasses(mediaTypesElement, ['components-media-types'])).to.be.true;
        expect(isMediaTypeElement(mediaTypesElement.get('MediaType1'))).to.be.true;
        expect(isReferenceElement(mediaTypesElement.get('MediaType2'))).to.be.true;
        expect(mediaTypesElement.get('MediaType2')!.meta.get('referenced-element')).to.equal(
          'mediaType',
        );
      });
    });
  });
});
