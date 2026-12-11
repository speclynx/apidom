import { StringElement } from '@speclynx/apidom-datamodel';
import { OAuthFlowElement } from '@speclynx/apidom-ns-openapi-3-0';

/**
 * @public
 */
class OAuthFlow extends OAuthFlowElement {
  get deviceAuthorizationUrl(): StringElement | undefined {
    return this.get('deviceAuthorizationUrl') as StringElement | undefined;
  }

  set deviceAuthorizationUrl(deviceAuthorizationUrl: StringElement | undefined) {
    this.set('deviceAuthorizationUrl', deviceAuthorizationUrl);
  }
}

export default OAuthFlow;
