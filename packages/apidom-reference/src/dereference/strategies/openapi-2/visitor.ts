import {
  isStringElement,
  isObjectElement,
  Element,
  MemberElement,
  ParseResultElement,
  cloneShallow,
} from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { ApiDOMStructuredError } from '@speclynx/apidom-error';
import { traverseAsync, type Path } from '@speclynx/apidom-traverse';
import {
  evaluate as jsonPointerEvaluate,
  compile as jsonPointerCompile,
  URIFragmentIdentifier,
} from '@speclynx/apidom-json-pointer';
import {
  isReferenceLikeElement,
  isJSONReferenceLikeElement,
  ReferenceElement,
  JSONReferenceElement,
  PathItemElement,
  SecurityRequirementElement,
  isPathItemElement,
  isSwaggerElement,
  isReferenceElement,
  isJSONReferenceElement,
  refract,
  refractReference,
  refractJSONReference,
} from '@speclynx/apidom-ns-openapi-2';

import DereferenceVisitor from '../DereferenceVisitor.ts';
import { transferKeyMeta } from '../openapi-key-meta.ts';
import * as url from '../../../util/url.ts';
import Reference from '../../../Reference.ts';
import type { ReferenceOptions } from '../../../options/index.ts';

/**
 * @public
 */
export interface OpenAPI2DereferenceVisitorOptions {
  readonly reference: Reference;
  readonly options: ReferenceOptions;
}

/**
 * Dereferences an OpenAPI 2.0 document. Reference Objects and JSON Reference Objects expect
 * the type of their `referenced-element` meta, Path Item `$ref`s a Path Item Object.
 * Security Requirement keys get the Security Scheme Object they name attached.
 *
 * @public
 */
class OpenAPI2DereferenceVisitor extends DereferenceVisitor<undefined> {
  protected get strategyName(): string {
    return 'openapi-2';
  }

  protected createVisitor(reference: Reference): OpenAPI2DereferenceVisitor {
    return new OpenAPI2DereferenceVisitor({ reference, options: this.options });
  }

  /**
   * A (JSON) Reference Object stands for the type its reference expects: it's dereferenced as that type.
   */
  protected isOfType(element: Element, type: string): boolean {
    return (
      isReferenceElement(element) || isJSONReferenceElement(element) || element.element === type
    );
  }

  /**
   * A generic structure holding a `$ref` is a reference to the expected type: a JSON Reference
   * Object for a Schema Object, a Reference Object otherwise, unless the type has its own `$ref`
   * field (Path Item Object).
   */
  protected refractTo(element: Element, type: string): Element {
    if (type === 'schema' && isJSONReferenceLikeElement(element)) {
      const referenceElement = refractJSONReference(element);
      referenceElement.meta.set('referenced-element', type);
      return referenceElement;
    }
    if (type !== 'schema' && type !== 'pathItem' && isReferenceLikeElement(element)) {
      const referenceElement = refractReference(element);
      referenceElement.meta.set('referenced-element', type);
      return referenceElement;
    }
    return refract(element, { element: type });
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
    const retrievalURI = this.toBaseURI($ref);
    const isInternalReference = url.stripHash(this.reference.uri) === retrievalURI;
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

    try {
      const reference = await this.toReference($ref);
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
        { source: referencedElement, type, reference, context: undefined },
        {
          toTranscludedElement: (element, target) => {
            // a chain of Reference Objects leading back to itself never reaches a value
            if (isReferenceElement(target)) return element;

            /**
             * Creating a new version of referenced element to avoid modifying the original one.
             */
            const mergedElement = cloneShallow(target);
            // annotate referenced element with info about original referencing element
            mergedElement.meta.set('ref-fields', { $ref });
            // annotate fragment with info about type
            mergedElement.meta.set('ref-type', element.element);
            transferKeyMeta(element, mergedElement);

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
    const retrievalURI = this.toBaseURI($ref);
    const isInternalReference = url.stripHash(this.reference.uri) === retrievalURI;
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

    try {
      const reference = await this.toReference($ref);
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
          context: undefined,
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

  public async JSONReferenceElement(path: Path<Element>) {
    const referencingElement = path.node as JSONReferenceElement;

    // the fields of a JSON Reference Object hold no references
    path.skip();

    // ignore JSON Reference Object without a string $ref, e.g. an empty YAML value
    if (this.isTranscluded(referencingElement) || !isStringElement(referencingElement.$ref)) {
      return;
    }

    const $ref = toValue(referencingElement.$ref) as string;
    const retrievalURI = this.toBaseURI($ref);
    const isInternalReference = url.stripHash(this.reference.uri) === retrievalURI;
    const isExternalReference = !isInternalReference;

    // ignore resolving internal JSON Reference Objects
    if (!this.options.resolve.internal && isInternalReference) {
      return;
    }
    // ignore resolving external JSON Reference Objects
    if (!this.options.resolve.external && isExternalReference) {
      return;
    }

    const $refBaseURI = url.resolve(retrievalURI, $ref);

    try {
      const reference = await this.toReference($ref);
      const jsonPointer = URIFragmentIdentifier.fromURIReference($refBaseURI);
      // possibly non-semantic fragment
      const referencedElement = jsonPointerEvaluate<Element>(
        (reference.value as ParseResultElement).result as Element,
        jsonPointer,
      );

      // detect direct reference
      if (referencingElement === referencedElement) {
        throw new ApiDOMStructuredError('Recursive JSON Reference Object detected', { $ref });
      }

      // a reference without an expected type reads its target as its own type
      const type =
        (toValue(referencingElement.meta.get('referenced-element')) as string | undefined) ??
        referencedElement.element;
      await this.addTransclusion(
        path,
        { source: referencedElement, type, reference, context: undefined },
        {
          toTranscludedElement: (element, target) => {
            // a chain of JSON Reference Objects leading back to itself never reaches a value
            if (isJSONReferenceElement(target)) return element;

            /**
             * Creating a new version of referenced element to avoid modifying the original one.
             */
            const mergedElement = cloneShallow(target);
            // annotate referenced element with info about original referencing element
            mergedElement.meta.set('ref-fields', { $ref });
            // annotate fragment with info about type
            mergedElement.meta.set('ref-type', element.element);

            return mergedElement;
          },
          origin: { uri: reference.uri, jsonPointer },
          circular: { uri: $refBaseURI, meta: { uri: reference.uri, $ref }, details: { $ref } },
        },
      );
    } catch (error: unknown) {
      this.handleError(
        `Error while dereferencing JSON Reference Object. Cannot resolve $ref "${$ref}": ${(error as Error).message}`,
        error as Error,
        referencingElement,
        '$ref',
        $ref,
        path,
      );
    }
  }

  /**
   * Each Security Requirement key is the name of a Security Scheme Object, looked up in the
   * Security Definitions Object of the entry document. A key can't be replaced, as its value
   * is the scopes: the Security Scheme Object is attached to the key as `securityScheme` meta.
   */
  public async SecurityRequirementElement(path: Path<Element>) {
    const securityRequirementElement = path.node as SecurityRequirementElement;

    // the members are traversed below
    path.skip();

    if (this.isTranscluded(securityRequirementElement)) return;

    const rootReference = this.reference.refSet?.rootRef ?? this.reference;
    let entryReference = rootReference;
    try {
      // a single element being dereferenced is the root: the entry document is the one it belongs to
      entryReference = await this.toReference(url.unsanitize(url.stripHash(rootReference.uri)));
    } catch {
      // without its document, the names are looked up in the root
    }
    const entryElement = (entryReference.value as ParseResultElement).result;
    const securityDefinitions = isSwaggerElement(entryElement)
      ? entryElement.securityDefinitions
      : undefined;
    // a key that names no Security Scheme Object is left as it is
    if (!isObjectElement(securityDefinitions)) return;

    // a requirement may name several Security Scheme Objects: each member is a referencing element
    await traverseAsync(securityRequirementElement, {
      MemberElement: async (memberPath: Path<Element>) => {
        memberPath.skip();

        const memberElement = memberPath.node as MemberElement;
        if (!isStringElement(memberElement.key)) return;

        const keyElement = memberElement.key;
        const name = toValue(keyElement) as string;
        const securitySchemeElement = securityDefinitions.get(name) as Element | undefined;
        // a key that names no Security Scheme Object is left as it is
        if (securitySchemeElement === undefined) return;

        await this.addAttachment(
          memberPath,
          {
            source: securitySchemeElement,
            type: 'securityScheme',
            reference: entryReference,
            context: undefined,
          },
          (element, target) => {
            // create shallow clone to be able to annotate with metadata
            const securitySchemeCopy = cloneShallow(target);
            // annotate security scheme element with info about origin and type
            securitySchemeCopy.meta.set('ref-origin', entryReference.uri);
            securitySchemeCopy.meta.set(
              'ref-origin-pointer',
              jsonPointerCompile(['securityDefinitions', name]),
            );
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
      },
    });
  }
}

export default OpenAPI2DereferenceVisitor;
