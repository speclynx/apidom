import { assert, expect } from 'chai';
import { sexprs } from '@speclynx/apidom-core';
import { ArrayElement, ObjectElement } from '@speclynx/apidom-datamodel';

import { refractParameter, isSelectorElement, ParameterElement } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('ParameterElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const parameterElement = refractParameter({
          name: 'userId',
          in: 'header',
          value: '{$inputs.userId}',
        });

        expect(sexprs(parameterElement)).toMatchSnapshot();
      });

      context('given value field of Selector Object shape', function () {
        specify('should refract to SelectorElement', function () {
          const parameterElement = refractParameter<ParameterElement>({
            name: 'userId',
            in: 'header',
            value: {
              context: '$response.body',
              selector: '$.user.id',
              type: 'jsonpath',
            },
          });

          assert.isTrue(isSelectorElement(parameterElement.value));
          expect(sexprs(parameterElement)).toMatchSnapshot();
        });
      });

      context('given value field of arbitrary object shape', function () {
        specify('should refract to ObjectElement', function () {
          const parameterElement = refractParameter<ParameterElement>({
            name: 'filter',
            in: 'querystring',
            value: { context: '$response.body', selector: '$.user.id' },
          });

          assert.isFalse(isSelectorElement(parameterElement.value));
          expect(sexprs(parameterElement)).toMatchSnapshot();
        });
      });

      context('given string value', function () {
        specify('should mark whole Runtime Expression as runtime-expression', function () {
          const parameterElement = refractParameter<ParameterElement>({
            name: 'id',
            in: 'query',
            value: '$inputs.id',
          });

          assert.deepEqual(parameterElement.value!.classes, ['runtime-expression']);
        });

        specify('should not mark literal or embedded Runtime Expression', function () {
          const literalElement = refractParameter<ParameterElement>({
            name: 'id',
            in: 'query',
            value: 'available',
          });
          const embeddedElement = refractParameter<ParameterElement>({
            name: 'id',
            in: 'query',
            value: 'id={$inputs.id}',
          });

          assert.deepEqual(literalElement.value!.classes, []);
          assert.deepEqual(embeddedElement.value!.classes, []);
        });
      });

      context('given object or array value', function () {
        specify('should mark whole Runtime Expression strings at any depth', function () {
          const parameterElement = refractParameter<ParameterElement>({
            name: 'filter',
            in: 'query',
            value: {
              owner: '$inputs.owner',
              '$inputs.key': 'literal',
              ids: ['$steps.a.outputs.id'],
            },
          });
          const value = parameterElement.value as ObjectElement;
          const ids = value.get('ids') as ArrayElement;

          assert.deepEqual(value.get('owner')!.classes, ['runtime-expression']);
          assert.deepEqual(ids.get(0)!.classes, ['runtime-expression']);
          assert.deepEqual(value.get('$inputs.key')!.classes, []);
          assert.deepEqual(value.getMember('$inputs.key')!.key!.classes, []);
        });
      });
    });
  });
});
