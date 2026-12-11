import { MediaTypeElement } from '@speclynx/apidom-ns-openapi-3-0';

import SchemaElement from './Schema.ts';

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
}

export default MediaType;
