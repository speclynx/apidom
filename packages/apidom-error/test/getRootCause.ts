import { assert } from 'chai';

import { ApiDOMError, getRootCause } from '../src/index.ts';

describe('getRootCause', function () {
  specify('should return the innermost error', function () {
    const rootCause = new Error('root cause');
    const error = new ApiDOMError('a', { cause: new ApiDOMError('b', { cause: rootCause }) });

    assert.strictEqual(getRootCause(error), rootCause);
  });

  specify('should return the error itself when it has no cause', function () {
    const error = new ApiDOMError('a');

    assert.strictEqual(getRootCause(error), error);
  });

  specify('should leave out causes without a message', function () {
    const cause = new Error('cause', { cause: new AggregateError([new Error('a')]) });
    const error = new ApiDOMError('b', { cause });

    assert.strictEqual(getRootCause(error), cause);
  });
});
