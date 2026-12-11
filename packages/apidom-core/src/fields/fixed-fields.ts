import { Element } from '@speclynx/apidom-datamodel';

/**
 * Represents a fixed field definition.
 * @public
 */
export interface FixedField {
  name: string;
  /**
   * Version of the specification that introduced the field, e.g. `3.2.0`.
   */
  since?: string;
  [key: string]: unknown;
}

/**
 * Compares dot-separated versions number by number: negative, zero or positive
 * as `a` is lower than, equal to or greater than `b`. Only the leading digits of
 * a part count (`3.2.0-rc.1` is `3.2.0`); a part without them counts as 0.
 */
const compareVersions = (a: string, b: string): number => {
  const toNumbers = (version: string) => version.split('.').map((part) => parseInt(part, 10) || 0);
  const aParts = toNumbers(a);
  const bParts = toNumbers(b);
  for (let i = 0; i < Math.max(aParts.length, bParts.length); i += 1) {
    const difference = (aParts[i] ?? 0) - (bParts[i] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
};

/**
 * @public
 */
export type FixedFieldsElementClass = typeof Element & {
  fixedFields?: FixedField[];
};

/**
 * Returns the fixed fields for an Element class or instance.
 *
 * @param elementOrClass - Element instance or class
 * @param options - Options for return format; `version` leaves out the fields introduced
 * in a later version of the specification
 * @returns Array of fixed fields, or object indexed by name if options.indexed is true
 *
 * @example
 * ```ts
 * import { fixedFields } from '@speclynx/apidom-core';
 *
 * // Get fixed fields as array
 * const fields = fixedFields(ParameterElement);
 *
 * // Get fixed fields as indexed object for O(1) lookups
 * const fieldsIndex = fixedFields(ParameterElement, { indexed: true });
 * if (Object.hasOwn(fieldsIndex, 'description')) {
 *   // field exists
 * }
 *
 * // Get fixed fields of a specific version of the specification
 * const fieldsIndex3_1 = fixedFields(ResponseElement, { indexed: true, version: '3.1.1' });
 * ```
 *
 * @public
 */
export function fixedFields<T extends boolean = false>(
  elementOrClass: Element | FixedFieldsElementClass,
  options?: { indexed?: T; version?: string },
): T extends true ? Record<string, FixedField> : FixedField[] {
  const constructor = (
    elementOrClass instanceof Element ? elementOrClass.constructor : elementOrClass
  ) as FixedFieldsElementClass;

  const { version } = options ?? {};
  const fields = (constructor.fixedFields ?? []).filter(
    (field) =>
      version === undefined ||
      field.since === undefined ||
      compareVersions(version, field.since) >= 0,
  );

  if (options?.indexed) {
    return Object.fromEntries(fields.map((f) => [f.name, f])) as T extends true
      ? Record<string, FixedField>
      : FixedField[];
  }

  return fields as T extends true ? Record<string, FixedField> : FixedField[];
}

export default fixedFields;
