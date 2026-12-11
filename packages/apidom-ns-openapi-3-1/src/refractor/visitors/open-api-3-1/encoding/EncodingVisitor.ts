import { always } from 'ramda';
import { SpecPath } from '@speclynx/apidom-ns-openapi-3-0';

import EncodingEncodingElement from '../../../../elements/nces/EncodingEncoding.ts';
import { BaseMapVisitor, BaseMapVisitorOptions } from '../bases.ts';

/**
 * @public
 */
export interface EncodingVisitorOptions extends BaseMapVisitorOptions {}

/**
 * @public
 */
class EncodingVisitor extends BaseMapVisitor {
  declare public readonly element: EncodingEncodingElement;

  declare protected readonly specPath: SpecPath<['document', 'objects', 'Encoding']>;

  constructor(options: EncodingVisitorOptions) {
    super(options);
    this.element = new EncodingEncodingElement();
    this.specPath = always(['document', 'objects', 'Encoding']);
  }
}

export default EncodingVisitor;
