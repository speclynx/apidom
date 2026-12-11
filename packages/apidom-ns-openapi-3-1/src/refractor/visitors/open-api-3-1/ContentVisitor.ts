import { ObjectElement } from '@speclynx/apidom-datamodel';
import { Path } from '@speclynx/apidom-traverse';
import { isReferenceLikeElement, MapVisitor, SpecPath } from '@speclynx/apidom-ns-openapi-3-0';

import ReferenceElement from '../../../elements/Reference.ts';
import { isReferenceElement } from '../../../predicates.ts';
import { BaseMapVisitor, BaseMapVisitorOptions } from './bases.ts';

/**
 * @public
 */
export interface ContentVisitorOptions extends BaseMapVisitorOptions {}

/**
 * @public
 */
class ContentVisitor extends BaseMapVisitor {
  declare public readonly element: ObjectElement;

  declare protected readonly specPath: SpecPath<
    ['document', 'objects', 'Reference'] | ['document', 'objects', 'MediaType']
  >;

  constructor(options: ContentVisitorOptions) {
    super(options);
    this.element = new ObjectElement();
    this.element.classes.push('content');
    this.specPath = (element: unknown) =>
      isReferenceLikeElement(element)
        ? ['document', 'objects', 'Reference']
        : ['document', 'objects', 'MediaType'];
  }

  ObjectElement(path: Path<ObjectElement>) {
    MapVisitor.prototype.ObjectElement.call(this, path);

    // decorate every ReferenceElement with metadata about their referencing type
    // @ts-ignore
    this.element.filter(isReferenceElement).forEach((referenceElement: ReferenceElement) => {
      referenceElement.meta.set('referenced-element', 'mediaType');
    });
  }
}

export default ContentVisitor;
