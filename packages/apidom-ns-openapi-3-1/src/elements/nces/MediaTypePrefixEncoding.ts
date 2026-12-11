import { ArrayElement, type Attributes, type Meta } from '@speclynx/apidom-datamodel';

/**
 * @public
 */
class MediaTypePrefixEncoding extends ArrayElement {
  static primaryClass = 'media-type-prefix-encoding';

  constructor(content?: Array<unknown>, meta?: Meta, attributes?: Attributes) {
    super(content, meta, attributes);
    this.classes.push(MediaTypePrefixEncoding.primaryClass);
    this.classes.push('prefix-encoding');
  }
}

export default MediaTypePrefixEncoding;
