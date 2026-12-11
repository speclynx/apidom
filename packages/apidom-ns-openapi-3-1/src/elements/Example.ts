import { Element, StringElement } from '@speclynx/apidom-datamodel';
import { ExampleElement } from '@speclynx/apidom-ns-openapi-3-0';

/**
 * @public
 */
class Example extends ExampleElement {
  get dataValue(): Element | undefined {
    return this.get('dataValue') as Element | undefined;
  }

  set dataValue(dataValue: Element | undefined) {
    this.set('dataValue', dataValue);
  }

  get serializedValue(): StringElement | undefined {
    return this.get('serializedValue') as StringElement | undefined;
  }

  set serializedValue(serializedValue: StringElement | undefined) {
    this.set('serializedValue', serializedValue);
  }
}

export default Example;
