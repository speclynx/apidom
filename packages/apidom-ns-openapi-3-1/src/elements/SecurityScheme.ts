import { StringElement, BooleanElement } from '@speclynx/apidom-datamodel';
import { SecuritySchemeElement } from '@speclynx/apidom-ns-openapi-3-0';

/**
 * @public
 */
class SecurityScheme extends SecuritySchemeElement {
  get oauth2MetadataUrl(): StringElement | undefined {
    return this.get('oauth2MetadataUrl') as StringElement | undefined;
  }

  set oauth2MetadataUrl(oauth2MetadataUrl: StringElement | undefined) {
    this.set('oauth2MetadataUrl', oauth2MetadataUrl);
  }

  get deprecated(): BooleanElement | undefined {
    return this.get('deprecated') as BooleanElement | undefined;
  }

  set deprecated(deprecated: BooleanElement | undefined) {
    this.set('deprecated', deprecated);
  }
}

export default SecurityScheme;
