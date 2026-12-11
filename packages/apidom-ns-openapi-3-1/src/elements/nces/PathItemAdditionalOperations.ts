import { ObjectElement, type Attributes, type Meta } from '@speclynx/apidom-datamodel';

/**
 * @public
 */
class PathItemAdditionalOperations extends ObjectElement {
  static primaryClass = 'path-item-additional-operations';

  constructor(content?: Record<string, unknown>, meta?: Meta, attributes?: Attributes) {
    super(content, meta, attributes);
    this.classes.push(PathItemAdditionalOperations.primaryClass);
  }
}

export default PathItemAdditionalOperations;
