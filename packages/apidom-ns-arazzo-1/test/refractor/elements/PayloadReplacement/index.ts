import { assert, expect } from 'chai';
import { sexprs } from '@speclynx/apidom-core';
import { ArrayElement, ObjectElement } from '@speclynx/apidom-datamodel';

import {
  refractPayloadReplacement,
  isExpressionTypeElement,
  isSelectorElement,
  PayloadReplacementElement,
  SelectorElement,
} from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('PayloadReplacementElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const payloadReplacementElement = refractPayloadReplacement({
          target: '$.user.id',
          targetSelectorType: 'jsonpath',
          value: '{$response.body#/userId}',
        });

        expect(sexprs(payloadReplacementElement)).toMatchSnapshot();
      });

      context(
        'given targetSelectorType of Expression Type Object shape and Selector value',
        function () {
          specify('should refract to ExpressionTypeElement and SelectorElement', function () {
            const payloadReplacementElement = refractPayloadReplacement<PayloadReplacementElement>({
              target: '/Envelope/Header/CustomerId',
              targetSelectorType: { type: 'xpath', version: 'xpath-30' },
              value: {
                context: '$steps.fetchCustomerData.outputs.xml',
                selector: '/CustomerInfo/Id',
                type: { type: 'xpath', version: 'xpath-30' },
              },
            });

            assert.isTrue(isExpressionTypeElement(payloadReplacementElement.targetSelectorType));
            assert.isTrue(isSelectorElement(payloadReplacementElement.value));
            expect(sexprs(payloadReplacementElement)).toMatchSnapshot();
          });
        },
      );

      context('given string value', function () {
        specify('should mark whole Runtime Expression as runtime-expression', function () {
          const payloadReplacementElement = refractPayloadReplacement<PayloadReplacementElement>({
            target: '/petId',
            value: '$steps.getPet.outputs.id',
          });

          assert.deepEqual(payloadReplacementElement.value!.classes, ['runtime-expression']);
        });

        specify('should not mark literal or embedded Runtime Expression', function () {
          const literalElement = refractPayloadReplacement<PayloadReplacementElement>({
            target: '/status',
            value: 'sold',
          });
          const embeddedElement = refractPayloadReplacement<PayloadReplacementElement>({
            target: '/user',
            value: '{$response.body#/username}',
          });

          assert.deepEqual(literalElement.value!.classes, []);
          assert.deepEqual(embeddedElement.value!.classes, []);
        });
      });

      context('given object or array value', function () {
        specify('should mark whole Runtime Expression strings at any depth', function () {
          const payloadReplacementElement = refractPayloadReplacement<PayloadReplacementElement>({
            target: '/pet',
            value: [{ id: '$steps.getPet.outputs.id', status: 'sold' }],
          });
          const value = payloadReplacementElement.value as ArrayElement;
          const pet = value.get(0) as ObjectElement;

          assert.deepEqual(pet.get('id')!.classes, ['runtime-expression']);
          assert.deepEqual(pet.get('status')!.classes, []);
        });

        specify('should not mark strings inside Selector Object other than context', function () {
          const payloadReplacementElement = refractPayloadReplacement<PayloadReplacementElement>({
            target: '/pet',
            value: { context: '$response.body', selector: '$.pet', type: 'jsonpath' },
          });
          const selectorElement = payloadReplacementElement.value as SelectorElement;

          assert.deepEqual(selectorElement.context!.classes, ['runtime-expression']);
          assert.deepEqual(selectorElement.selector!.classes, []);
        });
      });
    });
  });
});
