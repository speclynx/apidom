import { T as stubTrue } from 'ramda';
import {
  ArrayElement,
  ObjectElement,
  StringElement,
  isMemberElement,
} from '@speclynx/apidom-datamodel';
import { Path, traverse } from '@speclynx/apidom-traverse';
import { toValue } from '@speclynx/apidom-core';
import { test as testRuntimeExpression } from '@swaggerexpert/arazzo-runtime-expression';

import { BaseAlternatingFallbackVisitor, BaseAlternatingFallbackVisitorOptions } from '../bases.ts';
import AlternatingVisitor from '../../generics/AlternatingVisitor.ts';
import SelectorElement from '../../../../elements/Selector.ts';
import { isSelectorLikeElement } from '../../../predicates.ts';

export type { BaseAlternatingFallbackVisitorOptions as ValueVisitorOptions };

/**
 * @public
 */
class ValueVisitor extends BaseAlternatingFallbackVisitor {
  constructor(options: BaseAlternatingFallbackVisitorOptions) {
    super(options);
    this.alternator = [
      { predicate: isSelectorLikeElement, specPath: ['document', 'objects', 'Selector'] },
      { predicate: stubTrue, specPath: ['value'] },
    ];
  }

  ObjectElement(path: Path<ObjectElement>) {
    AlternatingVisitor.prototype.enter.call(this, path);
    this.markRuntimeExpressions();
  }

  ArrayElement(path: Path<ArrayElement>) {
    super.enter(path);
    this.markRuntimeExpressions();
  }

  StringElement(path: Path<StringElement>) {
    super.enter(path);
    this.markRuntimeExpressions();
  }

  /**
   * Value is `Any` value which can contain Runtime Expressions at any nesting level.
   */
  private markRuntimeExpressions() {
    traverse(this.element, {
      SelectorElement: (selectorPath: Path<SelectorElement>) => {
        selectorPath.skip();
      },
      StringElement: (stringPath: Path<StringElement>) => {
        const isObjectKey = isMemberElement(stringPath.parent) && stringPath.key === 'key';
        if (isObjectKey) return;

        if (!testRuntimeExpression(toValue(stringPath.node) as string)) return;

        stringPath.node.classes.push('runtime-expression');
      },
    });
  }
}

export default ValueVisitor;
