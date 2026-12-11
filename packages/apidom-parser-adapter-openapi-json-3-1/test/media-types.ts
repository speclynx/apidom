import { assert } from 'chai';
import { isOpenApi3_1Element } from '@speclynx/apidom-ns-openapi-3-1';
import ApiDOMParser from '@speclynx/apidom-parser';

import * as openApiJsonAdapter from '../src/adapter.ts';

describe('given adapter is used in parser', function () {
  const parser = new ApiDOMParser().use(openApiJsonAdapter);

  context('given OpenAPI 3.1.0 definition in JSON format', function () {
    specify('should find appropriate media type', async function () {
      const mediaType = await parser.findMediaType('{"openapi": "3.1.0"}');

      assert.strictEqual(mediaType, 'application/openapi+json;version=3.1.0');
    });
  });

  context('given OpenAPI 3.1.1 definition in JSON format', function () {
    specify('should find appropriate media type', async function () {
      const mediaType = await parser.findMediaType('{"openapi": "3.1.1"}');

      assert.strictEqual(mediaType, 'application/openapi+json;version=3.1.1');
    });
  });

  context('given OpenAPI 3.1.2 definition in JSON format', function () {
    specify('should find appropriate media type', async function () {
      const mediaType = await parser.findMediaType('{"openapi": "3.1.2"}');

      assert.strictEqual(mediaType, 'application/openapi+json;version=3.1.2');
    });
  });

  context('given OpenAPI 3.2.0 definition in JSON format', function () {
    specify('should find appropriate media type', async function () {
      const mediaType = await parser.findMediaType('{"openapi": "3.2.0"}');

      assert.strictEqual(mediaType, 'application/openapi+json;version=3.2.0');
    });
  });

  context('given OpenAPI 3.2.1 definition in JSON format', function () {
    specify('should find appropriate media type', async function () {
      const mediaType = await parser.findMediaType('{"openapi": "3.2.1"}');

      assert.strictEqual(mediaType, 'application/openapi+json;version=3.2.1');
    });

    specify('should parse it without a media type', async function () {
      const parseResult = await parser.parse('{"openapi": "3.2.1"}');

      assert.isTrue(isOpenApi3_1Element(parseResult.api));
    });
  });
});
