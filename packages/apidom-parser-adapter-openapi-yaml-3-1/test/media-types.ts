import { assert } from 'chai';
import { isOpenApi3_1Element } from '@speclynx/apidom-ns-openapi-3-1';
import ApiDOMParser from '@speclynx/apidom-parser';

import * as asyncApiJsonAdapter from '../src/adapter.ts';

describe('given adapter is used in parser', function () {
  const parser = new ApiDOMParser().use(asyncApiJsonAdapter);

  context('given OpenAPI 3.1.0 definition in YAML format', function () {
    specify('should find appropriate media type', async function () {
      const mediaType = await parser.findMediaType('openapi: "3.1.0"');

      assert.strictEqual(mediaType, 'application/openapi+yaml;version=3.1.0');
    });
  });

  context('given OpenAPI 3.1.1 definition in YAML format', function () {
    specify('should find appropriate media type', async function () {
      const mediaType = await parser.findMediaType('openapi: "3.1.1"');

      assert.strictEqual(mediaType, 'application/openapi+yaml;version=3.1.1');
    });
  });

  context('given OpenAPI 3.1.2 definition in YAML format', function () {
    specify('should find appropriate media type', async function () {
      const mediaType = await parser.findMediaType('openapi: "3.1.2"');

      assert.strictEqual(mediaType, 'application/openapi+yaml;version=3.1.2');
    });
  });

  context('given OpenAPI 3.2.0 definition in YAML format', function () {
    specify('should find appropriate media type', async function () {
      const mediaType = await parser.findMediaType('openapi: "3.2.0"');

      assert.strictEqual(mediaType, 'application/openapi+yaml;version=3.2.0');
    });
  });

  context('given OpenAPI 3.2.1 definition in YAML format', function () {
    specify('should find appropriate media type', async function () {
      const mediaType = await parser.findMediaType('openapi: "3.2.1"');

      assert.strictEqual(mediaType, 'application/openapi+yaml;version=3.2.1');
    });

    specify('should parse it without a media type', async function () {
      const parseResult = await parser.parse('openapi: "3.2.1"');

      assert.isTrue(isOpenApi3_1Element(parseResult.api));
    });
  });

  context('given version field in JSON form preceding the root one', function () {
    specify('should find media type by the root version field', async function () {
      const source = 'info:\n  description: |\n    "openapi": "3.1.0"\nopenapi: 3.1.1\n';
      const mediaType = await parser.findMediaType(source);

      assert.strictEqual(mediaType, 'application/openapi+yaml;version=3.1.1');
    });
  });
});
