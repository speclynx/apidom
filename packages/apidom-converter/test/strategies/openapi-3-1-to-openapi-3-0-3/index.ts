import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assert } from 'chai';
import {
  InfoElement as Info30Element,
  isOpenApi3_0Element,
  OpenApi3_0Element,
} from '@speclynx/apidom-ns-openapi-3-0';
import {
  InfoElement as Info31Element,
  isOpenApi3_1Element,
  mediaTypes as openAPI3_1NsMediaTypes,
  refractOpenApi3_1,
} from '@speclynx/apidom-ns-openapi-3-1';
import { ParseResultElement } from '@speclynx/apidom-datamodel';
import { mediaTypes as openAPI31MediaTypes } from '@speclynx/apidom-parser-adapter-openapi-json-3-1';
import { mediaTypes as openAPI30MediaTypes } from '@speclynx/apidom-parser-adapter-openapi-json-3-0';

import convert, { convertApiDOM, UnmatchedConvertStrategyError } from '../../../src/index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const createParseResult = (version: string) => {
  const api = refractOpenApi3_1({ openapi: version, info: { title: 'title', version: '1.0.0' } });
  api.classes.push('result', 'api');
  return new ParseResultElement([api]);
};

describe('converter', function () {
  context('strategies', function () {
    context('openapi-3-1-to-openapi-3-0-3', function () {
      specify(
        'should perform implicit semantic conversion from OpenAPI 3.1.0 to OpenAPI 3.0.3',
        async function () {
          const fixturePath = path.join(__dirname, 'fixtures', 'implicit-conversion.json');
          const convertedParseResult = await convert(fixturePath, {
            convert: {
              sourceMediaType: openAPI31MediaTypes.findBy('3.1.0', 'json'),
              targetMediaType: openAPI30MediaTypes.findBy('3.0.3', 'json'),
            },
          });

          const api = convertedParseResult.api as OpenApi3_0Element;

          assert.isTrue(isOpenApi3_0Element(api));
          assert.isTrue(api.info instanceof Info30Element);
          assert.isFalse(isOpenApi3_1Element(api));
          assert.isFalse(api.info instanceof Info31Element);
        },
      );

      ['3.1.0', '3.1.1', '3.1.2'].forEach((version) => {
        context(`given OpenAPI ${version} source`, function () {
          (['generic', 'json', 'yaml'] as const).forEach((format) => {
            specify(`should convert by ${format} source media type`, async function () {
              const convertedParseResult = await convertApiDOM(createParseResult(version), {
                convert: {
                  sourceMediaType: openAPI3_1NsMediaTypes.findBy(version, format),
                  targetMediaType: openAPI30MediaTypes.findBy('3.0.3', 'json'),
                },
              });

              assert.isTrue(isOpenApi3_0Element(convertedParseResult.api));
            });
          });

          specify('should convert by inspecting ApiDOM', async function () {
            const convertedParseResult = await convertApiDOM(createParseResult(version), {
              convert: { targetMediaType: openAPI30MediaTypes.findBy('3.0.3', 'json') },
            });

            assert.isTrue(isOpenApi3_0Element(convertedParseResult.api));
          });
        });
      });

      ['3.2.0', '3.2.1'].forEach((version) => {
        context(`given OpenAPI ${version} source`, function () {
          (['generic', 'json', 'yaml'] as const).forEach((format) => {
            specify(`should not convert by ${format} source media type`, async function () {
              try {
                await convertApiDOM(createParseResult(version), {
                  convert: {
                    sourceMediaType: openAPI3_1NsMediaTypes.findBy(version, format),
                    targetMediaType: openAPI30MediaTypes.findBy('3.0.3', 'json'),
                  },
                  resolve: { baseURI: '/path/to/openapi.json' },
                });
                assert.fail('should throw UnmatchedConvertStrategyError');
              } catch (error: unknown) {
                assert.instanceOf(error, UnmatchedConvertStrategyError);
                assert.strictEqual((error as Error).message, '/path/to/openapi.json');
              }
            });
          });

          specify('should not convert by inspecting ApiDOM', async function () {
            try {
              await convertApiDOM(createParseResult(version), {
                convert: { targetMediaType: openAPI30MediaTypes.findBy('3.0.3', 'json') },
                resolve: { baseURI: '/path/to/openapi.json' },
              });
              assert.fail('should throw UnmatchedConvertStrategyError');
            } catch (error: unknown) {
              assert.instanceOf(error, UnmatchedConvertStrategyError);
              assert.strictEqual((error as Error).message, '/path/to/openapi.json');
            }
          });
        });
      });
    });
  });
});
