import { StringElement } from '@speclynx/apidom-datamodel';
import { DiscriminatorElement } from '@speclynx/apidom-ns-openapi-3-0';

/**
 * @public
 */
class Discriminator extends DiscriminatorElement {
  get defaultMapping(): StringElement | undefined {
    return this.get('defaultMapping') as StringElement | undefined;
  }

  set defaultMapping(defaultMapping: StringElement | undefined) {
    this.set('defaultMapping', defaultMapping);
  }
}

export default Discriminator;
