import { expect } from 'chai';
import { sexprs } from '@speclynx/apidom-core';

import { refractSecurityScheme } from '../../../../src/index.ts';

describe('refractor', function () {
  context('elements', function () {
    context('SecuritySchemeElement', function () {
      specify('should refract to semantic ApiDOM tree', function () {
        const securitySchemeElement = refractSecurityScheme({
          type: 'security-scheme-type',
          description: 'This is a sample server for a pet store.',
          name: 'security-scheme-name',
          in: 'path',
          scheme: 'security-scheme-scheme',
          bearerFormat: 'security-scheme-bearerFormat',
          flows: {},
          openIdConnectUrl: 'http://example.com',
          oauth2MetadataUrl: 'http://example.com/.well-known/oauth-authorization-server',
          deprecated: true,
        });

        expect(sexprs(securitySchemeElement)).toMatchSnapshot();
      });
    });
  });
});
