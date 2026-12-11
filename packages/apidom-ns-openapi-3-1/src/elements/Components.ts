import { ObjectElement } from '@speclynx/apidom-datamodel';
import { ComponentsElement } from '@speclynx/apidom-ns-openapi-3-0';

/**
 * @public
 */
class Components extends ComponentsElement {
  get pathItems(): ObjectElement | undefined {
    return this.get('pathItems') as ObjectElement | undefined;
  }

  set pathItems(pathItems: ObjectElement | undefined) {
    this.set('pathItems', pathItems);
  }

  get mediaTypes(): ObjectElement | undefined {
    return this.get('mediaTypes') as ObjectElement | undefined;
  }

  set mediaTypes(mediaTypes: ObjectElement | undefined) {
    this.set('mediaTypes', mediaTypes);
  }
}

export default Components;
