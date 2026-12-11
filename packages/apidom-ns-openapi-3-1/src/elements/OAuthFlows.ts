import { OAuthFlowsElement } from '@speclynx/apidom-ns-openapi-3-0';

import OAuthFlowElement from './OAuthFlow.ts';

/**
 * @public
 */
class OAuthFlows extends OAuthFlowsElement {
  get deviceAuthorization(): OAuthFlowElement | undefined {
    return this.get('deviceAuthorization') as OAuthFlowElement | undefined;
  }

  set deviceAuthorization(deviceAuthorization: OAuthFlowElement | undefined) {
    this.set('deviceAuthorization', deviceAuthorization);
  }
}

export default OAuthFlows;
