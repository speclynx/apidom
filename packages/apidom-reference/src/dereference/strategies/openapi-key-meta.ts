import { Element } from '@speclynx/apidom-datamodel';

/**
 * Meta the OpenAPI namespaces set from the key an element is used under
 * (e.g. by the Responses, Paths, Callback and Webhooks visitors); keep in sync with them.
 */
const keyMetaNames = [
  'http-status-code',
  'header-name',
  'media-type',
  'path',
  'runtime-expression',
  'webhook-name',
];

/**
 * Gives an element transcluded in place of a referencing element the key meta of the referencing
 * element: the element is used where the referencing element is, not where its target is defined.
 * Key meta the referencing element doesn't have is removed.
 * @internal
 */
export const transferKeyMeta = (referencingElement: Element, transcludedElement: Element): void => {
  for (const name of keyMetaNames) {
    transcludedElement.meta.remove(name);

    if (!referencingElement.hasMetaProperty(name)) continue;

    transcludedElement.meta.set(name, referencingElement.meta.get(name));
  }
};
