import { always } from 'ramda';
import { ObjectElement, StringElement } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { Path } from '@speclynx/apidom-traverse';
import { MapVisitor, SpecPath } from '@speclynx/apidom-ns-openapi-3-0';

import OperationElement from '../../../../elements/Operation.ts';
import PathItemAdditionalOperationsElement from '../../../../elements/nces/PathItemAdditionalOperations.ts';
import { isOperationElement } from '../../../../predicates.ts';
import { BaseMapVisitor, BaseMapVisitorOptions } from '../bases.ts';

/**
 * @public
 */
export interface AdditionalOperationsVisitorOptions extends BaseMapVisitorOptions {}

/**
 * @public
 */
class AdditionalOperationsVisitor extends BaseMapVisitor {
  declare public readonly element: PathItemAdditionalOperationsElement;

  declare protected readonly specPath: SpecPath<['document', 'objects', 'Operation']>;

  constructor(options: AdditionalOperationsVisitorOptions) {
    super(options);
    this.element = new PathItemAdditionalOperationsElement();
    this.specPath = always(['document', 'objects', 'Operation']);
  }

  ObjectElement(path: Path<ObjectElement>) {
    MapVisitor.prototype.ObjectElement.call(this, path);

    // decorate Operation elements with HTTP method; the key is the method name exactly as it is sent
    this.element
      .filter(isOperationElement)
      // @ts-ignore
      .forEach((operationElement: OperationElement, httpMethodElement: StringElement) => {
        operationElement.meta.set('http-method', toValue(httpMethodElement));
      });
  }
}

export default AdditionalOperationsVisitor;
