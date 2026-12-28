import { Parser, Tree, Language, Edit } from 'web-tree-sitter';
import treeSitter from 'web-tree-sitter/web-tree-sitter.wasm';
import { ApiDOMError } from '@speclynx/apidom-error';

import treeSitterYaml from './tree-sitter-yaml.wasm';

let parser: Parser | null = null;
let parserInitLock: Promise<Parser> | null = null;

// positions in the tree don't include the added line break
const parseWithFinalLineBreak = (yamlParser: Parser, source: string): Tree => {
  const cst = yamlParser.parse(`${source}\n`) as Tree;
  const { endPosition } = cst.rootNode;
  const sourceEndPosition = {
    row: endPosition.row - 1,
    column: source.length - (source.lastIndexOf('\n') + 1),
  };

  cst.edit(
    new Edit({
      startIndex: source.length,
      oldEndIndex: source.length + 1,
      newEndIndex: source.length,
      startPosition: sourceEndPosition,
      oldEndPosition: endPosition,
      newEndPosition: sourceEndPosition,
    }),
  );

  return cst;
};

/**
 * Lexical Analysis of source string using WebTreeSitter.
 * This is WebAssembly version of TreeSitters Lexical Analysis.
 *
 * Given JavaScript doesn't support true parallelism, this
 * code should be as lazy as possible and temporal safety should be fine.
 * @public
 */

const analyze = async (source: string): Promise<Tree> => {
  if (parser === null && parserInitLock === null) {
    // acquire lock
    parserInitLock = Parser.init({
      wasmBinary: treeSitter,
      locateFile: (scriptName: string) => scriptName,
    } as unknown as EmscriptenModule)
      .then(() => Language.load(treeSitterYaml))
      .then((yamlLanguage) => {
        const parserInstance = new Parser();
        parserInstance.setLanguage(yamlLanguage);
        return parserInstance;
      })
      .finally(() => {
        // release lock
        parserInitLock = null;
      });
    parser = await parserInitLock;
  } else if (parser === null && parserInitLock !== null) {
    // await for lock to be released if there is one
    parser = await parserInitLock;
  } else if (parser === null) {
    throw new ApiDOMError(
      'Error while initializing web-tree-sitter and loading tree-sitter-yaml grammar.',
    );
  }

  const cst = parser.parse(source) as Tree;

  // the grammar can't recover from a syntax error at the end of the source without a line break
  if (cst.rootNode.isError && !source.endsWith('\n')) {
    cst.delete();
    return parseWithFinalLineBreak(parser, source);
  }

  return cst;
};

export default analyze;
