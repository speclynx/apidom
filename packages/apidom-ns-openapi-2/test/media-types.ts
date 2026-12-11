import { assert } from 'chai';

import { mediaTypes } from '../src/index.ts';

describe('media-types', function () {
  specify('should list the official media types before their deprecated aliases', function () {
    assert.deepEqual(
      [...mediaTypes],
      [
        'application/openapi;version=2.0',
        'application/openapi+json;version=2.0',
        'application/openapi+yaml;version=2.0',
        'application/vnd.oai.openapi;version=2.0',
        'application/vnd.oai.openapi+json;version=2.0',
        'application/vnd.oai.openapi+yaml;version=2.0',
      ],
    );
  });

  specify('should filter both by format', function () {
    assert.deepEqual(
      [...mediaTypes.filterByFormat('yaml')],
      ['application/openapi+yaml;version=2.0', 'application/vnd.oai.openapi+yaml;version=2.0'],
    );
    assert.deepEqual(
      [...mediaTypes.filterByFormat('generic')],
      ['application/openapi;version=2.0', 'application/vnd.oai.openapi;version=2.0'],
    );
  });

  specify('should keep returning the deprecated aliases from findBy() and latest()', function () {
    assert.strictEqual(mediaTypes.findBy(), 'application/vnd.oai.openapi;version=2.0');
    assert.strictEqual(
      mediaTypes.findBy('2.0', 'json'),
      'application/vnd.oai.openapi+json;version=2.0',
    );
    assert.strictEqual(mediaTypes.latest(), 'application/vnd.oai.openapi;version=2.0');
    assert.strictEqual(mediaTypes.latest('yaml'), 'application/vnd.oai.openapi+yaml;version=2.0');
  });
});
