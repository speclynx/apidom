import { Tree, type Node } from 'web-tree-sitter';
import { AnnotationElement, ParseResultElement, type Element } from '@speclynx/apidom-datamodel';

import JsonSchema from './ast/schemas/json/index.ts';
import YamlReferenceManager from './ast/anchors-aliases/ReferenceManager.ts';
import transformCstToYamlAst from './CstTransformer.ts';
import { transformYamlAstToApiDOM } from './YamlAstTransformer.ts';
import { findSyntaxErrorNodes, getSyntaxErrorMessage } from './syntax-error-nodes.ts';

/**
 * @public
 */
export type { Tree };

const createError = (message: string, node: Node): AnnotationElement => {
  const element = new AnnotationElement(message);
  element.classes.push('error');
  element.startLine = node.startPosition.row;
  element.startCharacter = node.startPosition.column;
  element.startOffset = node.startIndex;
  element.endLine = node.endPosition.row;
  element.endCharacter = node.endPosition.column;
  element.endOffset = node.endIndex;
  return element;
};

// innermost node of the tree holding the first syntax error
const findSyntaxError = (cst: Tree): Node => {
  let node = cst.rootNode;
  let child = node.children.find(({ hasError }) => hasError);
  while (child !== undefined) {
    node = child;
    child = node.children.find(({ hasError }) => hasError);
  }
  return node;
};

// puts annotations in the order of the source, behind all other elements
const sortAnnotations = (parseResult: ParseResultElement): void => {
  const position = (element: Element): number =>
    element instanceof AnnotationElement ? element.startOffset! : -1;

  (parseResult.content as Element[]).sort((a, b) => position(a) - position(b));
};

// thrown as RangeError by V8 and JavaScriptCore, as InternalError by SpiderMonkey,
// and as SyntaxError when a regular expression is compiled near the limit
const isStackOverflow = (error: unknown): boolean =>
  error instanceof RangeError ||
  error instanceof SyntaxError ||
  (error instanceof Error && error.name === 'InternalError');

/**
 * This version of syntactic analysis does following transformations:
 *   `TreeSitter CST -> YAML AST -> ApiDOM`
 * Two traversals passes are needed to get from CST to ApiDOM.
 * @public
 */
const analyze = (cst: Tree, { sourceMap = false, style = false } = {}): ParseResultElement => {
  const cursor = cst.walk();
  const schema = new JsonSchema({ throwOnTagError: false });
  const referenceManager = new YamlReferenceManager();

  let parseResult;
  try {
    // Pass 1: CST -> YAML AST (direct cursor-based transformation)
    const yamlAst = transformCstToYamlAst(cursor, {
      schema,
      sourceMap,
      referenceManager,
    });

    // Pass 2: YAML AST -> ApiDOM (direct transformation)
    parseResult = transformYamlAstToApiDOM(yamlAst, { sourceMap, style });
  } catch (error: unknown) {
    // both transformations are recursive
    if (!isStackOverflow(error)) throw error;

    parseResult = new ParseResultElement();
    parseResult.push(createError('(Error YAML nested too deep)', cst.rootNode));
  } finally {
    cursor.delete();
  }

  // syntax errors the transformations don't reach, e.g. in documents after the first one
  if (cst.rootNode.hasError && parseResult.errors.length === 0) {
    const message = '(Error YAML syntax error) Content around it may be missing from the result.';
    parseResult.push(createError(message, findSyntaxError(cst)));
  }

  const syntaxErrorNodes = findSyntaxErrorNodes(cst);
  for (const node of syntaxErrorNodes) {
    const message = `(Error YAML syntax error) ${getSyntaxErrorMessage(node)}`;
    const error = createError(message, node);
    if (node.type === 'invalid_indentation' && node.nextNamedSibling !== null) {
      // the node can end in front of the line break
      const { startPosition, startIndex } = node.nextNamedSibling;
      error.startLine = error.endLine = startPosition.row;
      error.startCharacter = error.endCharacter = startPosition.column;
      error.startOffset = error.endOffset = startIndex;
    }
    parseResult.push(error);
  }
  if (syntaxErrorNodes.length > 0) sortAnnotations(parseResult);

  return parseResult;
};

export default analyze;
