import type { Node, Tree } from 'web-tree-sitter';

// The grammar recovers from these syntax errors itself, so the tree holds a node of their own type
// instead of an ERROR node, and `hasError` doesn't tell about them.
const messages: Record<string, (node: Node) => string> = {
  missing_value_indicator: () => 'Expected ":".',
  missing_flow_separator: () => 'Expected ",".',
  missing_quote: () => 'Expected a closing quote.',
  reserved_scalar: (node) => `A value can't start with "${node.text.charAt(0)}" without quotes.`,
  invalid_indentation: () => 'Unexpected indentation.',
  misplaced_item: () => 'Unexpected sequence item. It is missing from the result.',
};

export const findSyntaxErrorNodes = (cst: Tree): Node[] =>
  cst.rootNode.descendantsOfType(Object.keys(messages)).filter((node) => node !== null);

export const getSyntaxErrorMessage = (node: Node): string => messages[node.type](node);
