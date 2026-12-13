import { propEq } from 'ramda';
import {
  isElement,
  isObjectElement,
  isStringElement,
  isParseResultElement,
  isPrimitiveElement,
  Element,
  ObjectElement,
  MemberElement,
  StringElement,
  ParseResultElement,
  AnnotationElement,
  cloneDeep,
  cloneShallow,
} from '@speclynx/apidom-datamodel';
import { toValue, toYAML, fixedFields } from '@speclynx/apidom-core';
import { ApiDOMStructuredError } from '@speclynx/apidom-error';
import { traverseAsync, type Path } from '@speclynx/apidom-traverse';
import {
  evaluate as jsonPointerEvaluate,
  escape,
  unescape,
  parse as parseJSONPointer,
  URIFragmentIdentifier,
} from '@speclynx/apidom-json-pointer';
import {
  ReferenceElement,
  PathItemElement,
  ExampleElement,
  LinkElement,
  SchemaElement,
  isBooleanJSONSchemaElement,
  ComponentsElement,
  ComponentsSchemasElement,
  ComponentsResponsesElement,
  ComponentsParametersElement,
  ComponentsExamplesElement,
  ComponentsRequestBodiesElement,
  ComponentsHeadersElement,
  ComponentsSecuritySchemesElement,
  ComponentsLinksElement,
  ComponentsCallbacksElement,
  ComponentsPathItemsElement,
  ComponentsMediaTypesElement,
  OpenApi3_1Element,
  isReferenceElement,
  isReferenceLikeElement,
  isPathItemElement,
  SecurityRequirementElement,
  refract,
  refractReference,
  refractPathItem,
} from '@speclynx/apidom-ns-openapi-3-1';

import BundleError from '../../../errors/BundleError.ts';
import UnresolvableReferenceError from '../../../errors/UnresolvableReferenceError.ts';
import MaximumBundleDepthError from '../../../errors/MaximumBundleDepthError.ts';
import MaximumResolveDepthError from '../../../errors/MaximumResolveDepthError.ts';
import EvaluationJsonSchemaUriError from '../../../errors/EvaluationJsonSchemaUriError.ts';
import * as url from '../../../util/url.ts';
import parse from '../../../parse/index.ts';
import Reference from '../../../Reference.ts';
import ReferenceSet from '../../../ReferenceSet.ts';
import {
  isAnchor,
  uriToAnchor,
  evaluate as $anchorEvaluate,
} from '../../../dereference/strategies/openapi-3-1/selectors/$anchor.ts';
import {
  evaluate as uriEvaluate,
  type Schema$idIndex,
} from '../../../dereference/strategies/openapi-3-1/selectors/uri.ts';
import {
  resolveSchema$refField,
  resolveSchema$idField,
  resolveSchemaBaseURI,
  refractToSchemaElement,
  type SourceContext,
  resolveOpenAPI$selfField,
  identifiedBy$self,
  toSourceContext,
  has$selfField,
} from '../../../dereference/strategies/openapi-3-1/util.ts';
import {
  rebaseSchema$ref,
  relocateSchema$ref,
  sanitizeComponentName,
  toPascalCase,
  uniqueName as resolveUniqueName,
} from '../../util.ts';
import type { ReferenceOptions } from '../../../options/index.ts';

/**
 * Maps the `referenced-element` meta value (set during refraction) to the
 * Components Object field where the referenced element should be hoisted.
 * Field names are sourced from the Components Object fixed fields so they
 * cannot drift from the namespace definition.
 */
const cf = fixedFields(ComponentsElement, { indexed: true });
const componentFieldByReferencedElement: Record<string, string> = {
  schema: cf.schemas.name,
  response: cf.responses.name,
  parameter: cf.parameters.name,
  example: cf.examples.name,
  requestBody: cf.requestBodies.name,
  header: cf.headers.name,
  securityScheme: cf.securitySchemes.name,
  link: cf.links.name,
  callback: cf.callbacks.name,
  pathItem: cf.pathItems.name,
  mediaType: cf.mediaTypes.name,
};

/**
 * Maps a Components Object field to the named-content element the namespace
 * uses for it, so a bundle-created field matches a parsed/refracted one
 * (e.g. carries the `components-schemas` class) rather than being a generic
 * object.
 */
const componentFieldElementByField: Record<string, new () => ObjectElement> = {
  [cf.schemas.name]: ComponentsSchemasElement,
  [cf.responses.name]: ComponentsResponsesElement,
  [cf.parameters.name]: ComponentsParametersElement,
  [cf.examples.name]: ComponentsExamplesElement,
  [cf.requestBodies.name]: ComponentsRequestBodiesElement,
  [cf.headers.name]: ComponentsHeadersElement,
  [cf.securitySchemes.name]: ComponentsSecuritySchemesElement,
  [cf.links.name]: ComponentsLinksElement,
  [cf.callbacks.name]: ComponentsCallbacksElement,
  [cf.pathItems.name]: ComponentsPathItemsElement,
  [cf.mediaTypes.name]: ComponentsMediaTypesElement,
};

/**
 * A bundled element awaiting placement into the entry document's Components
 * Object field.
 * @public
 */
export interface ComponentPlacement {
  readonly field: string;
  readonly name: string;
  readonly element: Element;
}

/**
 * @public
 */
export interface OpenAPI3_1BundleVisitorOptions {
  readonly reference: Reference;
  readonly options: ReferenceOptions;
  readonly assignments?: Map<string, string>;
  readonly reservedNames?: Map<string, Set<string>>;
  readonly refractCache?: WeakMap<Element, Map<string, Element>>;
  readonly schema$idIndex?: Schema$idIndex;
  readonly placements?: ComponentPlacement[];
  readonly relocationBaseURI?: string;
  // context of the visitor reaching the document, for a document that isn't OpenAPI
  readonly sourceContext?: SourceContext;
}

/**
 * @public
 */
class OpenAPI3_1BundleVisitor {
  protected readonly reference: Reference;

  /**
   * Base URI of the current document for resolving relative references.
   * Honors the `$self` field of an OpenAPI 3.2 document when present,
   * otherwise falls back to the retrieval URI (`this.reference.uri`).
   */
  protected readonly baseURI: string;

  protected readonly options: ReferenceOptions;

  /**
   * The retrieval URI (without hash) of the entry document. Derived from the
   * shared refSet's root reference.
   */
  protected get entryURI(): string {
    return url.stripHash(this.reference.refSet?.rootRef?.uri ?? '');
  }

  /**
   * Base URI of the entry document — its `$self` when present, otherwise its
   * retrieval URI. Content placed into the entry document resolves relative
   * references against it.
   */
  protected get entryBaseURI(): string {
    return resolveOpenAPI$selfField(this.entryURI, this.entryResult);
  }

  /**
   * A reference is internal when it resolves to the entry document, by either
   * its base URI or its retrieval URI, and external otherwise.
   */
  protected isEntryDocumentURI(uri: string): boolean {
    return uri === this.entryURI || uri === this.entryBaseURI;
  }

  /**
   * The entry parse result. Derived from the shared refSet's root reference.
   */
  protected get entryParseResult(): ParseResultElement {
    return this.reference.refSet!.rootRef!.value as ParseResultElement;
  }

  /**
   * The entry document element. Hoisted external fragments are placed into its
   * `components` object. The `canBundle` guard guarantees it is an
   * OpenApi3_1Element.
   */
  protected get entryResult(): OpenApi3_1Element {
    return this.entryParseResult.result as OpenApi3_1Element;
  }

  /**
   * Shared across the entry document and every external document visitor.
   * Guarantees each external fragment is hoisted exactly once and gives us a
   * stable internal pointer to rewrite every referencing element to.
   */
  protected readonly assignments: Map<string, string>;

  /**
   * Component names already reserved per Components Object field. Reserved
   * before recursion so collision suffixing (`Pet`, `Pet-2`, ...) accounts for
   * components that are still being bundled.
   */
  protected readonly reservedNames: Map<string, Set<string>>;

  /**
   * Caches refracted fragments keyed by source element and target element type.
   * The type is part of the key because the same source can be refracted into
   * different semantic elements depending on the referencing context (e.g. a
   * generic object referenced once as a Parameter and once as a Response).
   */
  protected readonly refractCache: WeakMap<Element, Map<string, Element>>;

  /**
   * Index of `$id`-bearing schemas per document, shared across the entry document
   * and every external document visitor of a single bundle run so it never
   * outlives mutations of the documents (e.g. the final placement of components).
   */
  protected readonly schema$idIndex: Schema$idIndex;

  /**
   * Bundled fragments waiting to be placed into the entry document's
   * Components Object, shared across the entry document and every external
   * document visitor. Placement is deferred until the entry document traversal
   * completes: the traversal walks live content, so placing a fragment mid-way
   * would make it descend into the fragment and re-bundle its `$ref`s against
   * the entry document's base URI instead of the fragment's own.
   */
  protected readonly placements: ComponentPlacement[];

  /**
   * The base URI the traversed content will have once placed into the entry
   * document, when placement changes it: content hoisted out of a non-schema
   * document (a Response, Parameter, Path Item, ...) trades that document's
   * base URI for the entry document's. Unset for the entry document itself and
   * for embedded schema resources, whose `$id` carries their base along.
   */
  protected readonly relocationBaseURI: string | undefined;

  protected readonly inheritedSourceContext: SourceContext;

  constructor({
    reference,
    options,
    assignments = new Map<string, string>(),
    reservedNames = new Map<string, Set<string>>(),
    refractCache = new WeakMap(),
    schema$idIndex = new WeakMap(),
    placements = [],
    relocationBaseURI,
    sourceContext,
  }: OpenAPI3_1BundleVisitorOptions) {
    this.reference = reference;
    this.baseURI = resolveOpenAPI$selfField(
      reference.uri,
      (reference.value as ParseResultElement | undefined)?.result,
    );
    this.options = options;
    this.assignments = assignments;
    this.reservedNames = reservedNames;
    this.refractCache = refractCache;
    this.schema$idIndex = schema$idIndex;
    this.placements = placements;
    this.relocationBaseURI = relocationBaseURI;
    this.inheritedSourceContext = sourceContext;
  }

  /**
   * The context elements of the document are refracted in: the root fields of the document
   * when it's OpenAPI, otherwise the context of the visitor that reached it.
   * Elements are refracted once per run, so a document that isn't OpenAPI, reached from
   * documents with different contexts, takes the context of the first one to reach it.
   */
  protected get sourceContext(): SourceContext {
    return toSourceContext(this.reference) ?? this.inheritedSourceContext;
  }

  protected getRefracted(source: Element, type: string): Element | undefined {
    return this.refractCache.get(source)?.get(type);
  }

  protected setRefracted(source: Element, type: string, refracted: Element): void {
    let byType = this.refractCache.get(source);
    if (byType === undefined) {
      byType = new Map<string, Element>();
      this.refractCache.set(source, byType);
    }
    byType.set(type, refracted);
  }

  /**
   * A document as Schema Object for locating schemas within it: a generic document is
   * refracted to Schema Object, a semantic one is used as it is.
   */
  protected toSchemaDocument(document: Element, sourceContext: SourceContext): Element {
    if (!isPrimitiveElement(document)) return document;
    return refractToSchemaElement(document, sourceContext);
  }

  protected toBaseURI(uri: string): string {
    return url.resolve(this.baseURI, url.sanitize(url.stripHash(uri)));
  }

  /**
   * The retrieval URI of the loaded document `uri` identifies, by its retrieval
   * URI or its `$self`; `uri` itself when no loaded document matches.
   */
  protected toDocumentURI(uri: string): string {
    const { refSet } = this.reference as { refSet: ReferenceSet };
    if (refSet.has(uri)) return uri;
    return refSet.find(identifiedBy$self(uri))?.uri ?? uri;
  }

  protected async toReference(uri: string): Promise<Reference> {
    // detect maximum depth of resolution
    if (this.reference.depth >= this.options.resolve.maxDepth) {
      throw new MaximumResolveDepthError(
        `Maximum resolution depth of ${this.options.resolve.maxDepth} has been exceeded by file "${this.reference.uri}"`,
        { maxDepth: this.options.resolve.maxDepth, uri: this.reference.uri },
      );
    }

    const baseURI = this.toDocumentURI(this.toBaseURI(uri));
    const { refSet } = this.reference as { refSet: ReferenceSet };

    // we've already processed this Reference in past
    if (refSet.has(baseURI)) {
      return refSet.find(propEq(baseURI, 'uri'))!;
    }

    const parseResult = await parse(url.unsanitize(baseURI), {
      ...this.options,
      parse: { ...this.options.parse, mediaType: 'text/plain' },
    });

    const reference = new Reference({
      uri: baseURI,
      value: parseResult,
      depth: this.reference.depth + 1,
    });
    refSet.add(reference);

    return reference;
  }

  /**
   * Normalizes a self-reference (e.g. `./root.json#/components/schemas/Pet`)
   * to a bare fragment (`#/components/schemas/Pet`) so the bundled document stays
   * transferable. Bare fragments are returned unchanged.
   */
  protected normalizeSelfReference(ref: string): string {
    return ref.startsWith('#') ? ref : url.getHash(ref);
  }

  /**
   * The base URI the given Schema Object's `$ref` will be resolved against once
   * the content is placed into the entry document, or `undefined` when the
   * `$ref` as written resolves to `$refBaseURI` from there as well: the content
   * isn't relocated, an absolute `$id` on the schema's ancestor chain pins its
   * base, or the hoisted document sits next to the entry document.
   */
  protected relocatedSchemaBaseURI(path: Path<Element>, $refBaseURI: string): string | undefined {
    if (this.relocationBaseURI === undefined) return undefined;
    const relocatedBaseURI = resolveSchemaBaseURI(this.relocationBaseURI, path);
    if (resolveSchema$refField(relocatedBaseURI, path.node as SchemaElement) === $refBaseURI) {
      return undefined;
    }
    return relocatedBaseURI;
  }

  /**
   * Handles an error according to the `bundle.continueOnError` option.
   *
   * For new errors: wraps in UnresolvableReferenceError with structured
   * context. For errors already wrapped by a nested visitor: prepends the
   * current hop to the trace.
   *
   * Inner/intermediate visitors always throw to let the trace accumulate. Only
   * the entry document visitor respects continueOnError (callback/swallow/throw).
   */
  protected handleError(
    message: string,
    error: Error,
    referencingElement: Element,
    refFieldName: string,
    refFieldValue: string,
    visitorPath: Path<Element>,
  ): void {
    // a collision reported as `error` is a deliberate hard stop with no
    // resolution-failure analog, so pass it through unchanged. A maxDepth
    // breach (MaximumBundleDepthError, which also extends BundleError) is a
    // resolution failure and flows through below — wrapped and subject to
    // continueOnError, like dereferencing.
    if (error instanceof BundleError && !(error instanceof MaximumBundleDepthError)) {
      throw error;
    }

    const { continueOnError } = this.options.bundle;
    const isEntryDocument =
      url.stripHash(this.reference.refSet?.rootRef?.uri ?? '') === this.reference.uri;
    const uri = this.reference.uri;
    const type = referencingElement.element as string;
    const codeFrame = toYAML(referencingElement);
    const location = visitorPath.formatPath();
    const hop = { uri, type, refFieldName, refFieldValue, location, codeFrame };

    let unresolvedError: UnresolvableReferenceError;
    if (error instanceof UnresolvableReferenceError) {
      // @ts-ignore
      error.trace = [hop, ...error.trace];
      unresolvedError = error;
    } else {
      unresolvedError = new UnresolvableReferenceError(message, {
        cause: error,
        type,
        uri,
        location,
        codeFrame,
        refFieldName,
        refFieldValue,
        trace: [],
      });
    }

    if (!isEntryDocument || continueOnError === false) throw unresolvedError;
    if (typeof continueOnError === 'function') continueOnError(unresolvedError);
  }

  /**
   * Lazily creates the Components Object (and the requested field within it)
   * on the entry document, returning the field where a fragment is hoisted.
   */
  protected ensureComponentsField(field: string): ObjectElement {
    const entryResult = this.entryResult;
    let components = entryResult.components;
    if (!isObjectElement(components)) {
      components = new ComponentsElement();
      entryResult.components = components;
    }

    let fieldElement = components.get(field) as ObjectElement | undefined;
    if (!isObjectElement(fieldElement)) {
      const FieldElement = componentFieldElementByField[field] ?? ObjectElement;
      fieldElement = new FieldElement();
      components.set(field, fieldElement);
    }

    return fieldElement;
  }

  /**
   * Derives a component name from the referenced JSON Pointer's last token,
   * falling back to the referenced file's basename.
   */
  protected basenameOf(jsonPointer: string, baseURI: string): string {
    const tokens = parseJSONPointer(jsonPointer).tree as string[];
    const lastToken = tokens.length > 0 ? tokens[tokens.length - 1] : '';
    return lastToken || url.getBasename(baseURI) || 'Schema';
  }

  /**
   * Computes the base component name (before collision suffixing) according to
   * the configured naming strategy.
   */
  protected baseName(
    element: Element,
    field: string,
    jsonPointer: string,
    baseURI: string,
  ): string {
    // strategy specific options take precedence over the top-level bundle options
    const componentNamesStrategy =
      this.options.bundle.strategyOpts['openapi-3-1']?.componentNamesStrategy ??
      this.options.bundle.componentNamesStrategy;

    if (typeof componentNamesStrategy === 'function') {
      const resolved = componentNamesStrategy({ element, field, jsonPointer, baseURI });
      if (typeof resolved === 'string' && resolved !== '') {
        return resolved;
      }
      return this.basenameOf(jsonPointer, baseURI);
    }

    if (componentNamesStrategy === 'title') {
      const title = isObjectElement(element) ? toValue(element.get('title')) : undefined;
      if (typeof title === 'string' && title.trim() !== '') {
        const name = sanitizeComponentName(toPascalCase(title));
        if (name !== '') return name;
      }
      // fall back to basename when no usable title is present
    }

    return this.basenameOf(jsonPointer, baseURI);
  }

  /**
   * Computes a collision-free component name within the target field. A name is
   * taken if it's already present in the entry document's components or reserved
   * by a component that is still being bundled (reserved before recursion).
   */
  protected uniqueName(candidate: string, field: string): string {
    const { components } = this.entryResult;
    const fieldElement = isObjectElement(components) ? components.get(field) : undefined;
    const reserved = this.reservedNames.get(field) ?? new Set<string>();
    return resolveUniqueName(
      candidate,
      (name) => (isObjectElement(fieldElement) && fieldElement.hasKey(name)) || reserved.has(name),
    );
  }

  /**
   * Reports a collision-forced rename according to the configured severity.
   * A rename means two distinct targets resolved to the same name; each keeps
   * its own component (and origin), so report the rename per severity.
   */
  protected reportNameCollision(preferredName: string, componentName: string, field: string): void {
    // strategy specific options take precedence over the top-level bundle options
    const onComponentNameCollision =
      this.options.bundle.strategyOpts['openapi-3-1']?.onComponentNameCollision ??
      this.options.bundle.onComponentNameCollision;
    if (componentName === preferredName || onComponentNameCollision === 'off') {
      return;
    }

    const message = `Component "${preferredName}" in components/${field} is referenced with the same name but different content. Renamed to "${componentName}".`;
    if (onComponentNameCollision === 'error') {
      throw new BundleError(message);
    }
    const annotation = new AnnotationElement(message);
    annotation.classes.push('warning');
    annotation.code = 'bundle-component-name-collision';
    // append (never prepend) so the result element stays ahead of annotations
    (this.entryParseResult.content as Element[]).push(annotation);
  }

  /**
   * The entry document traversal is rooted at its Parse Result (nested
   * traversals are rooted at fragments), so leaving it marks the moment the
   * whole entry document has been visited and the collected fragments can be
   * placed into its Components Object without the traversal descending into them.
   * Guarded on the node so that a traversal rooted at any other Parse Result
   * never flushes the shared placements early.
   */
  public readonly ParseResultElement = {
    leave: (path: Path<Element>): void => {
      if (path.node !== this.entryParseResult) return;

      for (const { field, name, element } of this.placements) {
        this.ensureComponentsField(field).set(name, element);
      }
      this.placements.length = 0;
    },
  };

  public async ReferenceElement(path: Path<Element>) {
    const referencingElement = path.node as ReferenceElement;

    // ignore Reference Object without a string $ref, e.g. an empty YAML value
    if (!isStringElement(referencingElement.$ref)) {
      return;
    }
    const $ref = toValue(referencingElement.$ref) as string;
    const retrievalURI = this.toBaseURI($ref);
    const isInternalReference = this.isEntryDocumentURI(retrievalURI);
    const isExternalReference = !isInternalReference;

    if (isInternalReference) {
      // normalize self-references to a bare fragment so the bundled
      // document stays transferable; bare fragments are left untouched
      referencingElement.set('$ref', this.normalizeSelfReference($ref));
      path.skip();
      return;
    }

    // honor the resolve.external switch
    if (!this.options.resolve.external && isExternalReference) {
      path.skip();
      return;
    }

    const $refBaseURI = url.resolve(retrievalURI, $ref);
    const jsonPointer = URIFragmentIdentifier.fromURIReference($refBaseURI);

    // the target bucket depends on the referencing context, so it's part of the
    // identity: the same external target referenced as e.g. both a parameter and
    // a response must be hoisted into both components fields. The refractor sets
    // `referenced-element` for every Reference Object position; the `schemas`
    // fallback is a defensive default for the (unexpected) untagged case.
    const referencedElementType = referencingElement.meta.get('referenced-element') as string;
    const field =
      componentFieldByReferencedElement[referencedElementType] ??
      componentFieldByReferencedElement.schema;
    const canonicalKey = `${field}\t${this.toDocumentURI(retrievalURI)}#${jsonPointer}`;

    // already hoisted (or being hoisted) — just rewrite the pointer.
    //
    // this is also how circular references terminate: the assignment is
    // reserved BEFORE recursing into the fragment (see below), so a reference
    // that cycles back (directly or indirectly) finds its pointer already
    // reserved here and is rewritten without recursing. Cycles are deliberately
    // preserved as internal `$ref`s pointing at each other — that is valid,
    // serializable output; resolving the cycle (if desired) is dereferencing's
    // job, not bundling's.
    if (this.assignments.has(canonicalKey)) {
      referencingElement.set('$ref', this.assignments.get(canonicalKey)!);
      path.skip();
      return;
    }

    try {
      // detect maximum depth of bundling
      if (this.reference.depth >= this.options.bundle.maxDepth) {
        throw new MaximumBundleDepthError(
          `Maximum bundle depth of "${this.options.bundle.maxDepth}" has been exceeded in file "${this.reference.uri}"`,
          { maxDepth: this.options.bundle.maxDepth, uri: this.reference.uri },
        );
      }

      const reference = await this.toReference($ref);

      // possibly non-semantic fragment
      let referencedElement = jsonPointerEvaluate<Element>(
        (reference.value as ParseResultElement).result as Element,
        jsonPointer,
      );

      // apply semantics to the fragment so nested references become Reference Objects
      if (
        referencedElement.element !== referencedElementType &&
        !isReferenceElement(referencedElement)
      ) {
        const cached = this.getRefracted(referencedElement, referencedElementType);
        if (cached !== undefined) {
          referencedElement = cached;
        } else if (isReferenceLikeElement(referencedElement)) {
          const sourceElement = referencedElement;
          referencedElement = refractReference(referencedElement);
          referencedElement.meta.set('referenced-element', referencedElementType);
          this.setRefracted(sourceElement, referencedElementType, referencedElement);
        } else {
          const sourceElement = referencedElement;
          referencedElement = refract(referencedElement, {
            element: referencedElementType,
            sourceContext: toSourceContext(reference) ?? this.sourceContext,
          });
          this.setRefracted(sourceElement, referencedElementType, referencedElement);
        }
      }

      const preferredName = this.baseName(referencedElement, field, jsonPointer, retrievalURI);
      const componentName = this.uniqueName(preferredName, field);
      const internalPointer = `#/components/${field}/${escape(componentName)}`;

      this.reportNameCollision(preferredName, componentName, field);

      // reserve the assignment and component name before recursing so cyclic
      // references terminate
      this.assignments.set(canonicalKey, internalPointer);
      if (!this.reservedNames.has(field)) this.reservedNames.set(field, new Set<string>());
      this.reservedNames.get(field)!.add(componentName);

      // own a copy of the fragment and bundle its own external references; the
      // fragment ends up in the entry document, so that is where its content
      // resolves relative references from
      const hoistedElement = cloneDeep(referencedElement);
      const visitor = new OpenAPI3_1BundleVisitor({
        reference,
        options: this.options,
        assignments: this.assignments,
        reservedNames: this.reservedNames,
        refractCache: this.refractCache,
        schema$idIndex: this.schema$idIndex,
        placements: this.placements,
        relocationBaseURI: this.entryBaseURI,
        sourceContext: this.sourceContext,
      });
      const bundledElement = await traverseAsync(hoistedElement, visitor, { mutable: true });

      // annotate the hoisted fragment with info about its origin
      if (isElement(bundledElement)) {
        bundledElement.meta.set('ref-origin', reference.uri);
      }

      // queue the bundled fragment for placement into the entry document's components
      this.placements.push({ field, name: componentName, element: bundledElement });

      // rewrite the referencing element to point at the hoisted fragment
      referencingElement.set('$ref', internalPointer);
      path.skip();
    } catch (error: unknown) {
      this.handleError(
        `Error while bundling Reference Object. Cannot resolve $ref "${$ref}": ${(error as Error).message}`,
        error as Error,
        referencingElement,
        '$ref',
        $ref,
        path,
      );
      path.skip();
    }
  }

  /**
   * Unlike OpenAPI 3.0 (which has no `components.pathItems` field and therefore
   * inlines external Path Items in place), OpenAPI 3.1 hoists an external Path
   * Item Object into `components.pathItems` and rewrites the referencing `$ref`
   * to an internal pointer — mirroring how Reference Objects are bundled.
   * Sibling fields next to the `$ref` (e.g. `summary`, `description`) are kept
   * on the referencing element.
   */
  public async PathItemElement(path: Path<Element>) {
    const pathItemElement = path.node as PathItemElement;

    // ignore Path Item Objects without a $ref field
    if (!isStringElement(pathItemElement.$ref)) {
      return;
    }

    const $ref = toValue(pathItemElement.$ref) as string;
    const retrievalURI = this.toBaseURI($ref);
    const isInternalReference = this.isEntryDocumentURI(retrievalURI);
    const isExternalReference = !isInternalReference;

    if (isInternalReference) {
      // normalize self-references to a bare fragment so the bundled
      // document stays transferable; bare fragments are left untouched
      pathItemElement.set('$ref', this.normalizeSelfReference($ref));
      path.skip();
      return;
    }

    // honor the resolve.external switch
    if (!this.options.resolve.external && isExternalReference) {
      path.skip();
      return;
    }

    const $refBaseURI = url.resolve(retrievalURI, $ref);
    const jsonPointer = URIFragmentIdentifier.fromURIReference($refBaseURI);
    const field = cf.pathItems.name;
    const canonicalKey = `${field}\t${this.toDocumentURI(retrievalURI)}#${jsonPointer}`;

    // already hoisted (or being hoisted) — just rewrite the pointer. The
    // assignment is reserved BEFORE recursing, so a circular Path Item chain
    // terminates here with an internal pointer instead of recursing forever.
    if (this.assignments.has(canonicalKey)) {
      pathItemElement.set('$ref', this.assignments.get(canonicalKey)!);
      path.skip();
      return;
    }

    try {
      // detect maximum depth of bundling
      if (this.reference.depth >= this.options.bundle.maxDepth) {
        throw new MaximumBundleDepthError(
          `Maximum bundle depth of "${this.options.bundle.maxDepth}" has been exceeded in file "${this.reference.uri}"`,
          { maxDepth: this.options.bundle.maxDepth, uri: this.reference.uri },
        );
      }

      const reference = await this.toReference($ref);

      let referencedElement = jsonPointerEvaluate<Element>(
        (reference.value as ParseResultElement).result as Element,
        jsonPointer,
      );

      // apply Path Item semantics to the referenced fragment
      if (!isPathItemElement(referencedElement)) {
        const cached = this.getRefracted(referencedElement, 'pathItem');
        if (cached !== undefined) {
          referencedElement = cached;
        } else {
          const sourceElement = referencedElement;
          referencedElement = refractPathItem(referencedElement, {
            sourceContext: toSourceContext(reference) ?? this.sourceContext,
          });
          this.setRefracted(sourceElement, 'pathItem', referencedElement);
        }
      }

      const preferredName = this.baseName(referencedElement, field, jsonPointer, retrievalURI);
      const componentName = this.uniqueName(preferredName, field);
      const internalPointer = `#/components/${field}/${escape(componentName)}`;

      this.reportNameCollision(preferredName, componentName, field);

      // reserve the assignment and component name before recursing so cyclic
      // references terminate
      this.assignments.set(canonicalKey, internalPointer);
      if (!this.reservedNames.has(field)) this.reservedNames.set(field, new Set<string>());
      this.reservedNames.get(field)!.add(componentName);

      // own a copy of the fragment and bundle its own external references; the
      // Path Item ends up in the entry document, so that is where its content
      // resolves relative references from
      const hoistedElement = cloneDeep(referencedElement) as PathItemElement;
      const visitor = new OpenAPI3_1BundleVisitor({
        reference,
        options: this.options,
        assignments: this.assignments,
        reservedNames: this.reservedNames,
        refractCache: this.refractCache,
        schema$idIndex: this.schema$idIndex,
        placements: this.placements,
        relocationBaseURI: this.entryBaseURI,
        sourceContext: this.sourceContext,
      });
      const bundledElement = (await traverseAsync(hoistedElement, visitor, {
        mutable: true,
      })) as PathItemElement;

      // a `$ref` surviving on the hoisted Path Item means it pointed at another
      // Path Item (a chain or cycle); it has already been rewritten to an
      // internal `#/components/pathItems/...` pointer by the child traversal
      bundledElement.meta.set('ref-origin', reference.uri);

      // queue the bundled Path Item for placement into the entry document's components
      this.placements.push({ field, name: componentName, element: bundledElement });

      // rewrite the referencing Path Item to point at the hoisted one, keeping
      // any sibling fields (e.g. summary, description) next to the $ref
      pathItemElement.set('$ref', internalPointer);
      path.skip();
    } catch (error: unknown) {
      this.handleError(
        `Error while bundling Path Item Object. Cannot resolve $ref "${$ref}": ${(error as Error).message}`,
        error as Error,
        pathItemElement,
        '$ref',
        $ref,
        path,
      );
      path.skip();
    }
  }

  /**
   * Schema Objects in OpenAPI 3.1 are a JSON Schema 2020-12 dialect, so they are
   * bundled per the JSON Schema Compound Document rules: the external schema
   * RESOURCE is embedded verbatim into `components.schemas` (carrying its `$id`),
   * and the referencing `$ref` is left UNCHANGED — it keeps resolving against the
   * embedded resource's `$id`. This mirrors the canonical hyperjump
   * `json-schema-bundle` behavior (the whole resource is embedded once, keyed by
   * its `$id`; references are not rewritten).
   */
  public async SchemaElement(path: Path<Element>) {
    const referencingElement = path.node as SchemaElement;

    // skip current referencing schema as $ref keyword was not defined
    if (!isStringElement(referencingElement.$ref)) {
      return;
    }

    const $ref = toValue(referencingElement.$ref) as string;

    try {
      // compute baseURI using rules around $self, $id and $ref keywords. The
      // current document's base URI is derived directly (not via toReference)
      // so an internal $ref needs no resolution and never trips the
      // resolve.maxDepth guard, matching how ReferenceElement returns early.
      const schemaBaseURI = resolveSchemaBaseURI(this.baseURI, path);
      const $refBaseURI = resolveSchema$refField(schemaBaseURI, referencingElement)!;
      const $refBaseURIStrippedHash = url.stripHash($refBaseURI);
      const isInternalReference =
        $refBaseURIStrippedHash === this.baseURI ||
        $refBaseURIStrippedHash === url.stripHash(this.reference.uri);
      const isExternalReference = !isInternalReference;

      // internal Schema Object $refs resolve against the in-document $id graph;
      // leaving them untouched keeps that resolution valid. Unlike Reference
      // Objects, a JSON Schema $ref is NOT normalized to a bare fragment.
      if (isInternalReference) {
        return;
      }

      // a $ref into the entry document (e.g. by its `$self` identity) is
      // already part of the bundle. Content relocated into the entry document
      // addresses it from the base it will have there.
      if (this.isEntryDocumentURI($refBaseURIStrippedHash)) {
        const relocatedBaseURI = this.relocatedSchemaBaseURI(path, $refBaseURI);
        if (relocatedBaseURI !== undefined) {
          referencingElement.set(
            '$ref',
            relocateSchema$ref($refBaseURI, this.entryBaseURI, relocatedBaseURI, false),
          );
        }
        return;
      }

      // honor the resolve.external switch
      if (!this.options.resolve.external && isExternalReference) {
        return;
      }

      // detect maximum depth of bundling before fetching the external resource,
      // matching ReferenceElement/PathItemElement (which check before toReference)
      if (this.reference.depth >= this.options.bundle.maxDepth) {
        throw new MaximumBundleDepthError(
          `Maximum bundle depth of "${this.options.bundle.maxDepth}" has been exceeded in file "${this.reference.uri}"`,
          { maxDepth: this.options.bundle.maxDepth, uri: this.reference.uri },
        );
      }

      // locate the external schema resource the $ref targets, reusing the
      // dereference strategy's classification. First try to resolve the target
      // as a canonical URI / URL against the current document's $id graph; if
      // that fails, fall back to fetching the external document and resolving
      // the fragment there as a $anchor or JSON Pointer.
      //
      // the fragment being traversed is searched before the whole document:
      // content hoisted out of an external document (a Response, Parameter, Path
      // Item, ...) is refracted with its own semantics, so the Schema Objects it
      // contains are indexed, whereas the external document as a whole is parsed
      // generically and refracted as a bare JSON Schema, which leaves those Schema
      // Objects (under `content`, `schema`, ...) unrecognized and their `$id`s out
      // of the index
      const documentElement = (this.reference.value as ParseResultElement).result as Element;
      const rootNode = path.getAncestorNodes().at(-1) ?? path.node;
      const fragmentElement = isParseResultElement(rootNode)
        ? (rootNode.result as Element)
        : rootNode;
      const uriEvaluateOptions = { baseURI: this.baseURI, index: this.schema$idIndex };
      let schemaReference = this.reference;
      let resourceRoot: SchemaElement;
      let resourceBaseURI: string;
      let resource$id: string | undefined;
      try {
        try {
          uriEvaluate(
            $refBaseURI,
            this.toSchemaDocument(fragmentElement, this.sourceContext),
            uriEvaluateOptions,
          );
          // a $ref that resolves (by $id/$anchor/pointer) within the traversed
          // content is internal even when its URI form (e.g. a URN or absolute
          // $id) is not a bare fragment: the $id resource travels with the content
          // wherever it is placed. Leave it untouched — it resolves against the
          // in-content $id graph, and embedding the content into itself would be
          // wrong.
          return;
        } catch (error) {
          if (
            !(error instanceof EvaluationJsonSchemaUriError) ||
            fragmentElement === documentElement
          ) {
            throw error;
          }
          const documentAsSchema = this.toSchemaDocument(documentElement, this.sourceContext);
          uriEvaluate($refBaseURI, documentAsSchema, uriEvaluateOptions);
          // the $id resource sits in the current document but outside the
          // traversed fragment, so it stays behind once the fragment is placed
          // into the entry document. The resource to embed is that $id-bearing
          // schema, addressed by its canonical URI (the $ref without fragment).
          resourceRoot = uriEvaluate(
            $refBaseURIStrippedHash,
            documentAsSchema,
            uriEvaluateOptions,
          ) as SchemaElement;
          resource$id = $refBaseURIStrippedHash;
          resourceBaseURI = resource$id;
        }
      } catch (error) {
        if (error instanceof EvaluationJsonSchemaUriError) {
          schemaReference = await this.toReference(url.unsanitize($refBaseURI));
          const referenceAsSchema = this.toSchemaDocument(
            (schemaReference.value as ParseResultElement).result as Element,
            toSourceContext(schemaReference) ?? this.sourceContext,
          );
          if (isAnchor(uriToAnchor($refBaseURI))) {
            const selector = uriToAnchor($refBaseURI);
            $anchorEvaluate(selector, referenceAsSchema);
          } else {
            const selector = URIFragmentIdentifier.fromURIReference($refBaseURI);
            jsonPointerEvaluate(referenceAsSchema, selector);
          }

          // the resource to embed is the WHOLE external document (its root
          // schema), identified by its $id, otherwise by the document's base URI
          // (its `$self` when present). A $ref into a fragment of the document
          // embeds the entire document resource once; the fragment keeps
          // resolving against the embedded $id.
          const documentBaseURI = resolveOpenAPI$selfField(
            url.stripHash(schemaReference.uri),
            (schemaReference.value as ParseResultElement).result,
          );
          resourceRoot = referenceAsSchema as SchemaElement;
          resource$id = resolveSchema$idField(documentBaseURI, resourceRoot);
          resourceBaseURI = resource$id ?? documentBaseURI;
        } else {
          throw error;
        }
      }

      const field = cf.schemas.name;
      const canonicalKey = `${field}\t${resourceBaseURI}`;

      // a location-based $ref to a self-identifying resource is rebased onto the
      // resource's $id (keeping its fragment) — once embedded, the resource is
      // reachable only by its $id. A $ref already resolving to that $id is left
      // as written. See rebaseSchema$ref for the spec trade-off.
      //
      // a $ref whose base URI changes on relocation into the entry document
      // (inside a hoisted Response, Parameter, Path Item, ...) is instead
      // rewritten to address the embedded resource from the base it will have
      // there, otherwise it dangles once placed. See relocateSchema$ref.
      //
      // a $ref by retrieval URI to a document identified by its `$self` is
      // rewritten to address the resource relative to the $ref's own base.
      const relocatedBaseURI = this.relocatedSchemaBaseURI(path, $refBaseURI);
      let rebased$ref: string | undefined;
      if (relocatedBaseURI !== undefined) {
        rebased$ref = relocateSchema$ref(
          $refBaseURI,
          resourceBaseURI,
          relocatedBaseURI,
          resource$id !== undefined,
        );
      } else if (resource$id !== undefined) {
        rebased$ref = rebaseSchema$ref($refBaseURI, resourceBaseURI);
      } else if ($refBaseURIStrippedHash !== resourceBaseURI) {
        rebased$ref = relocateSchema$ref($refBaseURI, resourceBaseURI, schemaBaseURI, false);
      }

      // resource already embedded (or being embedded) — point the referencing
      // $ref at it and stop. This also terminates circular external schema
      // references, since the assignment is reserved BEFORE recursion.
      if (this.assignments.has(canonicalKey)) {
        if (rebased$ref !== undefined) referencingElement.set('$ref', rebased$ref);
        path.skip();
        return;
      }

      // own a copy of the resource
      const embeddedElement = cloneDeep(resourceRoot);

      // the embedded thing is the WHOLE resource (keyed by its $id), so its name
      // is derived from the resource URI, not the $ref fragment — passing a root
      // pointer makes baseName fall back to the resource basename
      const preferredName = this.baseName(embeddedElement, field, '', resourceBaseURI);
      const componentName = this.uniqueName(preferredName, field);

      this.reportNameCollision(preferredName, componentName, field);

      // reserve the assignment and component name before recursing so circular
      // external schema references terminate
      this.assignments.set(canonicalKey, `#/components/${field}/${escape(componentName)}`);
      if (!this.reservedNames.has(field)) this.reservedNames.set(field, new Set<string>());
      this.reservedNames.get(field)!.add(componentName);

      // bundle external references contained within the embedded resource;
      // nested external resources land flat in the same components.schemas
      const visitor = new OpenAPI3_1BundleVisitor({
        reference: schemaReference,
        options: this.options,
        assignments: this.assignments,
        reservedNames: this.reservedNames,
        refractCache: this.refractCache,
        schema$idIndex: this.schema$idIndex,
        placements: this.placements,
        sourceContext: this.sourceContext,
      });
      let bundledElement = (await traverseAsync(embeddedElement, visitor, {
        mutable: true,
      })) as SchemaElement;

      // a resource without its own $id is identified by its retrieval URI; write
      // it relative to the entry document (the base of components.schemas) so the
      // bundle carries no absolute filesystem path and stays relocatable. Assigned
      // after the nested traversal so a reader deriving a schema's base from live
      // $ids (see #540) never resolves the resource's own $refs against the entry
      // document.
      if (resource$id === undefined) {
        // a boolean schema can't carry an $id; use its equivalent: true is {}, false is { not: {} }
        if (isBooleanJSONSchemaElement(bundledElement)) {
          const isTrue = toValue(bundledElement) === true;
          bundledElement = new SchemaElement();
          if (!isTrue) bundledElement.set('not', new SchemaElement());
        }
        bundledElement.set('$id', url.relative(this.entryBaseURI, resourceBaseURI));
      }

      // annotate the embedded resource with info about its origin
      bundledElement.meta.set('ref-origin', schemaReference.uri);

      // queue the embedded resource for placement into the entry document's components
      this.placements.push({ field, name: componentName, element: bundledElement });

      // point the referencing $ref at the embedded resource's $id
      if (rebased$ref !== undefined) referencingElement.set('$ref', rebased$ref);
      path.skip();
    } catch (error: unknown) {
      this.handleError(
        `Error while bundling Schema Object. Cannot resolve $ref "${$ref}": ${(error as Error).message}`,
        error as Error,
        referencingElement,
        '$ref',
        $ref,
        path,
      );
      path.skip();
    }
  }

  /**
   * Example Object `externalValue` points at arbitrary external content that
   * has no place in the Components Object. The referenced value is inlined into
   * the Example's `value` field.
   */
  public async ExampleElement(path: Path<Element>) {
    const exampleElement = path.node as ExampleElement;

    // ignore Example Objects without an externalValue field
    if (!isStringElement(exampleElement.externalValue)) {
      return;
    }

    // value and externalValue fields are mutually exclusive
    if (exampleElement.hasKey('value') && isStringElement(exampleElement.externalValue)) {
      throw new ApiDOMStructuredError(
        'ExampleElement value and externalValue fields are mutually exclusive',
        {
          value: toValue(exampleElement.value),
          externalValue: toValue(exampleElement.externalValue),
        },
      );
    }

    const externalValue = toValue(exampleElement.externalValue) as string;
    const retrievalURI = this.toBaseURI(externalValue);
    const isInternalReference = this.isEntryDocumentURI(retrievalURI);
    const isExternalReference = !isInternalReference;

    // honor the resolve.external switch
    if (!this.options.resolve.external && isExternalReference) {
      return;
    }

    try {
      const reference = await this.toReference(externalValue);
      const valueElement = cloneShallow((reference.value as ParseResultElement).result as Element);
      valueElement.meta.set('ref-origin', reference.uri);

      const exampleElementCopy = cloneShallow(exampleElement);
      exampleElementCopy.value = valueElement;
      exampleElementCopy.remove('externalValue');

      path.replaceWith(exampleElementCopy);
    } catch (error: unknown) {
      this.handleError(
        `Error while bundling Example Object. Cannot resolve externalValue "${externalValue}": ${(error as Error).message}`,
        error as Error,
        exampleElement,
        'externalValue',
        externalValue,
        path,
      );
    }
  }

  /**
   * Link Object `operationRef` points at an Operation Object, which has no
   * Components Object field in OpenAPI 3.1 and therefore cannot be hoisted or
   * inlined. To keep the link resolvable from the bundled document, an external
   * `operationRef` is rewritten to its absolute URI. Internal `operationRef`
   * values and `operationId` links are left untouched.
   */
  public async LinkElement(path: Path<Element>) {
    const linkElement = path.node as LinkElement;

    // operationRef and operationId fields are mutually exclusive
    if (isStringElement(linkElement.operationRef) && isStringElement(linkElement.operationId)) {
      throw new ApiDOMStructuredError(
        'LinkElement operationRef and operationId fields are mutually exclusive',
        {
          operationRef: toValue(linkElement.operationRef),
          operationId: toValue(linkElement.operationId),
        },
      );
    }

    // only external operationRef links need adjusting
    if (!isStringElement(linkElement.operationRef)) {
      return;
    }

    const operationRef = toValue(linkElement.operationRef) as string;
    const retrievalURI = this.toBaseURI(operationRef);
    const isInternalReference = this.isEntryDocumentURI(retrievalURI);

    if (isInternalReference) {
      // normalize a self-reference operationRef to a bare fragment so the bundled
      // document stays transferable; bare fragments are left untouched
      linkElement.set('operationRef', this.normalizeSelfReference(operationRef));
      return;
    }

    // honor the resolve.external switch
    if (!this.options.resolve.external) {
      return;
    }

    // rewrite to an absolute URI so the link keeps resolving once the document
    // is treated as self-contained
    const absoluteURI = url.resolve(this.baseURI, operationRef);
    if (absoluteURI !== operationRef) {
      linkElement.set('operationRef', absoluteURI);
    }
  }

  /**
   * In OpenAPI 3.2, a Security Requirement key that isn't a component name of the entry document
   * is the URI of a Security Scheme Object. An external Security Scheme Object is hoisted into
   * `components.securitySchemes`, as a Reference Object to it would be, and the key is renamed
   * to its component name. Keys within the entry document are left as they are, a self-reference
   * normalized to a bare fragment.
   */
  public async SecurityRequirementElement(path: Path<Element>) {
    const securityRequirementElement = path.node as SecurityRequirementElement;

    // the members are traversed below
    path.skip();

    // URI keys came with OpenAPI 3.2, along with $self
    if (!has$selfField(this.sourceContext?.openapi)) return;

    const securitySchemes = this.entryResult.components?.securitySchemes;
    const field = componentFieldByReferencedElement.securityScheme;

    // a requirement may name several Security Scheme Objects: each key is processed on its own
    await traverseAsync(securityRequirementElement, {
      MemberElement: async (memberPath: Path<Element>) => {
        memberPath.skip();

        const memberElement = memberPath.node as MemberElement;
        if (!isStringElement(memberElement.key)) return;

        const keyElement = memberElement.key as StringElement;
        const name = toValue(keyElement) as string;
        // a component name takes precedence over a URI
        if (isObjectElement(securitySchemes) && securitySchemes.hasKey(name)) return;

        try {
          const retrievalURI = this.toBaseURI(name);

          if (this.isEntryDocumentURI(retrievalURI)) {
            keyElement.content = this.normalizeSelfReference(name);
            return;
          }

          // honor the resolve.external switch
          if (!this.options.resolve.external) return;

          const jsonPointer = URIFragmentIdentifier.fromURIReference(
            url.resolve(retrievalURI, name),
          );
          const canonicalKey = `${field}\t${this.toDocumentURI(retrievalURI)}#${jsonPointer}`;

          // already hoisted, by this key or by a Reference Object
          if (this.assignments.has(canonicalKey)) {
            const internalPointer = this.assignments.get(canonicalKey)!;
            keyElement.content = unescape(
              internalPointer.slice(internalPointer.lastIndexOf('/') + 1),
            );
            return;
          }

          // detect maximum depth of bundling
          if (this.reference.depth >= this.options.bundle.maxDepth) {
            throw new MaximumBundleDepthError(
              `Maximum bundle depth of "${this.options.bundle.maxDepth}" has been exceeded in file "${this.reference.uri}"`,
              { maxDepth: this.options.bundle.maxDepth, uri: this.reference.uri },
            );
          }

          const reference = await this.toReference(name);

          // possibly non-semantic fragment
          let securitySchemeElement = jsonPointerEvaluate<Element>(
            (reference.value as ParseResultElement).result as Element,
            jsonPointer,
          );

          // apply semantics to the fragment so nested references become Reference Objects
          if (
            securitySchemeElement.element !== 'securityScheme' &&
            !isReferenceElement(securitySchemeElement)
          ) {
            const cached = this.getRefracted(securitySchemeElement, 'securityScheme');
            if (cached !== undefined) {
              securitySchemeElement = cached;
            } else if (isReferenceLikeElement(securitySchemeElement)) {
              const sourceElement = securitySchemeElement;
              securitySchemeElement = refractReference(securitySchemeElement);
              securitySchemeElement.meta.set('referenced-element', 'securityScheme');
              this.setRefracted(sourceElement, 'securityScheme', securitySchemeElement);
            } else {
              const sourceElement = securitySchemeElement;
              securitySchemeElement = refract(securitySchemeElement, {
                element: 'securityScheme',
                sourceContext: toSourceContext(reference) ?? this.sourceContext,
              });
              this.setRefracted(sourceElement, 'securityScheme', securitySchemeElement);
            }
          }

          const preferredName = this.baseName(
            securitySchemeElement,
            field,
            jsonPointer,
            retrievalURI,
          );
          const componentName = this.uniqueName(preferredName, field);

          this.reportNameCollision(preferredName, componentName, field);

          // reserve the assignment and component name before recursing so cyclic
          // references terminate
          this.assignments.set(canonicalKey, `#/components/${field}/${escape(componentName)}`);
          if (!this.reservedNames.has(field)) this.reservedNames.set(field, new Set<string>());
          this.reservedNames.get(field)!.add(componentName);

          // own a copy of the fragment and bundle its own external references
          const hoistedElement = cloneDeep(securitySchemeElement);
          const visitor = new OpenAPI3_1BundleVisitor({
            reference,
            options: this.options,
            assignments: this.assignments,
            reservedNames: this.reservedNames,
            refractCache: this.refractCache,
            schema$idIndex: this.schema$idIndex,
            placements: this.placements,
            relocationBaseURI: this.entryBaseURI,
            sourceContext: this.sourceContext,
          });
          const bundledElement = await traverseAsync(hoistedElement, visitor, { mutable: true });

          // annotate the hoisted fragment with info about its origin
          if (isElement(bundledElement)) {
            bundledElement.meta.set('ref-origin', reference.uri);
          }

          // queue the bundled fragment for placement into the entry document's components
          this.placements.push({ field, name: componentName, element: bundledElement });

          keyElement.content = componentName;
        } catch (error: unknown) {
          this.handleError(
            `Error while bundling Security Requirement Object. Cannot resolve "${name}": ${(error as Error).message}`,
            error as Error,
            securityRequirementElement,
            name,
            name,
            path,
          );
        }
      },
    });
  }
}

export default OpenAPI3_1BundleVisitor;
