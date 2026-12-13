import { isUndefined, isString } from 'ramda-adjunct';
import { parse as parseMediaType, type MediaType } from '@swaggerexpert/media-types';
import {
  isElement,
  isStringElement,
  isObjectElement,
  isParseResultElement,
  isPrimitiveElement,
  Element,
  BooleanElement,
  MemberElement,
  ParseResultElement,
  cloneShallow,
  cloneDeep,
} from '@speclynx/apidom-datamodel';
import { toValue, fixedFields } from '@speclynx/apidom-core';
import { ApiDOMStructuredError } from '@speclynx/apidom-error';
import { traverse, traverseAsync, find, type Path } from '@speclynx/apidom-traverse';
import {
  evaluate as jsonPointerEvaluate,
  compile as jsonPointerCompile,
  URIFragmentIdentifier,
} from '@speclynx/apidom-json-pointer';
import {
  isReferenceLikeElement,
  ReferenceElement,
  PathItemElement,
  LinkElement,
  ExampleElement,
  SchemaElement,
  isPathItemElement,
  isReferenceElement,
  isSchemaElement,
  isOperationElement,
  isOpenApi3_1Element,
  SecurityRequirementElement,
  isBooleanJSONSchemaElement,
  refract,
  refractReference,
  refractSchema,
} from '@speclynx/apidom-ns-openapi-3-1';

import { isAnchor, uriToAnchor, locate as $anchorLocate } from './selectors/$anchor.ts';
import { locate as uriLocate, type Schema$idIndex } from './selectors/uri.ts';
import { locate as jsonPointerLocate } from './selectors/json-pointer.ts';
import EvaluationJsonSchemaUriError from '../../../errors/EvaluationJsonSchemaUriError.ts';
import MaximumResolveDepthError from '../../../errors/MaximumResolveDepthError.ts';
import DereferenceVisitor from '../DereferenceVisitor.ts';
import { transferKeyMeta } from '../openapi-key-meta.ts';
import * as url from '../../../util/url.ts';
import Reference from '../../../Reference.ts';
import {
  isJSONSchemaElementWith$id,
  combineSchema$refSiblings,
  collectSchema$ids,
  resolveSchema$ids,
  resolveSchemaBaseURI,
  resolveSchema$refField,
  resolveOpenAPI$selfField,
  identifiedBy$self,
  toSourceContext,
  has$selfField,
  type SourceContext,
} from './util.ts';
import type { ReferenceOptions } from '../../../options/index.ts';

/**
 * Type a Schema Object `$ref` expects its target to have.
 */
const SCHEMA_TYPE = 'schema';

/**
 * Context of a source being dereferenced: the `$id`s of the Schema Objects enclosing it.
 */
interface OpenAPI3_1DereferenceContext {
  readonly ancestorSchema$ids: string[];
}

/**
 * @public
 */
export interface OpenAPI3_1DereferenceVisitorOptions {
  readonly reference: Reference;
  readonly options: ReferenceOptions;
  readonly schema$idIndex?: Schema$idIndex;
  readonly ancestorSchema$ids?: string[];
  // context of the visitor reaching the document, for a document that isn't OpenAPI
  readonly sourceContext?: SourceContext;
}

/**
 * Dereferences an OpenAPI 3.1 document. Reference Objects expect the type of their
 * `referenced-element` meta, Path Item `$ref`s a Path Item, Schema Object `$ref`s a Schema Object.
 * Link Objects get the Operation Object they point at attached, Example Objects
 * the external value, Security Requirement keys the Security Scheme Object they name.
 *
 * @public
 */
class OpenAPI3_1DereferenceVisitor extends DereferenceVisitor<OpenAPI3_1DereferenceContext> {
  /**
   * Index of `$id`-bearing schemas per document, shared across the visitors
   * of a single dereference run.
   */
  protected readonly schema$idIndex: Schema$idIndex;

  /**
   * `$id`s of the JSON Schema elements enclosing the traversal root within its
   * document (outermost first). Empty when the root is the document itself; a
   * visitor traversing a fragment is seeded with the `$id`s of the schemas the
   * fragment sits under, so the `$ref`s and `$id`s within resolve against the
   * same base as they would from the document root.
   */
  protected readonly ancestorSchema$ids: string[];

  protected readonly inheritedSourceContext: SourceContext;

  constructor({
    reference,
    options,
    schema$idIndex = new WeakMap(),
    ancestorSchema$ids = [],
    sourceContext,
  }: OpenAPI3_1DereferenceVisitorOptions) {
    super({ reference, options });
    this.schema$idIndex = schema$idIndex;
    this.ancestorSchema$ids = ancestorSchema$ids;
    this.inheritedSourceContext = sourceContext;
  }

  /**
   * The context elements of the document are refracted in: the root fields of the document
   * when it's OpenAPI, otherwise the context of the visitor that reached it. Read when needed,
   * as the document of a single element is loaded when dereferencing starts.
   * Elements are refracted once per run, so a document that isn't OpenAPI, reached from
   * documents with different contexts, takes the context of the first one to reach it.
   */
  protected get sourceContext(): SourceContext {
    return toSourceContext(this.reference) ?? this.inheritedSourceContext;
  }

  /**
   * The base URI of a single element is the one of its document, which may come from `$self`:
   * the document is loaded before any reference is resolved, so all of them use the same base URI.
   */
  public async dereference<T extends Element>(
    element: T,
    context: OpenAPI3_1DereferenceContext,
  ): Promise<T> {
    const documentURI = url.stripHash(this.reference.uri);
    // a document already in the reference set gave the base URI in the constructor; otherwise
    // the base URI is still the retrieval URI, which the document URI resolves against
    if (documentURI !== this.reference.uri && !this.reference.refSet?.has(documentURI)) {
      try {
        await this.toReference(url.unsanitize(documentURI));
      } catch {
        // without its document, the element is resolved against the retrieval URI
      }
      this.baseURI = this.toDocumentBaseURI(this.reference);
    }
    return super.dereference(element, context);
  }

  protected get strategyName(): string {
    return 'openapi-3-1';
  }

  protected createVisitor(
    reference: Reference,
    { ancestorSchema$ids }: OpenAPI3_1DereferenceContext,
  ): OpenAPI3_1DereferenceVisitor {
    return new OpenAPI3_1DereferenceVisitor({
      reference,
      options: this.options,
      schema$idIndex: this.schema$idIndex,
      ancestorSchema$ids,
      sourceContext: this.sourceContext,
    });
  }

  /**
   * A Reference Object stands for the type its reference expects: it's dereferenced as that type.
   */
  protected isOfType(element: Element, type: string): boolean {
    if (isReferenceElement(element)) return true;
    return type === SCHEMA_TYPE
      ? isSchemaElement(element) || isBooleanJSONSchemaElement(element)
      : element.element === type;
  }

  /**
   * A generic structure holding a `$ref` is a Reference Object to the expected type,
   * unless the type has its own `$ref` field (Path Item Object, Schema Object).
   */
  protected refractTo(element: Element, type: string, reference: Reference): Element {
    if (type !== SCHEMA_TYPE && type !== 'pathItem' && isReferenceLikeElement(element)) {
      const referenceElement = refractReference(element);
      referenceElement.meta.set('referenced-element', type);
      return referenceElement;
    }
    return refract(element, {
      element: type,
      sourceContext: toSourceContext(reference) ?? this.sourceContext,
    });
  }

  /**
   * Honors the `$self` field of an OpenAPI 3.2 document when present, otherwise falls back
   * to the retrieval URI. A single element is resolved against the base URI of the document
   * it belongs to, when that document is loaded.
   */
  protected toDocumentBaseURI(reference: Reference): string {
    const retrievalURI = url.stripHash(reference.uri);
    const document = reference.refSet?.find((ref) => ref.uri === retrievalURI) ?? reference;
    return resolveOpenAPI$selfField(
      reference.uri,
      (document.value as ParseResultElement | undefined)?.result,
    );
  }

  /**
   * Identity-based referencing: URI matches `$self` of an already processed OpenAPI 3.2 document.
   */
  protected findReferenceByIdentity(uri: string): Reference | undefined {
    return this.reference.refSet?.find(identifiedBy$self(uri));
  }

  /**
   * The document being dereferenced, or the one that a single element being dereferenced
   * belongs to, reached by a URI internal to it. With a base URI from `$self`, the URI may
   * identify another document sharing that `$self`: the document is found by its retrieval URI.
   */
  protected async toDocumentReference(uri: string): Promise<Reference> {
    const retrievalURI = url.stripHash(this.reference.uri);
    if (url.stripHash(this.baseURI) !== retrievalURI) {
      // reached by its retrieval URI, the document would be subject to resolve.maxDepth as well
      if (this.reference.depth >= this.options.resolve.maxDepth) {
        throw new MaximumResolveDepthError(
          `Maximum resolution depth of ${this.options.resolve.maxDepth} has been exceeded by file "${this.reference.uri}"`,
          { maxDepth: this.options.resolve.maxDepth, uri: this.reference.uri },
        );
      }
      return this.reference.refSet?.find((ref) => ref.uri === retrievalURI) ?? this.reference;
    }
    return this.toReference(uri);
  }

  /**
   * A document as Schema Object for locating schemas within it: a generic document is
   * refracted to Schema Object once per dereference run, a semantic one is used as it is.
   */
  protected toSchemaDocument(document: Element, reference: Reference): Element {
    if (!isPrimitiveElement(document)) return document;

    let byType = this.run.refracted.get(document);
    if (byType === undefined) {
      byType = new Map();
      this.run.refracted.set(document, byType);
    }
    let refracted = byType.get(SCHEMA_TYPE);
    if (refracted === undefined) {
      refracted = refractSchema(document, {
        sourceContext: toSourceContext(reference) ?? this.sourceContext,
      });
      byType.set(SCHEMA_TYPE, refracted);
    }
    return refracted;
  }

  /**
   * Indexes the `$id`-bearing schemas of an element for the run. Transcluded elements aren't
   * indexed: they're copies of structures indexed where they're defined,
   * and in a document dereferenced in place their shared structure would be walked once per path.
   */
  protected index$ids(element: Element): void {
    if (this.schema$idIndex.has(element)) return;

    const entries: { schema: SchemaElement; $ids: string[]; jsonPointer: string }[] = [];
    traverse(element, {
      enter: (path: Path<Element>) => {
        if (this.isTranscluded(path.node)) {
          path.skip();
        } else if (isJSONSchemaElementWith$id(path.node)) {
          entries.push({
            schema: path.node as SchemaElement,
            $ids: collectSchema$ids(path),
            jsonPointer: path.formatPath(),
          });
        }
      },
    });
    this.schema$idIndex.set(element, entries as never);
  }

  public async ReferenceElement(path: Path<Element>) {
    const referencingElement = path.node as ReferenceElement;

    // the fields of a Reference Object hold no references
    path.skip();

    // ignore Reference Object without a string $ref, e.g. an empty YAML value
    if (this.isTranscluded(referencingElement) || !isStringElement(referencingElement.$ref)) {
      return;
    }

    const $ref = toValue(referencingElement.$ref) as string;

    try {
      const retrievalURI = this.toBaseURI($ref);
      const isInternalReference = [
        url.stripHash(this.baseURI),
        url.stripHash(this.reference.uri),
      ].includes(retrievalURI);
      const isExternalReference = !isInternalReference;

      // ignore resolving internal Reference Objects
      if (!this.options.resolve.internal && isInternalReference) {
        return;
      }
      // ignore resolving external Reference Objects
      if (!this.options.resolve.external && isExternalReference) {
        return;
      }

      const $refBaseURI = url.resolve(retrievalURI, $ref);

      const reference = isInternalReference
        ? await this.toDocumentReference($ref)
        : await this.toReference($ref);
      const jsonPointer = URIFragmentIdentifier.fromURIReference($refBaseURI);
      // possibly non-semantic fragment
      const referencedElement = jsonPointerEvaluate<Element>(
        (reference.value as ParseResultElement).result as Element,
        jsonPointer,
      );

      // detect direct reference
      if (referencingElement === referencedElement) {
        throw new ApiDOMStructuredError('Recursive Reference Object detected', { $ref });
      }

      // a reference without an expected type reads its target as its own type
      const type =
        (toValue(referencingElement.meta.get('referenced-element')) as string | undefined) ??
        referencedElement.element;
      await this.addTransclusion(
        path,
        { source: referencedElement, type, reference, context: { ancestorSchema$ids: [] } },
        {
          toTranscludedElement: (element, target) => {
            // a chain of Reference Objects leading back to itself never reaches a value
            if (isReferenceElement(target)) return element;

            const reusingElement = element as ReferenceElement;
            /**
             * Creating a new version of referenced element to avoid modifying the original one.
             */
            const mergedElement = cloneShallow(target);
            // annotate fragment with info about original Reference element
            mergedElement.meta.set('ref-fields', {
              $ref,
              description: toValue(reusingElement.get('description')),
              summary: toValue(reusingElement.get('summary')),
            });
            // annotate fragment with info about type
            mergedElement.meta.set('ref-type', element.element);
            transferKeyMeta(element, mergedElement);

            // override description and summary (outer has higher priority then inner)
            if (isObjectElement(target) && isObjectElement(mergedElement)) {
              // fields of the referenced object in the entry document's version of OpenAPI;
              // a single element is in the version of the document it belongs to
              const entryURI = url.stripHash(this.reference.refSet?.rootRef?.uri ?? '');
              const entryDocument = (
                this.reference.refSet?.find((ref) => ref.uri === entryURI)?.value as
                  ParseResultElement | undefined
              )?.result;
              // without the entry document's version, the one declared in parse.mediaType;
              // without either, all fields apply, as in the latest version
              const documentVersion = isOpenApi3_1Element(entryDocument)
                ? toValue(entryDocument.openapi)
                : undefined;
              const { mediaType } = this.options.parse;
              const mediaTypeVersion = isString(mediaType)
                ? (parseMediaType(mediaType).tree as MediaType | undefined)?.parameters.version
                : undefined;
              const fields = fixedFields(target, {
                indexed: true,
                version: [documentVersion, mediaTypeVersion].find(isString),
              });

              if (reusingElement.hasKey('description') && Object.hasOwn(fields, 'description')) {
                mergedElement.remove('description');
                mergedElement.set('description', reusingElement.get('description'));
              }
              if (reusingElement.hasKey('summary') && Object.hasOwn(fields, 'summary')) {
                mergedElement.remove('summary');
                mergedElement.set('summary', reusingElement.get('summary'));
              }
            }

            return mergedElement;
          },
          origin: { uri: reference.uri, jsonPointer },
          circular: { uri: $refBaseURI, meta: { uri: reference.uri, $ref }, details: { $ref } },
        },
      );
    } catch (error: unknown) {
      this.handleError(
        `Error while dereferencing Reference Object. Cannot resolve $ref "${$ref}": ${(error as Error).message}`,
        error as Error,
        referencingElement,
        '$ref',
        $ref,
        path,
      );
    }
  }

  public async PathItemElement(path: Path<Element>) {
    const referencingElement = path.node as PathItemElement;

    if (this.isTranscluded(referencingElement)) {
      path.skip();
      return;
    }

    // ignore PathItemElement without $ref field
    if (!isStringElement(referencingElement.$ref)) {
      return;
    }

    const $ref = toValue(referencingElement.$ref) as string;

    try {
      const retrievalURI = this.toBaseURI($ref);
      const isInternalReference = [
        url.stripHash(this.baseURI),
        url.stripHash(this.reference.uri),
      ].includes(retrievalURI);
      const isExternalReference = !isInternalReference;

      // ignore resolving internal Path Item Objects
      if (!this.options.resolve.internal && isInternalReference) {
        // skip traversing this Path Item element but traverse all it's child elements
        return;
      }
      // ignore resolving external Path Item Objects
      if (!this.options.resolve.external && isExternalReference) {
        // skip traversing this Path Item element but traverse all it's child elements
        return;
      }

      const $refBaseURI = url.resolve(retrievalURI, $ref);

      const reference = isInternalReference
        ? await this.toDocumentReference($ref)
        : await this.toReference($ref);
      const jsonPointer = URIFragmentIdentifier.fromURIReference($refBaseURI);
      // possibly non-semantic referenced element
      const referencedElement = jsonPointerEvaluate<Element>(
        (reference.value as ParseResultElement).result as Element,
        jsonPointer,
      );

      // detect direct reference
      if (referencingElement === referencedElement) {
        throw new ApiDOMStructuredError('Recursive Path Item Object reference detected', {
          $ref,
        });
      }

      await this.addTransclusion(
        path,
        {
          source: referencedElement,
          type: 'pathItem',
          reference,
          context: { ancestorSchema$ids: [] },
        },
        {
          toTranscludedElement: (element, target) => {
            if (!isPathItemElement(target)) return target;

            /**
             * Creating a new version of Path Item by merging fields from referenced Path Item with referencing one.
             */
            const mergedElement = cloneShallow<PathItemElement>(target);
            // existing keywords from referencing PathItemElement overrides ones from referenced element
            (element as PathItemElement).forEach(
              (value: Element, keyElement: Element, item: Element) => {
                mergedElement.remove(toValue(keyElement) as string);
                (mergedElement.content as Element[]).push(item);
              },
            );
            mergedElement.remove('$ref');

            // annotate referenced element with info about original referencing element
            mergedElement.meta.set('ref-fields', { $ref });
            // annotate referenced element with info about type
            mergedElement.meta.set('ref-type', element.element);
            transferKeyMeta(element, mergedElement);

            return mergedElement;
          },
          aliasField: '$ref',
          origin: { uri: reference.uri, jsonPointer },
          circular: { uri: $refBaseURI, meta: { uri: reference.uri, $ref }, details: { $ref } },
        },
      );
    } catch (error: unknown) {
      this.handleError(
        `Error while dereferencing Path Item Object. Cannot resolve $ref "${$ref}": ${(error as Error).message}`,
        error as Error,
        referencingElement,
        '$ref',
        $ref,
        path,
      );
    }
  }

  public async LinkElement(path: Path<Element>) {
    const linkElement = path.node as LinkElement;

    if (this.isTranscluded(linkElement)) {
      path.skip();
      return;
    }

    // ignore LinkElement without operationRef or operationId field
    if (!isStringElement(linkElement.operationRef) && !isStringElement(linkElement.operationId)) {
      return;
    }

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

    try {
      if (isStringElement(linkElement.operationRef)) {
        const operationRef = toValue(linkElement.operationRef) as string;
        // possibly non-semantic referenced element
        const jsonPointer = URIFragmentIdentifier.fromURIReference(operationRef);
        const retrievalURI = this.toBaseURI(operationRef);
        const isInternalReference = [
          url.stripHash(this.baseURI),
          url.stripHash(this.reference.uri),
        ].includes(retrievalURI);
        const isExternalReference = !isInternalReference;

        // ignore resolving internal Operation Object reference
        if (!this.options.resolve.internal && isInternalReference) {
          // skip traversing this Link element but traverse all it's child elements
          return;
        }
        // ignore resolving external Operation Object reference
        if (!this.options.resolve.external && isExternalReference) {
          // skip traversing this Link element but traverse all it's child elements
          return;
        }

        const reference = isInternalReference
          ? await this.toDocumentReference(operationRef)
          : await this.toReference(operationRef);
        const operationElement = jsonPointerEvaluate<Element>(
          (reference.value as ParseResultElement).result as Element,
          jsonPointer,
        );

        await this.addAttachment(
          path,
          {
            source: operationElement,
            type: 'operation',
            reference,
            context: { ancestorSchema$ids: [] },
          },
          (element, target) => {
            // create shallow clone to be able to annotate with metadata
            const operationCopy = cloneShallow(target);
            // annotate operation element with info about origin and type
            operationCopy.meta.set('ref-origin', reference.uri);
            operationCopy.meta.set('ref-origin-pointer', jsonPointer);
            operationCopy.meta.set('ref-type', element.element);

            /**
             * Transclude Link Object containing Operation Object in its meta.
             */
            const linkElementCopy = cloneShallow(element as LinkElement);
            linkElementCopy.operationRef?.meta.set('operation', operationCopy);
            return linkElementCopy;
          },
        );
        return;
      }

      const operationId = toValue(linkElement.operationId) as string;
      const reference = await this.toDocumentReference(url.unsanitize(this.reference.uri));
      const operationPath = find(
        (reference.value as ParseResultElement).result as Element,
        (p) =>
          isOperationElement(p.node) &&
          isElement(p.node.operationId) &&
          p.node.operationId.equals(operationId),
      );
      const operationElement = operationPath?.node;
      // OperationElement not found by its operationId
      if (isUndefined(operationElement)) {
        throw new ApiDOMStructuredError(`OperationElement(operationId=${operationId}) not found`, {
          operationId,
        });
      }

      await this.addAttachment(
        path,
        {
          source: operationElement,
          type: 'operation',
          reference,
          context: { ancestorSchema$ids: [] },
        },
        (element, target) => {
          /**
           * Transclude Link Object containing Operation Object in its meta.
           */
          // create shallow clone to be able to annotate with metadata
          const operationCopy = cloneShallow(target);
          // annotate operation element with info about origin and type
          operationCopy.meta.set('ref-origin', reference.uri);
          operationCopy.meta.set('ref-origin-pointer', operationPath!.formatPath());
          operationCopy.meta.set('ref-type', element.element);

          const linkElementCopy = cloneShallow(element as LinkElement);
          linkElementCopy.operationId?.meta.set('operation', operationCopy);
          return linkElementCopy;
        },
      );
    } catch (error: unknown) {
      const refFieldName = isStringElement(linkElement.operationRef)
        ? 'operationRef'
        : 'operationId';
      const refFieldValue = isStringElement(linkElement.operationRef)
        ? (toValue(linkElement.operationRef) as string)
        : (toValue(linkElement.operationId) as string);
      this.handleError(
        `Error while dereferencing Link Object. Cannot resolve ${refFieldName} "${refFieldValue}": ${(error as Error).message}`,
        error as Error,
        linkElement,
        refFieldName,
        refFieldValue,
        path,
      );
    }
  }

  /**
   * Each Security Requirement key names a Security Scheme Object. A component name is looked up
   * in the entry document, as OpenAPI recommends for referenced documents. In OpenAPI 3.2,
   * a key that isn't a component name is the URI of a Security Scheme Object.
   * A key can't be replaced, as its value is the scopes: the Security Scheme Object
   * is attached to the key as `securityScheme` meta.
   */
  public async SecurityRequirementElement(path: Path<Element>) {
    const securityRequirementElement = path.node as SecurityRequirementElement;

    // the members are traversed below
    path.skip();

    if (this.isTranscluded(securityRequirementElement)) return;

    // a single element being dereferenced is the root: the entry document is the one it belongs to
    const rootReference = this.reference.refSet?.rootRef ?? this.reference;
    const entryURI = url.stripHash(rootReference.uri);
    const entryReference =
      this.reference.refSet?.find((ref) => ref.uri === entryURI) ?? rootReference;
    const entryElement = (entryReference.value as ParseResultElement).result;
    const securitySchemes = isOpenApi3_1Element(entryElement)
      ? entryElement.components?.securitySchemes
      : undefined;

    // a requirement may name several Security Scheme Objects: each member is a referencing element
    await traverseAsync(securityRequirementElement, {
      MemberElement: async (memberPath: Path<Element>) => {
        memberPath.skip();

        const memberElement = memberPath.node as MemberElement;
        if (!isStringElement(memberElement.key)) return;

        const keyElement = memberElement.key;
        const name = toValue(keyElement) as string;

        try {
          let reference = entryReference;
          let jsonPointer = jsonPointerCompile(['components', 'securitySchemes', name]);
          let securitySchemeElement = isObjectElement(securitySchemes)
            ? (securitySchemes.get(name) as Element | undefined)
            : undefined;

          if (securitySchemeElement === undefined) {
            // URI keys came with OpenAPI 3.2, along with $self
            if (!has$selfField(this.sourceContext?.openapi)) return;

            const retrievalURI = this.toBaseURI(name);
            const isInternalReference = [
              url.stripHash(this.baseURI),
              url.stripHash(this.reference.uri),
            ].includes(retrievalURI);
            const isExternalReference = !isInternalReference;

            // ignore resolving internal Security Scheme Object reference
            if (!this.options.resolve.internal && isInternalReference) return;
            // ignore resolving external Security Scheme Object reference
            if (!this.options.resolve.external && isExternalReference) return;

            reference = isInternalReference
              ? await this.toDocumentReference(name)
              : await this.toReference(name);
            jsonPointer = URIFragmentIdentifier.fromURIReference(name);
            securitySchemeElement = jsonPointerEvaluate<Element>(
              (reference.value as ParseResultElement).result as Element,
              jsonPointer,
            );
          }

          // a Reference Object is attached as the Security Scheme Object it resolves to
          if (
            isReferenceElement(securitySchemeElement) ||
            isReferenceLikeElement(securitySchemeElement)
          ) {
            const dereferenced = await this.dereferenceAs(
              {
                source: securitySchemeElement,
                type: 'securityScheme',
                reference,
                context: { ancestorSchema$ids: [] },
              },
              this.depth + 1,
            );
            // a chain that doesn't resolve leaves the key as it is, its error reported
            if (dereferenced.unresolved || isReferenceElement(dereferenced.element)) return;
            securitySchemeElement = dereferenced.element;
          }

          await this.addAttachment(
            memberPath,
            {
              source: securitySchemeElement,
              type: 'securityScheme',
              reference,
              context: { ancestorSchema$ids: [] },
            },
            (element, target) => {
              // create shallow clone to be able to annotate with metadata
              const securitySchemeCopy = cloneShallow(target);
              // annotate security scheme element with info about origin and type; one reached
              // through Reference Objects is annotated with where the chain ends already
              if (target.isMetaEmpty || !target.meta.hasKey('ref-type')) {
                securitySchemeCopy.meta.set('ref-origin', reference.uri);
                securitySchemeCopy.meta.set('ref-origin-pointer', jsonPointer);
              }
              securitySchemeCopy.meta.set('ref-type', securityRequirementElement.element);

              /**
               * Transclude Security Requirement key containing Security Scheme Object in its meta.
               */
              const keyCopy = cloneShallow(keyElement);
              keyCopy.meta.set('securityScheme', securitySchemeCopy);
              const memberCopy = cloneShallow(element as MemberElement);
              memberCopy.key = keyCopy;
              return memberCopy;
            },
          );
        } catch (error: unknown) {
          this.handleError(
            `Error while dereferencing Security Requirement Object. Cannot resolve "${name}": ${(error as Error).message}`,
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

  public async ExampleElement(path: Path<Element>) {
    const exampleElement = path.node as ExampleElement;

    if (this.isTranscluded(exampleElement)) {
      path.skip();
      return;
    }

    // ignore ExampleElement without externalValue field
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

    try {
      const retrievalURI = this.toBaseURI(externalValue);
      const isInternalReference = [
        url.stripHash(this.baseURI),
        url.stripHash(this.reference.uri),
      ].includes(retrievalURI);
      const isExternalReference = !isInternalReference;

      // ignore resolving internal Example Objects
      if (!this.options.resolve.internal && isInternalReference) {
        // skip traversing this Example element but traverse all it's child elements
        return;
      }
      // ignore resolving external Example Objects
      if (!this.options.resolve.external && isExternalReference) {
        // skip traversing this Example element but traverse all it's child elements
        return;
      }

      const reference = isInternalReference
        ? await this.toDocumentReference(externalValue)
        : await this.toReference(externalValue);
      const valueSource = (reference.value as ParseResultElement).result as Element;

      await this.addAttachment(
        path,
        {
          source: valueSource,
          type: valueSource.element,
          reference,
          context: { ancestorSchema$ids: [] },
        },
        (element, target) => {
          // shallow clone of the referenced element
          const valueElement = cloneShallow(target);
          // annotate element with info about origin and type
          valueElement.meta.set('ref-origin', reference.uri);
          valueElement.meta.set('ref-origin-pointer', '');
          valueElement.meta.set('ref-type', element.element);

          /**
           * Transclude Example Object containing external value.
           */
          const exampleElementCopy = cloneShallow(element as ExampleElement);
          exampleElementCopy.value = valueElement;
          return exampleElementCopy;
        },
      );
    } catch (error: unknown) {
      this.handleError(
        `Error while dereferencing Example Object. Cannot resolve externalValue "${externalValue}": ${(error as Error).message}`,
        error as Error,
        exampleElement,
        'externalValue',
        externalValue,
        path,
      );
    }
  }

  public async SchemaElement(path: Path<Element>) {
    const referencingElement = path.node as SchemaElement;

    if (this.isTranscluded(referencingElement)) {
      path.skip();
      return;
    }

    // skip current referencing schema as $ref keyword was not defined
    if (!isStringElement(referencingElement.$ref)) {
      return;
    }

    try {
      // compute baseURI using rules around $self, $id and $ref keywords
      let reference = await this.toDocumentReference(url.unsanitize(this.reference.uri));
      let { uri: retrievalURI } = reference;
      const baseURI = url.stripHash(this.baseURI);
      // base URI in effect at the traversal root: the document base refined by
      // the $ids of the schemas enclosing the root when the root is a fragment
      const rootBaseURI = resolveSchema$ids(baseURI, this.ancestorSchema$ids);
      const schemaBaseURI = resolveSchemaBaseURI(rootBaseURI, path);
      const $refBaseURI = resolveSchema$refField(schemaBaseURI, referencingElement)!;

      // determining reference, proper evaluation and selection mechanism
      let referencedElement: Element;
      // $ids of the schemas enclosing the referenced element within its document
      let ancestorSchema$ids: string[];
      // JSON Pointer to the referenced element within its document, if known
      let jsonPointer: string | undefined;

      try {
        // we're dealing with canonical URI or URL with possible fragment
        retrievalURI = this.toBaseURI($refBaseURI);
        // ignored internal references are only recognized, not evaluated
        const isInternalIgnored =
          !this.options.resolve.internal && !this.options.dereference.runByResolve;
        const selector = isInternalIgnored ? url.stripHash($refBaseURI) : $refBaseURI;
        // the fragment being traversed is searched before the whole document: a
        // fragment referenced from another document (a Response, Parameter, Path
        // Item, ...) is refracted with its own semantics, so the Schema Objects it
        // contains are indexed, whereas the referenced document as a whole is
        // parsed generically and refracted as a bare JSON Schema, which leaves
        // those Schema Objects (under `content`, `schema`, ...) unrecognized and
        // their `$id`s out of the index
        const documentElement = (reference.value as ParseResultElement).result as Element;
        const rootNode = path.getAncestorNodes().at(-1) ?? path.node;
        const fragmentElement = isParseResultElement(rootNode)
          ? (rootNode.result as Element)
          : rootNode;
        try {
          // the fragment's $ids resolve against the base its enclosing chain
          // leaves in effect, which then also prefixes the located schema's chain
          const fragmentAsSchema = this.toSchemaDocument(fragmentElement, reference);
          this.index$ids(fragmentAsSchema);
          ({
            element: referencedElement,
            ancestorSchema$ids,
            jsonPointer,
          } = uriLocate(selector, fragmentAsSchema, {
            baseURI: rootBaseURI,
            index: this.schema$idIndex,
          }));
          ancestorSchema$ids = [...this.ancestorSchema$ids, ...ancestorSchema$ids];
          jsonPointer =
            this.sourcePointer === undefined ? undefined : `${this.sourcePointer}${jsonPointer}`;
        } catch (error) {
          if (
            !(error instanceof EvaluationJsonSchemaUriError) ||
            fragmentElement === documentElement
          ) {
            throw error;
          }
          // the document index is rooted at the document, so the located chain
          // is already document-relative and takes no prefix
          const documentAsSchema = this.toSchemaDocument(documentElement, reference);
          this.index$ids(documentAsSchema);
          ({
            element: referencedElement,
            ancestorSchema$ids,
            jsonPointer,
          } = uriLocate(selector, documentAsSchema, {
            baseURI,
            index: this.schema$idIndex,
          }));
        }

        // ignore resolving internal Schema Objects: the target is in the current document
        if (isInternalIgnored) {
          // skip traversing this schema element but traverse all it's child elements
          return;
        }
      } catch (error) {
        /**
         * SchemaElement($id=URL) was not found, so we're going to try to resolve
         * the URL and assume the returned response is a JSON Schema.
         */
        if (error instanceof EvaluationJsonSchemaUriError) {
          if (isAnchor(uriToAnchor($refBaseURI))) {
            // we're dealing with JSON Schema $anchor here
            const isInternalReference = [
              url.stripHash(baseURI),
              url.stripHash(this.reference.uri),
            ].includes(retrievalURI);
            const isExternalReference = !isInternalReference;

            // ignore resolving internal Schema Objects
            if (!this.options.resolve.internal && isInternalReference) {
              // skip traversing this schema element but traverse all it's child elements
              return;
            }
            // ignore resolving external Schema Objects
            if (!this.options.resolve.external && isExternalReference) {
              // skip traversing this schema element but traverse all it's child elements
              return;
            }

            if (isExternalReference) {
              reference = await this.toReference(url.unsanitize($refBaseURI));
            }
            const selector = uriToAnchor($refBaseURI);
            ({
              element: referencedElement,
              ancestorSchema$ids,
              jsonPointer,
            } = $anchorLocate(
              selector,
              this.toSchemaDocument(
                (reference.value as ParseResultElement).result as Element,
                reference,
              ),
            ));
          } else {
            // we're assuming here that we're dealing with JSON Pointer here
            retrievalURI = this.toBaseURI($refBaseURI);
            const isInternalReference = [
              url.stripHash(baseURI),
              url.stripHash(this.reference.uri),
            ].includes(retrievalURI);
            const isExternalReference = !isInternalReference;

            // ignore resolving internal Schema Objects
            if (!this.options.resolve.internal && isInternalReference) {
              // skip traversing this schema element but traverse all it's child elements
              return;
            }
            // ignore resolving external Schema Objects
            if (!this.options.resolve.external && isExternalReference) {
              // skip traversing this schema element but traverse all it's child elements
              return;
            }

            if (isExternalReference) {
              reference = await this.toReference(url.unsanitize($refBaseURI));
            }
            jsonPointer = URIFragmentIdentifier.fromURIReference($refBaseURI);
            ({ element: referencedElement, ancestorSchema$ids } = jsonPointerLocate(
              this.toSchemaDocument(
                (reference.value as ParseResultElement).result as Element,
                reference,
              ),
              jsonPointer,
            ));
          }
        } else {
          throw error;
        }
      }

      const $ref = toValue(referencingElement.$ref) as string;

      // detect direct reference
      if (referencingElement === referencedElement) {
        throw new ApiDOMStructuredError('Recursive Schema Object reference detected', { $ref });
      }

      const origin = reference.uri;
      // a Schema Object $ref reads whatever it points at as a Schema Object
      await this.addTransclusion(
        path,
        {
          source: referencedElement,
          type: SCHEMA_TYPE,
          reference,
          context: { ancestorSchema$ids },
        },
        {
          toTranscludedElement: (element, target) => {
            // Boolean JSON Schemas
            if (isBooleanJSONSchemaElement(target)) {
              const booleanJsonSchemaElement = cloneDeep<BooleanElement>(target);
              // annotate referenced element with info about original referencing element
              booleanJsonSchemaElement.meta.set('ref-fields', { $ref });
              // annotate referenced element with info about type
              booleanJsonSchemaElement.meta.set('ref-type', element.element);
              return booleanJsonSchemaElement;
            }

            if (!isSchemaElement(target)) return target;

            // keywords next to $ref are combined with it by toCombinedElement
            const mergedElement = cloneShallow<SchemaElement>(target);
            mergedElement.remove('$ref');
            // annotate referenced element with info about original referencing element
            mergedElement.meta.set('ref-fields', { $ref });
            // annotate fragment with info about type
            mergedElement.meta.set('ref-type', element.element);

            return mergedElement;
          },
          toCombinedElement: combineSchema$refSiblings,
          aliasField: '$ref',
          origin: { uri: origin, jsonPointer },
          circular: { uri: $refBaseURI, meta: { uri: origin, $ref }, details: { $ref } },
        },
      );
    } catch (error: unknown) {
      const $ref = toValue(referencingElement.$ref) as string;
      this.handleError(
        `Error while dereferencing Schema Object. Cannot resolve $ref "${$ref}": ${(error as Error).message}`,
        error as Error,
        referencingElement,
        '$ref',
        $ref,
        path,
      );
    }
  }
}

export default OpenAPI3_1DereferenceVisitor;
