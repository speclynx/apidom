import { ParseResultElement } from '@speclynx/apidom-datamodel';
import type { Tree, Node } from 'web-tree-sitter';

import lexicalAnalysis from './lexical-analysis/index.ts';
import syntacticAnalysis from './syntactic-analysis/index.ts';
import {
  formatFlowPlain,
  formatFlowSingleQuoted,
  formatFlowDoubleQuoted,
} from './syntactic-analysis/ast/schemas/canonical-format.ts';

export type { Tree };
export { lexicalAnalysis, syntacticAnalysis };

// content of a string scalar node, skipping its anchor and tag
const stringContent = (node: Node | null | undefined): string | undefined => {
  const scalar = node?.lastNamedChild;

  if (scalar?.type === 'single_quote_scalar') return formatFlowSingleQuoted(scalar.text);
  if (scalar?.type === 'double_quote_scalar') return String(formatFlowDoubleQuoted(scalar.text));
  // of all scalars, only a plain one holds a typed scalar
  return scalar?.firstNamedChild?.type === 'string_scalar'
    ? String(formatFlowPlain(scalar.text))
    : undefined;
};

/**
 * @public
 */
export const detect = async (
  source: string,
  { rootField }: { rootField?: { key: string; pattern: RegExp } } = {},
): Promise<boolean> => {
  let cst: Tree | null = null;
  try {
    cst = await lexicalAnalysis(source);
    if (cst.rootNode.isError) return false;
    // a tree with syntax errors doesn't reliably tell the root mapping's fields apart
    if (rootField === undefined || cst.rootNode.hasError) return true;

    // only the first document of a stream is parsed; nodes are found by type, as directives,
    // comments, a tag and an anchor can surround them, and a flow sequence can hold pairs too
    const value = cst.rootNode.namedChildren
      .find((node) => node.type === 'document')
      ?.namedChildren.find((node) => node.type === 'block_node' || node.type === 'flow_node')
      ?.namedChildren.find((node) => node.type === 'block_mapping' || node.type === 'flow_mapping')
      ?.namedChildren.slice()
      .reverse()
      .find((pair) => stringContent(pair.childForFieldName('key')) === rootField.key)
      ?.childForFieldName('value');
    const content = stringContent(value);

    return (
      content !== undefined && rootField.pattern.test(JSON.stringify({ [rootField.key]: content }))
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
