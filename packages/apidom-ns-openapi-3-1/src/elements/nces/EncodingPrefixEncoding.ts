import { ArrayElement, type Attributes, type Meta } from '@speclynx/apidom-datamodel';

/**
 * @public
 */
class EncodingPrefixEncoding extends ArrayElement {
  static primaryClass = 'encoding-prefix-encoding';

  constructor(content?: Array<unknown>, meta?: Meta, attributes?: Attributes) {
    super(content, meta, attributes);
    this.classes.push(EncodingPrefixEncoding.primaryClass);
    this.classes.push('prefix-encoding');
  }
}

export default EncodingPrefixEncoding;
