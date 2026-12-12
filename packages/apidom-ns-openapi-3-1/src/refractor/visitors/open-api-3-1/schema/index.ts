import { always } from 'ramda';
import { ObjectElement, BooleanElement, isStringElement } from '@speclynx/apidom-datamodel';
import { toValue, fixedFields } from '@speclynx/apidom-core';
import { Path } from '@speclynx/apidom-traverse';
import { FixedFieldsVisitor } from '@speclynx/apidom-ns-openapi-3-0';
import { JSONSchemaVisitor } from '@speclynx/apidom-ns-json-schema-2020-12';

import { isJsonSchemaDialectElement } from '../../../../predicates.ts';
import SchemaElement from '../../../../elements/Schema.ts';
import JsonSchemaDialectElement from '../../../../elements/JsonSchemaDialect.ts';
import DiscriminatorElement from '../../../../elements/Discriminator.ts';
import { BaseSchemaVisitor, BaseSchemaVisitorOptions } from '../bases.ts';

/**
 * @public
 */
export interface SchemaVisitorOptions extends BaseSchemaVisitorOptions {}

/**
 * @public
 */
class SchemaVisitor extends BaseSchemaVisitor {
  declare public readonly element: SchemaElement;

  declare protected readonly jsonSchemaDefaultDialect: JsonSchemaDialectElement;

  constructor(options: SchemaVisitorOptions) {
    super(options);
    this.element = new SchemaElement();
    this.specPath = always(['document', 'objects', 'Schema']);
    this.canSupportSpecificationExtensions = true;
    this.jsonSchemaDefaultDialect = JsonSchemaDialectElement.default;
    this.passingOptionsNames.push('parent');
  }

  ObjectElement(path: Path<ObjectElement>) {
    const objectElement = path.node;
    this.handleDialectIdentifier(objectElement);
    this.handleSchemaIdentifier(objectElement);

    // for further processing consider this Schema Element as parent for all embedded Schema Elements
    this.parent = this.element;
    FixedFieldsVisitor.prototype.ObjectElement.call(this, path);

    // mark this SchemaElement with reference metadata
    if (isStringElement(this.element.$ref)) {
      this.element.classes.push('reference-element');
      this.element.meta.set('referenced-element', 'schema');
    }
  }

  BooleanElement(path: Path<BooleanElement>) {
    JSONSchemaVisitor.prototype.BooleanElement.call(this, path);
  }

  /**
   * This function depends on some external context, so we need to make sure this function
   * works even when no context is provided like when directly refracting generic Object Element
   * into Schema Element: `SchemaElement.refract(new ObjectElement({ type: 'object' });`
   */
  get defaultDialectIdentifier(): JsonSchemaDialectElement {
    let jsonSchemaDialect: unknown;

    if (
      this.openApiSemanticElement !== undefined &&
      // @ts-ignore
      isJsonSchemaDialectElement(this.openApiSemanticElement.jsonSchemaDialect)
    ) {
      // @ts-ignore
      jsonSchemaDialect = toValue(this.openApiSemanticElement.jsonSchemaDialect);
    } else if (this.sourceContext?.jsonSchemaDialect !== undefined) {
      jsonSchemaDialect = this.sourceContext.jsonSchemaDialect;
    } else if (this.sourceContext?.openapi === undefined) {
      jsonSchemaDialect = toValue(this.jsonSchemaDefaultDialect);
    } else {
      // the OAS 3.2 dialect describes the Schema Object fields OAS 3.2 added
      const version = this.sourceContext.openapi as string;
      const discriminatorFields = fixedFields(DiscriminatorElement, { indexed: true, version });
      jsonSchemaDialect = Object.hasOwn(discriminatorFields, 'defaultMapping')
        ? toValue(JsonSchemaDialectElement.openApi3_2)
        : toValue(JsonSchemaDialectElement.openApi3_1);
    }

    return jsonSchemaDialect as JsonSchemaDialectElement;
  }

  handleDialectIdentifier(objectElement: ObjectElement): void {
    return JSONSchemaVisitor.prototype.handleDialectIdentifier.call(this, objectElement);
  }

  handleSchemaIdentifier(objectElement: ObjectElement): void {
    return JSONSchemaVisitor.prototype.handleSchemaIdentifier.call(this, objectElement);
  }
}

export default SchemaVisitor;
