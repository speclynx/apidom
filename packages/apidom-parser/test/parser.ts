import { assert } from 'chai';
import {
  Namespace,
  ParseResultElement,
  ObjectElement,
  isParseResultElement,
} from '@speclynx/apidom-datamodel';
import { MediaTypes } from '@speclynx/apidom-core';

import ApiDOMParser, { ParserError } from '../src/parser.ts';

// Create mock namespace
const mockNamespace = new Namespace();

// Create mock media types
class MockMediaTypes extends MediaTypes<string> {
  filterByFormat() {
    return new MockMediaTypes(this[0]);
  }

  findBy() {
    return this[0];
  }

  latest() {
    return this.at(-1);
  }
}

const mockMediaTypes = new MockMediaTypes('application/vnd.mock+json');

// Create a mock adapter that successfully parses
const mockSuccessAdapter = {
  mediaTypes: mockMediaTypes,
  namespace: mockNamespace,
  detect: async (source: string) => source.includes('"mock"'),
  parse: async () => {
    const parseResult = new ParseResultElement();
    const result = new ObjectElement({ mock: true });
    result.classes.push('result');
    parseResult.push(result);
    return parseResult;
  },
};

// Create a mock adapter that throws during detection
const mockFailingAdapter = {
  mediaTypes: new MockMediaTypes('application/vnd.failing+yaml'),
  namespace: mockNamespace,
  detect: async (source: string): Promise<boolean> => {
    if (source.includes('failing:')) {
      throw new Error('Detection failed');
    }
    return false;
  },
  parse: async () => {
    return new ParseResultElement();
  },
};

describe('apidom-parser', function () {
  it('should parse', async function () {
    const parser = new ApiDOMParser().use(mockSuccessAdapter);
    const parseResult = await parser.parse('{"mock": true}');

    assert.isTrue(isParseResultElement(parseResult));
  });

  it('should throw error when no adapter matches', async function () {
    const source = 'unknown content';
    const parser = new ApiDOMParser().use(mockSuccessAdapter);

    try {
      await parser.parse(source);
      assert.fail('should throw ParserError');
    } catch (error: unknown) {
      if (error instanceof ParserError) {
        assert.instanceOf(error, ParserError);
        assert.strictEqual(error.source, source);
        assert.deepEqual(error.parserOptions, {});
      } else {
        assert.fail('should throw ParserError');
      }
    }
  });

  it('should throw error when adapter detection fails', async function () {
    const source = 'failing: true';
    const parser = new ApiDOMParser().use(mockFailingAdapter);

    try {
      await parser.parse(source);
      assert.fail('should throw ParserError');
    } catch (error: unknown) {
      if (error instanceof ParserError) {
        assert.instanceOf(error, ParserError);
        assert.strictEqual(error.source, source);
        assert.deepEqual(error.parserOptions, {});
      } else {
        assert.fail('should throw ParserError');
      }
    }
  });

  it('should select the adapter by a media type compared per RFC 9110', async function () {
    // source not detected by any adapter: only the media type can select one
    const parser = new ApiDOMParser().use(mockFailingAdapter).use(mockSuccessAdapter);
    const parseResult = await parser.parse('{}', {
      mediaType: ' Application/Vnd.Mock+JSON; charset=utf-8 ',
    });

    assert.isTrue(parseResult.get(0)?.classes.includes('result'));
  });

  it('should not select an adapter by a different media type', async function () {
    const parser = new ApiDOMParser().use(mockSuccessAdapter);

    try {
      await parser.parse('{}', { mediaType: 'application/vnd.mock+yaml' });
      assert.fail('should throw ParserError');
    } catch (error: unknown) {
      assert.instanceOf(error, ParserError);
    }
  });

  it('should find namespace', async function () {
    const parser = new ApiDOMParser().use(mockSuccessAdapter);
    const namespace = await parser.findNamespace('{"mock": true}');

    assert.strictEqual(namespace, mockNamespace);
  });

  context('given adapter with detectionRegExp', function () {
    class VersionedMediaTypes extends MediaTypes<string> {
      filterByFormat() {
        return this;
      }

      findBy(version?: string, format?: string) {
        return `application/vnd.mock+${format};version=${version}`;
      }

      latest() {
        return this.at(-1)!;
      }
    }

    const parser = new ApiDOMParser().use({
      ...mockSuccessAdapter,
      mediaTypes: new VersionedMediaTypes('application/vnd.mock'),
      detect: async () => true,
      detectionRegExp:
        /(?<YAML>^mock\s*:\s*(?<version_yaml>\d\.\d))|(?<JSON>"mock"\s*:\s*"(?<version_json>\d\.\d)")/m,
    });

    specify('should find media type of a YAML document', async function () {
      const mediaType = await parser.findMediaType('mock: 1.1\n');

      assert.strictEqual(mediaType, 'application/vnd.mock+yaml;version=1.1');
    });

    specify('should find media type of a JSON document', async function () {
      const mediaType = await parser.findMediaType('{"mock": "1.1"}');

      assert.strictEqual(mediaType, 'application/vnd.mock+json;version=1.1');
    });

    specify('should skip version field in JSON form within a YAML document', async function () {
      const source = 'description: |\n  "mock": "1.0"\nmock: 1.1\n';
      const mediaType = await parser.findMediaType(source);

      assert.strictEqual(mediaType, 'application/vnd.mock+yaml;version=1.1');
    });

    specify('should skip version field in YAML form within a JSON document', async function () {
      const source = '{"description": "a\nmock: 1.0\n", "mock": "1.1"}';
      const mediaType = await parser.findMediaType(source);

      assert.strictEqual(mediaType, 'application/vnd.mock+json;version=1.1');
    });

    specify('should skip it within a flow style YAML document too', async function () {
      const source = '%YAML 1.2\n# comment\n---\n{"description": "a\nmock: 1.0\n", "mock": "1.1"}';
      const mediaType = await parser.findMediaType(source);

      assert.strictEqual(mediaType, 'application/vnd.mock+json;version=1.1');
    });

    specify('should fall back to version field in the other form', async function () {
      const mediaType = await parser.findMediaType('{\nmock: 1.1\n}');

      assert.strictEqual(mediaType, 'application/vnd.mock+yaml;version=1.1');
    });

    specify('should not take a comment for the start of a flow style document', async function () {
      const source = '# {"mock": "1.0"}\nmock: 1.1\n';
      const mediaType = await parser.findMediaType(source);

      assert.strictEqual(mediaType, 'application/vnd.mock+yaml;version=1.1');
    });

    specify('should find media type after a long comment in linear time', async function () {
      this.timeout(1000);
      const source = `${'#'.repeat(50000)}\n${'%'.repeat(50000)}\nmock: 1.1\n`;
      const mediaType = await parser.findMediaType(source);

      assert.strictEqual(mediaType, 'application/vnd.mock+yaml;version=1.1');
    });

    specify('should return unknown media type without a version field', async function () {
      const mediaType = await parser.findMediaType('other: 1.1\n');

      assert.strictEqual(mediaType, 'application/octet-stream');
    });
  });

  it('should find media type', async function () {
    const parser = new ApiDOMParser().use(mockSuccessAdapter);
    const mediaType = await parser.findMediaType('{"mock": true}');

    assert.strictEqual(mediaType, 'application/vnd.mock+json');
  });
});
