import { always } from 'ramda';
import { Element, isObjectElement, ObjectElement } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { Path } from '@speclynx/apidom-traverse';

import ResponseElement from '../../../../elements/Response.ts';
import { SpecPath } from '../../generics/FixedFieldsVisitor.ts';
import { isMediaTypeElement, isReferenceElement } from '../../../../predicates.ts';
import { BaseFixedFieldsVisitor, BaseFixedFieldsVisitorOptions } from '../bases.ts';

/**
 * @public
 */
export type { BaseFixedFieldsVisitorOptions as ResponseVisitorOptions };

/**
 * @public
 */
class ResponseVisitor extends BaseFixedFieldsVisitor {
  declare public readonly element: ResponseElement;

  declare protected readonly specPath: SpecPath<['document', 'objects', 'Response']>;

  constructor(options: BaseFixedFieldsVisitorOptions) {
    super(options);
    this.element = new ResponseElement();
    this.specPath = always(['document', 'objects', 'Response']);
  }

  ObjectElement(path: Path<ObjectElement>) {
    BaseFixedFieldsVisitor.prototype.ObjectElement.call(this, path);

    // decorate every MediaTypeElement and ReferenceElement with media type metadata
    if (isObjectElement(this.element.contentField)) {
      this.element.contentField.forEach((value: Element, key: Element) => {
        if (!isMediaTypeElement(value) && !isReferenceElement(value)) return;
        value.meta.set('media-type', toValue(key));
      });
    }
  }
}

export default ResponseVisitor;
