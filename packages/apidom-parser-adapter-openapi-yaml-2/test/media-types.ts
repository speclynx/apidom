import { assert } from 'chai';
import ApiDOMParser from '@speclynx/apidom-parser';

import * as openApiYAMLAdapter from '../src/adapter.ts';

describe('given adapter is used in parser', function () {
  const parser = new ApiDOMParser().use(openApiYAMLAdapter);

  context('given OpenAPI 2.0 definition in YAML format', function () {
    context('and single quotes are used', function () {
      specify('should find appropriate media type', async function () {
        const mediaType = await parser.findMediaType("swagger: '2.0'");

        assert.strictEqual(mediaType, 'application/vnd.oai.openapi+yaml;version=2.0');
      });
    });

    context('and double quotes are used', function () {
      specify('should find appropriate media type', async function () {
        const mediaType = await parser.findMediaType('swagger: "2.0"');

        assert.strictEqual(mediaType, 'application/vnd.oai.openapi+yaml;version=2.0');
      });
    });

    context('and no quotes are used', function () {
      specify('should not find appropriate media type', async function () {
        const mediaType = await parser.findMediaType('swagger: 2.0');

        assert.strictEqual(mediaType, 'application/octet-stream');
      });
    });
  });

  context('given OpenAPI 3.1.0 definition in YAML format', function () {
    specify('should not find appropriate media type', async function () {
      const mediaType = await parser.findMediaType('openapi: "3.1.0"');

      assert.strictEqual(mediaType, 'application/octet-stream');
    });
  });

  context('given the official OpenAPI 2.0 media type', function () {
    specify('should list it along with its deprecated alias', function () {
      assert.deepEqual(
        [...openApiYAMLAdapter.mediaTypes],
        [
          'application/openapi;version=2.0',
          'application/vnd.oai.openapi;version=2.0',
          'application/openapi+yaml;version=2.0',
          'application/vnd.oai.openapi+yaml;version=2.0',
        ],
      );
    });

    [
      'application/openapi+yaml; version=2.0',
      'application/vnd.oai.openapi+yaml;version=2.0',
    ].forEach((mediaType) => {
      specify(`should parse given ${mediaType}`, async function () {
        const parseResult = await parser.parse("swagger: '2.0'", { mediaType });

        assert.strictEqual(parseResult.api?.element, 'swagger');
      });
    });
  });
});
