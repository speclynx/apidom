import { always } from 'ramda';
import { Element, isObjectElement, ObjectElement } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { Path } from '@speclynx/apidom-traverse';

import ParameterElement from '../../../../elements/Parameter.ts';
import FixedFieldsVisitor, { SpecPath } from '../../generics/FixedFieldsVisitor.ts';
import { isMediaTypeElement, isReferenceElement } from '../../../../predicates.ts';
import { BaseFixedFieldsVisitor, BaseFixedFieldsVisitorOptions } from '../bases.ts';

/**
 * @public
 */
export type { BaseFixedFieldsVisitorOptions as ParameterVisitorOptions };

/**
 * @public
 */
class ParameterVisitor extends BaseFixedFieldsVisitor {
  declare public readonly element: ParameterElement;

  declare protected readonly specPath: SpecPath<['document', 'objects', 'Parameter']>;

  declare protected readonly canSupportSpecificationExtensions: true;

  constructor(options: BaseFixedFieldsVisitorOptions) {
    super(options);
    this.element = new ParameterElement();
    this.specPath = always(['document', 'objects', 'Parameter']);
    this.canSupportSpecificationExtensions = true;
  }

  ObjectElement(path: Path<ObjectElement>) {
    FixedFieldsVisitor.prototype.ObjectElement.call(this, path);

    // decorate every MediaTypeElement and ReferenceElement with media type metadata
    if (isObjectElement(this.element.contentField)) {
      this.element.contentField.forEach((value: Element, key: Element) => {
        if (!isMediaTypeElement(value) && !isReferenceElement(value)) return;
        value.meta.set('media-type', toValue(key));
      });
    }
  }
}

export default ParameterVisitor;
