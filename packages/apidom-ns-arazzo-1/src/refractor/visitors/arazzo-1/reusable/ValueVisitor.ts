import { StringElement } from '@speclynx/apidom-datamodel';
import { Path } from '@speclynx/apidom-traverse';
import { toValue } from '@speclynx/apidom-core';
import { test as testRuntimeExpression } from '@swaggerexpert/arazzo-runtime-expression';

import FallbackVisitor, { FallbackVisitorOptions } from '../../FallbackVisitor.ts';

export type { FallbackVisitorOptions as ValueVisitorOptions };

/**
 * @public
 */
class ValueVisitor extends FallbackVisitor {
  declare public readonly element: StringElement;

  StringElement(path: Path<StringElement>) {
    super.enter(path);

    if (!testRuntimeExpression(toValue(path.node) as string)) return;

    this.element.classes.push('runtime-expression');
  }
}

export default ValueVisitor;
