import { reduce } from 'ramda';
import { isString } from 'ramda-adjunct';
import {
  ArrayElement,
  Element,
  MemberElement,
  ObjectElement,
  ParseResultElement,
  SourceMapElement,
  cloneShallow,
  isArrayElement,
  isObjectElement,
  isPrimitiveElement,
  isStringElement,
} from '@speclynx/apidom-datamodel';
import { toValue, fixedFields } from '@speclynx/apidom-core';
import { ApiDOMStructuredError } from '@speclynx/apidom-error';
import type { Path } from '@speclynx/apidom-traverse';
import {
  isBooleanJSONSchemaElement,
  isJSONSchemaElement,
  JSONSchemaElement,
} from '@speclynx/apidom-ns-json-schema-2020-12';
import {
  refractSchema,
  isOpenApi3_1Element,
  OpenApi3_1Element,
  type RefractorOptions,
} from '@speclynx/apidom-ns-openapi-3-1';

import * as url from '../../../util/url.ts';
import type Reference from '../../../Reference.ts';

/**
 * A schema located within a document, together with the `$id`s of the JSON Schema
 * elements enclosing it (outermost first; the located schema's own `$id` excluded).
 * @public
 */
export interface SchemaLocation {
  readonly element: Element;
  readonly ancestorSchema$ids: string[];
  // JSON Pointer to the element within the search root
  readonly jsonPointer: string;
}

/**
 * Whether the element is a JSON Schema element declaring a `$id`. One that is only
 * a fragment doesn't identify the schema apart from the one enclosing it.
 */
export const isJSONSchemaElementWith$id = (element: unknown): element is JSONSchemaElement =>
  isJSONSchemaElement(element) &&
  isStringElement(element.$id) &&
  url.stripHash(toValue(element.$id) as string) !== '';

/**
 * `$id`s declared by the JSON Schema elements among `nodes`, in order.
 */
export const schema$idsOf = (nodes: readonly unknown[]): string[] =>
  nodes.filter(isJSONSchemaElementWith$id).map((node) => toValue(node.$id) as string);

/**
 * `$id`s of the JSON Schema elements on `path` (outermost first, the node itself
 * included). The `$id`s are read from the elements themselves rather than from
 * refraction-time metadata, so a `$id` assigned after refraction (e.g. by the
 * bundler) is honored.
 */
export const collectSchema$ids = (path: Path<Element>): string[] =>
  schema$idsOf([...path.getAncestorNodes().reverse(), path.node]);

/**
 * `$id`s of the schemas enclosing a traversal root that is a fragment detached
 * from its document, read from the `ancestorsSchemaIdentifiers` meta the JSON
 * Schema refractors record. The meta also carries the root's own `$id`, which
 * the ancestor walk contributes itself, so it is dropped. A detached fragment
 * has no live ancestors, so the meta is the only carrier of its lexical
 * context; this is the one reader of it the refractors must keep serving.
 */
export const detachedRootSchema$ids = (root: Element | undefined): string[] => {
  const meta = root?.meta.get('ancestorsSchemaIdentifiers');
  const $ids = Array.isArray(meta) ? meta.filter(isString) : [];
  const own$id = isJSONSchemaElementWith$id(root) ? toValue(root.$id) : undefined;

  return $ids.length > 0 && $ids.at(-1) === own$id ? $ids.slice(0, -1) : $ids;
};

/**
 * Resolves a chain of `$id`s (outermost first) against `baseURI`, each `$id`
 * refining the base the next one resolves against. One that can't be resolved is ignored.
 */
export const resolveSchema$ids = (baseURI: string, $ids: readonly string[]): string =>
  reduce(
    (acc: string, $id: string): string => {
      try {
        return url.resolve(acc, url.sanitize(url.stripHash($id)));
      } catch {
        return acc;
      }
    },
    baseURI,
    $ids,
  );

/**
 * Resolves the base URI of the schema at `path`: `baseURI` (the base URI in
 * effect at the traversal root) refined by each `$id` on the schema's ancestor
 * chain in turn, the schema's own `$id` included.
 */
export const resolveSchemaBaseURI = (baseURI: string, path: Path<Element>): string =>
  resolveSchema$ids(baseURI, collectSchema$ids(path));

/**
 * Resolves the `$ref` of the schema against its base URI (see
 * `resolveSchemaBaseURI`), or returns `undefined` when the schema has no string `$ref`.
 *
 * @public
 */
export const resolveSchema$refField = (
  schemaBaseURI: string,
  schemaElement: JSONSchemaElement,
): string | undefined => {
  if (!isStringElement(schemaElement.$ref)) {
    return undefined;
  }

  const $ref = toValue(schemaElement.$ref) as string;
  const hash = url.getHash($ref);
  const $refBaseURI = url.resolve(schemaBaseURI, url.sanitize(url.stripHash($ref)));

  return `${$refBaseURI}${hash === '#' ? '' : hash}`;
};

/**
 * Resolves the `$id` of the schema against `baseURI`, the base URI in effect
 * where the schema sits, or returns `undefined` when the schema declares no valid `$id`.
 *
 * @public
 */
export const resolveSchema$idField = (
  baseURI: string,
  schemaElement: JSONSchemaElement,
): string | undefined => {
  if (!isJSONSchemaElementWith$id(schemaElement)) {
    return undefined;
  }

  try {
    return url.resolve(baseURI, url.sanitize(url.stripHash(toValue(schemaElement.$id) as string)));
  } catch {
    return undefined;
  }
};

/**
 * Whether `$self` is a field of the OpenAPI version: OpenAPI 3.2 and later.
 */
export const has$selfField = (version: unknown): boolean => {
  if (!isString(version)) return false;

  const fields = fixedFields(OpenApi3_1Element, { indexed: true, version });
  return Object.hasOwn(fields, '$self');
};

/**
 * Computes the base URI of an OpenAPI document.
 *
 * When the OpenAPI Object of an OpenAPI 3.2 document carries a `$self` field, it
 * establishes the document's identity and the base URI for resolving relative
 * references. `$self` may itself be relative, in which case it's resolved against
 * the retrieval URI. Any fragment is stripped, as `$self` MUST NOT contain one.
 * Otherwise (`$self` absent, not a field of the document's OpenAPI version, or `element` not
 * an OpenAPI document), the retrieval URI is the base URI.
 * Throws when `$self` can't be resolved: it isn't a URI reference, so the document is invalid.
 *
 * @public
 */
export const resolveOpenAPI$selfField = (retrievalURI: string, element: unknown): string => {
  if (!isOpenApi3_1Element(element)) {
    return retrievalURI;
  }

  if (!has$selfField(toValue(element.openapi))) {
    return retrievalURI;
  }

  const $self = toValue(element.$self);
  if (!isString($self) || $self === '') {
    return retrievalURI;
  }

  try {
    return url.resolve(retrievalURI, url.sanitize(url.stripHash($self)));
  } catch (error) {
    throw new ApiDOMStructuredError(
      `Invalid $self "${$self}" of "${url.stripHash(retrievalURI)}"`,
      {
        cause: error,
        $self,
      },
    );
  }
};

/**
 * Predicate matching a Reference by the identity (`$self`) of the OpenAPI 3.2
 * document it holds: a URI matching a loaded document's `$self` resolves to
 * that document without fetching it.
 */
export const identifiedBy$self =
  (uri: string) =>
  (reference: Reference): boolean => {
    const result = (reference.value as ParseResultElement | undefined)?.result;
    try {
      return url.equals(resolveOpenAPI$selfField(reference.uri, result), uri);
    } catch {
      // a document with an invalid $self has no identity
      return false;
    }
  };

export type SourceContext = RefractorOptions['sourceContext'];

const isOpenAPIDocumentRoot = (element: unknown): element is ObjectElement =>
  isObjectElement(element) && isStringElement(element.get('openapi'));

/**
 * The root of the document the reference belongs to. A single element is resolved
 * to its document, when that document is loaded.
 */
const toDocumentRoot = (reference: Reference): unknown => {
  const retrievalURI = url.stripHash(reference.uri);
  const document = reference.refSet?.find((ref) => ref.uri === retrievalURI) ?? reference;
  return (document.value as ParseResultElement | undefined)?.result;
};

/**
 * The root fields of the document the reference belongs to, when it's an OpenAPI document.
 * Elements of a document that isn't OpenAPI, like a bare JSON Schema, are refracted
 * in the context of the document that reached it.
 */
export const toSourceContext = (reference: Reference): SourceContext => {
  const root = toDocumentRoot(reference);
  if (!isOpenAPIDocumentRoot(root)) return undefined;

  const openapi = toValue(root.get('openapi')) as string;
  const jsonSchemaDialect = root.get('jsonSchemaDialect');
  if (!isStringElement(jsonSchemaDialect)) return { openapi };
  return { openapi, jsonSchemaDialect: toValue(jsonSchemaDialect) as string };
};

/**
 * Cached version of SchemaElement.refract. The same element refracts differently
 * in different source contexts.
 */
export const refractToSchemaElement = <T extends Element>(
  element: T,
  sourceContext: SourceContext,
) => {
  let byContext = refractToSchemaElement.cache.get(element);
  if (byContext === undefined) {
    byContext = new Map();
    refractToSchemaElement.cache.set(element, byContext);
  }

  const contextKey = JSON.stringify(sourceContext ?? {});
  let refracted = byContext.get(contextKey);
  if (refracted === undefined) {
    refracted = refractSchema(element, { sourceContext });
    byContext.set(contextKey, refracted);
  }
  return refracted;
};
refractToSchemaElement.cache = new WeakMap<Element, Map<string, Element>>();

/**
 * @public
 */
export const maybeRefractToSchemaElement = <T extends Element>(element: T) => {
  /**
   * Conditional version of refractToSchemaElement, that acts as an identity
   * function for all non-primitive Element instances.
   */
  if (isPrimitiveElement(element)) {
    return refractToSchemaElement(element, undefined);
  }

  return element;
};

const annotationKeywords = [
  'title',
  'description',
  'default',
  'deprecated',
  'readOnly',
  'writeOnly',
  'examples',
  'contentEncoding',
  'contentMediaType',
  'contentSchema',
  // OpenAPI
  'example',
  'externalDocs',
  'discriminator',
  'xml',
];

const isAnnotation = (keyword: string): boolean =>
  !['$dynamicRef', '$recursiveRef'].includes(keyword) &&
  (/^(\$|x-)/.test(keyword) || annotationKeywords.includes(keyword));

/**
 * Combines a referenced schema with the keywords next to the `$ref` leading to it. Both apply
 * to an instance, so the referenced schema is added to `allOf` of those keywords. If they're
 * only annotations, core keywords (e.g. `$defs`) or extensions, they're merged into it instead.
 */
export const combineSchema$refSiblings = (
  referencingElement: Element,
  referencedElement: Element,
): Element => {
  const isSchema = isJSONSchemaElement(referencedElement);
  if (!isSchema && !isBooleanJSONSchemaElement(referencedElement)) return referencedElement;

  const schemaElement = cloneShallow(referencingElement as JSONSchemaElement);
  schemaElement.remove('$ref');
  const allOf = schemaElement.get('allOf') ?? new ArrayElement();

  if ((schemaElement.keys() as string[]).every(isAnnotation) || !isArrayElement(allOf)) {
    if (!isSchema) return referencedElement;
    schemaElement.forEach((value: Element, key: Element, member: Element) => {
      referencedElement.remove(toValue(key) as string);
      (referencedElement.content as Element[]).push(member);
    });
    return referencedElement;
  }

  // appended, so JSON Pointers to the existing items stay valid
  const allOfElement = cloneShallow(allOf);
  (allOfElement.content as Element[]).push(referencedElement);
  if (!allOfElement.classes.includes('json-schema-allOf')) {
    allOfElement.classes.push('json-schema-allOf');
  }
  schemaElement.remove('allOf');
  (schemaElement.content as Element[]).push(new MemberElement('allOf', allOfElement));
  // it's not a reference anymore
  schemaElement.classes = schemaElement.classes.filter((name) => name !== 'reference-element');
  schemaElement.meta.remove('referenced-element');
  // tools locate the referenced schema by these, as with any other transcluded schema
  for (const name of ['ref-fields', 'ref-type', 'ref-origin', 'ref-origin-pointer']) {
    if (referencedElement.meta.hasKey(name)) {
      schemaElement.meta.set(name, referencedElement.meta.get(name));
    }
  }
  SourceMapElement.transfer(referencedElement, schemaElement);

  return schemaElement;
};
