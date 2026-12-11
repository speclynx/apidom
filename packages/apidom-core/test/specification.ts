import { assert } from 'chai';

import { resolveSpecification } from '../src/index.ts';

describe('resolveSpecification', function () {
  class Visitor {}

  context('given $ref with extra properties', function () {
    const specification = {
      visitors: {
        value: Visitor,
        object: { $visitor: Visitor, fixedFields: {} },
        document: {
          fixedFields: {
            toObject: { $ref: '#/visitors/object', alias: 'toObjectField' },
            toVisitor: { $ref: '#/visitors/value', alias: 'toVisitorField' },
          },
        },
      },
    };

    specify('should keep them when $ref points to an object', function () {
      const resolved = resolveSpecification(specification) as any;

      assert.deepEqual(resolved.visitors.document.fixedFields.toObject, {
        $visitor: Visitor,
        fixedFields: {},
        alias: 'toObjectField',
      });
    });

    specify('should keep them when $ref points to a visitor', function () {
      const resolved = resolveSpecification(specification) as any;

      assert.deepEqual(resolved.visitors.document.fixedFields.toVisitor, {
        $visitor: Visitor,
        alias: 'toVisitorField',
      });
    });
  });

  context('given $ref without extra properties', function () {
    specify('should resolve it to the target', function () {
      const specification = {
        visitors: {
          value: Visitor,
          document: { fixedFields: { field: { $ref: '#/visitors/value' } } },
        },
      };
      const resolved = resolveSpecification(specification) as any;

      assert.strictEqual(resolved.visitors.document.fixedFields.field, Visitor);
    });
  });
});
