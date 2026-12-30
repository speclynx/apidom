import { parseDocument, isMap } from 'yaml';
import { ParseResultElement, AnnotationElement, refract } from '@speclynx/apidom-datamodel';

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
    const document = parseDocument(source, { version: '1.2', resolveKnownTags: false });
    // Filter out MULTIPLE_DOCS errors (handled as warning in parse)
    if (document.errors.some((e) => e.code !== 'MULTIPLE_DOCS')) return false;
    if (rootField === undefined) return true;

    const value = isMap(document.contents) ? document.get(rootField.key) : undefined;
    return (
      typeof value === 'string' &&
      rootField.pattern.test(JSON.stringify({ [rootField.key]: value }))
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

  // values of tags like !!binary or !!timestamp are kept as text, as they'd resolve to objects
  // ApiDOM has no element for
  const document = parseDocument(source, { version: '1.2', resolveKnownTags: false });

  // Handle document errors
  for (const error of document.errors) {
    if (error.code === 'MULTIPLE_DOCS') {
      // Multiple documents warning (align with tree-sitter behavior)
      const message =
        'Only first document within YAML stream will be used. Rest will be discarded.';
      const annotation = new AnnotationElement(message);
      annotation.classes.push('warning');
      parseResult.push(annotation);
    } else {
      // Fatal error - throw
      throw error;
    }
  }

  const element = refract(document.toJS());
  element.classes.push('result');
  parseResult.push(element);

  return parseResult;
};
