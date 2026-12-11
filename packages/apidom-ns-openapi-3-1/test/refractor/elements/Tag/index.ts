import { assert, expect } from 'chai';
import { fixedFields, sexprs } from '@speclynx/apidom-core';

import { refractTag, TagElement } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('TagElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const tagElement = refractTag({
          name: 'tag-name',
          description: 'tag-description',
          externalDocs: {},
          summary: 'tag-summary',
          parent: 'parent-tag-name',
          kind: 'nav',
        });

        expect(sexprs(tagElement)).toMatchSnapshot();
      });

      specify('should expose parent fixed field with alias', function () {
        const { parent } = fixedFields(TagElement, { indexed: true });

        assert.strictEqual(parent.alias, 'parentField');
      });
    });
  });
});
