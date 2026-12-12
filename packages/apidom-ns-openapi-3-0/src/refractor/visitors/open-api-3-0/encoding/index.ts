import { always } from 'ramda';
import { Element, isObjectElement, ObjectElement } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { Path } from '@speclynx/apidom-traverse';

import EncodingElement from '../../../../elements/Encoding.ts';
import FixedFieldsVisitor, { SpecPath } from '../../generics/FixedFieldsVisitor.ts';
import { isHeaderElement, isReferenceElement } from '../../../../predicates.ts';
import { BaseFixedFieldsVisitor, BaseFixedFieldsVisitorOptions } from '../bases.ts';

/**
 * @public
 */
export type { BaseFixedFieldsVisitorOptions as EncodingVisitorOptions };

/**
 * @public
 */
class EncodingVisitor extends BaseFixedFieldsVisitor {
  declare public readonly element: EncodingElement;

  declare protected readonly specPath: SpecPath<['document', 'objects', 'Encoding']>;

  declare protected readonly canSupportSpecificationExtensions: true;

  constructor(options: BaseFixedFieldsVisitorOptions) {
    super(options);
    this.element = new EncodingElement();
    this.specPath = always(['document', 'objects', 'Encoding']);
    this.canSupportSpecificationExtensions = true;
  }

  ObjectElement(path: Path<ObjectElement>) {
    FixedFieldsVisitor.prototype.ObjectElement.call(this, path);

    // decorate every HeaderElement and ReferenceElement with header name metadata
    if (isObjectElement(this.element.headers)) {
      this.element.headers.forEach((value: Element, key: Element) => {
        if (!isHeaderElement(value) && !isReferenceElement(value)) return;
        value.meta.set('header-name', toValue(key));
      });
    }
  }
}

export default EncodingVisitor;
