import { ObjectElement, StringElement } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { Path } from '@speclynx/apidom-traverse';
import {
  isReferenceLikeElement,
  specificationObj as OpenApi3_1Specification,
  SpecPath,
  CallbackVisitorOptions,
  CallbackVisitor as CallbackVisitorType,
} from '@speclynx/apidom-ns-openapi-3-0';

import CallbackElement from '../../../../elements/Callback.ts';
import ReferenceElement from '../../../../elements/Reference.ts';
import { isReferenceElement } from '../../../../predicates.ts';

/**
 * @public
 */
export const BaseCallbackVisitor: typeof CallbackVisitorType =
  OpenApi3_1Specification.visitors.document.objects.Callback.$visitor;

export type { CallbackVisitorOptions };

/**
 * @public
 */
class CallbackVisitor extends BaseCallbackVisitor {
  declare public readonly element: CallbackElement;

  declare protected readonly specPath: SpecPath<
    ['document', 'objects', 'Reference'] | ['document', 'objects', 'PathItem']
  >;

  constructor(options: CallbackVisitorOptions) {
    super(options);
    this.element = new CallbackElement();
    this.specPath = (element: unknown) => {
      // @ts-ignore
      return isReferenceLikeElement(element)
        ? ['document', 'objects', 'Reference']
        : ['document', 'objects', 'PathItem'];
    };
  }

  ObjectElement(path: Path<ObjectElement>) {
    BaseCallbackVisitor.prototype.ObjectElement.call(this, path);

    // decorate every ReferenceElement with metadata about their referencing type
    // and Callback Object expression
    this.element
      .filter(isReferenceElement)
      // @ts-ignore
      .forEach((referenceElement: ReferenceElement, key: StringElement) => {
        // @ts-ignore
        referenceElement.setMetaProperty('referenced-element', 'pathItem');
        referenceElement.meta.set('runtime-expression', toValue(key));
      });
  }
}

export default CallbackVisitor;
