import { StringElement, type Attributes, type Meta } from '@speclynx/apidom-datamodel';

/**
 * @public
 */
class JsonSchemaDialect extends StringElement {
  static openApi3_1 = new JsonSchemaDialect('https://spec.openapis.org/oas/3.1/dialect/base');

  static openApi3_2 = new JsonSchemaDialect('https://spec.openapis.org/oas/3.2/dialect/2025-09-17');

  /**
   * The dialect of the latest OpenAPI version.
   */
  static default = JsonSchemaDialect.openApi3_2;

  constructor(content?: string, meta?: Meta, attributes?: Attributes) {
    super(content, meta, attributes);
    this.element = 'jsonSchemaDialect';
  }
}

export default JsonSchemaDialect;
