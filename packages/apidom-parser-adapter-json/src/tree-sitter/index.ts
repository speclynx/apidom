import { ParseResultElement } from '@speclynx/apidom-datamodel';
import type { Tree } from 'web-tree-sitter';

import lexicalAnalysis from './lexical-analysis/index.ts';
import syntacticAnalysis from './syntactic-analysis/index.ts';

export type { Tree };
export { lexicalAnalysis, syntacticAnalysis };

/**
 * @public
 */
export const detectionRegExp =
  // eslint-disable-next-line no-control-regex
  /(?<true>^\s*true\s*$)|(?<false>^\s*false\s*$)|(?<null>^\s*null\s*$)|(?<number>^\s*\d+\s*$)|(?<object>^\s*{\s*)|(?<array>^\s*\[\s*)|(?<string>^\s*"(((?=\\)\\(["\\/bfnrt]|u[0-9a-fA-F]{4}))|[^"\\\x00-\x1F\x7F])*"\s*$)/;

/**
 * @public
 */
export const detect = async (
  source: string,
  { rootField }: { rootField?: { key: string; pattern: RegExp } } = {},
): Promise<boolean> => {
  if (!detectionRegExp.test(source)) {
    return false;
  }

  let cst: Tree | null = null;
  try {
    cst = await lexicalAnalysis(source);
    if (cst.rootNode.type === 'ERROR') return false;
    // a tree with syntax errors doesn't reliably tell the root object's fields apart
    if (rootField === undefined || cst.rootNode.hasError) return true;

    // the last of duplicate keys wins, as in JSON.parse
    const value = cst.rootNode.firstNamedChild?.namedChildren
      .slice()
      .reverse()
      .find((pair) => {
        const key = pair.childForFieldName('key');
        return key !== null && JSON.parse(key.text) === rootField.key;
      })
      ?.childForFieldName('value');

    return (
      value?.type === 'string' &&
      rootField.pattern.test(JSON.stringify({ [rootField.key]: JSON.parse(value.text) }))
    );
  } catch {
    return false;
  } finally {
    cst?.delete();
  }
};

/**
 * @public
 */
export interface ParseOptions {
  sourceMap?: boolean;
  style?: boolean;
}

/**
 * @public
 */
export const parse = async (
  source: string,
  { sourceMap = false, style = false }: ParseOptions = {},
): Promise<ParseResultElement> => {
  const cst = await lexicalAnalysis(source);
  try {
    return syntacticAnalysis(cst, { sourceMap, style });
  } finally {
    cst.delete();
  }
};
