import { ObjectElement } from '@speclynx/apidom-datamodel';
import { Path } from '@speclynx/apidom-traverse';
import { isReferenceLikeElement, MapVisitor, SpecPath } from '@speclynx/apidom-ns-openapi-3-0';

import ReferenceElement from '../../../../elements/Reference.ts';
import ComponentsMediaTypesElement from '../../../../elements/nces/ComponentsMediaTypes.ts';
import { isReferenceElement } from '../../../../predicates.ts';
import { BaseMapVisitor, BaseMapVisitorOptions } from '../bases.ts';

/**
 * @public
 */
export interface MediaTypesVisitorOptions extends BaseMapVisitorOptions {}

/**
 * @public
 */
class MediaTypesVisitor extends BaseMapVisitor {
  declare public readonly element: ComponentsMediaTypesElement;

  declare protected readonly specPath: SpecPath<
    ['document', 'objects', 'Reference'] | ['document', 'objects', 'MediaType']
  >;

  constructor(options: MediaTypesVisitorOptions) {
    super(options);
    this.element = new ComponentsMediaTypesElement();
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

export default MediaTypesVisitor;
