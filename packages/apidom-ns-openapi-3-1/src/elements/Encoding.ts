import { ArrayElement, ObjectElement } from '@speclynx/apidom-datamodel';
import { EncodingElement } from '@speclynx/apidom-ns-openapi-3-0';

/**
 * @public
 */
class Encoding extends EncodingElement {
  get encoding(): ObjectElement | undefined {
    return this.get('encoding') as ObjectElement | undefined;
  }

  set encoding(encoding: ObjectElement | undefined) {
    this.set('encoding', encoding);
  }

  get prefixEncoding(): ArrayElement | undefined {
    return this.get('prefixEncoding') as ArrayElement | undefined;
  }

  set prefixEncoding(prefixEncoding: ArrayElement | undefined) {
    this.set('prefixEncoding', prefixEncoding);
  }

  get itemEncoding(): Encoding | undefined {
    return this.get('itemEncoding') as Encoding | undefined;
  }

  set itemEncoding(itemEncoding: Encoding | undefined) {
    this.set('itemEncoding', itemEncoding);
  }
}

export default Encoding;
