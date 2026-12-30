import { assert } from 'chai';

import JsonSchema from '../../src/tree-sitter/syntactic-analysis/ast/schemas/json/index.ts';
import YamlScalar from '../../src/tree-sitter/syntactic-analysis/ast/nodes/YamlScalar.ts';
import YamlTag, {
  YamlNodeKind,
} from '../../src/tree-sitter/syntactic-analysis/ast/nodes/YamlTag.ts';
import {
  YamlStyle,
  YamlStyleGroup,
} from '../../src/tree-sitter/syntactic-analysis/ast/nodes/YamlStyle.ts';
import YamlTagError from '../../src/tree-sitter/syntactic-analysis/ast/errors/YamlTagError.ts';

describe('schemas', function () {
  context('JsonSchema', function () {
    for (const [explicitName, reason] of [
      ['!mine', 'was not recognized'],
      ['!!int', "couldn't be resolved"],
    ]) {
      const createNode = () =>
        new YamlScalar({
          content: 'foo',
          tag: new YamlTag({ explicitName, kind: YamlNodeKind.Scalar }),
          styleGroup: YamlStyleGroup.Flow,
          style: YamlStyle.Plain,
        });

      specify(`should throw given a value with ${explicitName} tag`, function () {
        assert.throws(() => new JsonSchema().resolve(createNode()), YamlTagError, reason);
      });

      specify(
        `should keep a value with ${explicitName} tag given throwOnTagError=false`,
        function () {
          const node = new JsonSchema({ throwOnTagError: false }).resolve(createNode());

          assert.strictEqual(node.content, 'foo');
          assert.include(node.tagError, reason);
        },
      );
    }
  });
});
