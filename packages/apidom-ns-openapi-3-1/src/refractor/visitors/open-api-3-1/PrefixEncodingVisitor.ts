import { ArrayElement, isObjectElement, cloneDeep } from '@speclynx/apidom-datamodel';
import { Path } from '@speclynx/apidom-traverse';

import { BaseSpecificationVisitor, BaseSpecificationVisitorOptions } from './bases.ts';

/**
 * @public
 */
export interface PrefixEncodingVisitorOptions extends BaseSpecificationVisitorOptions {}

/**
 * @public
 */
class PrefixEncodingVisitor extends BaseSpecificationVisitor {
  declare public readonly element: ArrayElement;

  constructor(options: PrefixEncodingVisitorOptions) {
    super(options);
    this.element = new ArrayElement();
    this.element.classes.push('prefix-encoding');
  }

  ArrayElement(path: Path<ArrayElement>) {
    const arrayElement = path.node;

    arrayElement.forEach((item) => {
      if (isObjectElement(item)) {
        const element = this.toRefractedElement(['document', 'objects', 'Encoding'], item);
        this.element.push(element);
      } else {
        this.element.push(cloneDeep(item));
      }
    });

    this.copyMetaAndAttributes(arrayElement, this.element);

    path.stop();
  }
}

export default PrefixEncodingVisitor;
