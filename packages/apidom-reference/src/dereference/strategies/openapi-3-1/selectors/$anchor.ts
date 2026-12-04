import { trimCharsStart, isUndefined } from 'ramda-adjunct';
import { Element } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { find, type Path } from '@speclynx/apidom-traverse';
import { isJSONSchemaElement } from '@speclynx/apidom-ns-json-schema-2020-12';

import { getHash } from '../../../../util/url.ts';
import { isJSONSchemaElementWith$id, schema$idsOf, type SchemaLocation } from '../util.ts';
import EvaluationJsonSchema$anchorError from '../../../../errors/EvaluationJsonSchema$anchorError.ts';
import InvalidJsonSchema$anchorError from '../../../../errors/InvalidJsonSchema$anchorError.ts';

/**
 * @public
 */
export const isAnchor = (uri: string) => {
  /**
   *  MUST start with a letter ([A-Za-z]) or underscore ("_"), followed by any number of letters,
   *  digits ([0-9]), hyphens ("-"), underscores ("_"), and periods (".").
   *
   *  https://json-schema.org/draft/2020-12/json-schema-core.html#rfc.section.8.2.2
   */
  return /^[A-Za-z_][A-Za-z_0-9.-]*$/.test(uri);
};

/**
 * @public
 */
export const uriToAnchor = (uri: string): string => {
  const hash = getHash(uri);
  return trimCharsStart('#', hash);
};

/**
 * @public
 */
export const parse = (anchor: string): string => {
  if (!isAnchor(anchor)) {
    throw new InvalidJsonSchema$anchorError(anchor);
  }

  return anchor;
};

/**
 * Locates the schema identified by JSON Schema $anchor within ApiDOM fragment,
 * along with the `$id`s of the schemas enclosing it, the search root included.
 * @public
 */
export const locate = <T extends Element>(anchor: string, element: T): SchemaLocation => {
  const token = parse(anchor);

  const has$anchor = ({ node }: Path<Element>) =>
    isJSONSchemaElement(node) && toValue(node.$anchor) === token;
  // an $anchor within a schema with its own $id belongs to that schema,
  // and one within a transcluded element is defined elsewhere
  const isForeign = (path: Path<Element>) =>
    [path.node, ...path.getAncestorNodes()]
      .slice(0, -1)
      .some((node) => isJSONSchemaElementWith$id(node) || node.meta?.hasKey('ref-type'));
  const resultPath =
    find(element, (path) => has$anchor(path) && !isForeign(path)) ?? find(element, has$anchor);

  if (isUndefined(resultPath)) {
    throw new EvaluationJsonSchema$anchorError(`Evaluation failed on token: "${token}"`);
  }

  return {
    element: resultPath.node,
    ancestorSchema$ids: schema$idsOf(resultPath.getAncestorNodes().reverse()),
    jsonPointer: resultPath.formatPath(),
  };
};

/**
 * Evaluates JSON Schema $anchor against ApiDOM fragment.
 * @public
 */
export const evaluate = <T extends Element>(anchor: string, element: T): Element | undefined =>
  locate(anchor, element).element;

export type { SchemaLocation } from '../util.ts';
export { EvaluationJsonSchema$anchorError, InvalidJsonSchema$anchorError };
export { default as JsonSchema$anchorError } from '../../../../errors/JsonSchema$anchorError.ts';
