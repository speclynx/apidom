import { Element, ObjectElement, isStringElement } from '@speclynx/apidom-datamodel';
import { Path } from '@speclynx/apidom-traverse';

import MapVisitor, { SpecPath } from '../../generics/MapVisitor.ts';
import WorkflowOutputsElement from '../../../../elements/nces/WorkflowOutputs.ts';
import { BaseMapFallbackVisitor, BaseMapFallbackVisitorOptions } from '../bases.ts';
import { isSelectorLikeElement } from '../../../predicates.ts';

/**
 * @public
 */
export interface OutputsVisitorOptions extends BaseMapFallbackVisitorOptions {}

/**
 * @public
 */
class OutputsVisitor extends BaseMapFallbackVisitor {
  declare public readonly element: WorkflowOutputsElement;

  declare protected readonly specPath: SpecPath<['document', 'objects', 'Selector'] | ['value']>;

  constructor(options: OutputsVisitorOptions) {
    super(options);
    this.element = new WorkflowOutputsElement();
    this.specPath = (element: unknown) =>
      isSelectorLikeElement(element) ? ['document', 'objects', 'Selector'] : ['value'];
  }

  ObjectElement(path: Path<ObjectElement>) {
    MapVisitor.prototype.ObjectElement.call(this, path);

    this.element.forEach((value: Element): void => {
      if (isStringElement(value)) {
        value.classes.push('runtime-expression');
      }
    });
  }
}

export default OutputsVisitor;
