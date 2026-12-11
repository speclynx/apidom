import { ParseResultElement, refract } from '@speclynx/apidom-datamodel';

/**
 * @public
 */
export const detect = async (
  source: string,
  { rootField }: { rootField?: { key: string; pattern: RegExp } } = {},
): Promise<boolean> => {
  if (source.trim().length === 0) {
    return false;
  }

  try {
    const value = JSON.parse(source);
    if (rootField === undefined) return true;

    const fieldValue =
      typeof value === 'object' && !Array.isArray(value) ? value?.[rootField.key] : undefined;
    return (
      typeof fieldValue === 'string' &&
      rootField.pattern.test(JSON.stringify({ [rootField.key]: fieldValue }))
    );
  } catch {
    return false;
  }
};

/**
 * @public
 */
export const parse = async (source: string): Promise<ParseResultElement> => {
  const parseResult = new ParseResultElement();

  if (source.trim().length === 0) {
    return parseResult;
  }

  let pojo: unknown = JSON.parse(source);
  const element = refract(pojo);
  pojo = null; // allow GC to reclaim POJO
  element.classes.push('result');
  parseResult.push(element);

  return parseResult;
};
