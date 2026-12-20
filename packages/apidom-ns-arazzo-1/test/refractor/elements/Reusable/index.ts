import { assert, expect } from 'chai';
import { sexprs } from '@speclynx/apidom-core';

import { refractReusable, ReusableElement } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('ReusableElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const reusableElement = refractReusable({
          reference: '#/path/to/somewhere',
          value: 'override',
        });

        expect(sexprs(reusableElement)).toMatchSnapshot();
      });

      specify('should mark reference as runtime-expression', function () {
        const reusableElement = refractReusable<ReusableElement>({
          reference: '$components.parameters.page',
          value: 'override',
        });

        assert.deepEqual(reusableElement.reference!.classes, [
          'reference-value',
          'runtime-expression',
        ]);
        assert.deepEqual(reusableElement.value!.classes, []);
      });

      specify('should mark value that is a whole Runtime Expression', function () {
        const reusableElement = refractReusable<ReusableElement>({
          reference: '$components.parameters.page',
          value: '$inputs.page',
        });

        assert.deepEqual(reusableElement.value!.classes, ['runtime-expression']);
      });
    });
  });
});
