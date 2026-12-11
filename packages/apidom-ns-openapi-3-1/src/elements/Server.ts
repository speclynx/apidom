import { StringElement } from '@speclynx/apidom-datamodel';
import { ServerElement } from '@speclynx/apidom-ns-openapi-3-0';

/**
 * @public
 */
class Server extends ServerElement {
  get name(): StringElement | undefined {
    return this.get('name') as StringElement | undefined;
  }

  set name(name: StringElement | undefined) {
    this.set('name', name);
  }
}

export default Server;
