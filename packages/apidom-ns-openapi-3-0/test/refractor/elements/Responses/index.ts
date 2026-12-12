import { expect } from 'chai';
import { sexprs } from '@speclynx/apidom-core';

import { refractResponses, isReferenceElement } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('ResponsesElement', function () {
      context('given all fields of type ResponseElement', function () {
        specify('should refract to semantic ApiDOM tree', function () {
          const responsesElement = refractResponses({
            default: {},
            '200': {},
          });

          expect(sexprs(responsesElement)).toMatchSnapshot();
        });
      });

      context('given all fields of type ReferenceElement', function () {
        specify('should refract to semantic ApiDOM tree', function () {
          const responsesElement = refractResponses({
            default: { $ref: '#/components/responses/Response1' },
            '200': { $ref: '#/components/responses/Response1' },
          });

          expect(sexprs(responsesElement)).toMatchSnapshot();
        });

        specify('should decorate ReferenceElements with HTTP status code', function () {
          const responsesElement = refractResponses({
            default: { $ref: '#/components/responses/Response1' },
            '200': { $ref: '#/components/responses/Response1' },
          });

          expect(isReferenceElement(responsesElement.get('200'))).to.be.true;
          expect(responsesElement.get('200')!.meta.get('http-status-code')).to.equal('200');
          expect(responsesElement.default!.meta.get('http-status-code')).to.equal('default');
        });
      });
    });

    context('given unrecognized fields', function () {
      specify('should refract values to generic ApiDOM tree', function () {
        const responsesElement = refractResponses({
          '600': {},
          XXX: {},
        });

        expect(sexprs(responsesElement)).toMatchSnapshot();
      });
    });
  });
});
