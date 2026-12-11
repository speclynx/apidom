import { StringElement } from '@speclynx/apidom-datamodel';
import { ResponseElement } from '@speclynx/apidom-ns-openapi-3-0';

/**
 * @public
 */
class Response extends ResponseElement {
  get summary(): StringElement | undefined {
    return this.get('summary') as StringElement | undefined;
  }

  set summary(summary: StringElement | undefined) {
    this.set('summary', summary);
  }
}

export default Response;
