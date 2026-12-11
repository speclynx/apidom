import { ObjectElement, type Attributes, type Meta } from '@speclynx/apidom-datamodel';

/**
 * @public
 */
class EncodingEncoding extends ObjectElement {
  static primaryClass = 'encoding-encoding';

  constructor(content?: Record<string, unknown>, meta?: Meta, attributes?: Attributes) {
    super(content, meta, attributes);
    this.classes.push(EncodingEncoding.primaryClass);
  }
}

export default EncodingEncoding;
