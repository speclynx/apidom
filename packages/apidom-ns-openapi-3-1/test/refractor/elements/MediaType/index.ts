import { expect } from 'chai';
import { sexprs } from '@speclynx/apidom-core';

import { refractMediaType } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('MediaTypeElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const mediaTypeElement = refractMediaType({
          schema: {},
          itemSchema: {},
          example: {},
          examples: {
            Example1: {},
            Example2: { $ref: '#/components/examples/Example1' },
          },
          encoding: {
            Encoding: {},
          },
          prefixEncoding: [{}, {}],
          itemEncoding: {},
        });

        expect(sexprs(mediaTypeElement)).toMatchSnapshot();
      });
    });
  });
});
