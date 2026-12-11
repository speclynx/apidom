import { ArrayElement } from '@speclynx/apidom-datamodel';
import { MediaTypeElement } from '@speclynx/apidom-ns-openapi-3-0';

import SchemaElement from './Schema.ts';
import EncodingElement from './Encoding.ts';

/**
 * @public
 */
class MediaType extends MediaTypeElement {
  get schema(): SchemaElement | undefined {
    return this.get('schema') as SchemaElement | undefined;
  }

  set schema(schema: SchemaElement | undefined) {
    this.set('schema', schema);
  }

  get itemSchema(): SchemaElement | undefined {
    return this.get('itemSchema') as SchemaElement | undefined;
  }

  set itemSchema(itemSchema: SchemaElement | undefined) {
    this.set('itemSchema', itemSchema);
  }

  get prefixEncoding(): ArrayElement | undefined {
    return this.get('prefixEncoding') as ArrayElement | undefined;
  }

  set prefixEncoding(prefixEncoding: ArrayElement | undefined) {
    this.set('prefixEncoding', prefixEncoding);
  }

  get itemEncoding(): EncodingElement | undefined {
    return this.get('itemEncoding') as EncodingElement | undefined;
  }

  set itemEncoding(itemEncoding: EncodingElement | undefined) {
    this.set('itemEncoding', itemEncoding);
  }
}

export default MediaType;
