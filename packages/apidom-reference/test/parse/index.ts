import { Buffer } from 'node:buffer';
import path from 'node:path';
import { assert } from 'chai';
import {
  ParseResultElement,
  StringElement,
  isParseResultElement,
  isStringElement,
  hasElementSourceMap,
} from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { mediaTypes } from '@speclynx/apidom-ns-openapi-3-1';
import { fileURLToPath } from 'node:url';

import defaultOptions from '../../src/options/index.ts';
import { merge as mergeOptions } from '../../src/options/util.ts';
import parse from '../../src/parse/index.ts';
import ParseError from '../../src/errors/ParseError.ts';
import ParserError from '../../src/errors/ParserError.ts';
import ResolveError from '../../src/errors/ResolveError.ts';
import UnmatchedParserError from '../../src/errors/UnmatchedParserError.ts';
import UnmatchedResolverError from '../../src/errors/UnmatchedResolverError.ts';
import FileResolverBrowser from '../../src/resolve/resolvers/file/index-browser.ts';
import OpenAPIJSON3_1Parser from '../../src/parse/parsers/openapi-json-3-1/index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const getRootCause = (error: any): Error =>
  error.cause === undefined ? error : getRootCause(error.cause);

describe('parse', function () {
  context('given URI with hash', function () {
    specify('should read & parse the file', async function () {
      const uri = path.join(__dirname, 'fixtures', 'sample-openapi-3-1-api.json#hash');
      const options = mergeOptions(defaultOptions, {
        parse: { mediaType: mediaTypes.latest('json') },
      });
      const parseResult = await parse(uri, options);

      assert.isTrue(isParseResultElement(parseResult));
    });
  });

  context('given parserOpts as provided', function () {
    specify('should respect parserOpts during parsing; sourceMap = on', async function () {
      const uri = path.join(__dirname, 'fixtures', 'sample-openapi-3-1-api.json#hash');
      const options = mergeOptions(defaultOptions, {
        parse: {
          mediaType: mediaTypes.latest('json'),
          parserOpts: { sourceMap: true, strict: false },
        },
      });
      const parseResult = await parse(uri, options);
      const { api } = parseResult;

      assert.isTrue(hasElementSourceMap(api!));
    });

    specify('should respect parserOpts during parsing; sourceMap = off', async function () {
      const uri = path.join(__dirname, 'fixtures', 'sample-openapi-3-1-api.json#hash');
      const options = mergeOptions(defaultOptions, {
        parse: {
          mediaType: mediaTypes.latest('json'),
          parserOpts: { sourceMap: false },
        },
      });
      const parseResult = await parse(uri, options);
      const { api } = parseResult;

      assert.isFalse(hasElementSourceMap(api!));
    });
  });

  context('given URI with unknown file extension', function () {
    context('and matching binary parser', function () {
      specify('should read & parse the file', async function () {
        const uri = path.join(__dirname, 'fixtures', 'unknown-extension.ext');
        const parseResult = await parse(uri, defaultOptions);
        const { result } = parseResult;
        const actual = Buffer.from(toValue(result) as string, 'base64').toString('utf8');

        assert.strictEqual(actual, 'possibly binary content\n');
      });
    });
  });

  context('given URI with no matching parser', function () {
    specify('should throw error', async function () {
      const uri = path.join(__dirname, 'fixtures', 'unknown-extension.ext');
      const options = mergeOptions(defaultOptions, {
        parse: {
          parsers: [],
        },
      });

      try {
        await parse(uri, options);
        assert.fail('Should throw UnmatchedParserError');
      } catch (error) {
        assert.instanceOf(error, UnmatchedParserError);
      }
    });
  });

  context('given URI with non existing file', function () {
    specify('should throw error', async function () {
      const uri = '/path/to/non-existing-file.json';
      const options = mergeOptions(defaultOptions, {
        parse: { mediaType: mediaTypes.latest('json') },
      });

      try {
        await parse(uri, options);
        assert.fail('Should throw ResolveError');
      } catch (error) {
        assert.instanceOf(error, ResolveError);
      }
    });
  });

  context('given URI that no resolver can read', function () {
    const parseError = async (uri: string, resolve: object): Promise<Error> => {
      try {
        await parse(uri, mergeOptions(defaultOptions, { resolve }));
      } catch (error: any) {
        assert.instanceOf(error, UnmatchedResolverError);
        return error;
      }
      return assert.fail('Should throw UnmatchedResolverError');
    };
    const uri = path.join(__dirname, 'fixtures', 'sample-openapi-3-1-api.json');

    specify('should name fileAllowList given a file it does not match', async function () {
      const error = await parseError(uri, { resolverOpts: { fileAllowList: [] } });

      assert.strictEqual(
        error.message,
        `Could not find a resolver that can read the file "${uri}". FileResolver only reads files matched by its "fileAllowList" option`,
      );
    });

    specify('should not name fileAllowList given FileResolver for browsers', async function () {
      const error = await parseError(uri, { resolvers: [new FileResolverBrowser()] });

      assert.strictEqual(
        error.message,
        `Could not find a resolver that can read the file "${uri}"`,
      );
    });

    specify('should not name fileAllowList given a URI of another scheme', async function () {
      const error = await parseError('ftp://example.com/openapi.json', {});

      assert.strictEqual(
        error.message,
        'Could not find a resolver that can read the file "ftp://example.com/openapi.json"',
      );
    });
  });

  context("given suitable parser doesn't allow empty files", function () {
    specify('should throw error', async function () {
      const uri = path.join(__dirname, 'fixtures', 'empty-openapi-3-1-api.json');
      const options = mergeOptions(defaultOptions, {
        parse: {
          mediaType: mediaTypes.latest('json'),
          parsers: [new OpenAPIJSON3_1Parser({ allowEmpty: false })],
        },
      });

      try {
        await parse(uri, options);
        assert.fail('Should throw ParserError');
      } catch (error: any) {
        assert.instanceOf(error, ParseError);
        assert.match(error.message, /file is empty$/);
      }
    });
  });

  context('given parser plugin throws error', function () {
    const parser = {
      allowEmpty: true,
      sourceMaps: false,
      canParse() {
        return true;
      },
      parse() {
        throw Error('I will not parse anything!');
      },
    };

    specify('should throw error', async function () {
      const uri = path.join(__dirname, 'fixtures', 'sample-openapi-3-1-api.json');
      const options = mergeOptions(defaultOptions, {
        parse: {
          mediaType: mediaTypes.latest('json'),
          parsers: [parser],
        },
      });

      try {
        await parse(uri, options);
        assert.fail('Should throw ParseError');
      } catch (error) {
        assert.instanceOf(error, ParseError);
      }
    });
  });

  context('given a media type listed by a parser', function () {
    // detection of an earlier configured parser (OpenAPI YAML 3.0) matches this OpenAPI 3.1 document
    const uri = path.join(__dirname, 'fixtures', 'openapi-3-1-with-3-0-text.yaml');

    specify('should parse with that parser before the detecting ones', async function () {
      const options = mergeOptions(defaultOptions, {
        parse: { mediaType: 'application/openapi+yaml;version=3.1.2' },
      });
      const parseResult = await parse(uri, options);

      assert.strictEqual(parseResult.api?.element, 'openApi3_1');
    });

    specify('should ignore whitespace around the media type', async function () {
      const options = mergeOptions(defaultOptions, {
        parse: { mediaType: ' application/openapi+yaml;version=3.1.2\t' },
      });
      const parseResult = await parse(uri, options);

      assert.strictEqual(parseResult.api?.element, 'openApi3_1');
    });

    specify('should compare media types per RFC 9110', async function () {
      const options = mergeOptions(defaultOptions, {
        parse: { mediaType: 'Application/OpenAPI+YAML; Version=3.1.2; charset=utf-8' },
      });
      const parseResult = await parse(uri, options);

      assert.strictEqual(parseResult.api?.element, 'openApi3_1');
    });
  });

  context('given a version field nested below the root object', function () {
    // an example holds "openapi": "3.0.0", which must not make this OpenAPI 3.1 document a 3.0 one
    const uri = path.join(__dirname, 'fixtures', 'openapi-3-1-with-nested-3-0-field.json');

    specify('should detect the file by the version field of its root object', async function () {
      const parseResult = await parse(uri, defaultOptions);

      assert.strictEqual(parseResult.api?.element, 'openApi3_1');
    });

    specify('should detect the file given a JSON media type', async function () {
      const options = mergeOptions(defaultOptions, { parse: { mediaType: 'application/json' } });
      const parseResult = await parse(uri, options);

      assert.strictEqual(parseResult.api?.element, 'openApi3_1');
    });
  });

  context('given a version field within a YAML scalar', function () {
    // a description holds "openapi": "3.0.0", which must not make this OpenAPI 3.1 document a 3.0 one
    const uri = path.join(__dirname, 'fixtures', 'openapi-3-1-with-3-0-text.yaml');

    specify('should detect the file by the version field of its root mapping', async function () {
      const parseResult = await parse(uri, defaultOptions);

      assert.strictEqual(parseResult.api?.element, 'openApi3_1');
    });

    specify('should detect the file given a YAML media type', async function () {
      const options = mergeOptions(defaultOptions, { parse: { mediaType: 'application/yaml' } });
      const parseResult = await parse(uri, options);

      assert.strictEqual(parseResult.api?.element, 'openApi3_1');
    });
  });

  context('given parsers accepting any file extension', function () {
    // the YAML parsers parse JSON too, and the OpenAPI YAML 3.0 one is configured before the JSON 3.1 one
    const options = mergeOptions(defaultOptions, {
      parse: {
        parsers: defaultOptions.parse.parsers.map((parser) =>
          Object.assign(Object.create(parser), { fileExtensions: [] }),
        ),
      },
    });

    specify('should detect JSON by the version field of its root object', async function () {
      const uri = path.join(__dirname, 'fixtures', 'openapi-3-1-with-nested-3-0-field.json');
      const parseResult = await parse(uri, options);

      assert.strictEqual(parseResult.api?.element, 'openApi3_1');
    });

    specify('should detect YAML by the version field of its root mapping', async function () {
      const uri = path.join(__dirname, 'fixtures', 'openapi-3-1-with-3-0-text.yaml');
      const parseResult = await parse(uri, options);

      assert.strictEqual(parseResult.api?.element, 'openApi3_1');
    });
  });

  context('given the official OpenAPI 2.0 media type', function () {
    // the file is an OpenAPI 3.1 document, so only the media type can select the OpenAPI 2.0 parser
    const uri = path.join(__dirname, 'fixtures', 'sample-openapi-3-1-api.json');

    [
      'application/openapi+json; version=2.0',
      'application/vnd.oai.openapi+json;version=2.0',
    ].forEach((mediaType) => {
      specify(`should parse ${mediaType} with the OpenAPI 2.0 parser`, async function () {
        const options = mergeOptions(defaultOptions, { parse: { mediaType } });
        const parseResult = await parse(uri, options);

        assert.strictEqual(parseResult.api?.element, 'swagger');
      });
    });
  });

  context('given a JSON media type', function () {
    // the JSON parser lists it, but the configured order puts the OpenAPI parsers first
    const uri = path.join(__dirname, 'fixtures', 'sample-openapi-3-1-api.json');

    ['application/json', 'application/json; charset=utf-8'].forEach((jsonMediaType) => {
      specify(
        `should parse ${jsonMediaType} with the parser detecting the file`,
        async function () {
          const options = mergeOptions(defaultOptions, { parse: { mediaType: jsonMediaType } });
          const parseResult = await parse(uri, options);

          assert.strictEqual(parseResult.api?.element, 'openApi3_1');
        },
      );
    });
  });

  context('given a media type that is not a string', function () {
    specify('should parse with the parser detecting the file', async function () {
      const uri = path.join(__dirname, 'fixtures', 'sample-openapi-3-1-api.json');
      const options = mergeOptions(defaultOptions, {
        parse: { mediaType: null as unknown as string },
      });
      const parseResult = await parse(uri, options);

      assert.strictEqual(parseResult.api?.element, 'openApi3_1');
    });
  });

  context('given a media type of a parser that fails', function () {
    specify('should fall back to the parsers detecting the file', async function () {
      const uri = path.join(__dirname, 'fixtures', 'sample-openapi-3-1-api.json');
      const options = mergeOptions(defaultOptions, {
        parse: { mediaType: 'application/vnd.apidom' },
      });
      const parseResult = await parse(uri, options);

      assert.strictEqual(parseResult.api?.element, 'openApi3_1');
      assert.lengthOf(parseResult.annotations, 0);
    });
  });

  context('given a document with a syntax error', function () {
    const uri = path.join(__dirname, 'fixtures', 'openapi-3-0-with-syntax-error.yaml');
    const mediaType = 'application/openapi+yaml;version=3.0.4';
    const createCustomParser = () => ({
      name: 'custom',
      allowEmpty: true,
      canParse: () => true,
      parse: () => new ParseResultElement([new StringElement('custom')]),
    });

    [mediaType, 'application/openapi;version=3.0.4', 'application/yaml'].forEach(
      (listedMediaType) => {
        specify(
          `should reject with the error of the parser listing ${listedMediaType}`,
          async function () {
            const options = mergeOptions(defaultOptions, { parse: { mediaType: listedMediaType } });

            try {
              await parse(uri, options);
              assert.fail('Should throw ParseError');
            } catch (error: any) {
              assert.instanceOf(error, ParseError);
              assert.instanceOf(error.cause, ParserError);
              assert.match(
                getRootCause(error).message,
                /^Missing closing "quote at line 3, column 14/,
              );
            }
          },
        );
      },
    );

    specify(
      'should reject with the error of the last parser given several fail',
      async function () {
        const failingParser = {
          ...createCustomParser(),
          parse: () => {
            throw new Error('custom parser failed');
          },
        };
        const options = mergeOptions(defaultOptions, {
          parse: { mediaType, parsers: [...defaultOptions.parse.parsers, failingParser] },
        });

        try {
          await parse(uri, options);
          assert.fail('Should throw ParseError');
        } catch (error: any) {
          assert.instanceOf(error, ParseError);
          assert.strictEqual(getRootCause(error).message, 'custom parser failed');
        }
      },
    );

    specify(
      'should reject when the parser listing the media type is after the binary one',
      async function () {
        const failingParser = {
          ...createCustomParser(),
          parse: () => {
            throw new Error('custom parser failed');
          },
        };
        const { parsers } = defaultOptions.parse;
        const options = mergeOptions(defaultOptions, {
          parse: {
            mediaType: 'application/yaml',
            parsers: [
              failingParser,
              parsers.find(({ name }) => name === 'binary'),
              parsers.find(({ name }) => name === 'yaml-1-2'),
            ],
          },
        });

        try {
          await parse(uri, options);
          assert.fail('Should throw ParseError');
        } catch (error: any) {
          assert.instanceOf(error, ParseError);
          assert.match(getRootCause(error).message, /^Missing closing "quote at line 3, column 14/);
        }
      },
    );

    specify(
      'should fall back to the binary parser given a parser listing text/plain',
      async function () {
        const failingParser = {
          ...createCustomParser(),
          mediaTypes: ['text/plain'],
          parse: () => {
            throw new Error('custom parser failed');
          },
        };
        const options = mergeOptions(defaultOptions, {
          parse: { parsers: [failingParser, ...defaultOptions.parse.parsers] },
        });
        const parseResult = await parse(uri, options);

        assert.isTrue(isStringElement(parseResult.result));
        assert.strictEqual(
          toValue(parseResult.warnings.get(0)),
          'Parser "custom" failed, parser "binary" was used instead: custom parser failed',
        );
      },
    );

    [undefined, 'reason'].forEach((thrownValue) => {
      specify(`should warn when a parser throws ${thrownValue}`, async function () {
        const failingParser = {
          ...createCustomParser(),
          parse: () => {
            throw thrownValue;
          },
        };
        const options = mergeOptions(defaultOptions, {
          parse: { parsers: [failingParser, ...defaultOptions.parse.parsers.slice(-1)] },
        });
        const parseResult = await parse(uri, options);

        assert.isTrue(isStringElement(parseResult.result));
        assert.strictEqual(
          toValue(parseResult.warnings.get(0)),
          `Parser "custom" failed, parser "binary" was used instead: ${thrownValue}`,
        );
      });
    });

    specify('should use the binary parser when it is the first one', async function () {
      const { parsers } = defaultOptions.parse;
      const binaryParser = parsers.find(({ name }) => name === 'binary');
      const options = mergeOptions(defaultOptions, {
        parse: { parsers: [binaryParser, createCustomParser()] },
      });
      const parseResult = await parse(uri, options);

      assert.notStrictEqual(toValue(parseResult.result), 'custom');
      assert.lengthOf(parseResult.annotations, 0);
    });

    ['before', 'after'].forEach((position) => {
      specify(`should let a parser ${position} the binary one take over`, async function () {
        const { parsers } = defaultOptions.parse;
        const binaryIndex = parsers.findIndex(({ name }) => name === 'binary');
        const index = position === 'before' ? binaryIndex : binaryIndex + 1;
        const options = mergeOptions(defaultOptions, {
          parse: {
            mediaType,
            parsers: [...parsers.slice(0, index), createCustomParser(), ...parsers.slice(index)],
          },
        });
        const parseResult = await parse(uri, options);

        assert.strictEqual(toValue(parseResult.get(0)), 'custom');
        assert.lengthOf(parseResult.annotations, 0);
      });
    });

    specify('should warn when a parser takes over given no media type', async function () {
      const { parsers } = defaultOptions.parse;
      const options = mergeOptions(defaultOptions, {
        parse: { parsers: [...parsers.slice(0, -1), createCustomParser(), ...parsers.slice(-1)] },
      });
      const parseResult = await parse(uri, options);

      assert.strictEqual(toValue(parseResult.get(0)), 'custom');
      assert.match(
        toValue(parseResult.warnings.get(0)) as string,
        /^Parser "openapi-yaml-3-0" failed, parser "custom" was used instead: Missing closing "quote/,
      );
    });

    specify('should parse a listed media type given the binary parser first', async function () {
      const { parsers } = defaultOptions.parse;
      const options = mergeOptions(defaultOptions, {
        parse: {
          mediaType: 'application/json',
          parsers: [...parsers.slice(-1), ...parsers.slice(0, -1)],
        },
      });
      const parseResult = await parse(
        path.join(__dirname, 'fixtures', 'sample-openapi-3-1-api.json'),
        options,
      );

      assert.strictEqual(parseResult.api?.element, 'openApi3_1');
    });

    specify(
      'should reject when the parser listing the media type refuses the extension',
      async function () {
        const { parsers } = defaultOptions.parse;
        const options = mergeOptions(defaultOptions, {
          parse: {
            mediaType: mediaTypes.latest('json'),
            parsers: [new OpenAPIJSON3_1Parser({ fileExtensions: ['.json'] }), parsers.at(-1)],
          },
        });

        try {
          await parse(uri, options);
          assert.fail('Should throw UnmatchedParserError');
        } catch (error: any) {
          assert.instanceOf(error, UnmatchedParserError);
        }
      },
    );

    specify('should fall back to the binary parser given no media type', async function () {
      const parseResult = await parse(uri, defaultOptions);

      assert.isTrue(isStringElement(parseResult.result));
      assert.match(
        toValue(parseResult.warnings.get(0)) as string,
        /^Parser "openapi-yaml-3-0" failed, parser "binary" was used instead: Missing closing "quote/,
      );
    });
  });

  context('given parser options that conflict', function () {
    specify('should reject with the error of the parser', async function () {
      const uri = path.join(__dirname, 'fixtures', 'sample-openapi-3-1-api.json');
      const options = mergeOptions(defaultOptions, {
        parse: { mediaType: mediaTypes.latest('json'), parserOpts: { sourceMap: true } },
      });

      try {
        await parse(uri, options);
        assert.fail('Should throw ParseError');
      } catch (error: any) {
        assert.instanceOf(error, ParseError);
        assert.match(getRootCause(error).message, /^Cannot use sourceMap with strict parsing/);
      }
    });
  });
});
