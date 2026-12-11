import { ParseResultElement, Namespace } from '@speclynx/apidom-datamodel';
import { UnsupportedOperationError } from '@speclynx/apidom-error';

import * as native from './native/index.ts';
import * as treeSitter from './tree-sitter/index.ts';

export type { JSONMediaTypes } from './media-types.ts';
export type { Tree } from './tree-sitter/index.ts';

export { lexicalAnalysis, syntacticAnalysis } from './tree-sitter/index.ts';

/**
 * @public
 */
export { default as mediaTypes } from './media-types.ts';

/**
 * @public
 */
export const namespace = new Namespace();

/**
 * @public
 */
export const detectionRegExp = treeSitter.detectionRegExp;

/**
 * @public
 */
export interface ParseDetectOptions {
  strict?: boolean;
  /**
   * Field the root object must hold to be detected: a string value under the `key`,
   * with the `pattern` matching the field serialized as compact JSON (e.g. `{"openapi":"3.1.0"}`).
   * The `pattern` must not be global or sticky.
   */
  rootField?: { key: string; pattern: RegExp };
}

/**
 * @public
 */
export const detect = async (
  source: string,
  { strict = false, rootField }: ParseDetectOptions = {},
): Promise<boolean> => {
  if (strict) {
    return native.detect(source, { rootField });
  }
  return treeSitter.detect(source, { rootField });
};

/**
 * @public
 */
export interface ParseOptions {
  sourceMap?: boolean;
  style?: boolean;
  strict?: boolean;
}

/**
 * @public
 */
export const parse = async (
  source: string,
  { sourceMap = false, style = false, strict = false }: ParseOptions = {},
): Promise<ParseResultElement> => {
  if (strict && sourceMap) {
    throw new UnsupportedOperationError(
      'Cannot use sourceMap with strict parsing. Strict parsing does not support source maps.',
    );
  }

  if (strict && style) {
    throw new UnsupportedOperationError(
      'Cannot use style with strict parsing. Strict parsing does not support style preservation.',
    );
  }

  if (strict) {
    return native.parse(source);
  }

  return treeSitter.parse(source, { sourceMap, style });
};
