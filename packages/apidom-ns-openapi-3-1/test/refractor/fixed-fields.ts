import { assert } from 'chai';
import { fixedFields } from '@speclynx/apidom-core';

import {
  ComponentsElement,
  DiscriminatorElement,
  EncodingElement,
  ExampleElement,
  MediaTypeElement,
  OAuthFlowElement,
  OAuthFlowsElement,
  OpenApi3_1Element,
  PathItemElement,
  ResponseElement,
  SecuritySchemeElement,
  ServerElement,
  TagElement,
  XmlElement,
} from '../../src/index.ts';

describe('refractor', function () {
  context('fixed fields introduced in OpenAPI 3.2.0', function () {
    const fields = [
      [OpenApi3_1Element, '$self'],
      [ServerElement, 'name'],
      [ComponentsElement, 'mediaTypes'],
      [PathItemElement, 'query'],
      [PathItemElement, 'additionalOperations'],
      [MediaTypeElement, 'itemSchema'],
      [MediaTypeElement, 'prefixEncoding'],
      [MediaTypeElement, 'itemEncoding'],
      [EncodingElement, 'encoding'],
      [EncodingElement, 'prefixEncoding'],
      [EncodingElement, 'itemEncoding'],
      [ResponseElement, 'summary'],
      [ExampleElement, 'dataValue'],
      [ExampleElement, 'serializedValue'],
      [TagElement, 'summary'],
      [TagElement, 'parent'],
      [TagElement, 'kind'],
      [DiscriminatorElement, 'defaultMapping'],
      [XmlElement, 'nodeType'],
      [SecuritySchemeElement, 'oauth2MetadataUrl'],
      [SecuritySchemeElement, 'deprecated'],
      [OAuthFlowsElement, 'deviceAuthorization'],
      [OAuthFlowElement, 'deviceAuthorizationUrl'],
    ] as const;

    fields.forEach(([ElementClass, field]) => {
      specify(`${ElementClass.name}.${field} should exist only since 3.2.0`, function () {
        const fieldsBefore = fixedFields(ElementClass, { indexed: true, version: '3.1.2' });
        const fieldsSince = fixedFields(ElementClass, { indexed: true, version: '3.2.0' });

        assert.isFalse(Object.hasOwn(fieldsBefore, field));
        assert.isTrue(Object.hasOwn(fieldsSince, field));
      });
    });
  });
});
