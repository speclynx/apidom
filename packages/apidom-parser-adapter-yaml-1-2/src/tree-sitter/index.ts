import { ParseResultElement } from '@speclynx/apidom-datamodel';
import type { Tree, Node } from 'web-tree-sitter';

import lexicalAnalysis from './lexical-analysis/index.ts';
import syntacticAnalysis from './syntactic-analysis/index.ts';
import { findSyntaxErrorNodes } from './syntactic-analysis/syntax-error-nodes.ts';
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
    const syntaxErrorNodes = findSyntaxErrorNodes(cst);
    const hasError = cst.rootNode.hasError || syntaxErrorNodes.length > 0;
    if (rootField === undefined && !hasError) return true;

    // only the first document of a stream is parsed; nodes are found by type, as directives,
    // comments, a tag and an anchor can surround them, and a flow sequence can hold pairs too
    const document = cst.rootNode.namedChildren.find((node) => node.type === 'document');
    const rootNode = document?.namedChildren.find(
      (node) => node.type === 'block_node' || node.type === 'flow_node',
    );
    const mapping = rootNode?.namedChildren.find(
      (node) => node.type === 'block_mapping' || node.type === 'flow_mapping',
    );
    const sequence = rootNode?.namedChildren.find(
      (node) => node.type === 'block_sequence' || node.type === 'flow_sequence',
    );
    const collection = mapping ?? sequence;
    if (collection === undefined) return false;

    // text that isn't YAML can recover to a collection too, but mostly to one after an error,
    // to one with an error in its first key or in place of its ":", or to a flow collection with an error
    const precedingNodes = [cst.rootNode, document, rootNode]
      .flatMap((parent) => parent?.children ?? [])
      .filter((node) => node.startIndex < collection.startIndex);
    const isAfterError = precedingNodes.some((node) => node.isError);
    const isFlow = collection.type === 'flow_mapping' || collection.type === 'flow_sequence';
    const collectionErrors = syntaxErrorNodes.filter(
      (node) => node.startIndex >= collection.startIndex && node.endIndex <= collection.endIndex,
    );
    const firstPair = collection.firstNamedChild;
    const firstKey = firstPair?.childForFieldName('key');
    const isFirstKeyBroken = collectionErrors.some(
      (node) =>
        (node.type === 'missing_value_indicator' && node.parent?.id === firstPair?.id) ||
        (firstKey && node.startIndex >= firstKey.startIndex && node.endIndex <= firstKey.endIndex),
    );
    const isFlowBroken = isFlow && (collection.hasError || collectionErrors.length > 0);
    const isUnreliable = isAfterError || isFirstKeyBroken || isFlowBroken;

    if (rootField === undefined) return !isUnreliable;
    if (mapping === undefined) return false;

    const value = mapping.namedChildren
      .slice()
      .reverse()
      .find((pair) => stringContent(pair.childForFieldName('key')) === rootField.key)
      ?.childForFieldName('value');
    // the field can be lost to a syntax error
    if (hasError && value === undefined) return !isUnreliable;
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
