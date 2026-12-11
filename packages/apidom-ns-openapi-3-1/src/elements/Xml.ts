import { StringElement } from '@speclynx/apidom-datamodel';
import { XmlElement } from '@speclynx/apidom-ns-openapi-3-0';

/**
 * @public
 */
class Xml extends XmlElement {
  get nodeType(): StringElement | undefined {
    return this.get('nodeType') as StringElement | undefined;
  }

  set nodeType(nodeType: StringElement | undefined) {
    this.set('nodeType', nodeType);
  }
}

export default Xml;
